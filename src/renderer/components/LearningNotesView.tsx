import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { Journal, LearningCategory, LearningNote } from '../../shared/types';
import { LEARNING_CATEGORY_LABELS } from '../utils/labels';

interface LearningNotesViewProps {
  notes: LearningNote[];
  journals: Journal[];
  onSaveNote: (note: LearningNote) => void;
  onDeleteNote: (id: string) => void;
}

export function LearningNotesView({
  notes,
  journals,
  onSaveNote,
  onDeleteNote
}: LearningNotesViewProps) {
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [selectedId, setSelectedId] = useState<string | null>(notes[0]?.id || null);

  const filtered = notes.filter(
    (n) => categoryFilter === 'all' || n.category === categoryFilter
  );
  const selected = notes.find((n) => n.id === selectedId) || null;

  const handleAdd = () => {
    const now = new Date().toISOString();
    const fresh: LearningNote = {
      id: `note-${Date.now()}`,
      title: 'Catatan Belajar Baru',
      category: 'concept',
      content: '',
      linkedJournalIds: [],
      createdAt: now,
      updatedAt: now
    };
    onSaveNote(fresh);
    setSelectedId(fresh.id);
  };

  const toggleLinkedJournal = (note: LearningNote, journalId: string) => {
    const exists = note.linkedJournalIds.includes(journalId);
    const linkedJournalIds = exists
      ? note.linkedJournalIds.filter((id) => id !== journalId)
      : [...note.linkedJournalIds, journalId];
    onSaveNote({ ...note, linkedJournalIds, updatedAt: new Date().toISOString() });
  };

  return (
    <div>
      <div className="toolbar">
        <div className="toolbar-group">
          <select
            className="select"
            style={{ width: 'auto' }}
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter kategori catatan belajar"
          >
            <option value="all">Semua Kategori</option>
            {Object.entries(LEARNING_CATEGORY_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
        <button type="button" className="btn btn-primary" onClick={handleAdd}>
          <Plus size={15} aria-hidden="true" />
          <span>Tambah Catatan Belajar</span>
        </button>
      </div>

      {notes.length === 0 ? (
        <div className="empty-box">
          <h2 className="empty-title">Belum Ada Catatan Hasil Belajar</h2>
          <p className="empty-desc">
            Gunakan ruang ini untuk merangkum konsep manufaktur, istilah baru, atau ide riset yang
            muncul setelah membandingkan beberapa jurnal.
          </p>
          <button type="button" className="btn btn-primary" onClick={handleAdd}>
            <Plus size={15} aria-hidden="true" />
            <span>Buat Catatan Pertama</span>
          </button>
        </div>
      ) : (
        <div className="grid-2" style={{ gridTemplateColumns: 'minmax(260px, 340px) 1fr' }}>
          <div className="panel" style={{ padding: 10 }}>
            <div className="nav-list">
              {filtered.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  className={`nav-item ${n.id === selectedId ? 'active' : ''}`}
                  style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 3 }}
                  onClick={() => setSelectedId(n.id)}
                >
                  <span style={{ fontWeight: 600 }}>{n.title}</span>
                  <span className="stat-sub">
                    {LEARNING_CATEGORY_LABELS[n.category]} | {n.linkedJournalIds.length} jurnal
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="panel">
            {selected ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="panel-header" style={{ marginBottom: 0 }}>
                  <span className="badge badge-neutral">
                    {LEARNING_CATEGORY_LABELS[selected.category]}
                  </span>
                  <button
                    type="button"
                    className="btn btn-sm btn-danger"
                    onClick={() => {
                      onDeleteNote(selected.id);
                      setSelectedId(null);
                    }}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                    <span>Hapus</span>
                  </button>
                </div>

                <label className="field">
                  <span className="field-label">Judul Catatan</span>
                  <input
                    className="input"
                    value={selected.title}
                    onChange={(e) =>
                      onSaveNote({
                        ...selected,
                        title: e.target.value,
                        updatedAt: new Date().toISOString()
                      })
                    }
                  />
                </label>

                <label className="field">
                  <span className="field-label">Kategori</span>
                  <select
                    className="select"
                    value={selected.category}
                    onChange={(e) =>
                      onSaveNote({
                        ...selected,
                        category: e.target.value as LearningCategory,
                        updatedAt: new Date().toISOString()
                      })
                    }
                  >
                    {Object.entries(LEARNING_CATEGORY_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="field">
                  <span className="field-label">Isi Catatan & Sintesis</span>
                  <textarea
                    className="textarea"
                    style={{ minHeight: 200 }}
                    value={selected.content}
                    onChange={(e) =>
                      onSaveNote({
                        ...selected,
                        content: e.target.value,
                        updatedAt: new Date().toISOString()
                      })
                    }
                    placeholder="Tulis pemahamanmu, perbandingan metode antar jurnal, atau hipotesis untuk proposal riset LPDP..."
                  />
                </label>

                <div className="field">
                  <span className="field-label">Tautkan ke Jurnal</span>
                  {journals.length === 0 ? (
                    <span className="stat-sub">Belum ada jurnal untuk ditautkan.</span>
                  ) : (
                    <div className="chip-list">
                      {journals.map((j) => {
                        const isLinked = selected.linkedJournalIds.includes(j.id);
                        return (
                          <button
                            key={j.id}
                            type="button"
                            className={`chip-toggle ${isLinked ? 'selected' : ''}`}
                            onClick={() => toggleLinkedJournal(selected, j.id)}
                          >
                            {j.title.slice(0, 46)}
                            {j.title.length > 46 ? '...' : ''}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <p className="stat-sub">Pilih catatan di sebelah kiri untuk melihat atau mengedit.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
