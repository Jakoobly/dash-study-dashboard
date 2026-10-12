import { describe, expect, it } from 'vitest';
import {
  createModuleDraft,
  moduleFromDraft,
  isModuleNumberInput,
  getModuleDraftErrors,
  getExamTypeSuggestions,
} from '../../../src/utils/moduleEditor';
import { validateStudyDataDocument } from '../../../src/utils/studyDataValidation';
import { createTestStudyData, createGenericTestStudyData } from '../../fixtures/studyFixtures';

describe('Leistungsformular', () => {
  it('vereinheitlicht nur die bisherige Prüfung in Vorschlägen und Editor, ohne Quelldaten umzuschreiben', () => {
    const data = createTestStudyData();
    data.modules[0].examType = 'Prüfung';
    data.modules[1].examType = 'Klausur';
    const suggestions = getExamTypeSuggestions(data.modules);
    expect(suggestions).not.toContain('Prüfung');
    expect(suggestions).not.toContain('Klausur');
    expect(suggestions.filter((value) => value === 'Schriftliche Prüfung')).toHaveLength(1);
    expect(suggestions).toContain('Mündliche Prüfung');
    expect(createModuleDraft(data.studyConfig, data.modules[0]).examType).toBe(
      'Schriftliche Prüfung',
    );
    expect(data.modules[0].examType).toBe('Prüfung');
  });
  it.each(['', '0', '3', '12', '001'])('erlaubt nur Ziffern im Semesterfeld: %j', (value) => {
    expect(isModuleNumberInput('semester', value)).toBe(true);
  });
  it.each(['a', '-1', '1.5', '1,5', '1e2', '0x10', '12 3', '3a4', '3\n', ' 3'])(
    'weist unzulässige Semesterzeichen zurück: %j',
    (value) => {
      expect(isModuleNumberInput('semester', value)).toBe(false);
    },
  );
  it.each(['ects', 'grade'] as const)(
    'erlaubt Dezimalkomma und -punkt beim Eingeben von %s',
    (field) => {
      for (const value of ['', '1', '4,5', '1.7', '1,', '.5'])
        expect(isModuleNumberInput(field, value)).toBe(true);
      for (const value of ['abc', '-1', '1e2', '0x10', '1,2.3', '1,,2', '2 3'])
        expect(isModuleNumberInput(field, value)).toBe(false);
    },
  );
  it('ordnet Fachfehler den Feldern zu und bewahrt Konfiguration und Entwurf', () => {
    const data = createTestStudyData();
    const draft = {
      ...createModuleDraft(data.studyConfig),
      name: ' ',
      ects: '0',
      semester: '0',
      grading: 'graded' as const,
      grade: '5,1',
    };
    const before = structuredClone({ data, draft });
    expect(getModuleDraftErrors(data.studyConfig, draft)).toMatchObject({
      name: expect.any(String),
      ects: expect.any(String),
      semester: expect.any(String),
      grade: expect.any(String),
    });
    expect({ data, draft }).toEqual(before);
  });
  it('akzeptiert freie Semester jenseits der Planung, Bruch-ECTS und tatsächliche 5,0', () => {
    const data = createTestStudyData();
    const draft = {
      ...createModuleDraft(data.studyConfig, data.modules[0]),
      ects: '4,5',
      semester: '12',
      grade: '5,0',
    };
    expect(getModuleDraftErrors(data.studyConfig, draft)).toEqual({});
    expect(getModuleDraftErrors(data.studyConfig, { ...draft, semester: '', grade: '' })).toEqual(
      {},
    );
  });
  it('bezieht Bereichs- und Benotungsregeln aus der gemeinsamen Validierung', () => {
    const data = createTestStudyData();
    const draft = {
      ...createModuleDraft(data.studyConfig, data.modules[0]),
      category: 'constructor',
      compulsoryArea: 'nicht definiert',
      grading: 'ungraded' as const,
    };
    expect(getModuleDraftErrors(data.studyConfig, draft)).toMatchObject({
      category: expect.any(String),
      compulsoryArea: expect.any(String),
      grade: expect.any(String),
    });
  });
  it('meldet leere Pflichtzahlen und nicht endliche Zahlen als Feldfehler', () => {
    const data = createTestStudyData();
    const draft = createModuleDraft(data.studyConfig, data.modules[0]);
    expect(getModuleDraftErrors(data.studyConfig, { ...draft, ects: '' }).ects).toBeDefined();
    expect(
      getModuleDraftErrors(data.studyConfig, { ...draft, ects: '9'.repeat(310) }).ects,
    ).toBeDefined();
  });
  it('ergänzt typische Prüfungsformen um aktuelle Daten und entfernt Dubletten', () => {
    const data = createTestStudyData();
    data.modules[0].examType = ' klausur ';
    data.modules[1].examType = 'Laborprüfung';
    const before = structuredClone(data.modules);
    const suggestions = getExamTypeSuggestions(data.modules);
    expect(suggestions).toContain('Schriftliche Prüfung');
    expect(suggestions).toContain('Mündliche Prüfung');
    expect(suggestions).toContain('Laborprüfung');
    expect(suggestions).not.toContain('klausur');
    expect(suggestions).not.toContain('');
    expect(data.modules).toEqual(before);
    expect(getExamTypeSuggestions([])).toContain('Hausarbeit');
  });
  it('übernimmt alle bestehenden Felder und erhält beim Speichern die ID', () => {
    const data = createTestStudyData();
    const module = {
      ...data.modules[0],
      code: 'TEST-1',
      examType: 'Schriftliche Prüfung',
      compulsoryArea: 'economics',
      grade: 1.7,
    };
    expect(moduleFromDraft(createModuleDraft(data.studyConfig, module), module.id)).toEqual(module);
  });
  it('startet ohne erfundene ECTS, Note oder Semester und mit ungeklärter Benotung', () => {
    const data = createGenericTestStudyData();
    const draft = createModuleDraft(data.studyConfig);
    expect(draft).toMatchObject({
      ects: '',
      grade: '',
      semester: '',
      grading: 'unknown',
      status: 'planned',
      category: 'Grundstudium',
    });
  });
  it('akzeptiert Kommas, lässt optionale Werte weg und trennt Status von der Note', () => {
    const data = createTestStudyData();
    const draft = {
      ...createModuleDraft(data.studyConfig),
      name: ' Neue Leistung ',
      ects: '4,5',
      grade: '5,0',
      grading: 'graded' as const,
      status: 'current' as const,
    };
    const module = moduleFromDraft(draft, 'new');
    expect(module).toEqual({
      id: 'new',
      name: 'Neue Leistung',
      ects: 4.5,
      grade: 5,
      category: 'compulsory',
      grading: 'graded',
      status: 'current',
    });
    expect(validateStudyDataDocument({ version: 1, ...data, modules: [module] }).valid).toBe(true);
  });
  it.each([
    { ects: '' },
    { ects: '0' },
    { ects: '-1' },
    { ects: 'Infinity' },
    { ects: 'abc' },
    { semester: '1,5' },
    { semester: '0' },
    { grade: '0' },
    { grade: '5,1' },
    { name: ' ' },
    { category: 'constructor' },
    { grading: 'ungraded' as const, grade: '2' },
  ])('überlässt ungültige Angaben der gemeinsamen Datenvalidierung: %j', (overrides) => {
    const data = createTestStudyData();
    const draft = { ...createModuleDraft(data.studyConfig, data.modules[0]), ...overrides };
    expect(
      validateStudyDataDocument({ version: 1, ...data, modules: [moduleFromDraft(draft, 'test')] })
        .valid,
    ).toBe(false);
  });
});
