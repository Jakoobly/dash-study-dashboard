// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ModulesPage } from '../../../src/pages/ModulesPage';
import { StudyDataProvider, useStudyData } from '../../../src/context/StudyDataContext';
import { useForecast } from '../../../src/hooks/useForecast';
import { useStudyAnalytics } from '../../../src/hooks/useStudyAnalytics';
import { createGenericTestStudyData } from '../../fixtures/studyFixtures';
import { studyDataStorageKey } from '../../../src/utils/studyDataStorage';

vi.mock('../../../src/components/charts/StudyCharts', () => ({ DonutChart: () => null }));
let root: Root;
let container: HTMLDivElement;
let source: ReturnType<typeof useStudyData>;
let forecast: ReturnType<typeof useForecast>;
let study: ReturnType<typeof useStudyAnalytics>;
const dialogMethods = ['showModal', 'close'] as const;
const originalDialogMethods = dialogMethods.map((method) =>
  Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, method),
);
function Probe() {
  source = useStudyData();
  forecast = useForecast();
  study = useStudyAnalytics();
  return <ModulesPage search="" setSearch={() => {}} />;
}
beforeEach(async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
    configurable: true,
    value: function (this: HTMLDialogElement) {
      this.setAttribute('open', '');
    },
  });
  Object.defineProperty(HTMLDialogElement.prototype, 'close', {
    configurable: true,
    value: function (this: HTMLDialogElement) {
      this.removeAttribute('open');
    },
  });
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
  localStorage.clear();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  dialogMethods.forEach((method, index) => {
    const descriptor = originalDialogMethods[index];
    if (descriptor) Object.defineProperty(HTMLDialogElement.prototype, method, descriptor);
    else Reflect.deleteProperty(HTMLDialogElement.prototype, method);
  });
});
async function click(name: string) {
  const button = [...container.querySelectorAll('button')].find(
    (entry) => entry.getAttribute('aria-label') === name || entry.textContent === name,
  );
  if (!button) throw new Error(`Button fehlt: ${name}`);
  await act(async () => button.click());
}
function field(label: string): HTMLInputElement | HTMLSelectElement {
  const element = [...container.querySelectorAll('dialog label')]
    .find((entry) => entry.firstChild?.textContent === label)
    ?.querySelector('input, select');
  if (!(element instanceof HTMLInputElement || element instanceof HTMLSelectElement))
    throw new Error(`Feld fehlt: ${label}`);
  return element;
}
async function fill(label: string, value: string) {
  const element = field(label);
  await act(async () => {
    if (element instanceof HTMLInputElement) {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(
        element,
        value,
      );
      element.dispatchEvent(new Event('input', { bubbles: true }));
    } else {
      element.value = value;
      element.dispatchEvent(new Event('change', { bubbles: true }));
    }
  });
}

describe('Leistungen im UI verwalten', () => {
  it('übernimmt die schriftliche Bezeichnung für einen bisherigen Prüfungswert erst beim Speichern', async () => {
    const next = createGenericTestStudyData();
    next.modules[0].examType = 'Prüfung';
    await act(async () => source.replaceData(next));
    await click('„Testleistung“ bearbeiten');
    expect(field('Prüfungsform').value).toBe('Schriftliche Prüfung');
    expect(source.data.modules[0].examType).toBe('Prüfung');
    await click('Leistung speichern');
    expect(source.data.modules[0].examType).toBe('Schriftliche Prüfung');
  });
  it('blockiert Buchstaben, Dezimalzahlen und Exponenten im Semesterfeld ohne Umdeutung', async () => {
    await click('Leistung hinzufügen');
    await fill('Semester', '3');
    for (const value of ['3a4', '1,5', '1.5', '1e2', '-1', '0x10']) {
      await fill('Semester', value);
      expect(field('Semester').value).toBe('3');
      expect(field('Semester').getAttribute('aria-invalid')).toBe('true');
      expect(container.querySelector('#module-semester-error')?.textContent).toContain(
        'nur Ziffern',
      );
    }
    await fill('Semester', '12');
    expect(field('Semester').getAttribute('aria-invalid')).toBe('false');
    await fill('Semester', '');
    expect(field('Semester').value).toBe('');
  });
  it('zeigt Feldfehler beim Verlassen, behebt sie beim Korrigieren und fokussiert das erste ungültige Feld', async () => {
    await click('Leistung hinzufügen');
    await fill('ECTS *', '0');
    await act(async () =>
      field('ECTS *').dispatchEvent(new FocusEvent('focusout', { bubbles: true })),
    );
    expect(container.querySelector('#module-ects-error')?.textContent).toContain('größer als 0');
    await click('Leistung speichern');
    expect(document.activeElement).toBe(field('Name *'));
    expect(field('Name *').getAttribute('aria-describedby')).toBe('module-name-error');
    await fill('Name *', 'Validierte neue Leistung');
    await fill('ECTS *', '4,5');
    expect(field('ECTS *').getAttribute('aria-invalid')).toBe('false');
    expect(container.querySelector('#module-ects-error')?.hasAttribute('hidden')).toBe(true);
    expect(container.querySelector('[role="alert"]')).toBeNull();
    await click('Leistung speichern');
    expect(source.data.modules.at(-1)?.ects).toBe(4.5);
  });
  it('erlaubt in ECTS und Note Dezimalwerte und weist ungültige Zeichen auch beim Einfügen zurück', async () => {
    await click('„Testleistung“ bearbeiten');
    await fill('ECTS *', '4,5');
    await fill('ECTS *', '4,5a');
    expect(field('ECTS *').value).toBe('4,5');
    await fill('ECTS *', '4.5');
    await fill('Tatsächliche Note', '1,7');
    await fill('Tatsächliche Note', '1,2.3');
    expect(field('Tatsächliche Note').value).toBe('1,7');
    await fill('Tatsächliche Note', '5,1');
    await act(async () =>
      field('Tatsächliche Note').dispatchEvent(new FocusEvent('focusout', { bubbles: true })),
    );
    expect(field('Tatsächliche Note').getAttribute('aria-invalid')).toBe('true');
    await fill('Tatsächliche Note', '5,0');
    await click('Leistung speichern');
    expect(source.data.modules[0]).toMatchObject({ ects: 4.5, grade: 5 });
  });
  it('zeigt Prüfungsformvorschläge aus Standardwerten und aktuellen Daten und erlaubt eigene Formen', async () => {
    const next = createGenericTestStudyData();
    next.modules[0].examType = 'Laborprüfung';
    await act(async () => source.replaceData(next));
    await click('Leistung hinzufügen');
    expect(field('Prüfungsform').getAttribute('list')).toBe('module-exam-types');
    const values = [...container.querySelectorAll<HTMLOptionElement>('datalist option')].map(
      (option) => option.getAttribute('value'),
    );
    expect(values).toContain('Schriftliche Prüfung');
    expect(values).not.toContain('Klausur');
    expect(values).toContain('Laborprüfung');
    await fill('Name *', 'Eigene Prüfungsform');
    await fill('ECTS *', '6');
    await fill('Prüfungsform', 'Experiment mit Fachgespräch');
    await click('Leistung speichern');
    expect(source.data.modules.at(-1)?.examType).toBe('Experiment mit Fachgespräch');
  });
  it('verwirft neue Eingaben beim nativen Abbruch des Dialogs', async () => {
    const previous = source.data;
    await click('Leistung hinzufügen');
    await fill('Name *', 'Abbrechen per Escape');
    await act(async () =>
      container.querySelector('dialog')?.dispatchEvent(new Event('cancel', { bubbles: true })),
    );
    expect(source.data).toBe(previous);
    expect(container.querySelector('dialog')).toBeNull();
  });
  it('weist auch eine kollidierende neue ID zurück', async () => {
    vi.spyOn(crypto, 'randomUUID').mockReturnValue(
      'test' as `${string}-${string}-${string}-${string}-${string}`,
    );
    await click('Leistung hinzufügen');
    await fill('Name *', 'Doppelte ID');
    await fill('ECTS *', '6');
    await click('Leistung speichern');
    expect(source.data.modules).toHaveLength(3);
    expect(container.querySelector('[role="alert"]')?.textContent).toContain('eindeutig');
  });
  it('fügt eine Leistung mit allen Feldern hinzu, aktualisiert Analysen und persistiert sie', async () => {
    await click('Leistung hinzufügen');
    await fill('Name *', 'Neue Testklausur');
    await fill('Code', 'UI-1');
    await fill('Prüfungsform', 'Klausur');
    await fill('ECTS *', '4,5');
    await fill('Semester', '8');
    await fill('Hauptbereich *', 'Labor & Praxis');
    await fill('Unterbereich', 'Freie Zuordnung');
    await fill('Benotung *', 'graded');
    await fill('Tatsächliche Note', '1,3');
    await fill('Status *', 'passed');
    await click('Leistung speichern');
    const added = source.data.modules.at(-1);
    expect(added).toMatchObject({
      name: 'Neue Testklausur',
      ects: 4.5,
      code: 'UI-1',
      examType: 'Schriftliche Prüfung',
      semester: 8,
      category: 'Labor & Praxis',
      compulsoryArea: 'Freie Zuordnung',
      grading: 'graded',
      grade: 1.3,
      status: 'passed',
    });
    expect(new Set(source.data.modules.map((module) => module.id)).size).toBe(4);
    expect(study.completedEcts).toBe(16.5);
    expect(study.currentGpa).toBeCloseTo((12 * 2 + 4.5 * 1.3) / 16.5);
    expect(study.semesters).toHaveLength(8);
    expect(container.querySelector('dialog')).toBeNull();
    expect(JSON.parse(localStorage.getItem(studyDataStorageKey)!).modules.at(-1)).toEqual(added);
  });
  it('bearbeitet Felder mit stabiler ID und entfernt abgeschlossene Leistungen aus dem Forecast', async () => {
    await act(async () => forecast.setGrade('thesis', 3));
    await click('„Masterarbeit“ bearbeiten');
    expect(field('ECTS *').value).toBe('18');
    await fill('Name *', 'Abgeschlossene Arbeit');
    await fill('Status *', 'passed');
    await fill('Tatsächliche Note', '5,0');
    await click('Leistung speichern');
    expect(source.data.modules.find((module) => module.id === 'thesis')).toMatchObject({
      name: 'Abgeschlossene Arbeit',
      grade: 5,
      status: 'passed',
    });
    expect(study.completedEcts).toBe(30);
    expect(study.currentGpa).toBeCloseTo(3.8);
    expect(forecast.grades).toEqual({});
  });
  it('erhält offene Forecast-Annahmen beim Umbenennen und ergänzt neue IDs', async () => {
    await act(async () => forecast.setGrade('thesis', 3.7));
    await click('„Masterarbeit“ bearbeiten');
    await fill('Name *', 'Geplante Arbeit');
    await click('Leistung speichern');
    expect(forecast.grades.thesis).toBe(3.7);
    await click('Leistung hinzufügen');
    await fill('Name *', 'Neue offene Leistung');
    await fill('ECTS *', '6');
    await fill('Benotung *', 'graded');
    await click('Leistung speichern');
    expect(Object.keys(forecast.grades)).toHaveLength(2);
    expect(forecast.grades.thesis).toBe(3.7);
  });
  it.each(['ungraded', 'unknown'])(
    'entfernt eine Note beim Wechsel auf %s ohne Statusänderung',
    async (grading) => {
      await click('„Testleistung“ bearbeiten');
      await fill('Benotung *', grading);
      expect(field('Tatsächliche Note').value).toBe('');
      expect(field('Tatsächliche Note').disabled).toBe(true);
      await click('Leistung speichern');
      expect(source.data.modules[0]).toMatchObject({ grading, status: 'passed' });
      expect(source.data.modules[0].grade).toBeUndefined();
      expect(study.currentGpa).toBeNull();
      expect(study.completedEcts).toBe(12);
    },
  );
  it('zeigt Validierungsfehler und verändert weder Daten noch Speicherung', async () => {
    const previous = source.data;
    await click('„Testleistung“ bearbeiten');
    await fill('ECTS *', '0');
    await fill('Semester', '1,5');
    await fill('Tatsächliche Note', '5,1');
    await click('Leistung speichern');
    expect(container.querySelector('[role="alert"]')?.textContent).toContain('ECTS:');
    expect(container.querySelector('[role="alert"]')?.textContent).toContain('Semester:');
    expect(container.querySelector('[role="alert"]')?.textContent).toContain('Note:');
    expect(source.data).toBe(previous);
    expect(localStorage.getItem(studyDataStorageKey)).toBeNull();
  });
  it('verwirft abgebrochene Eingaben und löscht erst nach Bestätigung', async () => {
    const previous = source.data;
    await click('„Masterarbeit“ bearbeiten');
    await fill('Name *', 'Nicht speichern');
    await click('Abbrechen');
    expect(source.data).toBe(previous);
    await click('„Masterarbeit“ löschen');
    expect(container.querySelector('dialog')?.textContent).toContain('Masterarbeit');
    await click('Abbrechen');
    expect(source.data).toBe(previous);
    await click('„Masterarbeit“ löschen');
    await click('Endgültig löschen');
    expect(source.data.modules).toHaveLength(2);
    expect(forecast.grades).toEqual({});
    expect(study.structure.isComplete).toBe(false);
  });
  it('zeigt Speicherfehler, behält die Änderung aber im Arbeitsspeicher', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Gesperrt');
    });
    await click('„Testleistung“ bearbeiten');
    await fill('Name *', 'Im Speicher geändert');
    await click('Leistung speichern');
    expect(source.data.modules[0].name).toBe('Im Speicher geändert');
    expect(container.querySelector('[role="alert"]')?.textContent).toContain(
      'Der Browser kann deine Studiendaten nicht speichern',
    );
  });
  it('verhindert das Überschreiben eines zwischenzeitlichen Datenwechsels', async () => {
    await click('„Testleistung“ bearbeiten');
    const next = createGenericTestStudyData();
    next.modules[0].name = 'Anderer Stand';
    await act(async () => source.replaceData(next));
    await click('Leistung speichern');
    expect(source.data.modules[0].name).toBe('Anderer Stand');
    expect(container.querySelector('dialog [role="alert"]')?.textContent).toContain(
      'zwischenzeitlich geändert',
    );
  });
  it('bietet konfigurierte Unterbereiche und erhält bestehende Zuordnungen', async () => {
    const next = createGenericTestStudyData();
    next.studyConfig.compulsoryCategory = 'Grundstudium';
    next.studyConfig.compulsoryStructure = { Grundlagen: 12 };
    next.modules[0].compulsoryArea = 'Grundlagen';
    await act(async () => source.replaceData(next));
    await click('„Testleistung“ bearbeiten');
    const select = field('Unterbereich') as HTMLSelectElement;
    expect([...select.options].map((option) => option.value)).toEqual(['', 'Grundlagen']);
    expect(select.value).toBe('Grundlagen');
    await click('Leistung speichern');
    expect(source.data.modules[0].compulsoryArea).toBe('Grundlagen');
  });
});
