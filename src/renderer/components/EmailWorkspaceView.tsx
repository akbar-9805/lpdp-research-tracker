import { useEffect, useState } from 'react';
import { CheckCircle2, Copy, ExternalLink } from 'lucide-react';
import type { EmailLog, EmailLogStatus, Journal, Professor } from '../../shared/types';
import {
  EMAIL_TEMPLATES,
  buildMailtoUrl,
  renderEmailTemplate
} from '../utils/emailTemplates';
import { EMAIL_LOG_STATUS_LABELS } from '../utils/labels';

interface EmailWorkspaceViewProps {
  professors: Professor[];
  journals: Journal[];
  emailLogs: EmailLog[];
  initialProfessorId: string | null;
  onLogEmail: (log: EmailLog, nextFollowUpDate: string) => void;
  onUpdateLogStatus: (logId: string, status: EmailLogStatus, replySummary?: string) => void;
  onOpenExternal: (url: string) => void;
  onNotify: (msg: string) => void;
}

export function EmailWorkspaceView({
  professors,
  journals,
  emailLogs,
  initialProfessorId,
  onLogEmail,
  onUpdateLogStatus,
  onOpenExternal,
  onNotify
}: EmailWorkspaceViewProps) {
  const [professorId, setProfessorId] = useState<string>(
    initialProfessorId || professors[0]?.id || ''
  );
  const [templateId, setTemplateId] = useState<string>(EMAIL_TEMPLATES[0].id);
  const [journalId, setJournalId] = useState<string>('');
  const [subject, setSubject] = useState<string>('');
  const [body, setBody] = useState<string>('');

  useEffect(() => {
    if (initialProfessorId) {
      setProfessorId(initialProfessorId);
    }
  }, [initialProfessorId]);

  const professor = professors.find((p) => p.id === professorId);
  const relatedJournals = journals.filter((j) => !professorId || j.professorId === professorId);
  const selectedJournal = journals.find((j) => j.id === journalId) || relatedJournals[0];
  const template = EMAIL_TEMPLATES.find((t) => t.id === templateId) || EMAIL_TEMPLATES[0];

  const applyTemplate = () => {
    if (!professor) return;
    const rendered = renderEmailTemplate(template, professor, selectedJournal);
    setSubject(rendered.subject);
    setBody(rendered.body);
  };

  useEffect(() => {
    if (professor) {
      const preferredTemplate =
        professor.contactStatus === 'sent' || professor.contactStatus === 'follow_up_needed'
          ? EMAIL_TEMPLATES[2]
          : professor.country === 'scotland'
            ? EMAIL_TEMPLATES[1]
            : EMAIL_TEMPLATES[0];
      setTemplateId(preferredTemplate.id);
      const rendered = renderEmailTemplate(preferredTemplate, professor, selectedJournal);
      setSubject(rendered.subject);
      setBody(rendered.body);
    }
  }, [professorId]);

  const handleOpenMailClient = () => {
    if (!professor?.email) {
      onNotify('Isi alamat email profesor terlebih dahulu di menu Profesor & Lab.');
      return;
    }
    const mailto = buildMailtoUrl(professor.email, subject, body);
    onOpenExternal(mailto);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`Subject: ${subject}\n\n${body}`);
      onNotify('Subjek dan isi email disalin ke clipboard.');
    } catch {
      onNotify('Gagal menyalin ke clipboard.');
    }
  };

  const handleMarkSent = () => {
    if (!professor) return;
    const nextFollowUp = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    onLogEmail(
      {
        id: `log-${Date.now()}`,
        professorId: professor.id,
        templateId,
        subject,
        body,
        sentAt: new Date().toISOString(),
        status: 'sent'
      },
      nextFollowUp
    );
    onNotify(`Riwayat email ke ${professor.name} dicatat. Pengingat follow-up: ${nextFollowUp}.`);
  };

  if (professors.length === 0) {
    return (
      <div className="empty-box">
        <h2 className="empty-title">Tambahkan Profesor Terlebih Dahulu</h2>
        <p className="empty-desc">
          Pembuat draft email mengambil data nama, universitas, lab, dan jurnal terkait dari
          Direktori Profesor & Lab.
        </p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <section className="panel">
        <div className="panel-header">
          <h2 className="panel-title">Pembuat Draft Email Akademik</h2>
          <button type="button" className="btn btn-sm" onClick={applyTemplate}>
            Isi Ulang dari Template
          </button>
        </div>

        <div className="grid-2" style={{ marginBottom: 12 }}>
          <label className="field">
            <span className="field-label">Tujuan Profesor</span>
            <select
              className="select"
              value={professorId}
              onChange={(e) => setProfessorId(e.target.value)}
            >
              {professors.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.university})
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span className="field-label">Template Email</span>
            <select
              className="select"
              value={templateId}
              onChange={(e) => {
                setTemplateId(e.target.value);
                if (professor) {
                  const t = EMAIL_TEMPLATES.find((x) => x.id === e.target.value);
                  if (t) {
                    const rendered = renderEmailTemplate(t, professor, selectedJournal);
                    setSubject(rendered.subject);
                    setBody(rendered.body);
                  }
                }
              }}
            >
              {EMAIL_TEMPLATES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid-2" style={{ marginBottom: 12 }}>
          <label className="field">
            <span className="field-label">Jurnal yang Dikutip (Opsional)</span>
            <select
              className="select"
              value={journalId}
              onChange={(e) => {
                setJournalId(e.target.value);
                if (professor) {
                  const j = journals.find((x) => x.id === e.target.value);
                  const rendered = renderEmailTemplate(template, professor, j);
                  setSubject(rendered.subject);
                  setBody(rendered.body);
                }
              }}
            >
              <option value="">Otomatis (jurnal terkait pertama)</option>
              {journals.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.title}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span className="field-label">Alamat Email Tujuan</span>
            <input className="input mono" readOnly value={professor?.email || '(Belum diisi)'} />
          </label>
        </div>

        <label className="field" style={{ marginBottom: 10 }}>
          <span className="field-label">Subjek Email</span>
          <input
            className="input"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />
        </label>

        <label className="field" style={{ marginBottom: 12 }}>
          <span className="field-label">Isi Draft Email</span>
          <textarea
            className="textarea"
            style={{ minHeight: 220 }}
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
        </label>

        <div className="toolbar-group">
          <button type="button" className="btn btn-primary" onClick={handleOpenMailClient}>
            <ExternalLink size={14} aria-hidden="true" />
            <span>Buka di Aplikasi Email (mailto:)</span>
          </button>
          <button type="button" className="btn" onClick={handleCopy}>
            <Copy size={14} aria-hidden="true" />
            <span>Salin Subjek & Isi</span>
          </button>
          <button type="button" className="btn" onClick={handleMarkSent}>
            <CheckCircle2 size={14} aria-hidden="true" />
            <span>Catat Sudah Terkirim (+10 Hari Follow-up)</span>
          </button>
        </div>
      </section>

      <section className="panel">
        <div className="panel-header">
          <h2 className="panel-title">Log Riwayat Pengiriman Email</h2>
          <span className="badge badge-neutral mono">{emailLogs.length} catatan</span>
        </div>

        {emailLogs.length === 0 ? (
          <p className="stat-sub">
            Belum ada riwayat email tercatat. Klik &quot;Catat Sudah Terkirim&quot; setelah mengirim
            email lewat aplikasi emailmu.
          </p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Tanggal</th>
                  <th>Profesor</th>
                  <th>Subjek</th>
                  <th>Status</th>
                  <th>Ringkasan Balasan</th>
                </tr>
              </thead>
              <tbody>
                {emailLogs.map((log) => {
                  const p = professors.find((x) => x.id === log.professorId);
                  return (
                    <tr key={log.id}>
                      <td className="mono">{log.sentAt.slice(0, 10)}</td>
                      <td>{p?.name || 'Profesor'}</td>
                      <td>{log.subject}</td>
                      <td>
                        <select
                          className="select"
                          style={{ width: 'auto' }}
                          value={log.status}
                          onChange={(e) =>
                            onUpdateLogStatus(
                              log.id,
                              e.target.value as EmailLogStatus,
                              log.replySummary
                            )
                          }
                          aria-label={`Status email ${log.subject}`}
                        >
                          {Object.entries(EMAIL_LOG_STATUS_LABELS).map(([k, v]) => (
                            <option key={k} value={k}>
                              {v}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <input
                          className="input"
                          placeholder="Catat ringkasan balasan profesor..."
                          value={log.replySummary || ''}
                          onChange={(e) =>
                            onUpdateLogStatus(log.id, log.status, e.target.value)
                          }
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
