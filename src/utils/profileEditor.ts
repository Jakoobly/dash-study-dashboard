import type { StudyConfig, StudyData } from '../types/study';
import { studyDataVersion } from '../types/studyDataDocument';
import { validateStudyDataDocument } from './studyDataValidation';
import { parseFormNumber } from './formNumbers';

export interface ProfileDraft {
  studentName: string;
  degreeName: string;
  degreeType: string;
  university: string;
  regularSemesters: string;
  plannedSemesters: string;
  currentSemester: string;
  targetGrade: string;
}
export type ProfileDraftErrors = Partial<Record<keyof ProfileDraft, string>>;

export function createProfileDraft(config: StudyConfig): ProfileDraft {
  return {
    studentName: config.studentName,
    degreeName: config.degreeName,
    degreeType: config.degreeType,
    university: config.university,
    regularSemesters: String(config.regularSemesters),
    plannedSemesters: String(config.plannedSemesters),
    currentSemester: String(config.currentSemester),
    targetGrade: String(config.targetGrade).replace('.', ','),
  };
}

export function configFromProfileDraft(config: StudyConfig, draft: ProfileDraft): StudyConfig {
  return {
    ...config,
    studentName: draft.studentName.trim(),
    degreeName: draft.degreeName.trim(),
    degreeType: draft.degreeType.trim(),
    university: draft.university.trim(),
    regularSemesters: parseFormNumber(draft.regularSemesters),
    plannedSemesters: parseFormNumber(draft.plannedSemesters),
    currentSemester: parseFormNumber(draft.currentSemester),
    targetGrade: parseFormNumber(draft.targetGrade),
  };
}

export function getProfileDraftErrors(data: StudyData, draft: ProfileDraft): ProfileDraftErrors {
  const result = validateStudyDataDocument({
    version: studyDataVersion,
    studyConfig: configFromProfileDraft(data.studyConfig, draft),
    modules: data.modules,
  });
  if (result.valid) return {};
  const errors: ProfileDraftErrors = {};
  const messages: ProfileDraftErrors = {
    studentName: 'Bitte gib einen Anzeigenamen ein.',
    degreeName: 'Bitte gib deinen Studiengang ein.',
    degreeType: 'Bitte gib deinen Abschluss ein.',
    university: 'Bitte gib deine Hochschule ein.',
    regularSemesters: 'Gib eine positive ganze Semesterzahl ein.',
    plannedSemesters: 'Gib eine positive ganze Semesterzahl ein.',
    currentSemester: 'Gib eine positive ganze Semesterzahl ein.',
    targetGrade: 'Gib eine Zielnote zwischen 1,0 und 4,0 ein.',
  };
  for (const error of result.errors) {
    const match = /^studyConfig\.([a-zA-Z]+):/.exec(error);
    if (match && Object.hasOwn(draft, match[1])) {
      const field = match[1] as keyof ProfileDraft;
      errors[field] = messages[field];
    }
  }
  return errors;
}
