export function readStudyDataFile(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      typeof reader.result === 'string'
        ? resolve(reader.result)
        : reject(new Error('Die Datei konnte nicht als Text gelesen werden.'));
    reader.onerror = () =>
      reject(new Error('Die Datei konnte nicht gelesen werden. Bitte wähle sie erneut aus.'));
    reader.onabort = () => reject(new Error('Das Lesen der Datei wurde abgebrochen.'));
    reader.readAsText(file);
  });
}
