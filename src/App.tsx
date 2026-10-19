import { useEffect, useState } from 'react';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { ProfileDialog } from './components/layout/ProfileDialog';
import { OverviewPage } from './pages/OverviewPage';
import { ModulesPage } from './pages/ModulesPage';
import { SemestersPage } from './pages/SemestersPage';
import { ForecastPage } from './pages/ForecastPage';
import { useForecast } from './hooks/useForecast';
import type { PageId } from './types/study';
import { DataCoverageNotice } from './components/cards/DataCoverageNotice';
import { StudyDataStorageNotice } from './components/settings/StudyDataStorageNotice';
import { SettingsPage } from './pages/SettingsPage';
import { WelcomeToast } from './components/layout/WelcomeToast';

function pageFromHash(): PageId {
  const hash = window.location.hash.slice(1);
  return hash === 'modules' || hash === 'semesters' || hash === 'forecast' || hash === 'settings'
    ? hash
    : 'overview';
}
export default function App() {
  const [page, setPage] = useState<PageId>(pageFromHash);
  const [search, setSearch] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const forecast = useForecast();
  useEffect(() => {
    const update = () => setPage(pageFromHash());
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);
  function navigate(page: PageId) {
    window.location.hash = page;
    setPage(page);
    window.scrollTo({ top: 0 });
  }
  function globalSearch(value: string) {
    setSearch(value);
    if (value) navigate('modules');
  }
  return (
    <>
      <a
        href="#main-content"
        className="skip-link"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById('main-content')?.focus();
        }}
      >
        Zum Inhalt springen
      </a>
      <Sidebar page={page} navigate={navigate} open={menuOpen} close={() => setMenuOpen(false)} />
      <main id="main-content" className="main-content" tabIndex={-1}>
        <Header
          page={page}
          search={search}
          setSearch={globalSearch}
          showProfile={() => setProfileOpen(true)}
          openMenu={() => setMenuOpen(true)}
        />
        <DataCoverageNotice />
        <StudyDataStorageNotice onlyProblems />
        {page === 'overview' && <OverviewPage forecast={forecast} navigate={navigate} />}
        {page === 'modules' && <ModulesPage search={search} setSearch={setSearch} />}
        {page === 'semesters' && <SemestersPage />}
        {page === 'forecast' && <ForecastPage forecast={forecast} />}
        {page === 'settings' && <SettingsPage />}
        <footer className="app-footer">
          <span>
            DASH <i /> Dein persönlicher Studienüberblick
          </span>
          <span>Deine Leistungsdaten · lokal auf deinem Rechner</span>
        </footer>
      </main>
      <ProfileDialog open={profileOpen} close={() => setProfileOpen(false)} />
      <WelcomeToast />
    </>
  );
}
