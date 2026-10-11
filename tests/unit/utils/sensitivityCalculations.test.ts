import { describe, expect, it } from 'vitest';
import type { StudyModule } from '../../../src/types/study';
import { calculateGradeSensitivity } from '../../../src/utils/sensitivityCalculations';

const actual: StudyModule = {
  id: 'actual',
  name: 'Test',
  ects: 6,
  grade: 2,
  category: 'compulsory',
  status: 'passed',
  grading: 'graded',
};
const future: StudyModule = { ...actual, id: 'future', grade: undefined, status: 'planned' };

describe('Sensitivität einer einzelnen offenen Note', () => {
  it.each([6, 12, 18])(
    'gewichtet die gewählte %i-ECTS-Leistung und zählt andere offene Leistungen nicht mit',
    (ects) => {
      const modules = [actual, { ...future, ects }, { ...future, id: 'other', ects: 30 }];
      const snapshot = structuredClone(modules);
      const results = calculateGradeSensitivity(modules, 'future');
      expect(results).toHaveLength(10);
      expect(results[0].gpa).toBe((12 + ects) / (6 + ects));
      expect(results[0].impact).toBeCloseTo((12 + ects) / (6 + ects) - 2);
      expect(results.at(-1)?.gpa).toBe((12 + 4 * ects) / (6 + ects));
      expect(modules).toEqual(snapshot);
    },
  );
  it('verwendet tatsächliche benotete ECTS, ohne unbenotete ECTS im Nenner', () => {
    const results = calculateGradeSensitivity(
      [actual, { ...actual, id: 'ungraded', grading: 'ungraded', ects: 120 }, future],
      'future',
    );
    expect(results[0].gpa).toBe(1.5);
  });
  it('bietet abgeschlossene, unbenotete, ungeklärte, fehlende oder ungültige Leistungen nicht an', () => {
    for (const module of [
      actual,
      { ...future, grading: 'ungraded' as const },
      { ...future, grading: 'unknown' as const },
      { ...future, ects: 0 },
      { ...future, ects: Infinity },
    ])
      expect(calculateGradeSensitivity([module], module.id)).toEqual([]);
    expect(calculateGradeSensitivity([actual, future], 'removed')).toEqual([]);
  });
  it('zeigt ohne bisherigen GPA die neue Note, aber keinen erfundenen Unterschied', () => {
    expect(calculateGradeSensitivity([future], 'future')[0]).toEqual({
      grade: 1,
      gpa: 1,
      impact: null,
    });
  });
});
