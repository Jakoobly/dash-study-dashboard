// @vitest-environment jsdom
import { act, StrictMode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WelcomeToast } from '../../../../src/components/layout/WelcomeToast';
import { StudyDataProvider } from '../../../../src/context/StudyDataContext';
import { createTestStudyData } from '../../../fixtures/studyFixtures';

let root: Root;
let container: HTMLDivElement;

async function render(name = 'Testperson') {
  const data = createTestStudyData();
  data.studyConfig.studentName = name;
  await act(async () => {
    root.render(
      <StrictMode>
        <StudyDataProvider initialData={data}>
          <WelcomeToast />
        </StudyDataProvider>
      </StrictMode>,
    );
  });
}

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.useFakeTimers();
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

describe('Begrüßung beim Öffnen', () => {
  it('begrüßt mit dem geladenen Profilnamen ohne den Fokus zu verschieben', async () => {
    const focused = document.activeElement;
    await render('Alex & Kim');
    expect(container.querySelector('[role="status"]')?.textContent).toBe(
      'Hallo Alex & Kim, willkommen zurück!',
    );
    expect(container.querySelector('[aria-live="polite"]')).not.toBeNull();
    expect(document.activeElement).toBe(focused);
  });

  it('bleibt fünf Sekunden sichtbar und erscheint bei erneutem Rendern nicht wieder', async () => {
    await render();
    await act(async () => vi.advanceTimersByTime(4999));
    expect(container.textContent).toContain('Hallo Testperson');
    await act(async () => vi.advanceTimersByTime(1));
    expect(container.textContent).toBe('');
    await render();
    expect(container.textContent).toBe('');
  });

  it('lässt sich vorzeitig schließen und bleibt nach erneutem Rendern geschlossen', async () => {
    await render();
    const button = container.querySelector<HTMLButtonElement>(
      'button[aria-label="Begrüßung schließen"]',
    );
    expect(button).not.toBeNull();
    await act(async () => button?.click());
    await render();
    expect(container.textContent).toBe('');
  });

  it('räumt den Timer beim Unmount auf und begrüßt beim erneuten Öffnen wieder', async () => {
    await render();
    const timers = vi.getTimerCount();
    await act(async () => root.render(null));
    expect(vi.getTimerCount()).toBeLessThan(timers);
    await render('Anderer Name');
    expect(container.textContent).toContain('Hallo Anderer Name');
    await act(async () => vi.advanceTimersByTime(5000));
    expect(container.textContent).toBe('');
  });
});
