import type { ForecastGrades, StudyModule } from '../types/study';
import type { MonteCarloForecastResult } from './monteCarloCalculations';
import { calculateForecastGpa } from './forecastCalculations';
import { calculateWeightedGpa } from './gradeCalculations';
import { calculateRecentPerformance } from './recentPerformanceCalculations';
import { calculateLinearRegression, calculateSemesterGradeAverages, predictFromRegression } from './regressionCalculations';

export function calculateModelComparison({ modules, grades, currentSemester, trendSemester, monteCarlo }: {
  modules: StudyModule[]; grades: ForecastGrades; currentSemester: number; trendSemester: number; monteCarlo: MonteCarloForecastResult | null;
}) {
  const recent = calculateRecentPerformance(modules, currentSemester);
  const regression = calculateLinearRegression(calculateSemesterGradeAverages(modules).map(point => ({ x: point.semester, y: point.grade })));
  return [
    { name: 'Manuelles Szenario', grade: calculateForecastGpa(modules, grades), description: 'Bisherige Noten plus deine Annahmen für erfasste offene Leistungen.' },
    { name: 'Aktueller Schnitt', grade: calculateWeightedGpa(modules), description: 'Realer ECTS-gewichteter Schnitt aller gültigen tatsächlichen Noten.' },
    { name: 'Letzte Semester', grade: recent.gpa, description: recent.semesters.length ? `Gewichteter realer Schnitt aus Semester ${recent.semesters.join(' und ')}.` : 'Keine vergangenen Semester mit gültigen Noten vorhanden.' },
    { name: 'Historischer Trend', grade: predictFromRegression(regression, trendSemester), description: `Trendwert für das geplante letzte Semester (${trendSemester}. Semester); keine Abschlussrechnung.` },
    { name: 'Monte-Carlo-Median', grade: monteCarlo?.median ?? null, description: 'Median der simulierten erfassten Noten aus der historischen Notenverteilung.' },
  ];
}
