import type { StudyData } from '../types/study';
import { studyDataVersion, type StudyDataDocument } from '../types/studyDataDocument';

export function createStudyDataDocument(data: StudyData): StudyDataDocument {
  return structuredClone({
    version: studyDataVersion,
    studyConfig: data.studyConfig,
    modules: data.modules,
  });
}
