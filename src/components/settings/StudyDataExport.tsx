import { useState } from 'react';
import { useStudyData } from '../../context/StudyDataContext';
import { downloadStudyData } from '../../utils/studyDataExport';

export function StudyDataExport() {
  const { data } = useStudyData();
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  function exportData() {
    setError('');
    setMessage('');
    try {
      const fileName = downloadStudyData(data);
      setMessage(`Download gestartet: ${fileName}`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Der Export konnte nicht erstellt werden.');
    }
  }
  return (
    <section className="data-management-section" aria-label="Studiendaten exportieren">
      <h3>Studiendaten exportieren</h3>
      <p className="footnote">
        Sichere dein aktuelles Studienprofil und deine Leistungen als JSON-Datei. Du kannst das
        Backup später wieder importieren. Manuelle Notenannahmen werden separat im Browser
        gespeichert.
      </p>
      <div className="data-actions">
        <button className="secondary-button" onClick={exportData}>
          Studiendaten exportieren
        </button>
      </div>
      {message && (
        <p className="footnote" role="status">
          {message}
        </p>
      )}
      {error && (
        <p className="footnote" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
