import { describe, expect, it } from 'vitest';
import { createModuleDraft, moduleFromDraft } from '../../../src/utils/moduleEditor';
import { validateStudyDataDocument } from '../../../src/utils/studyDataValidation';
import { createTestStudyData, createGenericTestStudyData } from '../../fixtures/studyFixtures';

describe('Leistungsformular', () => {
  it('übernimmt alle bestehenden Felder und erhält beim Speichern die ID', () => {
    const data = createTestStudyData();
    const module = {
      ...data.modules[0],
      code: 'TEST-1',
      examType: 'Klausur',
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
