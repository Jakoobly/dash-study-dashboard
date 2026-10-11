import { describe, expect, it } from 'vitest';
import type { StudyModule } from '../../../src/types/study';
import { calculateSemesterGradeAverages } from '../../../src/utils/semesterGradeCalculations';

const performance = (overrides: Partial<StudyModule> = {}): StudyModule => ({
  id: 'test',
  name: 'Testleistung',
  ects: 6,
  grade: 2,
  semester: 1,
  category: 'compulsory',
  grading: 'graded',
  status: 'passed',
  ...overrides,
});

describe('Gewichtete Semesterbasis', () => {
  it('gewichtet Semester nach ECTS und sortiert bekannte Semester chronologisch', () => {
    const data = [
      performance({ semester: 3, grade: 1 }),
      performance({ grade: 1, ects: 6 }),
      performance({ grade: 3, ects: 12 }),
    ];
    const snapshot = structuredClone(data);
    const averages = calculateSemesterGradeAverages(data);
    expect(averages.map((point) => point.semester)).toEqual([1, 3]);
    expect(averages[0].grade).toBeCloseTo(7 / 3);
    expect(averages[0].ects).toBe(18);
    expect(averages[0].moduleCount).toBe(2);
    expect(data).toEqual(snapshot);
  });
  it('ignoriert unbenotete, ungeklärte, fehlende und ungültig zugeordnete Leistungen', () => {
    const data = [
      performance(),
      performance({ grading: 'ungraded', grade: 1 }),
      performance({ grading: 'unknown', grade: 1 }),
      performance({ grade: undefined }),
      performance({ semester: undefined }),
      performance({ semester: 1.5 }),
      performance({ semester: 0 }),
      performance({ ects: 0 }),
    ];
    expect(calculateSemesterGradeAverages(data)).toEqual([
      { semester: 1, grade: 2, ects: 6, moduleCount: 1 },
    ]);
    expect(calculateSemesterGradeAverages([])).toEqual([]);
  });
  it('erhält echte gültige 5,0 unabhängig vom Leistungsstatus', () => {
    expect(
      calculateSemesterGradeAverages([performance({ grade: 5, status: 'failed' })])[0].grade,
    ).toBe(5);
  });
});
