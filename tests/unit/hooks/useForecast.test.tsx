import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { StudyModule } from '../../../src/types/study';
import { forecastStorageKey, saveForecastSettings } from '../../../src/utils/forecastStorage';
import { useForecast } from '../../../src/hooks/useForecast';
import { StudyDataProvider } from '../../../src/context/StudyDataContext';
import type * as StudyConfigModule from '../../../src/data/studyConfig.example';

vi.mock('../../../src/data/modules.example', () => ({
  exampleModules: [
    {
      id: 'completed',
      name: 'Abgeschlossene Testleistung',
      ects: 6,
      grade: 2,
      semester: 1,
      category: 'compulsory',
      status: 'passed',
      grading: 'graded',
    },
    {
      id: 'current',
      name: 'Aktuelle Testleistung',
      ects: 6,
      semester: 2,
      category: 'compulsory',
      status: 'current',
      grading: 'graded',
    },
    {
      id: 'planned',
      name: 'Geplante Testleistung',
      ects: 6,
      semester: 3,
      category: 'compulsory',
      status: 'planned',
      grading: 'graded',
    },
    {
      id: 'ungraded',
      name: 'Unbenotete Testleistung',
      ects: 6,
      semester: 2,
      category: 'freeElective',
      status: 'current',
      grading: 'ungraded',
    },
  ] satisfies StudyModule[],
}));

vi.mock('../../../src/data/studyConfig.example', async (importOriginal) => {
  const original = await importOriginal<typeof StudyConfigModule>();
  return { exampleStudyConfig: { ...original.exampleStudyConfig, targetGrade: 1.5 } };
});

function renderForecast() {
  let result: ReturnType<typeof useForecast> | undefined;
  function Probe() {
    result = useForecast();
    return null;
  }
  renderToStaticMarkup(
    <StudyDataProvider>
      <Probe />
    </StudyDataProvider>,
  );
  if (!result) throw new Error('Forecast hook did not render');
  return result;
}

function createStorage() {
  const entries = new Map<string, string>();
  const storage = {
    getItem: (key: string) => entries.get(key) ?? null,
    setItem: (key: string, value: string) => {
      entries.set(key, value);
    },
  };
  vi.stubGlobal('window', { localStorage: storage });
  return storage;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Wiederherstellung des Forecasts', () => {
  it('startet ohne gespeicherte Einstellungen mit den konfigurierten Standards', () => {
    createStorage();
    const forecast = renderForecast();
    expect(forecast.grades).toEqual({ current: 1.3, planned: 1.7 });
    expect(forecast.target).toBe(1.5);
  });

  it('verwendet gespeicherte Annahmen bereits bei der ersten Prognoseberechnung', () => {
    const storage = createStorage();
    storage.setItem(
      forecastStorageKey,
      JSON.stringify({
        version: 1,
        grades: { current: 2.3, planned: 1, completed: 4, ungraded: 4, removed: 4 },
        target: 1.8,
      }),
    );
    const forecast = renderForecast();
    expect(forecast.grades).toEqual({ current: 2.3, planned: 1 });
    expect(forecast.target).toBe(1.8);
    expect(forecast.currentGpa).toBe(2);
    expect(forecast.projectedGpa).toBeCloseTo(1.7666666667);
  });

  it('stellt den gespeicherten Stand nach einem neuen Öffnen wieder her und ergänzt neue Annahmen', () => {
    createStorage();
    const initial = renderForecast();
    expect(initial.target).toBe(1.5);
    expect(saveForecastSettings({ grades: { current: 3 }, target: 2.1 })).toBe('saved');
    const reopened = renderForecast();
    expect(reopened.grades).toEqual({ current: 3, planned: 1.7 });
    expect(reopened.target).toBe(2.1);
  });

  it('berechnet trotz gesperrtem Browser-Speicher weiterhin mit Standardannahmen', () => {
    vi.stubGlobal(
      'window',
      Object.defineProperty({}, 'localStorage', {
        get: () => {
          throw new Error('Storage blocked');
        },
      }),
    );
    const forecast = renderForecast();
    expect(forecast.grades).toEqual({ current: 1.3, planned: 1.7 });
    expect(forecast.projectedGpa).toBeCloseTo(5 / 3);
  });
});
