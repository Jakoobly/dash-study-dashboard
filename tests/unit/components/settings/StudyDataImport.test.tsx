// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StudyDataProvider, useStudyData } from '../../../../src/context/StudyDataContext';
import { createTestStudyData, testModule } from '../../../fixtures/studyFixtures';
import { createStudyDataDocument } from '../../../../src/utils/studyDataDocument';
import { readStudyDataFile } from '../../../../src/utils/readStudyDataFile';
import { useStudyAnalytics } from '../../../../src/hooks/useStudyAnalytics';
import { useForecast } from '../../../../src/hooks/useForecast';
import { calculateRecentPerformance } from '../../../../src/utils/recentPerformanceCalculations';
import { calculateGradeSensitivity } from '../../../../src/utils/sensitivityCalculations';
import { StudyDataImport } from '../../../../src/components/settings/StudyDataImport';

vi.mock('../../../../src/utils/readStudyDataFile', () => ({ readStudyDataFile: vi.fn() }));
let root: Root;
let container: HTMLDivElement;
let source: ReturnType<typeof useStudyData>;
let analytics: ReturnType<typeof useStudyAnalytics>;
let forecast: ReturnType<typeof useForecast>;
function Probe() {
  source = useStudyData();
  analytics = useStudyAnalytics();
  forecast = useForecast();
  return <StudyDataImport />;
}
beforeEach(async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  localStorage.clear();
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
  await act(async () =>
    root.render(
      <StudyDataProvider initialData={createTestStudyData()}>
        <Probe />
      </StudyDataProvider>,
    ),
  );
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  localStorage.clear();
  vi.resetAllMocks();
  vi.unstubAllGlobals();
});
async function selectFile() {
  const input = container.querySelector('input')!;
  Object.defineProperty(input, 'files', {
    configurable: true,
    value: [new File(['test'], 'test.json')],
  });
  await act(async () => input.dispatchEvent(new Event('change', { bubbles: true })));
}
async function click(text: string) {
  const button = [...container.querySelectorAll('button')].find(
    (element) => element.textContent === text,
  );
  if (!button) throw new Error(`Button nicht vorhanden: ${text}`);
  await act(async () => button.click());
}

describe('Bestätigter Studiendatenimport', () => {
  it('öffnet die verborgene Dateiauswahl über einen echten Aktionsbutton', async () => {
    const input = container.querySelector<HTMLInputElement>('input[type="file"]')!;
    const openPicker = vi.spyOn(input, 'click');
    const button = container.querySelector<HTMLButtonElement>('button')!;
    expect(input.hidden).toBe(true);
    expect(button.type).toBe('button');
    await click('JSON-Datei auswählen');
    expect(openPicker).toHaveBeenCalledOnce();
    expect(source.data.studyConfig.studentName).toBe('Testperson');
    expect(readStudyDataFile).not.toHaveBeenCalled();
    openPicker.mockRestore();
  });
  it('zeigt den Dateinamen separat und entfernt ihn nach Abbrechen oder Übernahme', async () => {
    vi.mocked(readStudyDataFile).mockResolvedValue(
      JSON.stringify(createStudyDataDocument(createTestStudyData())),
    );
    await selectFile();
    expect(container.textContent).toContain('Ausgewählte Datei: test.json');
    await click('Abbrechen');
    expect(container.textContent).not.toContain('Ausgewählte Datei:');
    await selectFile();
    await click('Diese Studiendaten übernehmen');
    expect(container.textContent).not.toContain('Ausgewählte Datei:');
    expect(container.textContent).toContain('Studiendaten übernommen');
  });
  it('zeigt eine Vorschau und aktualisiert Berechnungen erst nach ausdrücklicher Übernahme', async () => {
    const next = createTestStudyData();
    next.studyConfig.studentName = 'Import-Testperson';
    next.studyConfig.plannedSemesters = 7;
    next.modules = [
      ...Array.from({ length: 6 }, (_, index) =>
        testModule({
          id: `actual-${index}`,
          grade: index < 3 ? 1 : 3,
          semester: index < 3 ? 1 : 2,
        }),
      ),
      testModule({
        id: 'future-project',
        grade: undefined,
        status: 'planned',
        category: 'project',
        ects: 18,
        semester: 7,
      }),
    ];
    vi.mocked(readStudyDataFile).mockResolvedValue(JSON.stringify(createStudyDataDocument(next)));
    await selectFile();
    expect(container.textContent).toContain('Vorschau – noch nicht übernommen');
    expect(source.data.studyConfig.studentName).toBe('Testperson');
    await click('Diese Studiendaten übernehmen');
    expect(source.data.studyConfig.studentName).toBe('Import-Testperson');
    expect(analytics.currentGpa).toBe(2);
    expect(analytics.completedEcts).toBe(36);
    expect(analytics.semesters).toHaveLength(7);
    expect(
      analytics.structure.categories.find((area) => area.category === 'project')?.recordedEcts,
    ).toBe(18);
    expect(forecast.futureGradedEcts).toBe(18);
    expect(forecast.monteCarlo?.simulations).toBe(10_000);
    expect(calculateRecentPerformance(source.data.modules, 3)).toEqual({
      gpa: 2,
      semesters: [1, 2],
    });
    expect(calculateGradeSensitivity(source.data.modules, 'future-project')[0].gpa).toBeCloseTo(
      5 / 3,
    );
    expect(container.textContent).toContain('Alle Ansichten wurden aktualisiert');
  });
  it('übernimmt weder fehlerhafte Dateien noch abgebrochene Vorschauen', async () => {
    const before = structuredClone(source.data);
    vi.mocked(readStudyDataFile).mockResolvedValue('{');
    await selectFile();
    expect(container.querySelector('[role="alert"]')?.textContent).toContain('kein gültiges JSON');
    expect(source.data).toEqual(before);
    vi.mocked(readStudyDataFile).mockResolvedValue(
      JSON.stringify(createStudyDataDocument(createTestStudyData())),
    );
    await selectFile();
    await click('Abbrechen');
    expect(source.data).toEqual(before);
    expect(container.textContent).not.toContain('Vorschau –');
  });
  it('zeigt Dateilesefehler und erhält den bisherigen Stand', async () => {
    vi.mocked(readStudyDataFile).mockRejectedValue(new Error('Test-Lesefehler'));
    await selectFile();
    expect(container.querySelector('[role="alert"]')?.textContent).toContain('Test-Lesefehler');
    expect(source.data.studyConfig.studentName).toBe('Testperson');
  });
  it('ignoriert verspätete Ergebnisse einer vorherigen Dateiauswahl', async () => {
    let finishFirst: (value: string) => void = () => {};
    vi.mocked(readStudyDataFile)
      .mockReturnValueOnce(
        new Promise((resolve) => {
          finishFirst = resolve;
        }),
      )
      .mockResolvedValueOnce('{');
    await selectFile();
    await selectFile();
    await act(async () =>
      finishFirst(JSON.stringify(createStudyDataDocument(createTestStudyData()))),
    );
    expect(container.querySelector('[role="alert"]')?.textContent).toContain('kein gültiges JSON');
    expect(container.textContent).not.toContain('Vorschau –');
  });
});
