export type StudyDataFileHandle = Pick<
  FileSystemFileHandle,
  'name' | 'getFile' | 'createWritable'
> & {
  requestPermission?: (options: { mode: 'readwrite' }) => Promise<PermissionState>;
};

type FilePickerWindow = Window & {
  showSaveFilePicker?: (options: {
    suggestedName: string;
    types: { description: string; accept: Record<string, string[]> }[];
  }) => Promise<StudyDataFileHandle>;
};

export const canSaveStudyDataFile = () =>
  typeof window !== 'undefined' &&
  typeof (window as FilePickerWindow).showSaveFilePicker === 'function';

export async function chooseStudyDataFile(): Promise<StudyDataFileHandle> {
  const browser = window as FilePickerWindow;
  if (!browser.showSaveFilePicker)
    throw new Error(
      'Dieser Browser unterstützt das direkte Dateispeichern nicht. Nutze den JSON-Export.',
    );
  return browser.showSaveFilePicker({
    suggestedName: 'study-data.local.json',
    types: [{ description: 'Studyly-Studiendaten', accept: { 'application/json': ['.json'] } }],
  });
}

export async function writeStudyDataFile(
  handle: StudyDataFileHandle,
  json: string,
  expectedContents?: string,
): Promise<void> {
  if (
    handle.requestPermission &&
    (await handle.requestPermission({ mode: 'readwrite' })) !== 'granted'
  )
    throw new Error('Keine Schreibfreigabe. Deine Studiendaten bleiben im Browser erhalten.');
  if (
    expectedContents !== undefined &&
    (await (await handle.getFile()).text()) !== expectedContents
  )
    throw new Error(
      'Die JSON-Datei wurde außerhalb der App geändert. Sie wurde nicht überschrieben. Importiere zuerst den geänderten Stand und wähle die Zieldatei erneut, oder sichere deine Änderungen in einer anderen Datei.',
    );
  const stream = await handle.createWritable();
  try {
    await stream.write(json);
    await stream.close();
  } catch (cause) {
    // Ein fehlgeschlagener Schreibvorgang darf keine unvollständige Datei festschreiben.
    try {
      await stream.abort();
    } catch {
      /* Der Stream kann bereits geschlossen sein. */
    }
    throw cause;
  }
}
