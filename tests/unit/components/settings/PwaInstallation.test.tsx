// @vitest-environment jsdom
import { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { PwaInstallProvider } from '../../../../src/context/PwaInstallContext';
import { PwaStatus } from '../../../../src/components/layout/PwaStatus';
import { PwaInstallation } from '../../../../src/components/settings/PwaInstallation';

const registrationState = vi.hoisted(() => ({ offline: false, refresh: false }));
vi.mock('virtual:pwa-register/react', () => ({
  useRegisterSW: () => ({
    offlineReady: useState(registrationState.offline),
    needRefresh: useState(registrationState.refresh),
    updateServiceWorker: vi.fn(),
  }),
}));
let container: HTMLDivElement;
let root: Root;
beforeEach(() => {
  registrationState.offline = false;
  registrationState.refresh = false;
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches: false }));
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
async function render() {
  await act(async () =>
    root.render(
      <PwaInstallProvider>
        <PwaStatus />
        <PwaInstallation />
      </PwaInstallProvider>,
    ),
  );
}
async function offer(
  choice: Promise<{ outcome: 'accepted' | 'dismissed' }> = Promise.resolve({ outcome: 'accepted' }),
  prompt = vi.fn().mockResolvedValue(undefined),
) {
  const event = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
    prompt,
    userChoice: choice,
  });
  await act(async () => {
    window.dispatchEvent(event);
  });
  return { event, prompt };
}
function buttons(name: string) {
  return [...container.querySelectorAll('button')].filter((el) => el.textContent === name);
}
async function click(name: string) {
  const button = buttons(name)[0];
  if (!button) throw new Error('Button fehlt: ' + name);
  await act(async () => button.click());
}

it('zeigt ohne Browserangebot eine Anleitung und keinen wirkungslosen Installationsbutton', async () => {
  await render();
  expect(container.querySelector('.pwa-status')).toBeNull();
  expect(buttons('App installieren')).toHaveLength(0);
  expect(container.textContent).toContain('Browsermenü');
});
it('unterdrückt nach dem Schließen eines Offline-Hinweises kein späteres Installationsangebot', async () => {
  registrationState.offline = true;
  await render();
  await click('Schließen');
  await offer();
  expect(buttons('Installieren')).toHaveLength(1);
});
it('gibt einem App-Update Vorrang und erhält die Installation in Einstellungen', async () => {
  registrationState.refresh = true;
  await render();
  const { prompt } = await offer();
  expect(buttons('Jetzt aktualisieren')).toHaveLength(1);
  expect(buttons('Installieren')).toHaveLength(0);
  await click('Später');
  expect(container.querySelector('.pwa-status')).toBeNull();
  expect(buttons('App installieren')).toHaveLength(1);
  expect(prompt).not.toHaveBeenCalled();
});
it('bietet die Installation an und öffnet den nativen Dialog erst nach Klick', async () => {
  await render();
  const { event, prompt } = await offer();
  expect(event.defaultPrevented).toBe(true);
  expect(container.querySelector('.pwa-status')?.textContent).toContain(
    'Studyly als App installieren',
  );
  expect(prompt).not.toHaveBeenCalled();
  await click('Installieren');
  expect(prompt).toHaveBeenCalledOnce();
  expect(container.querySelector('.pwa-status')).toBeNull();
  expect(buttons('App installieren')).toHaveLength(0);
});
it('schließt die Einladung für die Sitzung und lässt Installation in Einstellungen zu', async () => {
  await render();
  const { prompt } = await offer();
  await click('Später');
  expect(container.querySelector('.pwa-status')).toBeNull();
  expect(prompt).not.toHaveBeenCalled();
  await offer();
  expect(container.querySelector('.pwa-status')).toBeNull();
  await click('App installieren');
  expect(buttons('App installieren')).toHaveLength(0);
});
it('behandelt einen nativen Abbruch ohne Fehler und verwendet das Ereignis nur einmal', async () => {
  await render();
  const { prompt } = await offer(Promise.resolve({ outcome: 'dismissed' }));
  await click('App installieren');
  expect(prompt).toHaveBeenCalledOnce();
  expect(container.querySelector('[role="alert"]')).toBeNull();
  expect(container.textContent).toContain('Browsermenü');
  expect(buttons('Installieren')).toHaveLength(0);
});
it('blockiert parallele Aufrufe und zeigt während des Browserdialogs den laufenden Zustand', async () => {
  await render();
  let resolveChoice: (value: { outcome: 'dismissed' }) => void = () => {};
  const choice = new Promise<{ outcome: 'dismissed' }>((resolve) => {
    resolveChoice = resolve;
  });
  const { prompt } = await offer(choice);
  const [popup] = buttons('Installieren');
  const [settings] = buttons('App installieren');
  await act(async () => {
    popup.click();
    settings.click();
  });
  expect(prompt).toHaveBeenCalledOnce();
  expect(buttons('Installation läuft …').every((button) => button.disabled)).toBe(true);
  await act(async () => {
    resolveChoice({ outcome: 'dismissed' });
  });
  expect(buttons('Installation läuft …')).toHaveLength(0);
});
it('meldet Fehler, verwirft das verbrauchte Ereignis und kann ein neues Angebot verwenden', async () => {
  await render();
  const prompt = vi.fn().mockRejectedValue(new Error('Blocked'));
  await offer(Promise.resolve({ outcome: 'dismissed' }), prompt);
  await click('Installieren');
  expect(container.querySelector('.pwa-status [role="alert"]')?.textContent).toContain('Browser');
  expect(buttons('Installieren')).toHaveLength(0);
  await click('Schließen');
  expect(container.querySelector('.pwa-status')).toBeNull();
  const next = await offer();
  await click('App installieren');
  expect(next.prompt).toHaveBeenCalledOnce();
});
it('entfernt das Angebot bei erfolgreicher Installation und ignoriert weitere Angebote', async () => {
  await render();
  await offer();
  await act(async () => {
    window.dispatchEvent(new Event('appinstalled'));
  });
  expect(container.querySelector('.pwa-status')).toBeNull();
  expect(container.textContent).toContain('bereits als App');
  await offer();
  expect(buttons('Installieren')).toHaveLength(0);
});
it('zeigt im Standalone-Modus keine Einladung', async () => {
  vi.mocked(window.matchMedia).mockReturnValue({ matches: true } as MediaQueryList);
  await render();
  const { prompt } = await offer();
  expect(container.querySelector('.pwa-status')).toBeNull();
  expect(container.textContent).toContain('bereits als App');
  expect(prompt).not.toHaveBeenCalled();
});
it('entfernt Ereignis-Listener beim Unmount und verarbeitet keine verspätete Auswahl', async () => {
  const remove = vi.spyOn(window, 'removeEventListener');
  await render();
  let resolveChoice: (value: { outcome: 'dismissed' }) => void = () => {};
  const choice = new Promise<{ outcome: 'dismissed' }>((resolve) => {
    resolveChoice = resolve;
  });
  await offer(choice);
  await click('Installieren');
  await act(async () => root.unmount());
  root = createRoot(container);
  expect(remove).toHaveBeenCalledWith('beforeinstallprompt', expect.any(Function));
  expect(remove).toHaveBeenCalledWith('appinstalled', expect.any(Function));
  await act(async () => {
    resolveChoice({ outcome: 'dismissed' });
  });
  expect(container.textContent).toBe('');
});
