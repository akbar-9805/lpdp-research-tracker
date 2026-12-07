import type { AppData } from '../../shared/types';
import { computeTrackerSummary } from '../utils/trackerStats';
import { MILESTONE_CATEGORY_LABELS, TARGET_COUNTRY_LABELS } from '../utils/labels';
import type { NavSection } from './Sidebar';

interface OverviewViewProps {
  data: AppData;
  onNavigate: (section: NavSection) => void;
  onOpenEmailForProfessor: (professorId: string) => void;
  onLoadSample: () => void;
}

export function OverviewView({
  data,
  onNavigate,
  onOpenEmailForProfessor,
  onLoadSample
}: OverviewViewProps) {
  const summary = computeTrackerSummary(data);
  const isEmpty =
    data.journals.length === 0 &&
    data.professors.length === 0 &&
    data.learningNotes.length === 0 &&
    data.milestones.length === 0;

  if (isEmpty) {
    return (
      <div className="empty-box">
        <h2 className="empty-title">Workspace Riset Masih Kosong</h2>
        <p className="empty-desc">
          Mulai dengan menambahkan jurnal pertama menuju target 15-20 paper riset manufaktur, atau
          muat contoh data untuk melihat alur kerja lengkap.
        </p>
        <div className="toolbar-group" style={{ justifyContent: 'center' }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onNavigate('journals')}
          >
            Tambah Jurnal Pertama
          </button>
          <button type="button" className="btn" onClick={onLoadSample}>
            Muat Contoh Data Riset
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="stats-strip">
        <div className="stat-box">
          <p className="stat-label">Progres Baca Jurnal</p>
          <p className="stat-value">
            {summary.annotatedOrSynthesizedCount} / {summary.targetJournalCount}
          </p>
          <p className="stat-sub">
            {summary.totalJournals} tercatat ({summary.progressPercent}% sudah dicatat/sintesis)
          </p>
          <div className="progress-track" aria-label="Progres target jurnal">
            <div className="progress-fill" style={{ width: `${summary.progressPercent}%` }} />
          </div>
        </div>

        <div className="stat-box">
          <p className="stat-label">Catatan Belajar & Sintesis</p>
          <p className="stat-value">{data.learningNotes.length}</p>
          <p className="stat-sub">Rangkuman konsep & ide riset lintas paper</p>
        </div>

        <div className="stat-box">
          <p className="stat-label">Profesor & Lab</p>
          <p className="stat-value">{data.professors.length}</p>
          <p className="stat-sub">
            {summary.professorsNeedingFollowUp.length} perlu follow-up email
          </p>
        </div>

        <div className="stat-box">
          <p className="stat-label">Target LPDP & Kampus</p>
          <p className="stat-value">
            {summary.completedMilestones} / {summary.totalMilestones}
          </p>
          <p className="stat-sub">Milestone selesai</p>
        </div>
      </div>

      <div className="grid-2">
        <section className="panel">
          <div className="panel-header">
            <h2 className="panel-title">Perlu Follow-up Email</h2>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => onNavigate('emails')}
            >
              Buka Email
            </button>
          </div>

          {summary.professorsNeedingFollowUp.length === 0 ? (
            <p className="stat-sub">Tidak ada email profesor yang melewati jadwal follow-up.</p>
          ) : (
            <div className="nav-list">
              {summary.professorsNeedingFollowUp.map((prof) => (
                <div
                  key={prof.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '8px 0',
                    borderBottom: '1px solid var(--border-color)'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600 }}>{prof.name}</div>
                    <div className="stat-sub">
                      {prof.university} ({TARGET_COUNTRY_LABELS[prof.country]})
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    onClick={() => onOpenEmailForProfessor(prof.id)}
                  >
                    Siapkan Follow-up
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="panel">
          <div className="panel-header">
            <h2 className="panel-title">Tenggat Terdekat</h2>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => onNavigate('milestones')}
            >
              Kelola Target
            </button>
          </div>

          {summary.upcomingMilestones.length === 0 ? (
            <p className="stat-sub">Semua milestone sudah selesai atau belum ada target.</p>
          ) : (
            <div className="nav-list">
              {summary.upcomingMilestones.map((ms) => (
                <div
                  key={ms.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '8px 0',
                    borderBottom: '1px solid var(--border-color)'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600 }}>{ms.title}</div>
                    <div className="stat-sub">{MILESTONE_CATEGORY_LABELS[ms.category]}</div>
                  </div>
                  <span className="badge badge-neutral mono">{ms.dueDate || 'Tanpa tanggal'}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
