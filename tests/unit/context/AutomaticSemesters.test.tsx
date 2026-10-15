// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { beforeEach, afterEach, expect, it, vi } from 'vitest';
import { StudyDataProvider, useStudyData } from '../../../src/context/StudyDataContext';
import { useForecast } from '../../../src/hooks/useForecast';
import { useStudyAnalytics } from '../../../src/hooks/useStudyAnalytics';
import { createGenericTestStudyData } from '../../fixtures/studyFixtures';
import { studyDataStorageKey } from '../../../src/utils/studyDataStorage';

let root: Root;
let container: HTMLDivElement;
let source: ReturnType<typeof useStudyData>;
let forecast: ReturnType<typeof useForecast>;
let analytics: ReturnType<typeof useStudyAnalytics>;
function Probe() {
  source = useStudyData();
  forecast = useForecast();
  analytics = useStudyAnalytics();
  return <p>{source.data.studyConfig.currentSemester}</p>;
}
const data = () => {
  const result = createGenericTestStudyData();
  result.studyConfig.semesterSchedule = {
    mode: 'automatic',
    fallbackSemester: 9,
    periods: [
      { semester: 2, startDate: '2026-04-01', endDate: '2026-10-15' },
      { semester: 3, startDate: '2026-10-16', endDate: '2027-03-31' },
    ],
  };
  return result;
};
async function render(initial = data()) {
  await act(async () =>
    root.render(
      <StudyDataProvider initialData={initial}>
        <Probe />
      </StudyDataProvider>,
    ),
  );
}
beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 9, 15, 23, 59, 59));
  localStorage.clear();
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  localStorage.clear();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
it('aktualisiert um lokale Mitternacht alle Verbraucher und den Speicher, erhält Szenario und Leistungsdaten', async () => {
  await render();
  const modules = source.data.modules;
  await act(async () => {
    forecast.setTarget(2.7);
    forecast.setGrade('thesis', 3.7);
  });
  expect(source.data.studyConfig.currentSemester).toBe(2);
  const before = analytics.averageSemesterEcts;
  await act(async () => {
    vi.advanceTimersByTime(1200);
  });
  expect(source.data.studyConfig.currentSemester).toBe(3);
  expect(analytics.averageSemesterEcts).not.toBe(before);
  expect(source.data.modules).toBe(modules);
  expect(forecast.target).toBe(2.7);
  expect(forecast.grades.thesis).toBe(3.7);
  const stored = JSON.parse(localStorage.getItem(studyDataStorageKey)!);
  expect(stored.studyConfig.currentSemester).toBe(3);
  expect(stored.studyConfig.semesterSchedule.fallbackSemester).toBe(9);
});
it('berechnet beim Öffnen und bei Rückkehr nach einer Unterbrechung neu', async () => {
  vi.setSystemTime(new Date(2026, 9, 16, 12));
  await render();
  expect(source.data.studyConfig.currentSemester).toBe(3);
  vi.setSystemTime(new Date(2027, 3, 1, 12));
  await act(async () => {
    window.dispatchEvent(new Event('focus'));
  });
  expect(source.data.studyConfig.currentSemester).toBe(9);
  expect(source.data.studyConfig.semesterSchedule?.fallbackSemester).toBe(9);
});
it('bleibt ohne Zeitplanung manuell und entfernt Timer und Listener beim Unmount', async () => {
  const remove = vi.spyOn(window, 'removeEventListener');
  await render(createGenericTestStudyData());
  vi.setSystemTime(new Date(2030, 1, 1));
  await act(async () => {
    document.dispatchEvent(new Event('visibilitychange'));
  });
  expect(source.data.studyConfig.currentSemester).toBe(2);
  await act(async () => root.unmount());
  root = createRoot(container);
  expect(vi.getTimerCount()).toBe(0);
  expect(remove).toHaveBeenCalledWith('focus', expect.any(Function));
});
it('behält automatische Änderungen bei Schreibfehlern im Arbeitsspeicher', async () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('Blocked');
  });
  vi.setSystemTime(new Date(2026, 9, 16, 12));
  await render();
  expect(source.data.studyConfig.currentSemester).toBe(3);
  expect(source.persistenceStatus).toBe('unavailable');
});
