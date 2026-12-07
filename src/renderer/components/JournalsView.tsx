import { useEffect, useState } from 'react';
import { ExternalLink, FileText, FolderOpen, Plus, Trash2, X } from 'lucide-react';
import type { CountryRelevance, Journal, JournalStatus, Professor } from '../../shared/types';
import { COUNTRY_RELEVANCE_LABELS, JOURNAL_STATUS_LABELS } from '../utils/labels';

interface JournalsViewProps {
  journals: Journal[];
  professors: Professor[];
  targetJournalCount: number;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onSaveJournal: (journal: Journal) => void;
  onDeleteJournal: (id: string) => void;
  onOpenExternal: (url: string) => void;
  onOpenPdf: (path: string) => void;
  onPickPdf: () => Promise<string | null>;
}

const STATUS_BADGE_CLASS: Record<JournalStatus, string> = {
  to_read: 'badge-neutral',
  reading: 'badge-info',
  annotated: 'badge-warn',
  synthesized: 'badge-ok'
};

function createNewJournal(): Journal {
  return {
    id: `jur-${Date.now()}`,
    title: 'Jurnal Baru',
    authors: '',
    year: new Date().getFullYear(),
    venue: '',
    doi: '',
    pdfPath: '',
    topic: '',
    countryRelevance: 'both',
    status: 'to_read',
    notes: {
      problem: '',
      method: '',
      datasetOrTools: '',
      findings: '',
      limitationsGap: ''
    },
    updatedAt: new Date().toISOString()
  };
}

export function JournalsView({
  journals,
  professors,
  targetJournalCount,
  selectedId,
  onSelect,
  onSaveJournal,
  onDeleteJournal,
  onOpenExternal,
  onOpenPdf,
  onPickPdf
}: JournalsViewProps) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [countryFilter, setCountryFilter] = useState<string>('all');

  const selected = journals.find((j) => j.id === selectedId) || null;
  const [draft, setDraft] = useState<Journal | null>(selected);

  useEffect(() => {
    setDraft(selected);
  }, [selected]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedId) {
        onSelect(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedId, onSelect]);

  const filtered = journals.filter((j) => {
    if (statusFilter !== 'all' && j.status !== statusFilter) return false;
    if (countryFilter !== 'all' && j.countryRelevance !== countryFilter) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      j.title.toLowerCase().includes(q) ||
      j.authors.toLowerCase().includes(q) ||
      j.topic.toLowerCase().includes(q)
    );
  });

  const handleAdd = () => {
    const fresh = createNewJournal();
    onSaveJournal(fresh);
    onSelect(fresh.id);
  };

  const updateDraft = (patch: Partial<Journal>) => {
    if (!draft) return;
    const next = { ...draft, ...patch, updatedAt: new Date().toISOString() };
    setDraft(next);
    onSaveJournal(next);
  };

  const updateNotes = (field: keyof Journal['notes'], value: string) => {
    if (!draft) return;
    const next: Journal = {
      ...draft,
      notes: { ...draft.notes, [field]: value },
      updatedAt: new Date().toISOString()
    };
    setDraft(next);
    onSaveJournal(next);
  };

  const handlePickPdf = async () => {
    const picked = await onPickPdf();
    if (picked) {
      updateDraft({ pdfPath: picked });
    }
  };

  return (
    <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="toolbar">
          <div className="toolbar-group" style={{ flex: 1 }}>
            <input
              type="search"
              className="input"
              style={{ maxWidth: 260 }}
              placeholder="Cari judul, penulis, atau topik..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Cari jurnal"
            />
            <select
              className="select"
              style={{ width: 'auto' }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter status baca"
            >
              <option value="all">Semua Status</option>
              {Object.entries(JOURNAL_STATUS_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
            <select
              className="select"
              style={{ width: 'auto' }}
              value={countryFilter}
              onChange={(e) => setCountryFilter(e.target.value)}
              aria-label="Filter negara"
            >
              <option value="all">Semua Negara</option>
              {Object.entries(COUNTRY_RELEVANCE_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </div>
          <div className="toolbar-group">
            <span className="badge badge-neutral mono">
              {journals.length} / {targetJournalCount} Jurnal
            </span>
            <button type="button" className="btn btn-primary" onClick={handleAdd}>
              <Plus size={15} aria-hidden="true" />
              <span>Tambah Jurnal</span>
            </button>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="empty-box">
            <h2 className="empty-title">Belum Ada Jurnal yang Cocok</h2>
            <p className="empty-desc">
              Tambahkan jurnal riset industri/manufaktur pertamamu untuk mulai mencatat masalah,
              metode, dan celah risetnya.
            </p>
            <button type="button" className="btn btn-primary" onClick={handleAdd}>
              <Plus size={15} aria-hidden="true" />
              <span>Tambah Jurnal</span>
            </button>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Judul & Penulis</th>
                  <th>Topik</th>
                  <th>Tahun</th>
                  <th>Negara</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((j) => (
                  <tr
                    key={j.id}
                    className={j.id === selectedId ? 'selected-row' : undefined}
                    onClick={() => onSelect(j.id)}
                  >
                    <td>
                      <div style={{ fontWeight: 600 }}>{j.title}</div>
                      <div className="stat-sub">
                        {j.authors || 'Penulis belum diisi'} {j.venue ? `| ${j.venue}` : ''}
                      </div>
                    </td>
                    <td>{j.topic || '-'}</td>
                    <td className="mono">{j.year}</td>
                    <td>{COUNTRY_RELEVANCE_LABELS[j.countryRelevance]}</td>
                    <td>
                      <span className={`badge ${STATUS_BADGE_CLASS[j.status]}`}>
                        {JOURNAL_STATUS_LABELS[j.status]}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {draft ? (
        <aside className="detail-drawer" aria-label="Detail dan catatan jurnal">
          <div className="drawer-header">
            <strong style={{ fontSize: 13.5 }}>Detail & Catatan Jurnal</strong>
            <div className="toolbar-group">
              <button
                type="button"
                className="btn btn-sm btn-danger"
                onClick={() => {
                  onDeleteJournal(draft.id);
                  onSelect(null);
                }}
                aria-label="Hapus jurnal"
              >
                <Trash2 size={14} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => onSelect(null)}
                aria-label="Tutup panel detail"
              >
                <X size={14} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="drawer-body">
            <label className="field">
              <span className="field-label">Judul Jurnal</span>
              <input
                className="input"
                value={draft.title}
                onChange={(e) => updateDraft({ title: e.target.value })}
              />
            </label>

            <div className="grid-2" style={{ gridTemplateColumns: '1fr 90px' }}>
              <label className="field">
                <span className="field-label">Penulis</span>
                <input
                  className="input"
                  value={draft.authors}
                  onChange={(e) => updateDraft({ authors: e.target.value })}
                />
              </label>
              <label className="field">
                <span className="field-label">Tahun</span>
                <input
                  type="number"
                  className="input mono"
                  value={draft.year}
                  onChange={(e) => updateDraft({ year: Number(e.target.value) || 2024 })}
                />
              </label>
            </div>

            <div className="grid-2" style={{ gridTemplateColumns: '1fr 1fr' }}>
              <label className="field">
                <span className="field-label">Publikasi / Venue</span>
                <input
                  className="input"
                  value={draft.venue}
                  onChange={(e) => updateDraft({ venue: e.target.value })}
                />
              </label>
              <label className="field">
                <span className="field-label">Topik Manufaktur</span>
                <input
                  className="input"
                  value={draft.topic}
                  onChange={(e) => updateDraft({ topic: e.target.value })}
                />
              </label>
            </div>

            <div className="grid-2" style={{ gridTemplateColumns: '1fr 1fr' }}>
              <label className="field">
                <span className="field-label">Status Baca</span>
                <select
                  className="select"
                  value={draft.status}
                  onChange={(e) => updateDraft({ status: e.target.value as JournalStatus })}
                >
                  {Object.entries(JOURNAL_STATUS_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>

              <label className="field">
                <span className="field-label">Relevansi Negara</span>
                <select
                  className="select"
                  value={draft.countryRelevance}
                  onChange={(e) =>
                    updateDraft({ countryRelevance: e.target.value as CountryRelevance })
                  }
                >
                  {Object.entries(COUNTRY_RELEVANCE_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="field">
              <span className="field-label">Profesor / Author Terkait</span>
              <select
                className="select"
                value={draft.professorId || ''}
                onChange={(e) => updateDraft({ professorId: e.target.value || undefined })}
              >
                <option value="">Tidak ada</option>
                {professors.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.university})
                  </option>
                ))}
              </select>
            </label>

            <div className="field">
              <span className="field-label">Tautan DOI / URL</span>
              <div style={{ display: 'flex', gap: 6 }}>
                <input
                  className="input mono"
                  placeholder="https://doi.org/..."
                  value={draft.doi}
                  onChange={(e) => updateDraft({ doi: e.target.value })}
                />
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={!draft.doi}
                  onClick={() => onOpenExternal(draft.doi)}
                  title="Buka DOI di browser"
                >
                  <ExternalLink size={14} aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="field">
              <span className="field-label">File PDF Lokal</span>
              <div style={{ display: 'flex', gap: 6 }}>
                <input
                  className="input mono"
                  placeholder="/home/.../paper.pdf"
                  value={draft.pdfPath}
                  onChange={(e) => updateDraft({ pdfPath: e.target.value })}
                />
                <button type="button" className="btn btn-sm" onClick={handlePickPdf} title="Pilih PDF">
                  <FolderOpen size={14} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={!draft.pdfPath}
                  onClick={() => onOpenPdf(draft.pdfPath)}
                  title="Buka PDF"
                >
                  <FileText size={14} aria-hidden="true" />
                </button>
              </div>
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '4px 0' }} />

            <label className="field">
              <span className="field-label">1. Masalah Riset</span>
              <textarea
                className="textarea"
                value={draft.notes.problem}
                onChange={(e) => updateNotes('problem', e.target.value)}
                placeholder="Apa masalah industri/manufaktur yang diangkat?"
              />
            </label>

            <label className="field">
              <span className="field-label">2. Metode / Pendekatan</span>
              <textarea
                className="textarea"
                value={draft.notes.method}
                onChange={(e) => updateNotes('method', e.target.value)}
                placeholder="Algoritma, model simulasi, atau proses eksperimen..."
              />
            </label>

            <label className="field">
              <span className="field-label">3. Alat / Dataset / Mesin</span>
              <textarea
                className="textarea"
                value={draft.notes.datasetOrTools}
                onChange={(e) => updateNotes('datasetOrTools', e.target.value)}
                placeholder="Sensor, software, benchmark dataset, atau mesin uji..."
              />
            </label>

            <label className="field">
              <span className="field-label">4. Temuan Utama</span>
              <textarea
                className="textarea"
                value={draft.notes.findings}
                onChange={(e) => updateNotes('findings', e.target.value)}
                placeholder="Metrik hasil, peningkatan performa, atau kesimpulan inti..."
              />
            </label>

            <label className="field">
              <span className="field-label">5. Keterbatasan / Research Gap</span>
              <textarea
                className="textarea"
                value={draft.notes.limitationsGap}
                onChange={(e) => updateNotes('limitationsGap', e.target.value)}
                placeholder="Celah riset yang bisa dijadikan ide tesis S2 atau bahan email ke profesor..."
              />
            </label>
          </div>
        </aside>
      ) : null}
    </div>
  );
}
