import type { StudyConfig, StudyData } from '../types/study';
import { studyDataVersion } from '../types/studyDataDocument';
import { parseFormNumber } from './formNumbers';
import { validateStudyDataDocument } from './studyDataValidation';

export interface StructureRow {
  id: string;
  originalKey?: string;
  name: string;
  ects: string;
}
export interface StructureDraft {
  totalEcts: string;
  categories: StructureRow[];
  subareas: StructureRow[];
  hasSubareas: boolean;
  parentId: string;
}

export function createStructureDraft(config: StudyConfig): StructureDraft {
  const rows = (structure: Record<string, number>, prefix: string) =>
    Object.entries(structure).map(([name, ects], index) => ({
      id: `${prefix}-${index}`,
      originalKey: name,
      name,
      ects: String(ects).replace('.', ','),
    }));
  const categories = rows(config.ectsStructure, 'category');
  return {
    totalEcts: String(config.totalEcts).replace('.', ','),
    categories,
    subareas: rows(config.compulsoryStructure ?? {}, 'subarea'),
    hasSubareas: config.compulsoryStructure !== undefined,
    parentId:
      categories.find((row) => row.name === (config.compulsoryCategory ?? 'compulsory'))?.id ??
      categories[0]?.id ??
      '',
  };
}

export function applyStructureDraft(
  data: StudyData,
  draft: StructureDraft,
): { valid: true; data: StudyData } | { valid: false; errors: string[] } {
  const errors: string[] = [];
  for (const [label, rows] of [
    ['Hauptbereiche', draft.categories],
    ['Unterbereiche', draft.hasSubareas ? draft.subareas : []],
  ] as const) {
    const names = rows.map((row) => row.name.trim());
    if (names.some((name) => !name)) errors.push(`${label}: Bitte alle Namen ausfüllen.`);
    if (new Set(names).size !== names.length) errors.push(`${label}: Namen müssen eindeutig sein.`);
  }
  const renamed = (rows: StructureRow[]) =>
    new Map(
      rows
        .filter((row) => row.originalKey !== undefined)
        .map((row) => [row.originalKey, row.name.trim()]),
    );
  const categories = renamed(draft.categories);
  const subareas = renamed(draft.subareas);
  for (const module of data.modules) {
    if (!categories.has(module.category))
      errors.push(
        'Ein belegter Hauptbereich darf nicht entfernt werden. Ordne seine Leistungen zuerst um.',
      );
    if (
      draft.hasSubareas &&
      module.compulsoryArea !== undefined &&
      Object.hasOwn(data.studyConfig.compulsoryStructure ?? {}, module.compulsoryArea) &&
      !subareas.has(module.compulsoryArea)
    )
      errors.push(
        'Ein belegter Unterbereich darf nicht entfernt werden. Ordne seine Leistungen zuerst um.',
      );
  }
  if (errors.length) return { valid: false, errors: [...new Set(errors)] };
  const toStructure = (rows: StructureRow[]) =>
    Object.fromEntries(rows.map((row) => [row.name.trim(), parseFormNumber(row.ects)]));
  const config: StudyConfig = {
    ...data.studyConfig,
    totalEcts: parseFormNumber(draft.totalEcts),
    ectsStructure: toStructure(draft.categories),
  };
  delete config.compulsoryStructure;
  delete config.compulsoryCategory;
  if (draft.hasSubareas) {
    config.compulsoryStructure = toStructure(draft.subareas);
    config.compulsoryCategory =
      draft.categories.find((row) => row.id === draft.parentId)?.name.trim() ?? '';
    if (
      data.studyConfig.compulsoryCategory === undefined &&
      config.compulsoryCategory === 'compulsory'
    )
      delete config.compulsoryCategory;
  } else if (
    data.studyConfig.compulsoryStructure === undefined &&
    data.studyConfig.compulsoryCategory !== undefined
  ) {
    const parent = categories.get(data.studyConfig.compulsoryCategory);
    if (parent !== undefined) config.compulsoryCategory = parent;
  }
  const result = validateStudyDataDocument({
    version: studyDataVersion,
    studyConfig: config,
    modules: data.modules.map((module) => ({
      ...module,
      category: categories.get(module.category) ?? module.category,
      ...(draft.hasSubareas && module.compulsoryArea !== undefined
        ? { compulsoryArea: subareas.get(module.compulsoryArea) ?? module.compulsoryArea }
        : {}),
    })),
  });
  if (!result.valid)
    return {
      valid: false,
      errors: result.errors.map((error) =>
        error
          .replace('studyConfig.totalEcts', 'Gesamt-ECTS')
          .replace('studyConfig.ectsStructure', 'Hauptbereiche')
          .replace('studyConfig.compulsoryStructure', 'Unterbereiche')
          .replace('studyConfig.compulsoryCategory', 'Elternbereich')
          .replace(
            'Die Bereichsziele müssen zusammen totalEcts ergeben.',
            'Die Hauptbereichsziele müssen zusammen die Gesamt-ECTS ergeben.',
          ),
      ),
    };
  return {
    valid: true,
    data: { studyConfig: result.document.studyConfig, modules: result.document.modules },
  };
}
