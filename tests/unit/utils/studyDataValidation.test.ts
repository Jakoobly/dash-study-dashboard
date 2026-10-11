import { describe, expect, it } from 'vitest';
import { createTestStudyData, testModule } from '../../fixtures/studyFixtures';
import { createStudyDataDocument } from '../../../src/utils/studyDataDocument';
import {
  parseStudyDataDocument,
  validateStudyDataDocument,
} from '../../../src/utils/studyDataValidation';

const document = () => createStudyDataDocument(createTestStudyData());
const invalidErrors = (value: unknown) => {
  const result = validateStudyDataDocument(value);
  expect(result.valid).toBe(false);
  return result.valid ? [] : result.errors;
};

describe('Validierung von Studiendaten', () => {
  it('übernimmt gültiges JSON unverändert als unabhängige Kopie', () => {
    const data = document();
    expect(parseStudyDataDocument(JSON.stringify(data))).toEqual({
      valid: true,
      document: JSON.parse(JSON.stringify(data)),
    });
    const result = validateStudyDataDocument(data);
    if (!result.valid) throw new Error('Validierung fehlgeschlagen');
    result.document.modules[0].grade = 4;
    expect(data.modules[0].grade).toBe(2);
  });
  it.each(['{', '', 'null', '[]', '42'])(
    'weist ungültiges oder unpassendes JSON zurück: %s',
    (json) => {
      expect(parseStudyDataDocument(json).valid).toBe(false);
    },
  );
  it('verlangt Version, Konfiguration, Leistungsliste und sämtliche Pflichtfelder', () => {
    expect(invalidErrors({}).join(' ')).toContain('Version 1');
    for (const key of Object.keys(document().studyConfig)) {
      const data = document();
      Reflect.deleteProperty(data.studyConfig, key);
      expect(invalidErrors(data).join(' ')).toContain(key);
    }
    for (const key of ['id', 'name', 'ects', 'category', 'status', 'grading']) {
      const data = document();
      Reflect.deleteProperty(data.modules[0], key);
      expect(invalidErrors(data).join(' ')).toContain(key);
    }
  });
  it.each(['category', 'status', 'grading', 'compulsoryArea'])(
    'weist ungültige Werte für %s zurück',
    (key) => {
      const data = document();
      Object.assign(data.modules[0], { [key]: 'invalid' });
      expect(invalidErrors(data).join(' ')).toContain(key);
    },
  );
  it.each([0, -1, Infinity, NaN, '6', null])('weist ungültige ECTS zurück: %s', (ects) => {
    const data = document();
    Object.assign(data.modules[0], { ects });
    expect(invalidErrors(data).join(' ')).toContain('.ects');
  });
  it.each([0, -1, 1.5, Infinity, '2', null])('weist ungültige Semester zurück: %s', (semester) => {
    const data = document();
    Object.assign(data.modules[0], { semester });
    expect(invalidErrors(data).join(' ')).toContain('.semester');
  });
  it.each([0.9, 5.1, NaN, Infinity, '1,3', null])(
    'weist ungültige tatsächliche Noten zurück: %s',
    (grade) => {
      const data = document();
      Object.assign(data.modules[0], { grade });
      expect(invalidErrors(data).join(' ')).toContain('.grade');
    },
  );
  it('erlaubt gültige tatsächliche 5,0, unbenotete Leistungen und unbekannte Semester ohne erfundene Werte', () => {
    const data = document();
    data.modules = [
      testModule({ grade: 5, status: 'failed' }),
      testModule({ id: 'ungraded', grading: 'ungraded', grade: undefined, semester: undefined }),
      testModule({ id: 'unknown', grading: 'unknown', grade: undefined }),
    ];
    expect(parseStudyDataDocument(JSON.stringify(data)).valid).toBe(true);
    data.modules = [];
    expect(validateStudyDataDocument(data).valid).toBe(true);
  });
  it('weist widersprüchliche unbenotete Noten und doppelte IDs zurück', () => {
    const data = document();
    data.modules.push({ ...data.modules[0], grading: 'ungraded' });
    const errors = invalidErrors(data).join(' ');
    expect(errors).toContain('eindeutig');
    expect(errors).toContain('ausdrücklich benotete');
  });
  it.each([0, 2, '1', undefined])(
    'weist nicht unterstützte oder fehlende Versionen zurück: %s',
    (version) => {
      expect(invalidErrors({ ...document(), version }).join(' ')).toContain('Version 1');
    },
  );
  it('weist unbekannte Felder statt stiller Korrekturen zurück', () => {
    const data = document();
    Object.assign(data.modules[0], { credits: 6 });
    expect(invalidErrors(data).join(' ')).toContain('credits');
    expect(data.modules[0]).toHaveProperty('credits', 6);
  });
  it('prüft positive Konfigurationszahlen und zusammenpassende Bereichssummen', () => {
    const data = document();
    data.studyConfig.currentSemester = 1.5;
    data.studyConfig.targetGrade = 5;
    data.studyConfig.ectsStructure.elective = 8;
    data.studyConfig.compulsoryStructure.economics = -1;
    const errors = invalidErrors(data).join(' ');
    expect(errors).toContain('currentSemester');
    expect(errors).toContain('targetGrade');
    expect(errors).toContain('totalEcts');
    expect(errors).toContain('economics');
    const mismatch = document();
    mismatch.studyConfig.compulsoryStructure.economics = 9;
    expect(invalidErrors(mismatch).join(' ')).toContain('Pflichtbereichsziel');
  });
  it('akzeptiert eine unvollständige Leistungsliste und Semester jenseits der persönlichen Planung', () => {
    const data = document();
    data.studyConfig.currentSemester = 8;
    data.modules[0].semester = 9;
    expect(validateStudyDataDocument(data).valid).toBe(true);
  });
});
