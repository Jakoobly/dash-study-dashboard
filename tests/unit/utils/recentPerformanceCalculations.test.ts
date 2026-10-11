import { describe, expect, it } from 'vitest';
import type { StudyModule } from '../../../src/types/study';
import { calculateRecentPerformance } from '../../../src/utils/recentPerformanceCalculations';

const performance = (semester: number, grade = 2, ects = 6): StudyModule => ({
  id: `test-${semester}-${grade}`,
  name: 'Test',
  semester,
  grade,
  ects,
  category: 'compulsory',
  status: 'passed',
  grading: 'graded',
});

describe('Letzte Semester', () => {
  it('verwendet genau die zwei letzten vergangenen Semester mit Noten', () => {
    const result = calculateRecentPerformance(
      [
        performance(1, 4),
        performance(2, 3),
        performance(3, 1),
        performance(4, 4),
        performance(7, 4),
      ],
      4,
    );
    expect(result).toEqual({ gpa: 2, semesters: [2, 3] });
  });
  it('verwendet ein einziges verfügbares Semester', () => {
    expect(calculateRecentPerformance([performance(2, 1.3)], 5)).toEqual({
      gpa: 1.3,
      semesters: [2],
    });
  });
  it('überspringt Semester ohne gültige Noten und ignoriert unbenotete Leistungen', () => {
    const data: StudyModule[] = [
      performance(1, 1),
      performance(3, 3),
      { ...performance(4, 1), grading: 'ungraded' },
      { ...performance(4), grade: undefined },
    ];
    expect(calculateRecentPerformance(data, 5)).toEqual({ gpa: 2, semesters: [1, 3] });
  });
  it('gewichtet alle relevanten Leistungen nach ihren ECTS statt Semester gleich zu gewichten', () => {
    const data = [performance(2, 1, 6), performance(3, 3, 18)];
    const snapshot = structuredClone(data);
    expect(calculateRecentPerformance(data, 4).gpa).toBe(2.5);
    expect(data).toEqual(snapshot);
  });
  it('behält verfügbare Noten eines vergangenen Semesters mit noch ausstehenden Noten', () => {
    expect(
      calculateRecentPerformance(
        [
          performance(3, 1),
          performance(4, 2),
          { ...performance(4), grade: undefined, status: 'current' },
        ],
        5,
      ),
    ).toEqual({ gpa: 1.5, semesters: [3, 4] });
  });
  it('erhält gültige tatsächliche 5,0 und erfindet bei fehlender Zuordnung keine Note', () => {
    expect(calculateRecentPerformance([performance(2, 5)], 3).gpa).toBe(5);
    expect(calculateRecentPerformance([{ ...performance(2), semester: undefined }], 5)).toEqual({
      gpa: null,
      semesters: [],
    });
    expect(calculateRecentPerformance([], 5)).toEqual({ gpa: null, semesters: [] });
    expect(calculateRecentPerformance([performance(1)], NaN)).toEqual({ gpa: null, semesters: [] });
  });
});
