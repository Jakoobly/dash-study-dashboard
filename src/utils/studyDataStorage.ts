import type { StudyData } from '../types/study';
import { createStudyDataDocument } from './studyDataDocument';
import { parseStudyDataDocument, validateStudyDataDocument } from './studyDataValidation';
import { forecastStorageKey } from './forecastStorage';

export const studyDataStorageKey = 'studyly.study-data.v1';
export type StudyDataPersistenceStatus =
  'default' | 'restored' | 'saved' | 'unavailable' | 'invalid';

export function loadStudyData(defaults: StudyData): {
  data: StudyData;
  persistenceStatus: StudyDataPersistenceStatus;
} {
  const fallback = structuredClone(defaults);
  try {
    if (typeof window === 'undefined') return { data: fallback, persistenceStatus: 'default' };
    const raw = window.localStorage.getItem(studyDataStorageKey);
    if (raw === null) return { data: fallback, persistenceStatus: 'default' };
    const result = parseStudyDataDocument(raw);
    if (!result.valid) return { data: fallback, persistenceStatus: 'invalid' };
    return {
      data: { studyConfig: result.document.studyConfig, modules: result.document.modules },
      persistenceStatus: 'restored',
    };
  } catch {
    return { data: fallback, persistenceStatus: 'unavailable' };
  }
}

export function saveStudyData(data: StudyData): StudyDataPersistenceStatus {
  const result = validateStudyDataDocument(createStudyDataDocument(data));
  if (!result.valid) return 'invalid';
  try {
    if (typeof window === 'undefined') return 'unavailable';
    window.localStorage.setItem(studyDataStorageKey, JSON.stringify(result.document));
    return 'saved';
  } catch {
    return 'unavailable';
  }
}

export function clearStudyData(): boolean {
  try {
    if (typeof window === 'undefined') return false;
    window.localStorage.removeItem(forecastStorageKey);
    window.localStorage.removeItem(studyDataStorageKey);
    return true;
  } catch {
    return false;
  }
}
