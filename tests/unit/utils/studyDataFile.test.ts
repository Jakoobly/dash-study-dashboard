import { describe, expect, it, vi } from 'vitest';
import { writeStudyDataFile, type StudyDataFileHandle } from '../../../src/utils/studyDataFile';

function createHandle(contents = 'previous') {
  const stream = {
    write: vi.fn().mockResolvedValue(undefined),
    close: vi.fn().mockResolvedValue(undefined),
    abort: vi.fn().mockResolvedValue(undefined),
  };
  const handle = {
    name: 'test.json',
    getFile: vi.fn().mockResolvedValue({ text: async () => contents }),
    requestPermission: vi.fn().mockResolvedValue('granted'),
    createWritable: vi.fn().mockResolvedValue(stream),
  };
  return { stream, handle, file: handle as unknown as StudyDataFileHandle };
}
describe('Direktes JSON-Dateischreiben', () => {
  it('schreibt erst nach Freigabe und schließt den Stream', async () => {
    const { file, handle, stream } = createHandle();
    await writeStudyDataFile(file, 'new', 'previous');
    expect(handle.requestPermission).toHaveBeenCalledWith({ mode: 'readwrite' });
    expect(stream.write).toHaveBeenCalledWith('new');
    expect(stream.close).toHaveBeenCalledOnce();
    expect(stream.abort).not.toHaveBeenCalled();
  });
  it('verhindert das Überschreiben einer extern geänderten Datei', async () => {
    const { file, handle } = createHandle('external');
    await expect(writeStudyDataFile(file, 'new', 'previous')).rejects.toThrow(
      'außerhalb der App geändert',
    );
    expect(handle.createWritable).not.toHaveBeenCalled();
  });
  it('schreibt bei verweigerter Berechtigung nichts', async () => {
    const { file, handle } = createHandle();
    handle.requestPermission.mockResolvedValue('denied');
    await expect(writeStudyDataFile(file, 'new')).rejects.toThrow('Keine Schreibfreigabe');
    expect(handle.createWritable).not.toHaveBeenCalled();
  });
  it.each(['write', 'close'] as const)('bricht bei Fehler in %s den Stream ab', async (method) => {
    const { file, stream } = createHandle();
    stream[method].mockRejectedValue(new Error('Schreibfehler'));
    await expect(writeStudyDataFile(file, 'new')).rejects.toThrow('Schreibfehler');
    expect(stream.abort).toHaveBeenCalledOnce();
  });
  it('behandelt auch Lesefehler ohne Überschreibung', async () => {
    const { file, handle } = createHandle();
    handle.getFile.mockRejectedValue(new Error('Datei fehlt'));
    await expect(writeStudyDataFile(file, 'new', 'previous')).rejects.toThrow('Datei fehlt');
    expect(handle.createWritable).not.toHaveBeenCalled();
  });
  it('behält den ursprünglichen Fehler, wenn auch abort fehlschlägt', async () => {
    const { file, stream } = createHandle();
    stream.write.mockRejectedValue(new Error('Originalfehler'));
    stream.abort.mockRejectedValue(new Error('Abbruchfehler'));
    await expect(writeStudyDataFile(file, 'new')).rejects.toThrow('Originalfehler');
  });
});
