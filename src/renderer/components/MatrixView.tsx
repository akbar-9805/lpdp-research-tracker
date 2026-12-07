import { useState } from 'react';
import { Download } from 'lucide-react';
import type { Journal, Professor } from '../../shared/types';
import { COUNTRY_RELEVANCE_LABELS, JOURNAL_STATUS_LABELS } from '../utils/labels';

interface MatrixViewProps {
  journals: Journal[];
  professors: Professor[];
  onExportCsv: () => void;
  onExportMarkdown: () => void;
  onOpenJournal: (journalId: string) => void;
}

export function MatrixView({
  journals,
  professors,
  onExportCsv,
  onExportMarkdown,
  onOpenJournal
}: MatrixViewProps) {
  const [query, setQuery] = useState('');
  const profMap = new Map(professors.map((p) => [p.id, p]));

  const filtered = journals.filter((j) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      j.title.toLowerCase().includes(q) ||
      j.topic.toLowerCase().includes(q) ||
      j.notes.method.toLowerCase().includes(q) ||
      j.notes.limitationsGap.toLowerCase().includes(q)
    );
  });

  return (
    <div>
      <div className="toolbar">
        <div className="toolbar-group" style={{ flex: 1, minWidth: 240 }}>
          <input
            type="search"
            className="input"
            style={{ maxWidth: 340 }}
            placeholder="Filter matriks (judul, topik, metode, gap)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Filter matriks literatur"
          />
        </div>
        <div className="toolbar-group">
          <button
            type="button"
            className="btn"
            onClick={onExportCsv}
            disabled={journals.length === 0}
          >
            <Download size={14} aria-hidden="true" />
            <span>Ekspor CSV</span>
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={onExportMarkdown}
            disabled={journals.length === 0}
          >
            <Download size={14} aria-hidden="true" />
            <span>Ekspor Markdown</span>
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-box">
          <h2 className="empty-title">Matriks Literatur Belum Terisi</h2>
          <p className="empty-desc">
            Tambahkan jurnal dan isi catatan metode serta keterbatasannya untuk melihat perbandingan
            state-of-the-art di sini.
          </p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Jurnal & Tahun</th>
                <th>Topik & Negara</th>
                <th>Masalah Riset</th>
                <th>Metode</th>
                <th>Temuan Utama</th>
                <th>Keterbatasan / Gap</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((j) => {
                const prof = j.professorId ? profMap.get(j.professorId) : undefined;
                return (
                  <tr key={j.id} onClick={() => onOpenJournal(j.id)}>
                    <td style={{ minWidth: 210 }}>
                      <div style={{ fontWeight: 600 }}>{j.title}</div>
                      <div className="stat-sub mono">
                        {j.year} | {j.authors || '-'}
                      </div>
                      {prof ? <div className="stat-sub">Prof: {prof.name}</div> : null}
                    </td>
                    <td style={{ minWidth: 140 }}>
                      <div>{j.topic || '-'}</div>
                      <div className="stat-sub">{COUNTRY_RELEVANCE_LABELS[j.countryRelevance]}</div>
                    </td>
                    <td style={{ minWidth: 170 }}>{j.notes.problem || '-'}</td>
                    <td style={{ minWidth: 170 }}>{j.notes.method || '-'}</td>
                    <td style={{ minWidth: 170 }}>{j.notes.findings || '-'}</td>
                    <td style={{ minWidth: 190 }}>{j.notes.limitationsGap || '-'}</td>
                    <td>
                      <span className="badge badge-neutral">{JOURNAL_STATUS_LABELS[j.status]}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
