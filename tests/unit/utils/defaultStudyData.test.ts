import { describe, expect, it } from 'vitest';
import { createTestStudyData } from '../../fixtures/studyFixtures';
import { createStudyDataDocument } from '../../../src/utils/studyDataDocument';
import { resolveDefaultStudyData } from '../../../src/utils/defaultStudyData';
import { exampleModules as modules } from '../../../src/data/modules.example';
import { exampleStudyConfig as studyConfig } from '../../../src/data/studyConfig.example';
import { validateStudyDataDocument } from '../../../src/utils/studyDataValidation';
import { createDefaultStudyData } from '../../../src/context/StudyDataContext';

describe('Öffentliche Vorlagen und private lokale Standards', () => {
  it('initialisiert die zentrale Standardquelle direkt aus Beispielen und schützt sie vor Mutation', () => {
    const originalName = modules[0].name;
    const defaults = createDefaultStudyData();
    expect(defaults).toEqual({ modules, studyConfig });
    defaults.modules[0].name = 'Geänderte Testkopie';
    defaults.studyConfig.studentName = 'Geänderte Testperson';
    expect(modules[0].name).toBe(originalName);
    expect(studyConfig.studentName).toBe('Dein Name');
  });
  it('startet ohne private Datei mit gültigen neutralen Beispielwerten', () => {
    const data = resolveDefaultStudyData({ modules, studyConfig });
    expect(data.studyConfig.studentName).toBe('Dein Name');
    expect(data.modules.every((module) => module.name.startsWith('Beispiel:'))).toBe(true);
    expect(validateStudyDataDocument(createStudyDataDocument(data)).valid).toBe(true);
  });
  it('verwendet validierte lokale Standards vollständig und ohne Mutation der Eingaben', () => {
    const defaults = createTestStudyData();
    const local = createStudyDataDocument(createTestStudyData());
    local.studyConfig.studentName = 'Lokale Testperson';
    const resolved = resolveDefaultStudyData(defaults, local);
    expect(resolved.studyConfig.studentName).toBe('Lokale Testperson');
    expect(defaults.studyConfig.studentName).toBe('Testperson');
    resolved.modules[0].grade = 4;
    expect(local.modules[0].grade).toBe(2);
  });
  it('weist ungültige lokale Dateien ausdrücklich zurück statt Daten still zu korrigieren', () => {
    expect(() => resolveDefaultStudyData(createTestStudyData(), { version: 2 })).toThrow(
      'Lokale Standarddaten sind ungültig',
    );
  });
});
