import type { StudyData } from '../types/study';
import { validateStudyDataDocument } from './studyDataValidation';

export function resolveDefaultStudyData(defaults: StudyData, localDocument?: unknown): StudyData {
  if (localDocument === undefined) return structuredClone(defaults);
  const result = validateStudyDataDocument(localDocument);
  if (!result.valid)
    throw new Error(`Lokale Standarddaten sind ungültig: ${result.errors.join(' ')}`);
  return { modules: result.document.modules, studyConfig: result.document.studyConfig };
}
