import type { StudyModule, StudyConfig } from '../types/study';
import { studyDataVersion } from '../types/studyDataDocument';
import { validateStudyDataDocument } from './studyDataValidation';
import { getExamTypeLabel } from './studyLabels';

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

export type ModuleNumberField = 'ects' | 'semester' | 'grade';
export type ModuleDraftErrors = Partial<Record<keyof ModuleDraft, string>>;

// Prüft Eingabezeichen, ohne beim Einfügen z. B. aus „3a4“ still „34“ zu machen.
export function isModuleNumberInput(field: ModuleNumberField, value: string): boolean {
  const pattern = field === 'semester' ? /^\d*$/ : /^\d*(?:[.,]\d*)?$/;
  return pattern.exec(value)?.[0] === value;
}

export function getModuleDraftErrors(config: StudyConfig, draft: ModuleDraft): ModuleDraftErrors {
  const result = validateStudyDataDocument({
    version: studyDataVersion,
    studyConfig: config,
    modules: [moduleFromDraft(draft, 'draft')],
  });
  if (result.valid) return {};
  const errors: ModuleDraftErrors = {};
  const messages: ModuleDraftErrors = {
    name: 'Bitte gib einen Namen ein.',
    ects: 'Gib eine endliche ECTS-Zahl größer als 0 ein.',
    semester: 'Gib eine positive ganze Semesterzahl ein oder lass das Feld leer.',
    grade: 'Note von 1,0 bis 5,0; ohne bekannte Note leer lassen.',
  };
  for (const error of result.errors) {
    const match = /^modules\[1\]\.([a-zA-Z]+): (.+)$/.exec(error);
    if (match && Object.hasOwn(draft, match[1])) {
      const field = match[1] as keyof ModuleDraft;
      errors[field] = messages[field] ?? match[2];
    }
  }
  return errors;
}

export function getExamTypeSuggestions(modules: StudyModule[]): string[] {
  const suggestions = [
    'Schriftliche Prüfung',
    'Mündliche Prüfung',
    'Hausarbeit',
    'Projektarbeit',
    'Präsentation',
    'Portfolio',
    'Praktikumsbericht',
    'Abschlussarbeit',
    ...modules.map((module) => module.examType ?? ''),
  ];
  const unique = new Map<string, string>();
  for (const value of suggestions) {
    const label = getExamTypeLabel(value.trim());
    const key = label.toLocaleLowerCase('de');
    if (label && !unique.has(key)) unique.set(key, label);
  }
  return [...unique.values()].sort((a, b) => a.localeCompare(b, 'de'));
}

export function createModuleDraft(config: StudyConfig, module?: StudyModule): ModuleDraft {
  return {
    name: module?.name ?? '',
    code: module?.code ?? '',
    ects: module ? String(module.ects) : '',
    semester: module?.semester === undefined ? '' : String(module.semester),
    category: module?.category ?? Object.keys(config.ectsStructure)[0] ?? '',
    compulsoryArea: module?.compulsoryArea ?? '',
    examType: getExamTypeLabel(module?.examType ?? ''),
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
    ...(draft.examType.trim() ? { examType: getExamTypeLabel(draft.examType.trim()) } : {}),
    ...(draft.compulsoryArea.trim() ? { compulsoryArea: draft.compulsoryArea } : {}),
    ...(draft.semester.trim() ? { semester: parseNumber(draft.semester) } : {}),
    ...(draft.grade.trim() ? { grade: parseNumber(draft.grade) } : {}),
  };
}
