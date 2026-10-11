import { ChevronDown, Menu, Search, X } from 'lucide-react';
import { useState } from 'react';
import { useStudyData } from '../../context/StudyDataContext';
import type { PageId } from '../../types/study';

export const pageMeta: Record<PageId, { title: string; description: string }> = {
  overview: {
    title: 'Study Dashboard',
    description: 'Dein Studium. Dein Fortschritt. Alles auf einen Blick.',
  },
  modules: {
    title: 'Module',
    description: 'Alle Leistungen auf einen Blick. Dein Überblick über ECTS und Noten.',
  },
  semesters: {
    title: 'Semester',
    description: 'Vergleiche deinen Fortschritt und deine Leistungen über die Semester.',
  },
  forecast: {
    title: 'Forecast',
    description: 'Simuliere zukünftige Noten und berechne deinen möglichen Abschlussschnitt.',
  },
  settings: {
    title: 'Einstellungen',
    description: 'Verwalte deine lokalen Studiendaten und sichere deinen Fortschritt.',
  },
};

export function Header({
  page,
  search,
  setSearch,
  showProfile,
  openMenu,
}: {
  page: PageId;
  search: string;
  setSearch: (value: string) => void;
  showProfile: () => void;
  openMenu: () => void;
}) {
  const {
    data: { studyConfig },
  } = useStudyData();
  const [searchOpen, setSearchOpen] = useState(false);
  return (
    <header className="page-header">
      <div className="page-title">
        <button
          className="mobile-menu icon-button"
          onClick={openMenu}
          aria-label="Navigation öffnen"
        >
          <Menu size={23} />
        </button>
        <div>
          <h1>{pageMeta[page].title}</h1>
          <p>{pageMeta[page].description}</p>
        </div>
      </div>
      <div className="header-tools">
        <div className={`global-search ${searchOpen ? 'expanded' : ''}`}>
          <Search size={18} />
          <input
            aria-label="Module durchsuchen"
            placeholder="Module durchsuchen …"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          {search && (
            <button
              className="icon-button"
              onClick={() => setSearch('')}
              aria-label="Suche löschen"
            >
              <X size={14} />
            </button>
          )}
        </div>
        <button
          className="mobile-search icon-button"
          onClick={() => setSearchOpen(!searchOpen)}
          aria-label="Suche öffnen"
        >
          <Search size={20} />
        </button>
        <button
          className="profile-button"
          onClick={showProfile}
          aria-label={`Studienprofil von ${studyConfig.studentName} anzeigen`}
        >
          <span className="avatar">{studyConfig.studentName.slice(0, 1)}</span>
          <span className="profile-copy">
            <strong>{studyConfig.studentName}</strong>
            <small>
              {studyConfig.degreeName} ({studyConfig.degreeType})
            </small>
          </span>
          <ChevronDown size={16} />
        </button>
      </div>
    </header>
  );
}
