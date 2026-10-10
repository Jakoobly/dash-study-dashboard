import { describe, expect, it } from 'vitest';
import type { StudyModule } from '../types/study';
import { calculateCumulativeGpa } from './cumulativeGpaCalculations';

const performance = (overrides: Partial<StudyModule> = {}): StudyModule => ({ id: 'test', name: 'Test', ects: 6, grade: 2, semester: 1, category: 'compulsory', status: 'passed', grading: 'graded', ...overrides });

describe('Kumulierter GPA nach benoteten ECTS', () => {
  it('sortiert Semester, gruppiert gleiche Semester und kumuliert tatsächliche benotete ECTS', () => {
    const modules = [performance({ semester: 3, ects: 18, grade: 3 }), performance({ grade: 1 }), performance({ grade: 2 })];
    const snapshot = structuredClone(modules);
    expect(calculateCumulativeGpa(modules)).toEqual([{ semester: 1, gradedEcts: 12, gpa: 1.5 }, { semester: 3, gradedEcts: 30, gpa: 2.4 }]);
    expect(modules).toEqual(snapshot);
  });
  it('ignoriert unbenotete, unbekannt zugeordnete und zukünftige Leistungen ohne Note', () => {
    expect(calculateCumulativeGpa([performance(), performance({ grading: 'ungraded' }), performance({ semester: undefined }), performance({ semester: 0 }), performance({ semester: 1.5 }), performance({ grade: undefined, status: 'planned' })])).toEqual([{ semester: 1, gradedEcts: 6, gpa: 2 }]);
    expect(calculateCumulativeGpa([])).toEqual([]);
  });
  it('begrenzt echte 5,0 nicht und zählt eine gültige echte Note unabhängig vom Status einmal', () => {
    expect(calculateCumulativeGpa([performance({ grade: 5, status: 'failed' })])).toEqual([{ semester: 1, gradedEcts: 6, gpa: 5 }]);
  });
});
