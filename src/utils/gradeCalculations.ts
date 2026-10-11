import type { ModuleCategory, StudyModule } from '../types/study';

export const isValidGrade = (grade: number | undefined): grade is number =>
  grade !== undefined && Number.isFinite(grade) && grade >= 1 && grade <= 5;

export const getGradedModules = (modules: StudyModule[]) =>
  modules.filter(
    (module) =>
      module.grading === 'graded' &&
      isValidGrade(module.grade) &&
      Number.isFinite(module.ects) &&
      module.ects > 0,
  );

export function calculateWeightedGpa(modules: StudyModule[]): number | null {
  const graded = getGradedModules(modules);
  const ects = graded.reduce((sum, module) => sum + module.ects, 0);
  return ects === 0
    ? null
    : graded.reduce((sum, module) => sum + module.grade! * module.ects, 0) / ects;
}

export const calculateSemesterGpa = (modules: StudyModule[], semester: number) =>
  calculateWeightedGpa(modules.filter((module) => module.semester === semester));
export const calculateCategoryGpa = (modules: StudyModule[], category: ModuleCategory) =>
  calculateWeightedGpa(modules.filter((module) => module.category === category));

// Der tatsächliche Schnitt enthält alle gültigen Noten, auch Fehlversuche (5,0).
// Hochschulspezifische Ausschlüsse müssen anhand der Prüfungsordnung ergänzt werden.
