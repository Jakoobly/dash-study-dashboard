import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

function isStandalone() {
  return (
    typeof window !== 'undefined' &&
    (window.matchMedia?.('(display-mode: standalone)').matches === true ||
      ('standalone' in navigator && navigator.standalone === true))
  );
}

const PwaInstallContext = createContext({
  available: false,
  installed: false,
  dismissed: false,
  pending: false,
  error: '',
  install: async () => {},
  dismiss: () => {},
});

export function PwaInstallProvider({ children }: { children: ReactNode }) {
  const [available, setAvailable] = useState(false);
  const [installed, setInstalled] = useState(isStandalone);
  const [dismissed, setDismissed] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const prompt = useRef<InstallPromptEvent | null>(null);
  const busy = useRef(false);
  const active = useRef(false);
  const installedRef = useRef(installed);
  useEffect(() => {
    active.current = true;
    const offered = (event: Event) => {
      if (
        installedRef.current ||
        isStandalone() ||
        busy.current ||
        typeof (event as InstallPromptEvent).prompt !== 'function'
      )
        return;
      event.preventDefault();
      prompt.current = event as InstallPromptEvent;
      setAvailable(true);
      setError('');
    };
    const completed = () => {
      installedRef.current = true;
      prompt.current = null;
      setAvailable(false);
      setInstalled(true);
      setError('');
    };
    window.addEventListener('beforeinstallprompt', offered);
    window.addEventListener('appinstalled', completed);
    return () => {
      active.current = false;
      prompt.current = null;
      window.removeEventListener('beforeinstallprompt', offered);
      window.removeEventListener('appinstalled', completed);
    };
  }, []);
  async function install() {
    const event = prompt.current;
    if (!event || busy.current) return;
    prompt.current = null;
    busy.current = true;
    setPending(true);
    setError('');
    try {
      await event.prompt();
      await event.userChoice;
    } catch {
      if (active.current && !installedRef.current)
        setError(
          'Die Installation konnte nicht gestartet werden. Versuche es über das Installationsmenü deines Browsers.',
        );
    } finally {
      busy.current = false;
      if (active.current) {
        setPending(false);
        setAvailable(false);
      }
    }
  }
  return (
    <PwaInstallContext.Provider
      value={{
        available,
        installed,
        dismissed,
        pending,
        error,
        install,
        dismiss: () => {
          setDismissed(true);
          setError('');
        },
      }}
    >
      {children}
    </PwaInstallContext.Provider>
  );
}

export const usePwaInstall = () => useContext(PwaInstallContext);
