// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { StudyStructureEditor } from '../../../../src/components/settings/StudyStructureEditor';
import { StudyDataStorageNotice } from '../../../../src/components/settings/StudyDataStorageNotice';
import { StudyDataProvider, useStudyData } from '../../../../src/context/StudyDataContext';
import { createGenericTestStudyData } from '../../../fixtures/studyFixtures';
import { studyDataStorageKey } from '../../../../src/utils/studyDataStorage';

let root: Root;
let container: HTMLDivElement;
let source: ReturnType<typeof useStudyData>;
function Probe() {
  source = useStudyData();
  return (
    <>
      <StudyStructureEditor />
      <StudyDataStorageNotice />
    </>
  );
}
beforeEach(async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  localStorage.clear();
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
  await act(async () =>
    root.render(
      <StudyDataProvider initialData={createGenericTestStudyData()}>
        <Probe />
      </StudyDataProvider>,
    ),
  );
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  localStorage.clear();
});
async function click(text: string) {
  const button = [...container.querySelectorAll('button')].find((el) => el.textContent === text);
  if (!button) throw new Error(`Button fehlt: ${text}`);
  await act(async () => button.click());
}
async function fill(label: string, value: string) {
  const input = container.querySelector<HTMLInputElement>(
    `input[aria-label="${label}"], input[name="${label}"]`,
  );
  if (!input) throw new Error(`Eingabe fehlt: ${label}`);
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
}
it('speichert Umbenennungen mit stabilen IDs und zeigt die Bestätigung', async () => {
  const before = structuredClone(source.data.modules);
  await click('Studienstruktur bearbeiten');
  expect(document.activeElement?.getAttribute('name')).toBe('totalEcts');
  await fill('Hauptbereich 1: Name', 'Fachstudium');
  await click('Studienstruktur speichern');
  expect(source.data.modules).toEqual(
    before.map((m) => ({
      ...m,
      category: m.category === 'Grundstudium' ? 'Fachstudium' : m.category,
    })),
  );
  expect(
    JSON.parse(localStorage.getItem(studyDataStorageKey)!).studyConfig.ectsStructure.Fachstudium,
  ).toBe(12);
  expect(container.textContent).toContain('Studienstruktur übernommen');
});
it('verwirft den Entwurf beim Abbrechen und schützt belegte Bereiche', async () => {
  const before = source.data;
  await click('Studienstruktur bearbeiten');
  expect(
    [...container.querySelectorAll<HTMLButtonElement>('button[aria-label$="entfernen"]')].every(
      (el) => el.disabled,
    ),
  ).toBe(true);
  await fill('Hauptbereich 1: Name', 'Verworfen');
  await click('Abbrechen');
  expect(source.data).toBe(before);
  expect(localStorage.getItem(studyDataStorageKey)).toBeNull();
});
it('meldet Summenfehler, lehnt falsche Zeichen ab und speichert nach Korrektur', async () => {
  await click('Studienstruktur bearbeiten');
  await fill('totalEcts', '3a6');
  expect(container.querySelector<HTMLInputElement>('[name="totalEcts"]')?.value).toBe('36');
  expect(container.querySelector('[role="alert"]')?.textContent).toContain('Ziffern');
  await fill('totalEcts', '40');
  await click('Studienstruktur speichern');
  expect(container.querySelector('[role="alert"]')?.textContent).toContain('zusammen');
  expect(localStorage.getItem(studyDataStorageKey)).toBeNull();
  await click('Hauptbereich hinzufügen');
  await fill('Hauptbereich 4: Name', 'Ergänzung');
  await fill('Hauptbereich 4: ECTS-Ziel', '4');
  await click('Studienstruktur speichern');
  expect(source.data.studyConfig.totalEcts).toBe(40);
});
it('legt eine optionale Unterstruktur an', async () => {
  await click('Studienstruktur bearbeiten');
  await act(async () => container.querySelector<HTMLInputElement>('[type="checkbox"]')?.click());
  await click('Unterbereich hinzufügen');
  await fill('Unterbereich 1: Name', 'Grundlagen');
  await fill('Unterbereich 1: ECTS-Ziel', '12');
  await click('Studienstruktur speichern');
  expect(source.data.studyConfig.compulsoryCategory).toBe('Grundstudium');
  expect(source.data.studyConfig.compulsoryStructure).toEqual({ Grundlagen: 12 });
});
it('sperrt nach einem Datenwechsel den veralteten Entwurf', async () => {
  await click('Studienstruktur bearbeiten');
  const incoming = createGenericTestStudyData();
  incoming.studyConfig.studentName = 'Neu';
  await act(async () => source.replaceData(incoming));
  await fill('Hauptbereich 1: Name', 'Alt');
  const submit = container.querySelector<HTMLButtonElement>('[type="submit"]');
  expect(submit?.disabled).toBe(true);
  expect(container.textContent).toContain('zwischenzeitlich geändert');
  expect(source.data.studyConfig.studentName).toBe('Neu');
});
it('erhält Änderungen im Arbeitsspeicher und meldet einen Speicherfehler', async () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('Blocked');
  });
  await click('Studienstruktur bearbeiten');
  await fill('Hauptbereich 1: Name', 'Fachstudium');
  await click('Studienstruktur speichern');
  expect(source.data.modules[0].category).toBe('Fachstudium');
  expect(source.persistenceStatus).toBe('unavailable');
  expect(container.textContent).toContain('JSON-Export');
});
