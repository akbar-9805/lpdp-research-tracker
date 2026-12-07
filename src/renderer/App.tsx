import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  AppData,
  EmailLog,
  EmailLogStatus,
  Journal,
  LearningNote,
  Milestone,
  Professor
} from '../shared/types';
import { createEmptyAppData, createSampleAppData } from '../shared/sampleData';
import { Sidebar, type NavSection } from './components/Sidebar';
import { OverviewView } from './components/OverviewView';
import { JournalsView } from './components/JournalsView';
import { LearningNotesView } from './components/LearningNotesView';
import { MatrixView } from './components/MatrixView';
import { ProfessorsView } from './components/ProfessorsView';
import { EmailWorkspaceView } from './components/EmailWorkspaceView';
import { MilestonesView } from './components/MilestonesView';
import {
  buildLiteratureMatrixCsv,
  buildResearchSummaryMarkdown
} from './utils/exportFormats';
import { computeTrackerSummary } from './utils/trackerStats';

const SECTION_TITLES: Record<NavSection, string> = {
  overview: 'Ringkasan Progres Riset',
  journals: 'Jurnal & Catatan Terstruktur',
  learning: 'Catatan Belajar & Sintesis',
  matrix: 'Matriks Literatur',
  professors: 'Direktori Profesor & Lab',
  emails: 'Pembuat Draft Email & Riwayat',
  milestones: 'Target LPDP & Kampus'
};

const STORAGE_FALLBACK_KEY = 'lpdp-research-tracker-data';
const THEME_STORAGE_KEY = 'lpdp-research-tracker-theme';

export function App() {
  const [data, setData] = useState<AppData>(createEmptyAppData);
  const [loading, setLoading] = useState(true);
  const [section, setSection] = useState<NavSection>('overview');
  const [selectedJournalId, setSelectedJournalId] = useState<string | null>(null);
  const [emailProfessorId, setEmailProfessorId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  });

  const saveTimerRef = useRef<number | null>(null);

  const notify = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        if (window.desktopApi) {
          const loaded = await window.desktopApi.loadData();
          if (active) setData(loaded);
        } else {
          const raw = localStorage.getItem(STORAGE_FALLBACK_KEY);
          if (raw && active) {
            setData(JSON.parse(raw) as AppData);
          }
        }
      } catch {
        notify('Gagal memuat data lokal.');
      } finally {
        if (active) setLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, [notify]);

  const persistData = useCallback(
    (updater: (prev: AppData) => AppData) => {
      setData((prev) => {
        const next = updater(prev);
        if (saveTimerRef.current) {
          window.clearTimeout(saveTimerRef.current);
        }
        saveTimerRef.current = window.setTimeout(() => {
          if (window.desktopApi) {
            window.desktopApi.saveData(next).catch(() => notify('Gagal menyimpan data ke disk.'));
          } else {
            localStorage.setItem(STORAGE_FALLBACK_KEY, JSON.stringify(next));
          }
        }, 200);
        return next;
      });
    },
    [notify]
  );

  const handleLoadSample = async () => {
    if (window.desktopApi) {
      const sample = await window.desktopApi.loadSampleData();
      setData(sample);
    } else {
      const sample = createSampleAppData();
      setData(sample);
      localStorage.setItem(STORAGE_FALLBACK_KEY, JSON.stringify(sample));
    }
    notify('Contoh data riset manufaktur berhasil dimuat.');
  };

  const handleExportCsv = async () => {
    const csv = buildLiteratureMatrixCsv(data.journals, data.professors);
    if (window.desktopApi) {
      const res = await window.desktopApi.exportFile({
        defaultName: 'matriks-literatur-lpdp.csv',
        filters: [{ name: 'CSV', extensions: ['csv'] }],
        content: csv
      });
      if (res.ok) notify(`CSV disimpan ke ${res.filePath}`);
    } else {
      await navigator.clipboard.writeText(csv);
      notify('CSV disalin ke clipboard.');
    }
  };

  const handleExportMarkdown = async () => {
    const md = buildResearchSummaryMarkdown(data);
    if (window.desktopApi) {
      const res = await window.desktopApi.exportFile({
        defaultName: 'ringkasan-riset-lpdp.md',
        filters: [{ name: 'Markdown', extensions: ['md'] }],
        content: md
      });
      if (res.ok) notify(`Markdown disimpan ke ${res.filePath}`);
    } else {
      await navigator.clipboard.writeText(md);
      notify('Markdown disalin ke clipboard.');
    }
  };

  const handleOpenExternal = async (url: string) => {
    if (window.desktopApi) {
      const res = await window.desktopApi.openExternal(url);
      if (!res.ok && res.error) notify(res.error);
    } else {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  const handleOpenPdf = async (filePath: string) => {
    if (window.desktopApi) {
      const res = await window.desktopApi.openPdf(filePath);
      if (!res.ok && res.error) notify(res.error);
    } else {
      notify('Pembukaan file PDF lokal hanya tersedia di aplikasi desktop.');
    }
  };

  const handlePickPdf = async (): Promise<string | null> => {
    if (window.desktopApi) {
      return window.desktopApi.pickPdf();
    }
    notify('Pemilihan file lokal hanya tersedia di aplikasi desktop.');
    return null;
  };

  const upsertJournal = (journal: Journal) => {
    persistData((prev) => {
      const exists = prev.journals.some((j) => j.id === journal.id);
      return {
        ...prev,
        journals: exists
          ? prev.journals.map((j) => (j.id === journal.id ? journal : j))
          : [journal, ...prev.journals]
      };
    });
  };

  const deleteJournal = (id: string) => {
    persistData((prev) => ({
      ...prev,
      journals: prev.journals.filter((j) => j.id !== id)
    }));
  };

  const upsertLearningNote = (note: LearningNote) => {
    persistData((prev) => {
      const exists = prev.learningNotes.some((n) => n.id === note.id);
      return {
        ...prev,
        learningNotes: exists
          ? prev.learningNotes.map((n) => (n.id === note.id ? note : n))
          : [note, ...prev.learningNotes]
      };
    });
  };

  const deleteLearningNote = (id: string) => {
    persistData((prev) => ({
      ...prev,
      learningNotes: prev.learningNotes.filter((n) => n.id !== id)
    }));
  };

  const upsertProfessor = (prof: Professor) => {
    persistData((prev) => {
      const exists = prev.professors.some((p) => p.id === prof.id);
      return {
        ...prev,
        professors: exists
          ? prev.professors.map((p) => (p.id === prof.id ? prof : p))
          : [prof, ...prev.professors]
      };
    });
  };

  const deleteProfessor = (id: string) => {
    persistData((prev) => ({
      ...prev,
      professors: prev.professors.filter((p) => p.id !== id)
    }));
  };

  const handleLogEmail = (log: EmailLog, nextFollowUpDate: string) => {
    persistData((prev) => ({
      ...prev,
      emailLogs: [log, ...prev.emailLogs],
      professors: prev.professors.map((p) =>
        p.id === log.professorId
          ? { ...p, contactStatus: 'sent', followUpDate: nextFollowUpDate }
          : p
      )
    }));
  };

  const handleUpdateEmailLogStatus = (
    logId: string,
    status: EmailLogStatus,
    replySummary?: string
  ) => {
    persistData((prev) => {
      const targetLog = prev.emailLogs.find((l) => l.id === logId);
      return {
        ...prev,
        emailLogs: prev.emailLogs.map((l) =>
          l.id === logId ? { ...l, status, replySummary } : l
        ),
        professors:
          status === 'replied' && targetLog
            ? prev.professors.map((p) =>
                p.id === targetLog.professorId ? { ...p, contactStatus: 'replied' } : p
              )
            : prev.professors
      };
    });
  };

  const upsertMilestone = (ms: Milestone) => {
    persistData((prev) => {
      const exists = prev.milestones.some((m) => m.id === ms.id);
      return {
        ...prev,
        milestones: exists
          ? prev.milestones.map((m) => (m.id === ms.id ? ms : m))
          : [...prev.milestones, ms]
      };
    });
  };

  const deleteMilestone = (id: string) => {
    persistData((prev) => ({
      ...prev,
      milestones: prev.milestones.filter((m) => m.id !== id)
    }));
  };

  const summary = computeTrackerSummary(data);

  return (
    <div className="app-shell">
      <Sidebar
        active={section}
        onSelect={setSection}
        journalCount={data.journals.length}
        targetJournalCount={data.targetJournalCount}
        followUpCount={summary.professorsNeedingFollowUp.length}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
        onExportMarkdown={handleExportMarkdown}
      />

      <main className="main-area">
        <header className="topbar">
          <h1 className="topbar-title">{SECTION_TITLES[section]}</h1>
          <div className="topbar-actions">
            <label className="toolbar-group" style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              <span>Target Jurnal:</span>
              <input
                type="number"
                min={5}
                max={100}
                className="input mono"
                style={{ width: 64, padding: '3px 6px' }}
                value={data.targetJournalCount}
                onChange={(e) =>
                  persistData((prev) => ({
                    ...prev,
                    targetJournalCount: Math.max(1, Number(e.target.value) || 20)
                  }))
                }
                aria-label="Target jumlah jurnal"
              />
            </label>
          </div>
        </header>

        <div className="workspace-body">
          <div className="workspace-scroll">
            {loading ? (
              <div className="panel">Memuat data riset lokal...</div>
            ) : (
              <>
                {section === 'overview' && (
                  <OverviewView
                    data={data}
                    onNavigate={setSection}
                    onOpenEmailForProfessor={(profId) => {
                      setEmailProfessorId(profId);
                      setSection('emails');
                    }}
                    onLoadSample={handleLoadSample}
                  />
                )}

                {section === 'journals' && (
                  <JournalsView
                    journals={data.journals}
                    professors={data.professors}
                    targetJournalCount={data.targetJournalCount}
                    selectedId={selectedJournalId}
                    onSelect={setSelectedJournalId}
                    onSaveJournal={upsertJournal}
                    onDeleteJournal={deleteJournal}
                    onOpenExternal={handleOpenExternal}
                    onOpenPdf={handleOpenPdf}
                    onPickPdf={handlePickPdf}
                  />
                )}

                {section === 'learning' && (
                  <LearningNotesView
                    notes={data.learningNotes}
                    journals={data.journals}
                    onSaveNote={upsertLearningNote}
                    onDeleteNote={deleteLearningNote}
                  />
                )}

                {section === 'matrix' && (
                  <MatrixView
                    journals={data.journals}
                    professors={data.professors}
                    onExportCsv={handleExportCsv}
                    onExportMarkdown={handleExportMarkdown}
                    onOpenJournal={(id) => {
                      setSelectedJournalId(id);
                      setSection('journals');
                    }}
                  />
                )}

                {section === 'professors' && (
                  <ProfessorsView
                    professors={data.professors}
                    journals={data.journals}
                    onSaveProfessor={upsertProfessor}
                    onDeleteProfessor={deleteProfessor}
                    onDraftEmail={(profId) => {
                      setEmailProfessorId(profId);
                      setSection('emails');
                    }}
                  />
                )}

                {section === 'emails' && (
                  <EmailWorkspaceView
                    professors={data.professors}
                    journals={data.journals}
                    emailLogs={data.emailLogs}
                    initialProfessorId={emailProfessorId}
                    onLogEmail={handleLogEmail}
                    onUpdateLogStatus={handleUpdateEmailLogStatus}
                    onOpenExternal={handleOpenExternal}
                    onNotify={notify}
                  />
                )}

                {section === 'milestones' && (
                  <MilestonesView
                    milestones={data.milestones}
                    onSaveMilestone={upsertMilestone}
                    onDeleteMilestone={deleteMilestone}
                  />
                )}
              </>
            )}
          </div>
        </div>
      </main>

      {toast ? (
        <div className="toast-bar" role="status" aria-live="polite">
          {toast}
        </div>
      ) : null}
    </div>
  );
}
