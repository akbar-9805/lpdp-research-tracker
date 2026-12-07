import {
  BookOpen,
  CheckSquare,
  Download,
  GraduationCap,
  LayoutDashboard,
  Mail,
  Moon,
  NotebookPen,
  Sun,
  Table2
} from 'lucide-react';

export type NavSection =
  | 'overview'
  | 'journals'
  | 'learning'
  | 'matrix'
  | 'professors'
  | 'emails'
  | 'milestones';

interface SidebarProps {
  active: NavSection;
  onSelect: (section: NavSection) => void;
  journalCount: number;
  targetJournalCount: number;
  followUpCount: number;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onExportMarkdown: () => void;
}

export function Sidebar({
  active,
  onSelect,
  journalCount,
  targetJournalCount,
  followUpCount,
  theme,
  onToggleTheme,
  onExportMarkdown
}: SidebarProps) {
  const navItems: Array<{
    id: NavSection;
    label: string;
    icon: typeof LayoutDashboard;
    badge?: string;
  }> = [
    { id: 'overview', label: 'Ringkasan', icon: LayoutDashboard },
    {
      id: 'journals',
      label: 'Jurnal & Catatan',
      icon: BookOpen,
      badge: `${journalCount}/${targetJournalCount}`
    },
    { id: 'learning', label: 'Catatan Belajar', icon: NotebookPen },
    { id: 'matrix', label: 'Matriks Literatur', icon: Table2 },
    { id: 'professors', label: 'Profesor & Lab', icon: GraduationCap },
    {
      id: 'emails',
      label: 'Email & Riwayat',
      icon: Mail,
      badge: followUpCount > 0 ? String(followUpCount) : undefined
    },
    { id: 'milestones', label: 'Target LPDP', icon: CheckSquare }
  ];

  return (
    <aside className="sidebar" aria-label="Navigasi utama">
      <div>
        <div className="brand-block">
          <p className="brand-title">Pelacak Riset LPDP</p>
          <p className="brand-subtitle">S2 Manufaktur: Jepang & Skotlandia</p>
        </div>

        <nav className="nav-list">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = active === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => onSelect(item.id)}
                aria-current={isActive ? 'page' : undefined}
              >
                <span className="nav-item-left">
                  <Icon size={16} aria-hidden="true" />
                  <span>{item.label}</span>
                </span>
                {item.badge ? <span className="nav-counter">{item.badge}</span> : null}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="sidebar-footer">
        <button type="button" className="btn btn-sm" onClick={onExportMarkdown}>
          <Download size={14} aria-hidden="true" />
          <span>Ekspor Ringkasan (.md)</span>
        </button>
        <button type="button" className="btn btn-sm" onClick={onToggleTheme}>
          {theme === 'light' ? (
            <>
              <Moon size={14} aria-hidden="true" />
              <span>Mode Gelap</span>
            </>
          ) : (
            <>
              <Sun size={14} aria-hidden="true" />
              <span>Mode Terang</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
