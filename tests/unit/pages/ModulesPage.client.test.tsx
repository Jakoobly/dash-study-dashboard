// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ModulesPage } from '../../../src/pages/ModulesPage';
import { StudyDataProvider, useStudyData } from '../../../src/context/StudyDataContext';
import { createGenericTestStudyData } from '../../fixtures/studyFixtures';

vi.mock('../../../src/components/charts/StudyCharts', () => ({ DonutChart: () => null }));

let root: Root;
let container: HTMLDivElement;
let source: ReturnType<typeof useStudyData>;
function Probe() {
  source = useStudyData();
  return <ModulesPage search="" setSearch={() => {}} />;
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
  localStorage.clear();
  vi.unstubAllGlobals();
});

async function mount() {
  const data = createGenericTestStudyData();
  data.studyConfig.ectsStructure = { all: 12, 'Labor & Praxis': 6, Masterarbeit: 18 };
  data.modules[0].category = 'all';
  await act(async () =>
    root.render(
      <StudyDataProvider initialData={data}>
        <Probe />
      </StudyDataProvider>,
    ),
  );
  const select = container.querySelector<HTMLSelectElement>(
    'select[aria-label="Nach Kategorie filtern"]',
  );
  if (!select) throw new Error('Kategorienfilter fehlt');
  return select;
}
const rows = () => container.querySelectorAll('.module-table tbody tr');
async function choose(select: HTMLSelectElement, value: string) {
  await act(async () => {
    select.value = value;
    select.dispatchEvent(new Event('change', { bubbles: true }));
  });
}

describe('Filter für selbst definierte Hauptbereiche', () => {
  it('unterscheidet einen Bereich namens all von der Auswahl aller Kategorien', async () => {
    const select = await mount();
    expect(rows()).toHaveLength(3);
    await choose(select, 'all');
    expect(rows()).toHaveLength(1);
    expect(rows()[0].textContent).toContain('Testleistung');
    expect(select.value).toBe('all');
    await choose(select, '');
    expect(rows()).toHaveLength(3);
  });
  it('filtert eigene Bereiche und setzt die Auswahl über den Reset-Button zurück', async () => {
    const select = await mount();
    await choose(select, 'Masterarbeit');
    expect(rows()).toHaveLength(1);
    expect(rows()[0].textContent).toContain('Masterarbeit');
    const reset = [...container.querySelectorAll('button')].find((button) =>
      button.textContent?.includes('Filter zurücksetzen'),
    );
    if (!reset) throw new Error('Filterreset fehlt');
    await act(async () => reset.click());
    expect(select.value).toBe('');
    expect(rows()).toHaveLength(3);
  });
  it('zeigt nach Datenwechsel keine leere Liste aufgrund eines entfernten Bereichs', async () => {
    const select = await mount();
    await choose(select, 'all');
    await act(async () => source.replaceData(createGenericTestStudyData()));
    expect(select.value).toBe('');
    expect(rows()).toHaveLength(3);
    expect([...select.options].map((option) => option.value)).toEqual([
      '',
      'Grundstudium',
      'Labor & Praxis',
      'Masterarbeit',
    ]);
  });
});
