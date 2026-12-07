import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { Milestone, MilestoneCategory } from '../../shared/types';
import { MILESTONE_CATEGORY_LABELS } from '../utils/labels';

interface MilestonesViewProps {
  milestones: Milestone[];
  onSaveMilestone: (milestone: Milestone) => void;
  onDeleteMilestone: (id: string) => void;
}

export function MilestonesView({
  milestones,
  onSaveMilestone,
  onDeleteMilestone
}: MilestonesViewProps) {
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const filtered = milestones.filter(
    (m) => categoryFilter === 'all' || m.category === categoryFilter
  );

  const handleAdd = () => {
    onSaveMilestone({
      id: `ms-${Date.now()}`,
      category: categoryFilter === 'all' ? 'lpdp' : (categoryFilter as MilestoneCategory),
      title: 'Target Baru',
      dueDate: '',
      completed: false,
      notes: ''
    });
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
            aria-label="Filter kategori target"
          >
            <option value="all">Semua Kategori</option>
            {Object.entries(MILESTONE_CATEGORY_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
        <button type="button" className="btn btn-primary" onClick={handleAdd}>
          <Plus size={15} aria-hidden="true" />
          <span>Tambah Target</span>
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-box">
          <h2 className="empty-title">Belum Ada Target LPDP & Kampus</h2>
          <p className="empty-desc">
            Catat tenggat IELTS/TOEFL, draf Research Proposal, pengiriman LoA Jepang/Skotlandia,
            dan jadwal seleksi LPDP.
          </p>
          <button type="button" className="btn btn-primary" onClick={handleAdd}>
            <Plus size={15} aria-hidden="true" />
            <span>Tambah Target Pertama</span>
          </button>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ width: 42 }}>Selesai</th>
                <th>Target / Milestone</th>
                <th>Kategori</th>
                <th>Tenggat</th>
                <th>Catatan</th>
                <th style={{ width: 52 }}>Hapus</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((ms) => (
                <tr key={ms.id}>
                  <td>
                    <input
                      type="checkbox"
                      checked={ms.completed}
                      onChange={(e) =>
                        onSaveMilestone({ ...ms, completed: e.target.checked })
                      }
                      aria-label={`Tandai selesai ${ms.title}`}
                    />
                  </td>
                  <td>
                    <input
                      className="input"
                      value={ms.title}
                      onChange={(e) => onSaveMilestone({ ...ms, title: e.target.value })}
                    />
                  </td>
                  <td>
                    <select
                      className="select"
                      value={ms.category}
                      onChange={(e) =>
                        onSaveMilestone({
                          ...ms,
                          category: e.target.value as MilestoneCategory
                        })
                      }
                    >
                      {Object.entries(MILESTONE_CATEGORY_LABELS).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <input
                      type="date"
                      className="input mono"
                      value={ms.dueDate || ''}
                      onChange={(e) =>
                        onSaveMilestone({ ...ms, dueDate: e.target.value || undefined })
                      }
                    />
                  </td>
                  <td>
                    <input
                      className="input"
                      value={ms.notes}
                      placeholder="Catatan syarat..."
                      onChange={(e) => onSaveMilestone({ ...ms, notes: e.target.value })}
                    />
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-sm btn-danger"
                      onClick={() => onDeleteMilestone(ms.id)}
                      aria-label={`Hapus ${ms.title}`}
                    >
                      <Trash2 size={14} aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
