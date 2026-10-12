import { useStudyData } from '../../context/StudyDataContext';

export function StudyDataFileSave() {
  const { file } = useStudyData();
  return (
    <section className="data-management-section" aria-label="JSON-Datei speichern">
      <h3>JSON-Datei speichern</h3>
      <p className="footnote">
        Wähle eine neue oder vorhandene JSON-Datei. Jeder weitere Klick aktualisiert dieselbe Datei
        mit dem aktuellen Studienprofil und deinen Leistungen. Es wird nur auf deinen Klick
        gespeichert.
      </p>
      {file.supported ? (
        <>
          <div className="data-actions">
            <button
              className="secondary-button"
              disabled={file.saving}
              onClick={() => void file.saveFile()}
            >
              {file.saving ? 'Datei wird gespeichert …' : 'JSON-Datei speichern'}
            </button>
            {file.name && (
              <button
                className="text-button"
                disabled={file.saving}
                onClick={() => void file.saveFile(true)}
              >
                Andere JSON-Datei wählen
              </button>
            )}
          </div>
          {file.name && (
            <p className="footnote">
              Zieldatei: {file.name} ·{' '}
              {file.hasChanges
                ? 'Änderungen noch nicht in dieser Datei gespeichert.'
                : 'Aktueller Stand in dieser Datei gespeichert.'}
            </p>
          )}
        </>
      ) : (
        <p className="footnote">
          Dieser Browser unterstützt das direkte Dateispeichern nicht. Nutze „Studiendaten
          exportieren“ als Download oder öffne die App in Edge oder Chrome.
        </p>
      )}
      <p className="footnote">
        Beim ersten Speichern kann eine vorhandene Datei ersetzt werden. Nach dem Neuladen wählst du
        die Datei erneut. Zwischenzeitliche Dateiänderungen verhindern weitere Überschreibungen;
        importiere sie zuerst.
      </p>
      {file.message && (
        <p className="footnote" role="status">
          {file.message}
        </p>
      )}
      {file.error && (
        <p className="import-errors" role="alert">
          {file.error}
        </p>
      )}
    </section>
  );
}
