import { describe, expect, it } from 'vitest';
import { isNumericInput, parseFormNumber } from '../../../src/utils/formNumbers';

describe('Gemeinsame Zahlenfelder', () => {
  it('erlaubt leere Zwischenstände und Ziffern für ganze Zahlen', () => {
    expect(isNumericInput('integer', '')).toBe(true);
    expect(isNumericInput('integer', '12')).toBe(true);
    for (const value of ['1,5', '1.5', '-1', '1e2', '3a4', '3\n'])
      expect(isNumericInput('integer', value)).toBe(false);
  });
  it('erlaubt Dezimalwerte und verwirft fremde Zeichen oder gemischte Trennzeichen', () => {
    for (const value of ['', '1', '1,', '1,7', '1.7'])
      expect(isNumericInput('decimal', value)).toBe(true);
    for (const value of ['1,2.3', '0x10', 'abc', '1e2'])
      expect(isNumericInput('decimal', value)).toBe(false);
  });
  it('liest Zahlen ohne Rundung und behandelt leere Pflichtzahlen als ungültig', () => {
    expect(parseFormNumber('1,2345')).toBe(1.2345);
    expect(parseFormNumber('4.5')).toBe(4.5);
    expect(parseFormNumber('')).toBeNaN();
    expect(parseFormNumber(' ')).toBeNaN();
    expect(parseFormNumber('abc')).toBeNaN();
  });
});
