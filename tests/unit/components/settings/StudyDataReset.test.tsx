// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StudyDataProvider, useStudyData } from '../../../../src/context/StudyDataContext';
import { createTestStudyData } from '../../../fixtures/studyFixtures';
import { useForecast } from '../../../../src/hooks/useForecast';
import { studyDataStorageKey } from '../../../../src/utils/studyDataStorage';
import { forecastStorageKey } from '../../../../src/utils/forecastStorage';
import { StudyDataReset } from '../../../../src/components/settings/StudyDataReset';

vi.mock('../../../../src/data/modules.example', async () => ({
  exampleModules: (await import('../../../fixtures/studyFixtures')).createTestStudyData().modules,
}));
vi.mock('../../../../src/data/studyConfig.example', async () => ({
  exampleStudyConfig: (await import('../../../fixtures/studyFixtures')).createTestStudyData()
    .studyConfig,
}));
let root: Root;
let container: HTMLDivElement;
let source: ReturnType<typeof useStudyData>;
let forecast: ReturnType<typeof useForecast>;
function Probe() {
  source = useStudyData();
  forecast = useForecast();
  return <StudyDataReset />;
}
async function click(text: string) {
  const button = [...container.querySelectorAll('button')].find(
    (element) => element.textContent === text,
  );
  if (!button) throw new Error('Button fehlt');
  await act(async () => button.click());
}
beforeEach(async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  localStorage.clear();
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
  await act(async () =>
    root.render(
      <StudyDataProvider>
        <Probe />
      </StudyDataProvider>,
    ),
  );
  const data = createTestStudyData();
  data.studyConfig.studentName = 'Reset-Testperson';
  await act(async () => source.replaceData(data));
  await act(async () => {
    forecast.setGrade('future', 4);
    forecast.setTarget(3);
  });
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  localStorage.clear();
});

describe('Bestätigter Datenreset', () => {
  it('ändert ohne Bestätigung und bei Abbruch weder Daten noch Speicher', async () => {
    const before = localStorage.getItem(studyDataStorageKey);
    await click('Daten zurücksetzen');
    expect(source.data.studyConfig.studentName).toBe('Reset-Testperson');
    expect(localStorage.getItem(studyDataStorageKey)).toBe(before);
    await click('Abbrechen');
    expect(source.data.studyConfig.studentName).toBe('Reset-Testperson');
    expect(forecast.grades.future).toBe(4);
  });
  it('stellt nach Bestätigung Standarddaten und Annahmen wieder her und erhält andere Browserdaten', async () => {
    localStorage.setItem('unrelated-app', 'keep');
    await click('Daten zurücksetzen');
    await click('Ja, Daten zurücksetzen');
    expect(source.data).toEqual(createTestStudyData());
    expect(forecast.grades).toEqual({ future: 1.3 });
    expect(forecast.target).toBe(1.5);
    expect(localStorage.getItem(studyDataStorageKey)).toBeNull();
    expect(localStorage.getItem('unrelated-app')).toBe('keep');
    expect(JSON.parse(localStorage.getItem(forecastStorageKey)!).grades).toEqual({ future: 1.3 });
    expect(container.textContent).toContain('Daten zurückgesetzt.');
    await act(async () => root.unmount());
    root = createRoot(container);
    await act(async () =>
      root.render(
        <StudyDataProvider>
          <Probe />
        </StudyDataProvider>,
      ),
    );
    expect(source.data).toEqual(createTestStudyData());
    expect(forecast.grades.future).toBe(1.3);
  });
  it('meldet blockiertes Löschen und erhält die geladenen Daten', async () => {
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('Blocked');
    });
    await click('Daten zurücksetzen');
    await click('Ja, Daten zurücksetzen');
    expect(container.querySelector('[role="alert"]')?.textContent).toContain(
      'nicht vollständig löschen',
    );
    expect(source.data.studyConfig.studentName).toBe('Reset-Testperson');
    expect(forecast.grades.future).toBe(4);
  });
});
