import type { StudyData } from './study';

export const studyDataVersion = 1 as const;

export interface StudyDataDocument extends StudyData {
  version: typeof studyDataVersion;
}
