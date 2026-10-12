import type { StudyModule, StudyConfig } from '../types/study';

export interface ModuleDraft {
  name: string;
  code: string;
  ects: string;
  semester: string;
  category: string;
  compulsoryArea: string;
  examType: string;
  status: StudyModule['status'];
  grading: StudyModule['grading'];
  grade: string;
}

export function createModuleDraft(config: StudyConfig, module?: StudyModule): ModuleDraft {
  return {
    name: module?.name ?? '',
    code: module?.code ?? '',
    ects: module ? String(module.ects) : '',
    semester: module?.semester === undefined ? '' : String(module.semester),
    category: module?.category ?? Object.keys(config.ectsStructure)[0] ?? '',
    compulsoryArea: module?.compulsoryArea ?? '',
    examType: module?.examType ?? '',
    status: module?.status ?? 'planned',
    grading: module?.grading ?? 'unknown',
    grade: module?.grade === undefined ? '' : String(module.grade).replace('.', ','),
  };
}

// Leere Pflichtzahlen bleiben ungültig; deutsche Dezimalkommas sind im Formular erlaubt.
const parseNumber = (value: string) => (value.trim() ? Number(value.replace(',', '.')) : NaN);

export function moduleFromDraft(draft: ModuleDraft, id: string): StudyModule {
  return {
    id,
    name: draft.name.trim(),
    ects: parseNumber(draft.ects),
    category: draft.category,
    status: draft.status,
    grading: draft.grading,
    ...(draft.code.trim() ? { code: draft.code.trim() } : {}),
    ...(draft.examType.trim() ? { examType: draft.examType.trim() } : {}),
    ...(draft.compulsoryArea.trim() ? { compulsoryArea: draft.compulsoryArea } : {}),
    ...(draft.semester.trim() ? { semester: parseNumber(draft.semester) } : {}),
    ...(draft.grade.trim() ? { grade: parseNumber(draft.grade) } : {}),
  };
}
