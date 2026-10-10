import type { StudyModule } from '../types/study';
import { calculateWeightedGpa, getGradedModules } from './gradeCalculations';
import { sumEcts } from './ectsCalculations';

export interface RegressionPoint { x: number; y: number }
export interface LinearRegression { slope: number; intercept: number }

export function calculateSemesterGradeAverages(modules: StudyModule[]) {
  const graded = getGradedModules(modules).filter(module => module.semester !== undefined && Number.isInteger(module.semester) && module.semester > 0);
  const semesters = [...new Set(graded.map(module => module.semester!))].sort((a, b) => a - b);
  return semesters.map(semester => {
    const performances = graded.filter(module => module.semester === semester);
    return { semester, grade: calculateWeightedGpa(performances)!, ects: sumEcts(performances), moduleCount: performances.length };
  });
}

export function calculateLinearRegression(points: RegressionPoint[]): LinearRegression | null {
  const valid = points.filter(point => Number.isFinite(point.x) && Number.isFinite(point.y));
  if (valid.length < 2) return null;
  const meanX = valid.reduce((sum, point) => sum + point.x, 0) / valid.length;
  const meanY = valid.reduce((sum, point) => sum + point.y, 0) / valid.length;
  const varianceX = valid.reduce((sum, point) => sum + (point.x - meanX) ** 2, 0);
  if (varianceX <= 0 || !Number.isFinite(varianceX)) return null;
  const covariance = valid.reduce((sum, point) => sum + (point.x - meanX) * (point.y - meanY), 0);
  const slope = covariance / varianceX;
  const intercept = meanY - slope * meanX;
  return Number.isFinite(slope) && Number.isFinite(intercept) ? { slope, intercept } : null;
}

export function predictFromRegression(regression: LinearRegression | null, semester: number): number | null {
  if (!regression || !Number.isFinite(semester)) return null;
  const prediction = regression.intercept + regression.slope * semester;
  return Number.isFinite(prediction) ? Math.max(1, Math.min(4, prediction)) : null;
}

export function calculateHistoricalTrend(modules: StudyModule[], semesterCount: number) {
  const averages = calculateSemesterGradeAverages(modules);
  const regression = calculateLinearRegression(averages.map(point => ({ x: point.semester, y: point.grade })));
  const count = Math.max(Number.isInteger(semesterCount) && semesterCount > 0 ? semesterCount : 0, ...averages.map(point => point.semester));
  return {
    averages, regression,
    series: Array.from({ length: count }, (_, index) => {
      const semester = index + 1;
      return { semester, label: `${semester}. Sem.`, actual: averages.find(point => point.semester === semester)?.grade ?? null, trend: predictFromRegression(regression, semester) };
    }),
  };
}
