import { usePwaInstall } from '../../context/PwaInstallContext';

export function PwaInstallation() {
  const { available, installed, pending, error, install } = usePwaInstall();
  return (
    <section aria-label="App-Installation">
      <p>
        {installed
          ? 'Studyly wird bereits als App verwendet.'
          : 'Installiere Studyly für ein eigenes App-Fenster und schnellen Zugriff.'}
      </p>
      {!installed &&
        (available ? (
          <div className="data-actions">
            <button className="secondary-button" disabled={pending} onClick={() => void install()}>
              {pending ? 'Installation läuft …' : 'App installieren'}
            </button>
          </div>
        ) : (
          <p className="footnote">
            Öffne das Browsermenü und wähle „App installieren“ oder „Zum Home-Bildschirm“. Auf
            Apple-Geräten findest du die Aktion je nach Browser im Teilen- oder Ablagemenü. Falls
            die App bereits installiert ist, kannst du sie über ihr App-Symbol öffnen. Ein direkter
            Installationsbutton erscheint, sobald dein Browser die Installation anbietet.
          </p>
        ))}
      {!installed && (
        <p className="footnote">
          Die Installation hängt von deinem Browser und Gerät ab. Deine Studiendaten bleiben lokal;
          sichere sie vor einem Browserwechsel als JSON.
        </p>
      )}
      {error && (
        <p role="alert" className="import-errors">
          {error}
        </p>
      )}
    </section>
  );
}
