import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { StudyDataProvider } from './context/StudyDataContext';
import { PwaStatus } from './components/layout/PwaStatus';
import { PwaInstallProvider } from './context/PwaInstallContext';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PwaInstallProvider>
      <StudyDataProvider>
        <App />
      </StudyDataProvider>
      <PwaStatus />
    </PwaInstallProvider>
  </StrictMode>,
);
