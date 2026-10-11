// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readStudyDataFile } from '../../../src/utils/readStudyDataFile';

afterEach(() => vi.restoreAllMocks());
describe('Lokale Studiendatei lesen', () => {
  it('liest eine ausgewählte Datei als unveränderten Text', async () => {
    await expect(readStudyDataFile(new File(['{"version":1}'], 'test.json'))).resolves.toBe(
      '{"version":1}',
    );
  });
  it('meldet Lesefehler ohne Absturz', async () => {
    vi.spyOn(FileReader.prototype, 'readAsText').mockImplementation(function (this: FileReader) {
      this.dispatchEvent(new Event('error'));
    });
    await expect(readStudyDataFile(new File(['test'], 'test.json'))).rejects.toThrow(
      'nicht gelesen',
    );
  });
  it('meldet einen abgebrochenen Lesevorgang', async () => {
    vi.spyOn(FileReader.prototype, 'readAsText').mockImplementation(function (this: FileReader) {
      this.dispatchEvent(new Event('abort'));
    });
    await expect(readStudyDataFile(new File(['test'], 'test.json'))).rejects.toThrow('abgebrochen');
  });
});
