import { describe, expect, it } from 'vitest';
import { createTestStudyData } from '../test/studyFixtures';
import { createStudyDataDocument } from './studyDataDocument';
import { resolveDefaultStudyData } from './defaultStudyData';
import { modules } from '../data/modules';
import { studyConfig } from '../data/studyConfig';
import { validateStudyDataDocument } from './studyDataValidation';

describe('Öffentliche Vorlagen und private lokale Standards', () => {
  it('startet ohne private Datei mit gültigen neutralen Beispielwerten', () => {
    const data = resolveDefaultStudyData({ modules, studyConfig });
    expect(data.studyConfig.studentName).toBe('Dein Name'); expect(data.modules.every(module => module.name.startsWith('Beispiel:'))).toBe(true);
    expect(validateStudyDataDocument(createStudyDataDocument(data)).valid).toBe(true);
  });
  it('verwendet validierte lokale Standards vollständig und ohne Mutation der Eingaben', () => {
    const defaults = createTestStudyData(); const local = createStudyDataDocument(createTestStudyData()); local.studyConfig.studentName = 'Lokale Testperson';
    const resolved = resolveDefaultStudyData(defaults, local);
    expect(resolved.studyConfig.studentName).toBe('Lokale Testperson'); expect(defaults.studyConfig.studentName).toBe('Testperson');
    resolved.modules[0].grade = 4; expect(local.modules[0].grade).toBe(2);
  });
  it('weist ungültige lokale Dateien ausdrücklich zurück statt Daten still zu korrigieren', () => {
    expect(() => resolveDefaultStudyData(createTestStudyData(), { version: 2 })).toThrow('Lokale Standarddaten sind ungültig');
  });
});
