import type { StudyModule } from '../types/study';
import { calculateGradedEcts } from './forecastCalculations';
import { calculateWeightedGpa, getGradedModules } from './gradeCalculations';
import { calculateSemesterGradeAverages } from './regressionCalculations';

export function calculateCumulativeGpa(modules: StudyModule[]) {
  const known = getGradedModules(modules).filter(module => module.semester !== undefined && Number.isInteger(module.semester) && module.semester > 0);
  return calculateSemesterGradeAverages(known).map(point => {
    const cumulative = known.filter(module => module.semester! <= point.semester);
    return { semester: point.semester, gradedEcts: calculateGradedEcts(cumulative), gpa: calculateWeightedGpa(cumulative) };
  });
}
