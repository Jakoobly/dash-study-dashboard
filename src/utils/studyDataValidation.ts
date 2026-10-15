import { gradingLabels, statusLabels } from '../types/study';
import { studyDataVersion, type StudyDataDocument } from '../types/studyDataDocument';
import { isValidGrade } from './gradeCalculations';
import { getSemesterScheduleErrors } from './semesterSchedule';

export type StudyDataValidationResult =
  { valid: true; document: StudyDataDocument } | { valid: false; errors: string[] };

const isRecord = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value);
const isPositive = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value > 0;
const isSemester = (value: unknown) => isPositive(value) && Number.isInteger(value);
const isLabelKey = (value: unknown, labels: object) =>
  typeof value === 'string' && Object.hasOwn(labels, value);

function checkUnknownFields(
  record: Record<string, unknown>,
  allowed: string[],
  path: string,
  errors: string[],
) {
  for (const key of Object.keys(record))
    if (!allowed.includes(key)) errors.push(`${path}.${key}: Unbekanntes Feld in Version 1.`);
}

function checkStructure(
  value: unknown,
  keys: string[],
  path: string,
  errors: string[],
): number | null {
  if (!isRecord(value)) {
    errors.push(`${path}: Bereichsstruktur fehlt oder ist kein Objekt.`);
    return null;
  }
  checkUnknownFields(value, keys, path, errors);
  let total = 0;
  let valid = true;
  for (const key of keys) {
    if (!key.trim()) {
      errors.push(`${path}: Bereichsnamen dürfen nicht leer sein.`);
      valid = false;
    }
    const target = value[key];
    if (typeof target !== 'number' || !Number.isFinite(target) || target < 0) {
      errors.push(`${path}.${key}: Nicht negative endliche ECTS-Zahl erforderlich.`);
      valid = false;
    } else total += target;
  }
  return valid ? total : null;
}

export function validateStudyDataDocument(value: unknown): StudyDataValidationResult {
  const errors: string[] = [];
  if (!isRecord(value))
    return {
      valid: false,
      errors: ['Die Datei muss ein JSON-Objekt mit version, studyConfig und modules enthalten.'],
    };
  checkUnknownFields(value, ['version', 'studyConfig', 'modules'], 'Datei', errors);
  if (value.version !== studyDataVersion)
    errors.push('version: Nur Datenformat Version 1 wird unterstützt.');
  const config = value.studyConfig;
  if (!isRecord(config)) errors.push('studyConfig: Die vollständige Studienkonfiguration fehlt.');
  else {
    checkUnknownFields(
      config,
      [
        'studentName',
        'degreeName',
        'degreeType',
        'university',
        'totalEcts',
        'regularSemesters',
        'plannedSemesters',
        'currentSemester',
        'semesterSchedule',
        'targetGrade',
        'ectsStructure',
        'compulsoryStructure',
        'compulsoryCategory',
      ],
      'studyConfig',
      errors,
    );
    for (const key of ['studentName', 'degreeName', 'degreeType', 'university'])
      if (typeof config[key] !== 'string' || !config[key].trim())
        errors.push(`studyConfig.${key}: Nicht leerer Text erforderlich.`);
    if (!isPositive(config.totalEcts))
      errors.push('studyConfig.totalEcts: Positive endliche ECTS-Zahl erforderlich.');
    for (const key of ['regularSemesters', 'plannedSemesters', 'currentSemester'])
      if (!isSemester(config[key]))
        errors.push(`studyConfig.${key}: Positive ganze Semesterzahl erforderlich.`);
    if (config.semesterSchedule !== undefined)
      errors.push(...getSemesterScheduleErrors(config.semesterSchedule));
    if (
      typeof config.targetGrade !== 'number' ||
      !Number.isFinite(config.targetGrade) ||
      config.targetGrade < 1 ||
      config.targetGrade > 4
    )
      errors.push('studyConfig.targetGrade: Zielnote zwischen 1,0 und 4,0 erforderlich.');
    const categoryTotal = checkStructure(
      config.ectsStructure,
      isRecord(config.ectsStructure) ? Object.keys(config.ectsStructure) : [],
      'studyConfig.ectsStructure',
      errors,
    );
    const compulsoryTotal =
      config.compulsoryStructure === undefined
        ? null
        : checkStructure(
            config.compulsoryStructure,
            isRecord(config.compulsoryStructure) ? Object.keys(config.compulsoryStructure) : [],
            'studyConfig.compulsoryStructure',
            errors,
          );
    if (
      categoryTotal !== null &&
      isPositive(config.totalEcts) &&
      Math.abs(categoryTotal - config.totalEcts) > 1e-8
    )
      errors.push(
        'studyConfig.ectsStructure: Die Bereichsziele müssen zusammen totalEcts ergeben.',
      );
    const parentCategory =
      config.compulsoryCategory === undefined ? 'compulsory' : config.compulsoryCategory;
    const validParentCategory =
      typeof parentCategory === 'string' &&
      parentCategory.trim().length > 0 &&
      isRecord(config.ectsStructure) &&
      Object.hasOwn(config.ectsStructure, parentCategory);
    if (config.compulsoryCategory !== undefined && !validParentCategory)
      errors.push(
        'studyConfig.compulsoryCategory: Einen in ectsStructure definierten Hauptbereich angeben.',
      );
    if (compulsoryTotal !== null) {
      if (!validParentCategory)
        errors.push(
          'studyConfig.compulsoryStructure: Unterbereiche benötigen einen definierten Hauptbereich; bei eigenen Namen compulsoryCategory angeben.',
        );
      else if (
        isRecord(config.ectsStructure) &&
        typeof config.ectsStructure[parentCategory] === 'number' &&
        Math.abs(compulsoryTotal - config.ectsStructure[parentCategory]) > 1e-8
      )
        errors.push(
          'studyConfig.compulsoryStructure: Die Unterbereiche müssen zusammen das gewählte Bereichsziel ergeben.',
        );
    }
  }
  if (!Array.isArray(value.modules))
    errors.push('modules: Eine Liste von Leistungen ist erforderlich.');
  else {
    const ids = new Set<string>();
    value.modules.forEach((module: unknown, index: number) => {
      const path = `modules[${index + 1}]`;
      if (!isRecord(module)) {
        errors.push(`${path}: Leistung muss ein Objekt sein.`);
        return;
      }
      checkUnknownFields(
        module,
        [
          'id',
          'name',
          'ects',
          'category',
          'status',
          'grading',
          'code',
          'grade',
          'semester',
          'compulsoryArea',
          'examType',
        ],
        path,
        errors,
      );
      for (const key of ['id', 'name'])
        if (typeof module[key] !== 'string' || !module[key].trim())
          errors.push(`${path}.${key}: Nicht leerer Text erforderlich.`);
      if (typeof module.id === 'string') {
        if (ids.has(module.id)) errors.push(`${path}.id: Leistungs-IDs müssen eindeutig sein.`);
        ids.add(module.id);
      }
      if (!isPositive(module.ects))
        errors.push(`${path}.ects: Positive endliche ECTS-Zahl erforderlich.`);
      if (
        typeof module.category !== 'string' ||
        !module.category.trim() ||
        !isRecord(config) ||
        !isRecord(config.ectsStructure) ||
        !Object.hasOwn(config.ectsStructure, module.category)
      )
        errors.push(
          `${path}.category: Einen in ectsStructure definierten Leistungsbereich angeben.`,
        );
      if (!isLabelKey(module.status, statusLabels))
        errors.push(`${path}.status: Ungültiger Leistungsstatus.`);
      if (!isLabelKey(module.grading, gradingLabels))
        errors.push(`${path}.grading: Benotung muss graded, ungraded oder unknown sein.`);
      if (module.semester !== undefined && !isSemester(module.semester))
        errors.push(`${path}.semester: Falls angegeben, positive ganze Semesterzahl erforderlich.`);
      if (module.grade !== undefined) {
        if (typeof module.grade !== 'number' || !isValidGrade(module.grade))
          errors.push(
            `${path}.grade: Falls angegeben, gültige Note zwischen 1,0 und 5,0 erforderlich.`,
          );
        if (module.grading !== 'graded')
          errors.push(
            `${path}.grade: Nur ausdrücklich benotete Leistungen dürfen eine Note enthalten.`,
          );
      }
      if (
        module.compulsoryArea !== undefined &&
        (typeof module.compulsoryArea !== 'string' || !module.compulsoryArea.trim())
      )
        errors.push(`${path}.compulsoryArea: Falls angegeben, nicht leerer Text erforderlich.`);
      else if (
        typeof module.compulsoryArea === 'string' &&
        isRecord(config) &&
        isRecord(config.compulsoryStructure) &&
        !Object.hasOwn(config.compulsoryStructure, module.compulsoryArea)
      )
        errors.push(
          `${path}.compulsoryArea: Der Unterbereich ist nicht in compulsoryStructure definiert.`,
        );
      for (const key of ['code', 'examType'])
        if (module[key] !== undefined && typeof module[key] !== 'string')
          errors.push(`${path}.${key}: Falls angegeben, Text erforderlich.`);
    });
  }
  if (errors.length) return { valid: false, errors };
  // Alle Felder wurden vor dieser Typgrenze geprüft; es erfolgen keine Korrekturen.
  return { valid: true, document: structuredClone(value) as unknown as StudyDataDocument };
}

export function parseStudyDataDocument(json: string): StudyDataValidationResult {
  let value: unknown;
  try {
    value = JSON.parse(json);
  } catch {
    return {
      valid: false,
      errors: [
        'Die Datei enthält kein gültiges JSON. Bitte prüfe Klammern, Kommas und Anführungszeichen.',
      ],
    };
  }
  return validateStudyDataDocument(value);
}
