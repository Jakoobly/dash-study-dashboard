import { useStudyData } from '../context/StudyDataContext';
import { calculateWeightedGpa } from '../utils/gradeCalculations';
import {
  calculateCompletedEcts,
  calculateEctsProgress,
  calculateRemainingEcts,
  calculateStatusEcts,
  calculateEctsStatusDistribution,
} from '../utils/ectsCalculations';
import { calculateSemesterStats } from '../utils/semesterCalculations';
import { statusLabels, type ModuleStatus } from '../types/study';
import {
  calculatePerformanceCounts,
  calculateStudyStructure,
} from '../utils/studyStructureCalculations';

const statusColors: Record<ModuleStatus, string> = {
  passed: '#7fb497',
  current: '#7898b8',
  planned: '#d0b8a8',
  failed: '#b5847c',
};

export function useStudyAnalytics() {
  const {
    data: { modules, studyConfig },
  } = useStudyData();
  const semesters = calculateSemesterStats(
    modules,
    Math.max(studyConfig.plannedSemesters, studyConfig.currentSemester),
  );
  const gradedSemesters = semesters.filter((semester) => semester.grade !== null);
  const currentGpa = calculateWeightedGpa(modules);
  const lastGraded = gradedSemesters.at(-1);
  const previousGpa = lastGraded
    ? calculateWeightedGpa(
        modules.filter(
          (module) => module.semester !== undefined && module.semester < lastGraded.semester,
        ),
      )
    : null;
  const bestSemester = gradedSemesters.reduce<typeof lastGraded>(
    (best, semester) => (!best || semester.grade! < best.grade! ? semester : best),
    undefined,
  );
  const statusStats = (Object.keys(statusLabels) as ModuleStatus[]).map((status) => ({
    status,
    name: statusLabels[status],
    count: modules.filter((module) => module.status === status).length,
    ects: calculateStatusEcts(modules, status),
    color: statusColors[status],
  }));
  const ectsDistribution = calculateEctsStatusDistribution(modules, studyConfig.totalEcts);
  return {
    modules,
    config: studyConfig,
    currentGpa,
    semesters,
    gradedSemesters,
    bestSemester,
    statusStats,
    ectsDistribution: {
      ...ectsDistribution,
      parts: ectsDistribution.parts.map((part) => ({
        ...part,
        name: part.status === 'unrecorded' ? 'Noch nicht erfasst' : statusLabels[part.status],
        color: part.status === 'unrecorded' ? '#b8c4cf' : statusColors[part.status],
      })),
    },
    counts: calculatePerformanceCounts(modules),
    structure: calculateStudyStructure(modules, studyConfig),
    unassignedModules: modules.filter((module) => module.semester === undefined),
    unknownGradingCount: modules.filter((module) => module.grading === 'unknown').length,
    gradeChange: currentGpa !== null && previousGpa !== null ? currentGpa - previousGpa : null,
    completedEcts: calculateCompletedEcts(modules),
    remainingEcts: calculateRemainingEcts(modules, studyConfig.totalEcts),
    progress: calculateEctsProgress(modules, studyConfig.totalEcts),
    passedCount: modules.filter((module) => module.status === 'passed').length,
    averageSemesterGrade: gradedSemesters.length
      ? gradedSemesters.reduce((sum, semester) => sum + semester.grade!, 0) / gradedSemesters.length
      : null,
    averageSemesterEcts:
      studyConfig.currentSemester > 0
        ? calculateCompletedEcts(
            modules.filter(
              (module) =>
                module.semester !== undefined && module.semester <= studyConfig.currentSemester,
            ),
          ) / studyConfig.currentSemester
        : 0,
  };
}
