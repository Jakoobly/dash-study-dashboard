import type { StudyModule } from '../types/study';
import { calculateWeightedGpa, getGradedModules } from './gradeCalculations';
import { sumEcts } from './ectsCalculations';

export function calculateSemesterGradeAverages(modules: StudyModule[]) {
  const graded = getGradedModules(modules).filter(
    (module) =>
      module.semester !== undefined && Number.isInteger(module.semester) && module.semester > 0,
  );
  const semesters = [...new Set(graded.map((module) => module.semester!))].sort((a, b) => a - b);
  return semesters.map((semester) => {
    const performances = graded.filter((module) => module.semester === semester);
    return {
      semester,
      grade: calculateWeightedGpa(performances)!,
      ects: sumEcts(performances),
      moduleCount: performances.length,
    };
  });
}
