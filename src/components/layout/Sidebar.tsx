import {
  BookOpen,
  CalendarDays,
  ChartNoAxesColumnIncreasing,
  House,
  Settings,
  X,
} from 'lucide-react';
import type { PageId } from '../../types/study';

const links = [
  { id: 'overview', label: 'Overview', icon: House },
  { id: 'modules', label: 'Module', icon: BookOpen },
  { id: 'semesters', label: 'Semester', icon: CalendarDays },
  { id: 'forecast', label: 'Forecast', icon: ChartNoAxesColumnIncreasing },
] as const;

export function Sidebar({
  page,
  navigate,
  open,
  close,
}: {
  page: PageId;
  navigate: (page: PageId) => void;
  open: boolean;
  close: () => void;
}) {
  return (
    <>
      <button
        className={`sidebar-backdrop ${open ? 'visible' : ''}`}
        onClick={close}
        aria-label="Navigation schließen"
        tabIndex={open ? 0 : -1}
      />
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <a
          href="#overview"
          className="brand"
          aria-label="Dash – Overview"
          onClick={() => {
            navigate('overview');
            close();
          }}
        >
          <img src="/favicon.svg" width="36" height="36" alt="" />
          <span>DASH</span>
        </a>
        <button
          className="mobile-close icon-button"
          onClick={close}
          aria-label="Navigation schließen"
        >
          <X size={20} />
        </button>
        <nav aria-label="Hauptnavigation">
          {links.map(({ id, label, icon: Icon }) => (
            <a
              href={`#${id}`}
              className={`nav-link ${page === id ? 'active' : ''}`}
              aria-current={page === id ? 'page' : undefined}
              key={id}
              onClick={() => {
                navigate(id);
                close();
              }}
            >
              <Icon size={22} strokeWidth={1.7} />
              <span>{label}</span>
            </a>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <button
            className={page === 'settings' ? 'active' : ''}
            aria-current={page === 'settings' ? 'page' : undefined}
            onClick={() => {
              navigate('settings');
              close();
            }}
          >
            <Settings size={21} />
            <span>Einstellungen</span>
          </button>
          <span className="local-label">
            <i />
            Lokal. Persönlich. Dein Studium.
          </span>
        </div>
      </aside>
    </>
  );
}
