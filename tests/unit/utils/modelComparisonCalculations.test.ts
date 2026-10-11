import { describe, expect, it } from 'vitest';
import type { StudyModule } from '../../../src/types/study';
import { calculateModelComparison } from '../../../src/utils/modelComparisonCalculations';

describe('Forecast-Modellvergleich', () => {
  it('vergleicht die unterschiedlichen Bezugsgrößen ohne Mischung oder erfundene Werte', () => {
    const modules: StudyModule[] = [
      {
        id: 'first',
        name: 'Test',
        ects: 6,
        semester: 1,
        grade: 3,
        category: 'compulsory',
        status: 'passed',
        grading: 'graded',
      },
      {
        id: 'second',
        name: 'Test',
        ects: 18,
        semester: 2,
        grade: 2,
        category: 'compulsory',
        status: 'passed',
        grading: 'graded',
      },
      {
        id: 'future',
        name: 'Test',
        ects: 6,
        semester: 4,
        category: 'elective',
        status: 'planned',
        grading: 'graded',
      },
    ];
    const monteCarlo = {
      mean: 2.3,
      median: 2.2,
      q05: 2,
      q25: 2.1,
      q75: 2.4,
      q95: 2.5,
      targetProbability: 0,
      simulations: 10_000,
    };
    const result = calculateModelComparison({
      modules,
      grades: { future: 1 },
      currentSemester: 3,
      monteCarlo,
    });
    expect(result.map((row) => row.grade)).toEqual([2, 2.25, 2.25, 2.2]);
  });
  it('behält fehlende Modellwerte explizit leer', () => {
    expect(
      calculateModelComparison({
        modules: [],
        grades: {},
        currentSemester: 5,
        monteCarlo: null,
      }).every((row) => row.grade === null),
    ).toBe(true);
  });
  it('liefert nur die vier verbleibenden Perspektiven ohne historischen Trend', () => {
    const result = calculateModelComparison({
      modules: [],
      grades: {},
      currentSemester: 7,
      monteCarlo: null,
    });
    expect(result.map((row) => row.name)).toEqual([
      'Manuelles Szenario',
      'Aktueller Schnitt',
      'Letzte Semester',
      'Monte-Carlo-Median',
    ]);
  });
});
