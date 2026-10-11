import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { StudyDataProvider } from './context/StudyDataContext';
import { PwaStatus } from './components/layout/PwaStatus';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StudyDataProvider>
      <App />
    </StudyDataProvider>
    <PwaStatus />
  </StrictMode>,
);
