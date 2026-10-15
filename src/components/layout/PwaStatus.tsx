import { useEffect, useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { usePwaInstall } from '../../context/PwaInstallContext';

export function PwaStatus() {
  const installation = usePwaInstall();
  const offerInstall = installation.available && !installation.dismissed && !installation.installed;
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState(false);
  const [registration, setRegistration] = useState<ServiceWorkerRegistration>();
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW: (_url, next) => setRegistration(next),
    onRegisterError: () =>
      setError(
        'Offline-Nutzung konnte nicht aktiviert werden. Das Dashboard bleibt online nutzbar.',
      ),
  });
  useEffect(() => {
    if (!registration) return;
    const check = () => {
      if (navigator.onLine) void registration.update().catch(() => {});
    };
    const interval = window.setInterval(check, 60 * 60 * 1000);
    window.addEventListener('online', check);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('online', check);
    };
  }, [registration]);
  async function update() {
    setUpdating(true);
    setError('');
    try {
      await updateServiceWorker(true);
    } catch {
      setError('Aktualisierung fehlgeschlagen. Bitte versuche es erneut, sobald du online bist.');
    } finally {
      setUpdating(false);
    }
  }
  function dismiss() {
    if (offerInstall || installation.error) installation.dismiss();
    setOfflineReady(false);
    setNeedRefresh(false);
    setError('');
  }
  if (!offlineReady && !needRefresh && !error && !offerInstall && !installation.error) return null;
  return (
    <aside className="pwa-status" aria-label="App-Status">
      {(offlineReady || needRefresh || error) && (
        <p role="status">
          {needRefresh
            ? 'Eine neue Version von Studyly ist verfügbar.'
            : offlineReady
              ? 'Studyly ist jetzt offline verfügbar.'
              : 'Offline-Status'}
        </p>
      )}
      {offerInstall && (
        <>
          <p role="status">Studyly als App installieren</p>
          <p className="footnote">Eigenes Fenster und schneller Zugriff auf dein Dashboard.</p>
        </>
      )}
      {installation.error && (
        <p className="footnote" role="alert">
          {installation.error}
        </p>
      )}
      {error && (
        <p className="footnote" role="alert">
          {error}
        </p>
      )}
      <div className="data-actions">
        {offerInstall && !needRefresh && (
          <button
            className="secondary-button primary-button"
            disabled={installation.pending}
            onClick={() => void installation.install()}
          >
            {installation.pending ? 'Installation läuft …' : 'Installieren'}
          </button>
        )}
        {needRefresh && (
          <button className="secondary-button" disabled={updating} onClick={() => void update()}>
            {updating ? 'Aktualisieren …' : 'Jetzt aktualisieren'}
          </button>
        )}
        <button className="secondary-button" onClick={dismiss}>
          {needRefresh || (offerInstall && !offlineReady) ? 'Später' : 'Schließen'}
        </button>
      </div>
    </aside>
  );
}
