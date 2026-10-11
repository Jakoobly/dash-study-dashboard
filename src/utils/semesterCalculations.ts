import type { StudyModule } from '../types/study';
import { calculateWeightedGpa, calculateSemesterGpa } from './gradeCalculations';
import { calculateCompletedEcts } from './ectsCalculations';

export function calculateSemesterStats(modules: StudyModule[], plannedSemesters: number) {
  const semesterCount = Math.max(
    plannedSemesters,
    ...modules.map((module) => module.semester ?? 0),
  );
  return Array.from({ length: semesterCount }, (_, index) => {
    const semester = index + 1;
    const semesterModules = modules.filter((module) => module.semester === semester);
    const previousModules = modules.filter(
      (module) => module.semester !== undefined && module.semester <= semester,
    );
    return {
      semester,
      label: `${semester}. Sem.`,
      grade: calculateSemesterGpa(modules, semester),
      cumulativeGrade: calculateWeightedGpa(previousModules),
      completedEcts: calculateCompletedEcts(semesterModules),
      cumulativeEcts: calculateCompletedEcts(previousModules),
      passedModules: semesterModules.filter((module) => module.status === 'passed').length,
      moduleCount: semesterModules.length,
    };
  });
}
