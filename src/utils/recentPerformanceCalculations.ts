import type { StudyModule } from '../types/study';
import { calculateWeightedGpa } from './gradeCalculations';
import { calculateSemesterGradeAverages } from './semesterGradeCalculations';

export function calculateRecentPerformance(modules: StudyModule[], currentSemester: number) {
  const semesters =
    Number.isInteger(currentSemester) && currentSemester > 0
      ? calculateSemesterGradeAverages(modules)
          .filter((point) => point.semester < currentSemester)
          .slice(-2)
          .map((point) => point.semester)
      : [];
  const recentModules = modules.filter(
    (module) => module.semester !== undefined && semesters.includes(module.semester),
  );
  return { gpa: calculateWeightedGpa(recentModules), semesters };
}
