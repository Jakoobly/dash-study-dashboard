import { useState } from 'react';
import { useStudyData } from '../../context/StudyDataContext';

export function StudyDataReset() {
  const { resetData } = useStudyData();
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  function confirmReset() {
    if (!resetData()) {
      setError(
        'Der Browser konnte den Speicher nicht vollständig löschen. Deine aktuell geladenen Daten bleiben erhalten; sichere sie über den Export und prüfe die Browser-Speichereinstellungen.',
      );
      return;
    }
    setConfirming(false);
    setError('');
    setMessage('Daten zurückgesetzt. Standarddaten und Standardannahmen wurden geladen.');
  }
  return (
    <section className="data-management-section" aria-label="Daten zurücksetzen">
      <h3>Daten zurücksetzen</h3>
      <p className="footnote">
        Gespeicherte Studiendaten und Szenarioannahmen dieser App entfernen und die Standarddaten
        laden. Erstelle vorher bei Bedarf ein JSON-Backup.
      </p>
      {confirming ? (
        <div className="import-preview" role="group" aria-label="Datenreset bestätigen">
          <p>
            Dein gespeichertes Studienprofil, deine Leistungen und deine Notenannahmen werden
            zurückgesetzt. Möchtest du fortfahren?
          </p>
          <div className="data-actions">
            <button className="secondary-button" onClick={confirmReset}>
              Ja, Daten zurücksetzen
            </button>
            <button
              className="secondary-button"
              onClick={() => {
                setConfirming(false);
                setError('');
              }}
            >
              Abbrechen
            </button>
          </div>
        </div>
      ) : (
        <div className="data-actions">
          <button
            className="secondary-button"
            onClick={() => {
              setConfirming(true);
              setMessage('');
            }}
          >
            Daten zurücksetzen
          </button>
        </div>
      )}
      {message && (
        <p role="status" className="footnote">
          {message}
        </p>
      )}
      {error && (
        <p role="alert" className="footnote">
          {error}
        </p>
      )}
    </section>
  );
}
