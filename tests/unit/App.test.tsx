// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StudyDataProvider } from '../../src/context/StudyDataContext';
import { createTestStudyData } from '../fixtures/studyFixtures';
import App from '../../src/App';

// Navigation ist hier der Prüfgegenstand; responsive Chartgrößen brauchen einen echten Browser.
vi.mock('../../src/components/charts/StudyCharts', () => ({
  DonutChart: () => null,
  GradeHistoryChart: () => null,
  SemesterBarChart: () => null,
  EctsHistoryChart: () => null,
  ScenarioChart: () => null,
}));
let root: Root;
let container: HTMLDivElement;
const originalClose = Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, 'close');
beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  localStorage.clear();
  Object.defineProperty(HTMLDialogElement.prototype, 'close', {
    configurable: true,
    value: () => {},
  });
  window.history.replaceState(null, '', '#settings');
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  localStorage.clear();
  window.history.replaceState(null, '', '/');
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  if (originalClose) Object.defineProperty(HTMLDialogElement.prototype, 'close', originalClose);
  else Reflect.deleteProperty(HTMLDialogElement.prototype, 'close');
});
describe('Navigation zur Datenverwaltung', () => {
  it('öffnet #settings direkt und hält Hash, aktive Navigation und Seitenwechsel zusammen', async () => {
    await act(async () =>
      root.render(
        <StudyDataProvider initialData={createTestStudyData()}>
          <App />
        </StudyDataProvider>,
      ),
    );
    expect(container.querySelector('h1')?.textContent).toBe('Einstellungen');
    expect(container.querySelector('.sidebar-bottom button')?.getAttribute('aria-current')).toBe(
      'page',
    );
    expect(container.textContent).toContain('Studiendaten exportieren');
    await act(async () => {
      window.history.replaceState(null, '', '#modules');
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(container.querySelector('h1')?.textContent).toBe('Module');
    await act(async () =>
      (container.querySelector('.sidebar-bottom button') as HTMLButtonElement).click(),
    );
    expect(window.location.hash).toBe('#settings');
    expect(container.querySelector('h1')?.textContent).toBe('Einstellungen');
    expect(container.querySelector('.sidebar-bottom button')?.getAttribute('aria-current')).toBe(
      'page',
    );
  });
});
