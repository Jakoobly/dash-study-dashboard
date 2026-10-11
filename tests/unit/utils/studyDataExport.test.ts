import { describe, expect, it } from 'vitest';
import {
  createGenericTestStudyData,
  createTestStudyData,
  testModule,
} from '../../fixtures/studyFixtures';
import { createStudyDataExport } from '../../../src/utils/studyDataExport';
import { parseStudyDataDocument } from '../../../src/utils/studyDataValidation';

describe('Versioniertes Studiendatenbackup', () => {
  it('erhält eigene Hauptbereiche und ihre Unterstruktur beim Export und Reimport', () => {
    const data = createGenericTestStudyData();
    data.studyConfig.compulsoryCategory = 'Grundstudium';
    data.studyConfig.compulsoryStructure = { Grundlagen: 12 };
    data.modules[0].compulsoryArea = 'Grundlagen';
    expect(parseStudyDataDocument(createStudyDataExport(data).json)).toEqual({
      valid: true,
      document: { version: 1, ...data },
    });
  });
  it('exportiert und reimportiert semantisch dieselben Daten mit optionalen Feldern und Sondergewichten', () => {
    const data = createTestStudyData();
    data.modules.push(
      testModule({
        id: 'project',
        category: 'project',
        ects: 18,
        semester: 7,
        grade: undefined,
        status: 'planned',
        code: 'test-code',
        examType: 'Projekt',
      }),
      testModule({
        id: 'internship',
        category: 'freeElective',
        ects: 6,
        grade: undefined,
        semester: undefined,
        grading: 'ungraded',
      }),
    );
    const snapshot = structuredClone(data);
    const backup = createStudyDataExport(data, new Date(2026, 9, 10));
    expect(backup.fileName).toBe('study-dashboard-2026-10-10.json');
    const result = parseStudyDataDocument(backup.json);
    expect(result).toEqual({
      valid: true,
      document: { version: 1, ...JSON.parse(JSON.stringify(data)) },
    });
    expect(data).toEqual(snapshot);
  });
  it('übernimmt keine zusätzlichen technischen Root-Felder in das Backup', () => {
    const data = {
      ...createTestStudyData(),
      grades: { future: 4 },
      page: 'forecast',
      persistenceStatus: 'saved',
    };
    expect(Object.keys(JSON.parse(createStudyDataExport(data).json)).sort()).toEqual([
      'modules',
      'studyConfig',
      'version',
    ]);
  });
  it('exportiert auch eine leere Leistungsliste und weist ungültige Daten oder Datumsangaben zurück', () => {
    const data = createTestStudyData();
    data.modules = [];
    expect(parseStudyDataDocument(createStudyDataExport(data).json).valid).toBe(true);
    expect(() => createStudyDataExport(data, new Date(NaN))).toThrow('gültiges Datum');
    data.studyConfig.targetGrade = 5;
    expect(() => createStudyDataExport(data)).toThrow('ungültig');
  });
});
