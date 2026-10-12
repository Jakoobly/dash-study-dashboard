// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StudyDataProvider, useStudyData } from '../../../../src/context/StudyDataContext';
import { StudyDataFileSave } from '../../../../src/components/settings/StudyDataFileSave';
import { createGenericTestStudyData } from '../../../fixtures/studyFixtures';

let root: Root;
let container: HTMLDivElement;
let source: ReturnType<typeof useStudyData>;
let contents: string;
let pending: string;
let showSaveFilePicker: ReturnType<typeof vi.fn<() => Promise<unknown>>>;
let write: ReturnType<typeof vi.fn>;
let close: ReturnType<typeof vi.fn>;
function Probe({ visible = true }: { visible?: boolean }) {
  source = useStudyData();
  return visible ? <StudyDataFileSave /> : null;
}
beforeEach(async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  localStorage.clear();
  contents = '';
  write = vi.fn(async (json: string) => {
    pending = json;
  });
  close = vi.fn(async () => {
    contents = pending;
  });
  showSaveFilePicker = vi.fn(async () => ({
    name: 'test.json',
    getFile: async () => ({ text: async () => contents }),
    createWritable: async () => ({ write, close, abort: vi.fn() }),
  }));
  vi.stubGlobal('showSaveFilePicker', showSaveFilePicker);
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
  await render();
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  localStorage.clear();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
async function render(visible = true) {
  await act(async () =>
    root.render(
      <StudyDataProvider initialData={createGenericTestStudyData()}>
        <Probe visible={visible} />
      </StudyDataProvider>,
    ),
  );
}
async function save() {
  await act(async () => {
    await source.file.saveFile();
  });
}
describe('JSON-Datei speichern', () => {
  it('schreibt den aktuellen validierten Stand und merkt die Zieldatei über Seitenwechsel', async () => {
    const data = createGenericTestStudyData();
    data.modules[0].name = 'Bearbeitete Testleistung';
    await act(async () => source.replaceData(data));
    await save();
    expect(JSON.parse(contents)).toEqual({ version: 1, ...data });
    expect(container.textContent).toContain('JSON-Datei gespeichert: test.json');
    expect(source.file.hasChanges).toBe(false);
    await render(false);
    data.modules[0].ects = 5;
    await act(async () => source.replaceData(data));
    expect(source.file.hasChanges).toBe(true);
    expect(JSON.parse(contents).modules[0].ects).toBe(12);
    await render();
    await save();
    expect(showSaveFilePicker).toHaveBeenCalledOnce();
    expect(JSON.parse(contents).modules[0].ects).toBe(5);
    expect(source.file.hasChanges).toBe(false);
  });
  it('überschreibt externe Änderungen nicht und meldet den Konflikt', async () => {
    await save();
    contents = 'extern verändert';
    await save();
    expect(contents).toBe('extern verändert');
    expect(write).toHaveBeenCalledOnce();
    expect(container.querySelector('[role="alert"]')?.textContent).toContain(
      'außerhalb der App geändert',
    );
  });
  it('kann bewusst eine neue Zieldatei wählen', async () => {
    await save();
    await act(async () => {
      await source.file.saveFile(true);
    });
    expect(showSaveFilePicker).toHaveBeenCalledTimes(2);
    expect(write).toHaveBeenCalledTimes(2);
  });
  it('ändert beim Abbruch der Dateiauswahl keine Datei oder Studiendaten', async () => {
    const data = source.data;
    showSaveFilePicker.mockRejectedValue(new DOMException('Abgebrochen', 'AbortError'));
    await save();
    expect(write).not.toHaveBeenCalled();
    expect(source.data).toBe(data);
    expect(container.textContent).toContain('Dateiauswahl abgebrochen');
  });
  it('meldet Schreibfehler ohne falsche Erfolgsmeldung oder Datenverlust', async () => {
    const data = source.data;
    close.mockRejectedValue(new Error('Schreiben fehlgeschlagen'));
    await save();
    expect(source.data).toBe(data);
    expect(source.file.name).toBe('');
    expect(container.querySelector('[role="alert"]')?.textContent).toContain(
      'Schreiben fehlgeschlagen',
    );
    expect(container.querySelector('[role="status"]')).toBeNull();
  });
  it('zeigt in nicht unterstützten Browsern den Download als Alternative', async () => {
    vi.stubGlobal('showSaveFilePicker', undefined);
    await render();
    expect(container.textContent).toContain('nicht');
    expect(container.textContent).toContain('Studiendaten exportieren');
    expect(container.querySelector('button')).toBeNull();
  });
  it('übersetzt verweigerte native Zugriffe in eine deutsche Fehlermeldung', async () => {
    showSaveFilePicker.mockRejectedValue(new DOMException('Access denied', 'NotAllowedError'));
    await save();
    expect(container.querySelector('[role="alert"]')?.textContent).toContain('Schreibfreigabe');
    expect(container.textContent).not.toContain('Access denied');
  });
  it('meldet einen Schreibabbruch als Fehler und kennzeichnet den Dateistand nicht als aktuell', async () => {
    await save();
    close.mockRejectedValue(new DOMException('Aborted', 'AbortError'));
    await save();
    expect(source.file.hasChanges).toBe(true);
    expect(container.querySelector('[role="alert"]')).not.toBeNull();
    expect(container.textContent).not.toContain('Dateiauswahl abgebrochen');
  });
  it('verhindert parallele Schreibvorgänge und markiert währenddessen geänderte Daten als ungespeichert', async () => {
    let resolvePicker: ((value: unknown) => void) | undefined;
    const handle = await showSaveFilePicker();
    showSaveFilePicker.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolvePicker = resolve;
        }),
    );
    let task: Promise<void> | undefined;
    await act(async () => {
      task = source.file.saveFile();
    });
    expect(source.file.saving).toBe(true);
    await act(async () => {
      await source.file.saveFile();
    });
    const next = createGenericTestStudyData();
    next.modules[0].name = 'Während Speichern geändert';
    await act(async () => source.replaceData(next));
    await act(async () => {
      resolvePicker?.(handle);
      await task;
    });
    expect(write).toHaveBeenCalledOnce();
    expect(source.file.hasChanges).toBe(true);
    expect(JSON.parse(contents).modules[0].name).toBe('Testleistung');
  });
});
