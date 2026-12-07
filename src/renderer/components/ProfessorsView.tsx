import { useEffect, useState } from 'react';
import { Mail, Plus, Trash2, X } from 'lucide-react';
import type { ContactStatus, Journal, Professor, TargetCountry } from '../../shared/types';
import { CONTACT_STATUS_LABELS, TARGET_COUNTRY_LABELS } from '../utils/labels';

interface ProfessorsViewProps {
  professors: Professor[];
  journals: Journal[];
  onSaveProfessor: (prof: Professor) => void;
  onDeleteProfessor: (id: string) => void;
  onDraftEmail: (professorId: string) => void;
}

const CONTACT_BADGE_CLASS: Record<ContactStatus, string> = {
  not_contacted: 'badge-neutral',
  draft: 'badge-neutral',
  sent: 'badge-info',
  follow_up_needed: 'badge-warn',
  replied: 'badge-ok',
  interview: 'badge-ok',
  loa_received: 'badge-ok'
};

export function ProfessorsView({
  professors,
  journals,
  onSaveProfessor,
  onDeleteProfessor,
  onDraftEmail
}: ProfessorsViewProps) {
  const [countryFilter, setCountryFilter] = useState<string>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selected = professors.find((p) => p.id === selectedId) || null;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedId) {
        setSelectedId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedId]);

  const filtered = professors.filter(
    (p) => countryFilter === 'all' || p.country === countryFilter
  );

  const handleAdd = () => {
    const fresh: Professor = {
      id: `prof-${Date.now()}`,
      name: 'Prof. Baru',
      university: '',
      country: 'japan',
      labName: '',
      email: '',
      researchFocus: '',
      contactStatus: 'not_contacted',
      notes: ''
    };
    onSaveProfessor(fresh);
    setSelectedId(fresh.id);
  };

  return (
    <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="toolbar">
          <div className="toolbar-group">
            <select
              className="select"
              style={{ width: 'auto' }}
              value={countryFilter}
              onChange={(e) => setCountryFilter(e.target.value)}
              aria-label="Filter negara profesor"
            >
              <option value="all">Semua Negara</option>
              <option value="japan">Jepang</option>
              <option value="scotland">Skotlandia</option>
            </select>
          </div>
          <button type="button" className="btn btn-primary" onClick={handleAdd}>
            <Plus size={15} aria-hidden="true" />
            <span>Tambah Profesor</span>
          </button>
        </div>

        {filtered.length === 0 ? (
          <div className="empty-box">
            <h2 className="empty-title">Belum Ada Direktori Profesor</h2>
            <p className="empty-desc">
              Catat calon pembimbing (sensei di Jepang atau supervisor di Skotlandia) beserta lab
              dan jurnal mereka yang sudah kamu pelajari.
            </p>
            <button type="button" className="btn btn-primary" onClick={handleAdd}>
              <Plus size={15} aria-hidden="true" />
              <span>Tambah Profesor</span>
            </button>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Profesor & Universitas</th>
                  <th>Negara</th>
                  <th>Fokus Riset</th>
                  <th>Jurnal Terkait</th>
                  <th>Status Kontak</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => {
                  const relatedJournals = journals.filter((j) => j.professorId === p.id).length;
                  return (
                    <tr
                      key={p.id}
                      className={p.id === selectedId ? 'selected-row' : undefined}
                      onClick={() => setSelectedId(p.id)}
                    >
                      <td>
                        <div style={{ fontWeight: 600 }}>{p.name}</div>
                        <div className="stat-sub">
                          {p.university || '-'} {p.labName ? `| ${p.labName}` : ''}
                        </div>
                      </td>
                      <td>{TARGET_COUNTRY_LABELS[p.country]}</td>
                      <td>{p.researchFocus || '-'}</td>
                      <td className="mono">{relatedJournals}</td>
                      <td>
                        <span className={`badge ${CONTACT_BADGE_CLASS[p.contactStatus]}`}>
                          {CONTACT_STATUS_LABELS[p.contactStatus]}
                        </span>
                      </td>
                      <td onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => onDraftEmail(p.id)}
                        >
                          <Mail size={13} aria-hidden="true" />
                          <span>Buat Email</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected ? (
        <aside className="detail-drawer" aria-label="Detail profesor">
          <div className="drawer-header">
            <strong style={{ fontSize: 13.5 }}>Detail Profesor & Lab</strong>
            <div className="toolbar-group">
              <button
                type="button"
                className="btn btn-sm btn-danger"
                onClick={() => {
                  onDeleteProfessor(selected.id);
                  setSelectedId(null);
                }}
                aria-label="Hapus profesor"
              >
                <Trash2 size={14} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setSelectedId(null)}
                aria-label="Tutup panel"
              >
                <X size={14} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="drawer-body">
            <label className="field">
              <span className="field-label">Nama Profesor</span>
              <input
                className="input"
                value={selected.name}
                onChange={(e) => onSaveProfessor({ ...selected, name: e.target.value })}
              />
            </label>

            <div className="grid-2" style={{ gridTemplateColumns: '1fr 130px' }}>
              <label className="field">
                <span className="field-label">Universitas</span>
                <input
                  className="input"
                  value={selected.university}
                  onChange={(e) => onSaveProfessor({ ...selected, university: e.target.value })}
                />
              </label>
              <label className="field">
                <span className="field-label">Negara</span>
                <select
                  className="select"
                  value={selected.country}
                  onChange={(e) =>
                    onSaveProfessor({ ...selected, country: e.target.value as TargetCountry })
                  }
                >
                  <option value="japan">Jepang</option>
                  <option value="scotland">Skotlandia</option>
                </select>
              </label>
            </div>

            <label className="field">
              <span className="field-label">Nama Lab / Grup Riset</span>
              <input
                className="input"
                value={selected.labName}
                onChange={(e) => onSaveProfessor({ ...selected, labName: e.target.value })}
              />
            </label>

            <label className="field">
              <span className="field-label">Email</span>
              <input
                type="email"
                className="input mono"
                value={selected.email}
                onChange={(e) => onSaveProfessor({ ...selected, email: e.target.value })}
              />
            </label>

            <div className="grid-2" style={{ gridTemplateColumns: '1fr 1fr' }}>
              <label className="field">
                <span className="field-label">Status Kontak / LoA</span>
                <select
                  className="select"
                  value={selected.contactStatus}
                  onChange={(e) =>
                    onSaveProfessor({
                      ...selected,
                      contactStatus: e.target.value as ContactStatus
                    })
                  }
                >
                  {Object.entries(CONTACT_STATUS_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span className="field-label">Jadwal Follow-up</span>
                <input
                  type="date"
                  className="input mono"
                  value={selected.followUpDate || ''}
                  onChange={(e) =>
                    onSaveProfessor({ ...selected, followUpDate: e.target.value || undefined })
                  }
                />
              </label>
            </div>

            <label className="field">
              <span className="field-label">Fokus Riset Lab</span>
              <textarea
                className="textarea"
                value={selected.researchFocus}
                onChange={(e) => onSaveProfessor({ ...selected, researchFocus: e.target.value })}
              />
            </label>

            <label className="field">
              <span className="field-label">Catatan Persyaratan / Komunikasi</span>
              <textarea
                className="textarea"
                value={selected.notes}
                onChange={(e) => onSaveProfessor({ ...selected, notes: e.target.value })}
              />
            </label>

            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onDraftEmail(selected.id)}
            >
              <Mail size={14} aria-hidden="true" />
              <span>Buka Pembuat Draft Email</span>
            </button>
          </div>
        </aside>
      ) : null}
    </div>
  );
}
