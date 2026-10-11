// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StudyDataProvider, useStudyData } from '../../../../src/context/StudyDataContext';
import { createTestStudyData } from '../../../fixtures/studyFixtures';
import { createStudyDataExport } from '../../../../src/utils/studyDataExport';
import { StudyDataExport } from '../../../../src/components/settings/StudyDataExport';

let root: Root;
let container: HTMLDivElement;
let source: ReturnType<typeof useStudyData>;
function Probe() {
  source = useStudyData();
  return <StudyDataExport />;
}
beforeEach(async () => {
  localStorage.clear();
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal(
    'URL',
    class extends URL {
      static createObjectURL = vi.fn(() => 'blob:test-backup');
      static revokeObjectURL = vi.fn();
    },
  );
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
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
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('Lokaler Backup-Download', () => {
  it('erhält trotz isolierter Blob-URL-Mocks den normalen URL-Konstruktor', () => {
    expect(new URL('/backup', 'https://example.test').href).toBe('https://example.test/backup');
  });
  it('exportiert den aktuellen Datenstand als JSON-Blob und räumt URL und Downloadlink auf', async () => {
    const next = createTestStudyData();
    next.studyConfig.studentName = 'Export-Testperson';
    await act(async () => source.replaceData(next));
    let clickedName = '';
    vi.mocked(HTMLAnchorElement.prototype.click).mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      clickedName = this.download;
      expect(this.href).toBe('blob:test-backup');
    });
    vi.useFakeTimers();
    await act(async () => container.querySelector('button')!.click());
    expect(clickedName).toMatch(/^study-dashboard-\d{4}-\d{2}-\d{2}\.json$/);
    expect(container.querySelector('[role="status"]')?.textContent).toContain(clickedName);
    const blob = vi.mocked(URL.createObjectURL).mock.calls[0][0];
    expect(blob).toBeInstanceOf(Blob);
    await act(async () => {
      vi.runOnlyPendingTimers();
    });
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:test-backup');
    // Derselbe echte FileReader wie im Import liest den erzeugten Download-Blob.
    vi.useRealTimers();
    const { readStudyDataFile } = await import('../../../../src/utils/readStudyDataFile');
    expect(await readStudyDataFile(blob as Blob)).toBe(createStudyDataExport(next).json);
    expect(document.querySelector('a[download]')).toBeNull();
  });
  it('fängt einen blockierten Download ab und zeigt einen verständlichen Fehler', async () => {
    vi.mocked(URL.createObjectURL).mockImplementation(() => {
      throw new Error('Download blockiert');
    });
    await act(async () => container.querySelector('button')!.click());
    expect(container.querySelector('[role="alert"]')?.textContent).toContain('Download blockiert');
  });
});
