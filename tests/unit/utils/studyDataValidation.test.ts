import { describe, expect, it } from 'vitest';
import {
  createGenericTestStudyData,
  createTestStudyData,
  testModule,
} from '../../fixtures/studyFixtures';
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
  it('akzeptiert ausschließlich eigene Hauptbereiche ohne die bisherigen fünf Schlüssel', () => {
    const data = createStudyDataDocument(createGenericTestStudyData());
    expect(parseStudyDataDocument(JSON.stringify(data))).toEqual({ valid: true, document: data });
  });
  it.each([
    null,
    [],
    'Grundstudium',
    {},
    { Grundstudium: 12 },
    { ' ': 36 },
    { Grundstudium: -36 },
    { Grundstudium: Infinity },
  ])('weist ungültige Hauptbereichsstrukturen zurück: %s', (structure) => {
    const data = createStudyDataDocument(createGenericTestStudyData());
    Object.assign(data.studyConfig, { ectsStructure: structure });
    expect(invalidErrors(data).join(' ')).toContain('ectsStructure');
  });
  it.each(['Unbekannt', 'constructor', 'toString', '', null, 6])(
    'verlangt einen ausdrücklich definierten Modulbereich: %s',
    (category) => {
      const data = createStudyDataDocument(createGenericTestStudyData());
      Object.assign(data.modules[0], { category });
      expect(invalidErrors(data).join(' ')).toContain('.category');
    },
  );
  it('akzeptiert ausdrücklich angelegte Hauptbereiche mit besonderen Namen', () => {
    const data = createStudyDataDocument(createGenericTestStudyData());
    data.studyConfig.ectsStructure = { all: 12, constructor: 6, toString: 18 };
    data.modules.forEach(
      (module, index) => (module.category = ['all', 'constructor', 'toString'][index]),
    );
    expect(validateStudyDataDocument(data).valid).toBe(true);
  });
  it('ordnet eigene Unterbereiche einem eigenen Hauptbereich zu', () => {
    const data = createStudyDataDocument(createGenericTestStudyData());
    data.studyConfig.compulsoryCategory = 'Grundstudium';
    data.studyConfig.compulsoryStructure = { Grundlagen: 6, Vertiefung: 6 };
    data.modules[0].compulsoryArea = 'Grundlagen';
    expect(validateStudyDataDocument(data)).toEqual({ valid: true, document: data });
    data.studyConfig.compulsoryStructure.Vertiefung = 3;
    expect(invalidErrors(data).join(' ')).toContain('Bereichsziel');
  });
  it.each(['Unbekannt', 'constructor', '', null, 6])(
    'weist eine ungültige Elternkategorie zurück: %s',
    (category) => {
      const data = createStudyDataDocument(createGenericTestStudyData());
      Object.assign(data.studyConfig, { compulsoryCategory: category });
      expect(invalidErrors(data).join(' ')).toContain('compulsoryCategory');
    },
  );
  it('weist eine Unterstruktur ohne zugeordneten Hauptbereich zurück', () => {
    const data = createStudyDataDocument(createGenericTestStudyData());
    data.studyConfig.compulsoryStructure = { Grundlagen: 12 };
    expect(invalidErrors(data).join(' ')).toContain('Unterbereiche benötigen');
  });
  it('erlaubt fehlende Pflichtunterbereiche ohne Ergänzungen oder Änderungen an Leistungen', () => {
    const data = document();
    delete data.studyConfig.compulsoryStructure;
    data.modules[0].compulsoryArea = 'Grundlagen';
    expect(validateStudyDataDocument(data)).toEqual({ valid: true, document: data });
    expect(data.studyConfig).not.toHaveProperty('compulsoryStructure');
  });
  it('akzeptiert eigene Bereichsnamen und passende Zuordnungen unverändert', () => {
    const data = document();
    data.studyConfig.compulsoryStructure = {
      Mathematik: 6,
      'Naturwissenschaftliche Grundlagen': 6,
    };
    data.modules[0].compulsoryArea = 'Mathematik';
    expect(parseStudyDataDocument(JSON.stringify(data))).toEqual({ valid: true, document: data });
  });
  it.each([null, [], 'Pflicht'])(
    'weist eine angegebene ungültige Unterstruktur zurück: %s',
    (structure) => {
      const data = document();
      Object.assign(data.studyConfig, { compulsoryStructure: structure });
      expect(invalidErrors(data).join(' ')).toContain('compulsoryStructure');
    },
  );
  it.each([-1, NaN, Infinity, '12', null])('prüft die ECTS eigener Bereiche: %s', (ects) => {
    const data = document();
    Object.assign(data.studyConfig, { compulsoryStructure: { Grundlagen: ects } });
    expect(invalidErrors(data).join(' ')).toContain('compulsoryStructure.Grundlagen');
  });
  it.each(['', '   '])('weist leere Bereichsnamen zurück: %s', (name) => {
    const data = document();
    data.studyConfig.compulsoryStructure = { [name]: 12 };
    expect(invalidErrors(data).join(' ')).toContain('Bereichsnamen');
  });
  it('verlangt passende Summen auch für eigene oder leere Unterbereiche', () => {
    const data = document();
    data.studyConfig.compulsoryStructure = { Grundlagen: 6 };
    expect(invalidErrors(data).join(' ')).toContain('Bereichsziel');
    data.studyConfig.compulsoryStructure = {};
    expect(invalidErrors(data).join(' ')).toContain('Bereichsziel');
    data.studyConfig.ectsStructure.compulsory = 0;
    data.studyConfig.ectsStructure.elective += 12;
    expect(validateStudyDataDocument(data).valid).toBe(true);
  });
  it.each(['', ' ', 12, null])('weist ungültige optionale Zuordnungen zurück: %s', (area) => {
    const data = document();
    delete data.studyConfig.compulsoryStructure;
    Object.assign(data.modules[0], { compulsoryArea: area });
    expect(invalidErrors(data).join(' ')).toContain('compulsoryArea');
  });
  it.each(['Unbekannt', 'toString', 'constructor'])(
    'verlangt einen eigenen konfigurierten Bereich: %s',
    (area) => {
      const data = document();
      data.studyConfig.compulsoryStructure = { Grundlagen: 12 };
      data.modules[0].compulsoryArea = area;
      expect(invalidErrors(data).join(' ')).toContain('nicht in compulsoryStructure definiert');
    },
  );
  it('akzeptiert einen ausdrücklich angelegten Bereich namens constructor', () => {
    const data = document();
    data.studyConfig.compulsoryStructure = { constructor: 12 };
    data.modules[0].compulsoryArea = 'constructor';
    expect(validateStudyDataDocument(data).valid).toBe(true);
  });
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
    for (const key of Object.keys(document().studyConfig).filter(
      (key) => key !== 'compulsoryStructure',
    )) {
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
    data.studyConfig.compulsoryStructure = { economics: -1, computerScience: 6 };
    const errors = invalidErrors(data).join(' ');
    expect(errors).toContain('currentSemester');
    expect(errors).toContain('targetGrade');
    expect(errors).toContain('totalEcts');
    expect(errors).toContain('economics');
    const mismatch = document();
    mismatch.studyConfig.compulsoryStructure = { economics: 9, computerScience: 6 };
    expect(invalidErrors(mismatch).join(' ')).toContain('Bereichsziel');
  });
  it('akzeptiert eine unvollständige Leistungsliste und Semester jenseits der persönlichen Planung', () => {
    const data = document();
    data.studyConfig.currentSemester = 8;
    data.modules[0].semester = 9;
    expect(validateStudyDataDocument(data).valid).toBe(true);
  });
});
