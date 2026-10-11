import { describe, expect, it } from 'vitest';
import type { StudyModule } from '../../../src/types/study';
import { getForecastDataQuality } from '../../../src/utils/forecastDataQuality';

const performance = (index: number): StudyModule => ({
  id: `test-${index}`,
  name: 'Test',
  ects: 6,
  grade: 2,
  status: 'passed',
  category: 'compulsory',
  grading: 'graded',
});

describe('Qualitative Forecast-Datenbasis', () => {
  it.each([
    [0, 'very-low'],
    [5, 'very-low'],
    [6, 'low'],
    [9, 'low'],
    [10, 'usable'],
    [14, 'usable'],
    [15, 'good'],
    [20, 'good'],
    [21, 'very-good'],
  ] as const)('ordnet %i gültige benotete Leistungen der Stufe %s zu', (count, level) => {
    expect(
      getForecastDataQuality(Array.from({ length: count }, (_, index) => performance(index))),
    ).toEqual({ gradedModuleCount: count, level });
  });
  it('zählt nur gültige tatsächliche Noten mit positiven ECTS, einschließlich 5,0', () => {
    const base = performance(0);
    const data: StudyModule[] = [
      base,
      { ...base, grade: 5, status: 'failed' },
      { ...base, grade: undefined },
      { ...base, grading: 'ungraded' },
      { ...base, grading: 'unknown' },
      { ...base, ects: 0 },
      { ...base, grade: NaN },
    ];
    const snapshot = structuredClone(data);
    expect(getForecastDataQuality(data).gradedModuleCount).toBe(2);
    expect(data).toEqual(snapshot);
  });
});
