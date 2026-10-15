// @vitest-environment jsdom
import { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ProfileDialog } from '../../../../src/components/layout/ProfileDialog';
import { StudyDataProvider, useStudyData } from '../../../../src/context/StudyDataContext';
import { useStudyAnalytics } from '../../../../src/hooks/useStudyAnalytics';
import { useForecast } from '../../../../src/hooks/useForecast';
import { createGenericTestStudyData } from '../../../fixtures/studyFixtures';
import { studyDataStorageKey } from '../../../../src/utils/studyDataStorage';
import { forecastStorageKey } from '../../../../src/utils/forecastStorage';

let root: Root;
let container: HTMLDivElement;
let source: ReturnType<typeof useStudyData>;
let analytics: ReturnType<typeof useStudyAnalytics>;
let forecast: ReturnType<typeof useForecast>;
const methods = ['showModal', 'close'] as const;
const originalMethods = methods.map((method) =>
  Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, method),
);
function Probe() {
  source = useStudyData();
  analytics = useStudyAnalytics();
  forecast = useForecast();
  const [open, setOpen] = useState(true);
  return (
    <>
      <button onClick={() => setOpen(true)}>Profil öffnen</button>
      <ProfileDialog open={open} close={() => setOpen(false)} />
    </>
  );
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
  methods.forEach((method, index) => {
    const descriptor = originalMethods[index];
    if (descriptor) Object.defineProperty(HTMLDialogElement.prototype, method, descriptor);
    else Reflect.deleteProperty(HTMLDialogElement.prototype, method);
  });
});
async function click(name: string) {
  const button = [...container.querySelectorAll('button')].find(
    (element) => element.textContent === name || element.getAttribute('aria-label') === name,
  );
  if (!button) throw new Error(`Button fehlt: ${name}`);
  await act(async () => button.click());
}
function field(name: string) {
  const input = container.querySelector<HTMLInputElement>(`input[name="${name}"]`);
  if (!input) throw new Error(`Profilfeld fehlt: ${name}`);
  return input;
}
async function fill(name: string, value: string) {
  const input = field(name);
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

describe('Studienprofil bearbeiten', () => {
  it('validiert neue Zeiträume und wechselt ohne Verlust zwischen Automatik und manuellem Rückfallwert', async () => {
    await click('Profil bearbeiten');
    const select = container.querySelector<HTMLSelectElement>('.semester-schedule select');
    if (!select) throw new Error('Modus fehlt');
    await act(async () => {
      select.value = 'automatic';
      select.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await click('Profil speichern');
    expect(container.querySelector('[data-schedule-error]')?.textContent).toContain(
      'mindestens einen Zeitraum',
    );
    expect(source.data.studyConfig.semesterSchedule).toBeUndefined();
    await click('Zeitraum hinzufügen');
    for (const [label, value] of [
      ['Zeitraum 1: Fachsemester', '6'],
      ['Zeitraum 1: Beginn', '2000-01-01'],
      ['Zeitraum 1: Ende', '2099-12-31'],
    ]) {
      const input = container.querySelector<HTMLInputElement>(`input[aria-label="${label}"]`);
      if (!input) throw new Error('Zeitraumfeld fehlt');
      await act(async () => {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(
          input,
          value,
        );
        input.dispatchEvent(new Event('input', { bubbles: true }));
      });
    }
    await click('Profil speichern');
    expect(source.data.studyConfig.currentSemester).toBe(6);
    expect(source.data.studyConfig.semesterSchedule?.fallbackSemester).toBe(2);
    expect(analytics.semesters).toHaveLength(6);
    await click('Profil bearbeiten');
    expect(field('currentSemester').value).toBe('2');
    const manual = container.querySelector<HTMLSelectElement>('.semester-schedule select');
    if (!manual) throw new Error('Modus fehlt');
    await act(async () => {
      manual.value = 'manual';
      manual.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await click('Profil speichern');
    expect(source.data.studyConfig.currentSemester).toBe(2);
    expect(source.data.studyConfig.semesterSchedule?.periods).toHaveLength(1);
  });
  it('speichert alle Profilfelder und aktualisiert Analysen, Szenario und Browserstand gemeinsam', async () => {
    const modules = structuredClone(source.data.modules);
    const ectsStructure = structuredClone(source.data.studyConfig.ectsStructure);
    await act(async () => {
      forecast.setGrade('thesis', 3);
      forecast.setTarget(1.7);
    });
    await click('Profil bearbeiten');
    expect(document.activeElement).toBe(field('studentName'));
    expect(container.querySelectorAll('form input')).toHaveLength(8);
    await fill('studentName', 'Profil-Testperson');
    await fill('degreeName', 'Neuer Teststudiengang');
    await fill('degreeType', 'M.Sc.');
    await fill('university', 'Neue Testhochschule');
    await fill('regularSemesters', '6');
    await fill('plannedSemesters', '8');
    await fill('currentSemester', '5');
    await fill('targetGrade', '2,3');
    await click('Profil speichern');
    expect(source.data.studyConfig).toMatchObject({
      studentName: 'Profil-Testperson',
      degreeName: 'Neuer Teststudiengang',
      degreeType: 'M.Sc.',
      university: 'Neue Testhochschule',
      regularSemesters: 6,
      plannedSemesters: 8,
      currentSemester: 5,
      targetGrade: 2.3,
      totalEcts: 36,
    });
    expect(source.data.modules).toEqual(modules);
    expect(source.data.studyConfig.ectsStructure).toEqual(ectsStructure);
    expect(analytics.semesters).toHaveLength(8);
    expect(analytics.averageSemesterEcts).toBe(12 / 5);
    expect(analytics.currentGpa).toBe(2);
    expect(forecast.grades.thesis).toBe(3);
    expect(forecast.target).toBe(2.3);
    expect(JSON.parse(localStorage.getItem(forecastStorageKey)!).target).toBe(2.3);
    expect(JSON.parse(localStorage.getItem(studyDataStorageKey)!).studyConfig.studentName).toBe(
      'Profil-Testperson',
    );
    expect(container.textContent).toContain('2,30');
    expect(document.activeElement?.textContent).toBe('Profil bearbeiten');
    await click('Profil bearbeiten');
    expect(field('plannedSemesters').value).toBe('8');
  });
  it('weist ungültige Angaben zurück, fokussiert das erste Feld und bewahrt gespeicherte Daten', async () => {
    const before = source.data;
    await click('Profil bearbeiten');
    await fill('studentName', '');
    await fill('plannedSemesters', '0');
    await fill('targetGrade', '4,1');
    await click('Profil speichern');
    expect(source.data).toBe(before);
    expect(localStorage.getItem(studyDataStorageKey)).toBeNull();
    expect(document.activeElement).toBe(field('studentName'));
    expect(field('plannedSemesters').getAttribute('aria-invalid')).toBe('true');
    expect(container.querySelector('[role="alert"]')?.textContent).toContain('markierten');
    await fill('studentName', 'Testperson');
    await fill('plannedSemesters', '9');
    await fill('targetGrade', '1,0');
    expect(container.querySelector('[role="alert"]')).toBeNull();
    await click('Profil speichern');
    expect(source.data.studyConfig.targetGrade).toBe(1);
  });
  it('verwirft Abbrechen, Schließen und Escape; erneutes Öffnen lädt den tatsächlichen Stand', async () => {
    const before = source.data;
    await click('Profil bearbeiten');
    await fill('plannedSemesters', '12');
    await click('Abbrechen');
    expect(source.data).toBe(before);
    await click('Profil bearbeiten');
    expect(field('plannedSemesters').value).toBe('4');
    await fill('studentName', 'Nicht speichern');
    await click('Profil schließen');
    await click('Profil öffnen');
    await click('Profil bearbeiten');
    expect(field('studentName').value).toBe('Testperson');
    await act(async () =>
      container.querySelector('dialog')?.dispatchEvent(new Event('cancel', { bubbles: true })),
    );
    expect(source.data).toBe(before);
    expect(container.querySelector('form')).toBeNull();
  });
  it('blockiert unzulässige Zahlenzeichen und zeigt Fehler vor dem Speichern', async () => {
    await click('Profil bearbeiten');
    await fill('plannedSemesters', '8');
    await fill('plannedSemesters', '8a9');
    expect(field('plannedSemesters').value).toBe('8');
    expect(field('plannedSemesters').getAttribute('aria-invalid')).toBe('true');
    await fill('plannedSemesters', '0');
    await act(async () =>
      field('plannedSemesters').dispatchEvent(new FocusEvent('focusout', { bubbles: true })),
    );
    expect(container.querySelector('#profile-plannedSemesters-description')?.textContent).toContain(
      'positive ganze',
    );
  });
  it('erlaubt ein aktuelles Semester jenseits der Planung ohne Modulsemester zu ändern', async () => {
    const modules = structuredClone(source.data.modules);
    await click('Profil bearbeiten');
    await fill('currentSemester', '12');
    await click('Profil speichern');
    expect(analytics.semesters).toHaveLength(12);
    expect(source.data.studyConfig.plannedSemesters).toBe(4);
    expect(source.data.modules).toEqual(modules);
  });
  it('behält Änderungen bei Speicherfehlern nutzbar und zeigt die Einschränkung im Profil', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Gesperrt');
    });
    await click('Profil bearbeiten');
    await fill('plannedSemesters', '8');
    await click('Profil speichern');
    expect(source.data.studyConfig.plannedSemesters).toBe(8);
    expect(container.querySelector('[role="alert"]')?.textContent).toContain(
      'Der Browser kann deine Studiendaten nicht speichern',
    );
  });
  it('verhindert das Überschreiben eines zwischenzeitlich übernommenen Datenstands', async () => {
    await click('Profil bearbeiten');
    const next = createGenericTestStudyData();
    next.studyConfig.studentName = 'Zwischenzeitlich importiert';
    await act(async () => source.replaceData(next));
    await click('Profil speichern');
    expect(source.data.studyConfig.studentName).toBe('Zwischenzeitlich importiert');
    expect(container.querySelector('[role="alert"]')?.textContent).toContain('zwischenzeitlich');
  });
  it('stellt das geänderte Profil nach erneutem Mounten aus dem Browserspeicher wieder her', async () => {
    await click('Profil bearbeiten');
    await fill('plannedSemesters', '8');
    await click('Profil speichern');
    await act(async () => root.unmount());
    root = createRoot(container);
    await act(async () =>
      root.render(
        <StudyDataProvider>
          <Probe />
        </StudyDataProvider>,
      ),
    );
    expect(source.data.studyConfig.plannedSemesters).toBe(8);
    await click('Profil bearbeiten');
    expect(field('plannedSemesters').value).toBe('8');
  });
});
