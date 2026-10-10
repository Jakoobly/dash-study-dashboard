import { describe, expect, it } from 'vitest';
import type { StudyModule } from '../types/study';
import { calculateHistoricalTrend, calculateLinearRegression, calculateSemesterGradeAverages, predictFromRegression } from './regressionCalculations';

const performance = (overrides: Partial<StudyModule> = {}): StudyModule => ({ id: 'test', name: 'Testleistung', ects: 6, grade: 2, semester: 1, category: 'compulsory', grading: 'graded', status: 'passed', ...overrides });

describe('Semesterbasis des historischen Trends', () => {
  it('gewichtet Semester nach ECTS und sortiert bekannte Semester chronologisch', () => {
    const data = [performance({ semester: 3, grade: 1 }), performance({ grade: 1, ects: 6 }), performance({ grade: 3, ects: 12 })];
    const snapshot = structuredClone(data);
    const averages = calculateSemesterGradeAverages(data);
    expect(averages.map(point => point.semester)).toEqual([1, 3]);
    expect(averages[0].grade).toBeCloseTo(7 / 3);
    expect(averages[0].ects).toBe(18);
    expect(averages[0].moduleCount).toBe(2);
    expect(data).toEqual(snapshot);
  });
  it('ignoriert unbenotete, ungeklärte, fehlende und ungültig zugeordnete Leistungen', () => {
    const data = [performance(), performance({ grading: 'ungraded', grade: 1 }), performance({ grading: 'unknown', grade: 1 }), performance({ grade: undefined }), performance({ semester: undefined }), performance({ semester: 1.5 }), performance({ semester: 0 }), performance({ ects: 0 })];
    expect(calculateSemesterGradeAverages(data)).toEqual([{ semester: 1, grade: 2, ects: 6, moduleCount: 1 }]);
    expect(calculateSemesterGradeAverages([])).toEqual([]);
  });
  it('erhält echte gültige 5,0 statt historische Noten zu begrenzen', () => {
    expect(calculateSemesterGradeAverages([performance({ grade: 5, status: 'failed' })])[0].grade).toBe(5);
  });
});

describe('Lineare Regression', () => {
  it('bestimmt Steigung und Achsenabschnitt einer fallenden Reihe', () => {
    const regression = calculateLinearRegression([{ x: 1, y: 3 }, { x: 2, y: 2 }, { x: 3, y: 1 }]);
    expect(regression).toEqual({ slope: -1, intercept: 4 });
  });
  it('bestimmt eine konstante Reihe und eine steigende Reihe', () => {
    expect(calculateLinearRegression([{ x: 1, y: 2 }, { x: 4, y: 2 }])).toEqual({ slope: 0, intercept: 2 });
    expect(calculateLinearRegression([{ x: 1, y: 1 }, { x: 3, y: 2 }])).toEqual({ slope: 0.5, intercept: 0.5 });
  });
  it('rechnet eine nicht perfekt lineare Reihe ohne Zwischenrundung', () => {
    const regression = calculateLinearRegression([{ x: 1, y: 2 }, { x: 2, y: 3 }, { x: 4, y: 1 }]);
    expect(regression?.slope).toBeCloseTo(-0.428571428571);
    expect(regression?.intercept).toBeCloseTo(3);
  });
  it('liefert ohne zwei verschiedene gültige Semester keine Regression', () => {
    expect(calculateLinearRegression([])).toBeNull();
    expect(calculateLinearRegression([{ x: 1, y: 2 }])).toBeNull();
    expect(calculateLinearRegression([{ x: 1, y: 1 }, { x: 1, y: 2 }])).toBeNull();
    expect(calculateLinearRegression([{ x: NaN, y: 1 }, { x: 2, y: Infinity }])).toBeNull();
  });
  it('ignoriert ungültige Punkte ohne die gültige Basis zu verändern', () => {
    expect(calculateLinearRegression([{ x: 1, y: 1 }, { x: NaN, y: 2 }, { x: 2, y: 2 }])).toEqual({ slope: 1, intercept: 0 });
  });
});

describe('Begrenzte Trendwerte', () => {
  it('begrenzt 0,8 auf 1,0 und 4,3 auf 4,0', () => {
    expect(predictFromRegression({ slope: 0, intercept: 0.8 }, 1)).toBe(1);
    expect(predictFromRegression({ slope: 0, intercept: 4.3 }, 1)).toBe(4);
    expect(predictFromRegression({ slope: -0.1, intercept: 2.2 }, 3)).toBeCloseTo(1.9);
  });
  it('erzeugt keine Nullnote für fehlende oder ungültige Modelle', () => {
    expect(predictFromRegression(null, 1)).toBeNull();
    expect(predictFromRegression({ slope: NaN, intercept: 2 }, 1)).toBeNull();
    expect(predictFromRegression({ slope: 1, intercept: 2 }, Infinity)).toBeNull();
  });
  it('bildet alle geplanten Semester ohne erfundene tatsächliche Noten ab', () => {
    const result = calculateHistoricalTrend([performance({ grade: 3 }), performance({ semester: 3, grade: 2 })], 7);
    expect(result.series).toHaveLength(7);
    expect(result.series[1].actual).toBeNull();
    expect(result.series[6]).toEqual({ semester: 7, label: '7. Sem.', actual: null, trend: 1 });
    expect(calculateHistoricalTrend([performance()], 7).series.every(point => point.trend === null)).toBe(true);
    expect(calculateHistoricalTrend([], 0).series).toEqual([]);
  });
});
