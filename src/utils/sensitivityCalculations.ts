import { gradeOptions, type StudyModule } from '../types/study';
import {
  calculateForecastGpa,
  calculateModuleImpact,
  getForecastModules,
} from './forecastCalculations';

export function calculateGradeSensitivity(modules: StudyModule[], moduleId: string) {
  const module = getForecastModules(modules).find((candidate) => candidate.id === moduleId);
  if (!module || !Number.isFinite(module.ects) || module.ects <= 0) return [];
  return gradeOptions.map((grade) => ({
    grade,
    gpa: calculateForecastGpa(modules, { [module.id]: grade }),
    impact: calculateModuleImpact(modules, module, grade),
  }));
}
