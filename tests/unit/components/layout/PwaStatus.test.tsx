// @vitest-environment jsdom
import { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { PwaStatus } from '../../../../src/components/layout/PwaStatus';

vi.mock('virtual:pwa-register/react', () => ({ useRegisterSW: vi.fn() }));
let root: Root;
let container: HTMLDivElement;
const update = vi.fn<() => Promise<void>>();
async function render(offline = false, refresh = false) {
  vi.mocked(useRegisterSW).mockImplementation(() => ({
    offlineReady: useState(offline),
    needRefresh: useState(refresh),
    updateServiceWorker: update,
  }));
  await act(async () => root.render(<PwaStatus />));
}
async function click(text: string) {
  const button = [...container.querySelectorAll('button')].find(
    (element) => element.textContent === text,
  );
  if (!button) throw new Error('Button fehlt');
  await act(async () => button.click());
}
beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.clearAllMocks();
  update.mockResolvedValue(undefined);
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('PWA-Status und Aktualisierung', () => {
  it('zeigt vor erfolgreicher Registrierung keinen falschen Offline-Hinweis', async () => {
    await render();
    expect(container.textContent).toBe('');
  });
  it('zeigt Offline-Bereitschaft und lässt den Hinweis schließen', async () => {
    await render(true);
    expect(container.textContent).toContain('jetzt offline verfügbar');
    await click('Schließen');
    expect(container.textContent).toBe('');
    expect(update).not.toHaveBeenCalled();
  });
  it('aktiviert eine neue Version erst durch die Aktualisieren-Auswahl', async () => {
    await render(true, true);
    expect(container.textContent).toContain('neue Version');
    expect(update).not.toHaveBeenCalled();
    await click('Jetzt aktualisieren');
    expect(update).toHaveBeenCalledWith(true);
  });
  it('behält bei Später den aktuellen Stand ohne erzwungenes Update', async () => {
    await render(false, true);
    await click('Später');
    expect(container.textContent).toBe('');
    expect(update).not.toHaveBeenCalled();
  });
  it('zeigt Registrierungsfehler ohne die übrige App zu blockieren', async () => {
    await render();
    const options = vi.mocked(useRegisterSW).mock.calls[0][0];
    await act(async () => options?.onRegisterError?.(new Error('Blocked')));
    expect(container.querySelector('[role="alert"]')?.textContent).toContain('nicht aktiviert');
    await click('Schließen');
    expect(container.textContent).toBe('');
  });
  it('meldet fehlgeschlagene Updates und erlaubt einen erneuten Versuch', async () => {
    update.mockRejectedValueOnce(new Error('Offline'));
    await render(false, true);
    await click('Jetzt aktualisieren');
    expect(container.querySelector('[role="alert"]')?.textContent).toContain('fehlgeschlagen');
    await click('Jetzt aktualisieren');
    expect(update).toHaveBeenCalledTimes(2);
    expect(container.querySelector('[role="alert"]')).toBeNull();
  });
  it('prüft neue Builds regelmäßig und nach Rückkehr der Verbindung, mit Cleanup', async () => {
    vi.useFakeTimers();
    await render();
    const check = vi.fn().mockResolvedValue(undefined);
    const options = vi.mocked(useRegisterSW).mock.calls[0][0];
    await act(async () =>
      options?.onRegisteredSW?.('/sw.js', {
        update: check,
      } as unknown as ServiceWorkerRegistration),
    );
    await act(async () => {
      vi.advanceTimersByTime(60 * 60 * 1000);
    });
    expect(check).toHaveBeenCalledTimes(1);
    await act(async () => window.dispatchEvent(new Event('online')));
    expect(check).toHaveBeenCalledTimes(2);
    await act(async () => root.unmount());
    root = createRoot(container);
    vi.advanceTimersByTime(60 * 60 * 1000);
    window.dispatchEvent(new Event('online'));
    expect(check).toHaveBeenCalledTimes(2);
  });
});
