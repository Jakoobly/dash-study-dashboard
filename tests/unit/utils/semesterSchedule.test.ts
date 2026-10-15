import { describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import {
  getSemesterScheduleErrors,
  isCalendarDate,
  localDateKey,
  resolveSemesterData,
} from '../../../src/utils/semesterSchedule';
import { createGenericTestStudyData } from '../../fixtures/studyFixtures';
import {
  validateStudyDataDocument,
  parseStudyDataDocument,
} from '../../../src/utils/studyDataValidation';
import { createStudyDataExport } from '../../../src/utils/studyDataExport';

const schedule = () => ({
  mode: 'automatic' as const,
  fallbackSemester: 9,
  periods: [
    { semester: 1, startDate: '2025-10-01', endDate: '2026-03-31' },
    { semester: 2, startDate: '2026-04-01', endDate: '2026-09-30' },
    { semester: 3, startDate: '2026-10-15', endDate: '2027-03-31' },
  ],
});
describe('Semesterzeiträume', () => {
  it.each(['2024-02-29', '2026-01-01', '2026-12-31', '2000-02-29'])(
    'akzeptiert Kalendertag %s',
    (day) => expect(isCalendarDate(day)).toBe(true),
  );
  it.each([
    '2026-02-29',
    '2026-02-30',
    '1900-02-29',
    '0000-01-01',
    '2026-13-01',
    '2026-1-1',
    '2026-10-15T12:00:00Z',
    '',
    null,
  ])('weist ungültigen Kalendertag zurück: %s', (day) => expect(isCalendarDate(day)).toBe(false));
  it.each([
    ['Pacific/Kiritimati', '2027-01-01'],
    ['America/Los_Angeles', '2026-12-31'],
    ['UTC', '2026-12-31'],
  ])('verwendet in %s den lokalen Tag %s', (timezone, expected) => {
    const moduleUrl = new URL('../../../src/utils/semesterSchedule.ts', import.meta.url).href;
    const actual = execFileSync(
      process.execPath,
      [
        '--experimental-strip-types',
        '--input-type=module',
        '-e',
        `import { localDateKey } from ${JSON.stringify(moduleUrl)}; process.stdout.write(localDateKey(new Date('2026-12-31T23:30:00Z')));`,
      ],
      { env: { ...process.env, TZ: timezone }, encoding: 'utf8' },
    );
    expect(actual).toBe(expected);
  });
  it('formatiert lokale Kalenderkomponenten mit führenden Nullen', () => {
    expect(localDateKey(new Date(2026, 0, 2))).toBe('2026-01-02');
  });
  it.each([
    ['2025-09-30', 9],
    ['2025-10-01', 1],
    ['2025-12-31', 1],
    ['2026-01-01', 1],
    ['2026-03-31', 1],
    ['2026-04-01', 2],
    ['2026-09-30', 2],
    ['2026-10-01', 9],
    ['2026-10-15', 3],
    ['2027-03-31', 3],
    ['2027-04-01', 9],
  ])('bestimmt am %s das Semester %s einschließlich Grenztagen und Lücken', (day, semester) => {
    const data = createGenericTestStudyData();
    data.studyConfig.semesterSchedule = schedule();
    const before = structuredClone(data);
    const result = resolveSemesterData(data, String(day));
    expect(result.studyConfig.currentSemester).toBe(semester);
    expect(result.modules).toBe(data.modules);
    expect(data).toEqual(before);
  });
  it('erhält manuelle Angaben und unveränderte Referenzen', () => {
    const data = createGenericTestStudyData();
    expect(resolveSemesterData(data, '2026-10-15')).toBe(data);
    data.studyConfig.semesterSchedule = { ...schedule(), mode: 'manual' };
    expect(resolveSemesterData(data, '2026-10-15')).toBe(data);
  });
  it.each([
    null,
    {},
    { ...schedule(), mode: 'other' },
    { ...schedule(), fallbackSemester: 0 },
    { ...schedule(), periods: [] },
    { ...schedule(), periods: null },
    { ...schedule(), unexpected: true },
    { ...schedule(), periods: [{ semester: 1, startDate: '2026-10-15', endDate: '2026-10-14' }] },
    { ...schedule(), periods: [{ semester: 1.5, startDate: '2026-10-15', endDate: '2026-10-16' }] },
    {
      ...schedule(),
      periods: [{ semester: 1, startDate: '2026-10-15', endDate: '2026-10-16', extra: 1 }],
    },
    { ...schedule(), periods: [null] },
  ])('validiert die vollständige optionale Planung: %j', (value) => {
    const data = createGenericTestStudyData();
    const result = validateStudyDataDocument({
      version: 1,
      ...data,
      studyConfig: { ...data.studyConfig, semesterSchedule: value },
    });
    expect(result.valid).toBe(false);
  });
  it('weist doppelte Semester, gemeinsame Grenztage und verkehrte Semesterreihenfolge zurück', () => {
    const duplicate = schedule();
    duplicate.periods[1].semester = 1;
    expect(getSemesterScheduleErrors(duplicate).join(' ')).toContain('einmal');
    const overlap = schedule();
    overlap.periods[1].startDate = '2026-03-31';
    expect(getSemesterScheduleErrors(overlap).join(' ')).toContain('überschneiden');
    const reverse = schedule();
    reverse.periods[0].semester = 5;
    expect(getSemesterScheduleErrors(reverse).join(' ')).toContain('höhere');
  });
  it('exportiert und importiert Modus, Rückfallwert und Zeiträume ohne Verlust', () => {
    const data = createGenericTestStudyData();
    data.studyConfig.semesterSchedule = schedule();
    const result = parseStudyDataDocument(createStudyDataExport(data).json);
    expect(result.valid && result.document.studyConfig.semesterSchedule).toEqual(schedule());
    expect(result.valid && result.document.modules).toEqual(
      JSON.parse(JSON.stringify(data.modules)),
    );
  });
});
