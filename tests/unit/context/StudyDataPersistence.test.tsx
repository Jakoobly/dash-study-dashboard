// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StudyDataProvider, useStudyData } from '../../../src/context/StudyDataContext';
import { createTestStudyData, testModule } from '../../fixtures/studyFixtures';
import { useForecast } from '../../../src/hooks/useForecast';
import { useStudyAnalytics } from '../../../src/hooks/useStudyAnalytics';
import { studyDataStorageKey } from '../../../src/utils/studyDataStorage';
import { StudyDataStorageNotice } from '../../../src/components/settings/StudyDataStorageNotice';
import { createStudyDataDocument } from '../../../src/utils/studyDataDocument';
import { parseStudyDataDocument } from '../../../src/utils/studyDataValidation';

vi.mock('../../../src/data/modules.example', async () => ({
  exampleModules: (await import('../../fixtures/studyFixtures')).createTestStudyData().modules,
}));
vi.mock('../../../src/data/studyConfig.example', async () => ({
  exampleStudyConfig: (await import('../../fixtures/studyFixtures')).createTestStudyData()
    .studyConfig,
}));
let root: Root;
let container: HTMLDivElement;
let source: ReturnType<typeof useStudyData>;
let forecast: ReturnType<typeof useForecast>;
let study: ReturnType<typeof useStudyAnalytics>;
function Probe() {
  source = useStudyData();
  forecast = useForecast();
  study = useStudyAnalytics();
  return <StudyDataStorageNotice />;
}
async function mount() {
  await act(async () =>
    root.render(
      <StudyDataProvider>
        <Probe />
      </StudyDataProvider>,
    ),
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

describe('Importierter Datenstand und Forecast nach erneutem Öffnen', () => {
  it('speichert einen übernommenen Import und stellt Studiendaten plus Szenario wieder her', async () => {
    await mount();
    const data = createTestStudyData();
    data.studyConfig.studentName = 'Reload-Testperson';
    data.modules = [
      testModule({ grade: 1 }),
      testModule({ id: 'new', grade: undefined, ects: 12, status: 'planned' }),
    ];
    const imported = parseStudyDataDocument(JSON.stringify(createStudyDataDocument(data)));
    if (!imported.valid) throw new Error('Testimport ungültig');
    await act(async () =>
      source.replaceData({
        modules: imported.document.modules,
        studyConfig: imported.document.studyConfig,
      }),
    );
    await act(async () => {
      forecast.setGrade('new', 3);
      forecast.setTarget(2.2);
    });
    expect(container.textContent).toContain('sind in diesem Browser gespeichert');
    await act(async () => root.unmount());
    root = createRoot(container);
    await mount();
    expect(source.data.studyConfig.studentName).toBe('Reload-Testperson');
    expect(source.persistenceStatus).toBe('restored');
    expect(study.currentGpa).toBe(1);
    expect(study.completedEcts).toBe(6);
    expect(forecast.grades).toEqual({ new: 3 });
    expect(forecast.target).toBe(2.2);
    expect(forecast.projectedGpa).toBeCloseTo(7 / 3);
  });
  it('meldet einen ungültigen gespeicherten Stand und verwendet Standards ohne ihn zu überschreiben', async () => {
    localStorage.setItem(studyDataStorageKey, '{');
    await mount();
    expect(source.data.studyConfig.studentName).toBe('Testperson');
    expect(container.querySelector('[role="alert"]')?.textContent).toContain('ungültig');
    expect(localStorage.getItem(studyDataStorageKey)).toBe('{');
  });
  it('lässt bei gesperrtem Speicher Berechnungen und Datenwechsel weiter zu', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Blocked');
    });
    await mount();
    const data = createTestStudyData();
    data.modules[0].grade = 1;
    await act(async () => source.replaceData(data));
    expect(study.currentGpa).toBe(1);
    expect(source.persistenceStatus).toBe('unavailable');
    expect(container.textContent).toContain('JSON-Export');
  });
  it('weist ungültige Laufzeitänderungen zurück statt sie darzustellen oder zu speichern', async () => {
    await mount();
    const data = createTestStudyData();
    data.modules[0].ects = -1;
    expect(() => source.replaceData(data)).toThrow('nicht übernommen');
    expect(study.currentGpa).toBe(2);
    expect(localStorage.getItem(studyDataStorageKey)).toBeNull();
  });
});
