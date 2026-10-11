import { describe, expect, expectTypeOf, it } from 'vitest';
import { createTestStudyData, testModule } from '../../fixtures/studyFixtures';
import { createStudyDataDocument } from '../../../src/utils/studyDataDocument';

describe('Studiendatenformat Version 1', () => {
  it.each([undefined, { Grundlagen: 6, Vertiefung: 6 }])(
    'erhält optionale eigene Bereiche auch im JSON-Backup',
    (structure) => {
      const data = createTestStudyData();
      if (structure === undefined) delete data.studyConfig.compulsoryStructure;
      else data.studyConfig.compulsoryStructure = structure;
      expect(JSON.parse(JSON.stringify(createStudyDataDocument(data)))).toEqual({
        version: 1,
        ...data,
      });
    },
  );
  it('ergänzt die Pflichtversion und erhält das vollständige bestehende Datenmodell', () => {
    const data = createTestStudyData();
    const document = createStudyDataDocument(data);
    expectTypeOf(document.version).toEqualTypeOf<1>();
    expect(document).toEqual({ version: 1, ...data });
    expect(document.studyConfig.plannedSemesters).toBe(4);
    expect(document.studyConfig.currentSemester).toBe(2);
    expect(document.studyConfig.compulsoryStructure?.economics).toBe(6);
  });
  it('erstellt unabhängige Datenkopien ohne React-/Speicherinternas', () => {
    const data = createTestStudyData();
    const document = createStudyDataDocument(data);
    document.modules[0].grade = 4;
    document.studyConfig.ectsStructure.compulsory = 30;
    expect(data.modules[0].grade).toBe(2);
    expect(data.studyConfig.ectsStructure.compulsory).toBe(12);
    expect(Object.keys(document).sort()).toEqual(['modules', 'studyConfig', 'version']);
  });
  it('erhält optionale Felder und unterstützt eine leere Leistungsliste', () => {
    const data = createTestStudyData();
    data.modules = [testModule({ grading: 'ungraded', grade: undefined, semester: undefined })];
    const parsed = JSON.parse(JSON.stringify(createStudyDataDocument(data)));
    expect(parsed.modules[0]).not.toHaveProperty('grade');
    expect(parsed.modules[0]).not.toHaveProperty('semester');
    data.modules = [];
    expect(createStudyDataDocument(data).modules).toEqual([]);
  });
});
