import type { ForecastGrades, StudyModule } from '../types/study';
import { calculateWeightedGpa, getGradedModules, isValidGrade } from './gradeCalculations';
import { sumEcts } from './ectsCalculations';

export const getOpenModules = (modules: StudyModule[]) =>
  modules.filter(
    (module) =>
      (module.status === 'planned' || module.status === 'current') &&
      (module.grading !== 'graded' || !isValidGrade(module.grade)),
  );

export const getForecastModules = (modules: StudyModule[]) =>
  getOpenModules(modules).filter((module) => module.grading === 'graded');

export function calculateForecastGpa(
  modules: StudyModule[],
  grades: ForecastGrades,
): number | null {
  const simulated = getForecastModules(modules)
    .filter((module) => isValidGrade(grades[module.id]) && grades[module.id] <= 4)
    .map((module) => ({ ...module, grade: grades[module.id] }));
  return calculateWeightedGpa([...getGradedModules(modules), ...simulated]);
}

export function calculateModuleImpact(
  modules: StudyModule[],
  module: StudyModule,
  grade: number,
): number | null {
  if (module.grading !== 'graded' || !isValidGrade(grade) || grade > 4) return null;
  const current = calculateWeightedGpa(modules);
  const next = calculateWeightedGpa([...getGradedModules(modules), { ...module, grade }]);
  return current === null || next === null ? null : next - current;
}

export type TargetResult = {
  status: 'invalid' | 'unreachable' | 'finished' | 'already-secured' | 'reachable';
  requiredGrade: number | null;
};

export function calculateRequiredGrade(
  currentGpa: number | null,
  gradedEcts: number,
  remainingGradedEcts: number,
  target: number,
): TargetResult {
  if (
    !Number.isFinite(gradedEcts) ||
    gradedEcts < 0 ||
    !Number.isFinite(remainingGradedEcts) ||
    remainingGradedEcts < 0 ||
    !isValidGrade(target) ||
    target > 4 ||
    (gradedEcts > 0 && (currentGpa === null || !isValidGrade(currentGpa)))
  ) {
    return { status: 'invalid', requiredGrade: null };
  }
  if (remainingGradedEcts === 0) {
    return {
      status: gradedEcts === 0 ? 'invalid' : currentGpa! <= target ? 'finished' : 'unreachable',
      requiredGrade: null,
    };
  }
  const requiredGrade =
    (target * (gradedEcts + remainingGradedEcts) - (currentGpa ?? 0) * gradedEcts) /
    remainingGradedEcts;
  return {
    status:
      requiredGrade < 1 - 1e-10
        ? 'unreachable'
        : requiredGrade >= 4 - 1e-10
          ? 'already-secured'
          : 'reachable',
    requiredGrade,
  };
}

export function calculateScenarioComparison(modules: StudyModule[], grades: ForecastGrades) {
  const future = getForecastModules(modules);
  const fixedGrades = (grade: number) =>
    Object.fromEntries(future.map((module) => [module.id, grade]));
  // Vergleich auf identischer ECTS-Basis: alle simulierten Module mit 1,0 / Auswahl / 4,0.
  return [
    {
      name: 'Best Case',
      description: 'Alle zukünftigen Noten: 1,0',
      grade: calculateForecastGpa(modules, fixedGrades(1)),
      color: '#8bbdad',
    },
    {
      name: 'Realistisch',
      description: 'Deine aktuelle Planung',
      grade: calculateForecastGpa(modules, grades),
      color: '#7d9bb8',
    },
    {
      name: 'Worst Case',
      description: 'Alle zukünftigen Noten: 4,0',
      grade: calculateForecastGpa(modules, fixedGrades(4)),
      color: '#d0b8a8',
    },
  ];
}

export const calculateGradedEcts = (modules: StudyModule[]) => sumEcts(getGradedModules(modules));
