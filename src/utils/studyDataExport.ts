import type { StudyData } from '../types/study';
import { createStudyDataDocument } from './studyDataDocument';
import { validateStudyDataDocument } from './studyDataValidation';

export function createStudyDataExport(data: StudyData, date = new Date()) {
  const result = validateStudyDataDocument(createStudyDataDocument(data));
  if (!result.valid)
    throw new Error(
      'Die aktuellen Studiendaten sind ungültig und können nicht als wiederherstellbares Backup exportiert werden.',
    );
  if (!Number.isFinite(date.getTime()))
    throw new Error('Für den Export wird ein gültiges Datum benötigt.');
  const dateStamp = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  return {
    fileName: `study-dashboard-${dateStamp}.json`,
    json: JSON.stringify(result.document, null, 2),
  };
}

export function downloadStudyData(data: StudyData) {
  const backup = createStudyDataExport(data);
  const url = URL.createObjectURL(
    new Blob([backup.json], { type: 'application/json;charset=utf-8' }),
  );
  const link = document.createElement('a');
  link.href = url;
  link.download = backup.fileName;
  try {
    document.body.append(link);
    link.click();
  } finally {
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }
  return backup.fileName;
}
