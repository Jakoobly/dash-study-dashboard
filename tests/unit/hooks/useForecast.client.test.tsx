// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { forecastStorageKey } from '../../../src/utils/forecastStorage';
import { useForecast } from '../../../src/hooks/useForecast';
import { StudyDataProvider } from '../../../src/context/StudyDataContext';
import type * as StudyConfigModule from '../../../src/data/studyConfig.example';

vi.mock('../../../src/data/modules.example', () => ({
  exampleModules: [
    {
      id: 'actual',
      name: 'Test',
      ects: 6,
      grade: 2,
      category: 'compulsory',
      status: 'passed',
      grading: 'graded',
    },
    {
      id: 'future',
      name: 'Offener Test',
      ects: 6,
      category: 'compulsory',
      status: 'planned',
      grading: 'graded',
    },
  ],
}));
vi.mock('../../../src/data/studyConfig.example', async (importOriginal) => {
  const original = await importOriginal<typeof StudyConfigModule>();
  return { exampleStudyConfig: { ...original.exampleStudyConfig, targetGrade: 1.5 } };
});

let root: Root;
let container: HTMLDivElement;
let forecast: ReturnType<typeof useForecast>;
function ForecastProbe() {
  forecast = useForecast();
  return <p>{forecast.persistenceStatus}</p>;
}
function Probe() {
  return (
    <StudyDataProvider>
      <ForecastProbe />
    </StudyDataProvider>
  );
}
beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  localStorage.clear();
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  localStorage.clear();
});

describe('Automatische Speicherung im Client', () => {
  it('speichert geänderte Annahmen und Zielnote, stellt sie nach erneutem Öffnen her und speichert Reset', async () => {
    await act(async () => root.render(<Probe />));
    await act(async () => {
      forecast.setGrade('future', 3);
      forecast.setTarget(2.1);
    });
    expect(JSON.parse(localStorage.getItem(forecastStorageKey)!)).toEqual({
      version: 1,
      grades: { future: 3 },
      target: 2.1,
    });
    expect(container.textContent).toBe('saved');
    await act(async () => root.unmount());
    root = createRoot(container);
    await act(async () => root.render(<Probe />));
    expect(forecast.grades.future).toBe(3);
    expect(forecast.target).toBe(2.1);
    expect(forecast.projectedGpa).toBe(2.5);
    await act(async () => forecast.reset());
    expect(JSON.parse(localStorage.getItem(forecastStorageKey)!)).toEqual({
      version: 1,
      grades: { future: 1.3 },
      target: 1.5,
    });
  });
  it('erhält den letzten gültigen Speicherstand bei ungültiger Zielnote', async () => {
    await act(async () => root.render(<Probe />));
    const before = localStorage.getItem(forecastStorageKey);
    await act(async () => forecast.setTarget(NaN));
    expect(container.textContent).toBe('invalid');
    expect(localStorage.getItem(forecastStorageKey)).toBe(before);
  });
  it('zeigt Speicherfehler und lässt das Szenario weiterhin ändern', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Storage blocked');
    });
    await act(async () => root.render(<Probe />));
    await act(async () => forecast.setGrade('future', 3));
    expect(container.textContent).toBe('unavailable');
    expect(forecast.projectedGpa).toBe(2.5);
  });
});
