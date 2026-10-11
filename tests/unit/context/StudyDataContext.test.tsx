// @vitest-environment jsdom
import { act } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StudyDataProvider, useStudyData } from '../../../src/context/StudyDataContext';
import { useStudyAnalytics } from '../../../src/hooks/useStudyAnalytics';
import { useForecast } from '../../../src/hooks/useForecast';
import { Header } from '../../../src/components/layout/Header';
import { ProfileDialog } from '../../../src/components/layout/ProfileDialog';
import { createTestStudyData, testModule } from '../../fixtures/studyFixtures';
import { forecastStorageKey } from '../../../src/utils/forecastStorage';

let root: Root;
let container: HTMLDivElement;
let source: ReturnType<typeof useStudyData>;
let analytics: ReturnType<typeof useStudyAnalytics>;
let forecast: ReturnType<typeof useForecast>;
const originalClose = Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, 'close');
function Probe() {
  source = useStudyData();
  analytics = useStudyAnalytics();
  forecast = useForecast();
  return (
    <>
      <Header
        page="overview"
        search=""
        setSearch={() => {}}
        showProfile={() => {}}
        openMenu={() => {}}
      />
      <ProfileDialog open={false} close={() => {}} />
    </>
  );
}
beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  // jsdom implementiert den nativen Dialog-Lebenszyklus nicht; hier wird nur der Profilinhalt geprüft.
  Object.defineProperty(HTMLDialogElement.prototype, 'close', {
    configurable: true,
    value: () => {},
  });
  localStorage.clear();
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  localStorage.clear();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  if (originalClose) Object.defineProperty(HTMLDialogElement.prototype, 'close', originalClose);
  else Reflect.deleteProperty(HTMLDialogElement.prototype, 'close');
});

describe('Gemeinsame reaktive StudyData-Quelle', () => {
  it('aktualisiert Analytics, Semester, Profil und Forecast gemeinsam; gleicht neue und entfernte IDs ab', async () => {
    const initial = createTestStudyData();
    await act(async () =>
      root.render(
        <StudyDataProvider initialData={initial}>
          <Probe />
        </StudyDataProvider>,
      ),
    );
    await act(async () => forecast.setGrade('future', 3));
    const next = createTestStudyData();
    next.studyConfig = {
      ...next.studyConfig,
      studentName: 'Neue Testperson',
      plannedSemesters: 7,
      currentSemester: 4,
      targetGrade: 2.5,
    };
    next.modules = [
      testModule({ grade: 1 }),
      testModule({ id: 'future', grade: undefined, status: 'planned' }),
      testModule({ id: 'new', grade: undefined, ects: 18, status: 'planned' }),
    ];
    await act(async () => source.replaceData(next));
    expect(analytics.currentGpa).toBe(1);
    expect(analytics.completedEcts).toBe(6);
    expect(analytics.semesters).toHaveLength(7);
    expect(forecast.grades).toEqual({ future: 3, new: 1.7 });
    expect(forecast.target).toBe(2.5);
    expect(container.querySelector('.profile-button')?.getAttribute('aria-label')).toBe(
      'Studienprofil von Neue Testperson anzeigen',
    );
    expect(container.querySelector('dialog')?.textContent).toContain('Neue Testperson');
    await act(async () => forecast.setGrade('new', 1));
    expect(forecast.projectedGpa).toBe(1.4);
    expect(JSON.parse(localStorage.getItem(forecastStorageKey)!).grades.new).toBe(1);
    next.modules = [
      testModule({ grade: 1 }),
      testModule({ id: 'future', grade: 2, status: 'passed' }),
      testModule({ id: 'new', grading: 'ungraded', grade: undefined, status: 'planned' }),
    ];
    await act(async () => source.replaceData(next));
    expect(forecast.grades).toEqual({});
    expect(forecast.futureGradedEcts).toBe(0);
    expect(forecast.projectedGpa).toBe(1.5);
    expect(JSON.parse(localStorage.getItem(forecastStorageKey)!).grades).toEqual({});
  });
  it('berechnet Monte Carlo nach einem Datenwechsel neu und schützt Quelldaten vor nachträglicher Mutation', async () => {
    await act(async () =>
      root.render(
        <StudyDataProvider initialData={createTestStudyData()}>
          <Probe />
        </StudyDataProvider>,
      ),
    );
    expect(forecast.monteCarlo).toBeNull();
    const next = createTestStudyData();
    next.modules = [
      ...Array.from({ length: 6 }, (_, index) => testModule({ id: `actual-${index}` })),
      testModule({ id: 'new', grade: undefined, status: 'planned', ects: 12 }),
    ];
    await act(async () => source.replaceData(next));
    expect(forecast.monteCarlo?.median).toBe(2);
    next.modules[0].grade = 4;
    next.studyConfig.targetGrade = 4;
    expect(source.data.modules[0].grade).toBe(2);
    expect(source.data.studyConfig.targetGrade).toBe(1.5);
    expect(forecast.monteCarlo?.targetProbability).toBe(0);
  });
  it('meldet einen fehlenden Provider ausdrücklich', () => {
    function MissingProvider() {
      useStudyData();
      return null;
    }
    expect(() => renderToStaticMarkup(<MissingProvider />)).toThrow(
      'innerhalb des StudyDataProvider',
    );
  });
});
