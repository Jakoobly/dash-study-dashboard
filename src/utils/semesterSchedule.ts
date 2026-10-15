import type { StudyConfig, StudyData } from '../types/study';

export function localDateKey(date: Date): string {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}

export function isCalendarDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^(?!0000)\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function getSemesterScheduleErrors(value: unknown): string[] {
  const record = (item: unknown): item is Record<string, unknown> =>
    typeof item === 'object' && item !== null && !Array.isArray(item);
  const semester = (item: unknown): item is number =>
    typeof item === 'number' && Number.isSafeInteger(item) && item > 0;
  if (!record(value))
    return [
      'Semesterplanung: Ein Objekt mit Modus, Rückfallsemester und Zeiträumen ist erforderlich.',
    ];
  const errors: string[] = [];
  if (Object.keys(value).some((key) => !['mode', 'fallbackSemester', 'periods'].includes(key)))
    errors.push('Semesterplanung: Unbekanntes Feld.');
  if (value.mode !== 'manual' && value.mode !== 'automatic')
    errors.push('Semesterplanung: Modus muss manual oder automatic sein.');
  if (!semester(value.fallbackSemester))
    errors.push(
      'Semesterplanung: Der manuelle Rückfallwert muss eine positive ganze Semesterzahl sein.',
    );
  if (!Array.isArray(value.periods))
    return [...errors, 'Semesterplanung: Eine Liste von Zeiträumen ist erforderlich.'];
  if (value.mode === 'automatic' && value.periods.length === 0)
    errors.push('Semesterplanung: Für die Automatik mindestens einen Zeitraum angeben.');
  const validPeriods: { semester: number; startDate: string; endDate: string }[] = [];
  for (const [index, period] of value.periods.entries()) {
    const label = `Zeitraum ${index + 1}`;
    if (!record(period)) {
      errors.push(`${label}: Ein Objekt ist erforderlich.`);
      continue;
    }
    if (Object.keys(period).some((key) => !['semester', 'startDate', 'endDate'].includes(key)))
      errors.push(`${label}: Unbekanntes Feld.`);
    if (!semester(period.semester))
      errors.push(`${label}: Positive ganze Semesterzahl erforderlich.`);
    if (!isCalendarDate(period.startDate) || !isCalendarDate(period.endDate)) {
      errors.push(`${label}: Gültige Start- und Enddaten im Format JJJJ-MM-TT erforderlich.`);
      continue;
    }
    if (period.startDate > period.endDate)
      errors.push(`${label}: Das Ende darf nicht vor dem Beginn liegen.`);
    if (semester(period.semester))
      validPeriods.push({
        semester: period.semester,
        startDate: period.startDate,
        endDate: period.endDate,
      });
  }
  const chronological = validPeriods.sort((a, b) => a.startDate.localeCompare(b.startDate));
  if (new Set(chronological.map((p) => p.semester)).size !== chronological.length)
    errors.push('Semesterplanung: Jede Semesterzahl darf nur einmal vorkommen.');
  for (let i = 1; i < chronological.length; i++) {
    if (chronological[i].startDate <= chronological[i - 1].endDate)
      errors.push('Semesterplanung: Zeiträume dürfen sich auch am Grenztag nicht überschneiden.');
    if (chronological[i].semester <= chronological[i - 1].semester)
      errors.push('Semesterplanung: Spätere Zeiträume benötigen höhere Semesterzahlen.');
  }
  return [...new Set(errors)];
}

export function resolveCurrentSemester(config: StudyConfig, today: string): number {
  const schedule = config.semesterSchedule;
  if (!schedule || schedule.mode === 'manual') return config.currentSemester;
  return (
    schedule.periods.find((period) => period.startDate <= today && period.endDate >= today)
      ?.semester ?? schedule.fallbackSemester
  );
}

export function resolveSemesterData(data: StudyData, today: string): StudyData {
  const currentSemester = resolveCurrentSemester(data.studyConfig, today);
  return currentSemester === data.studyConfig.currentSemester
    ? data
    : { ...data, studyConfig: { ...data.studyConfig, currentSemester } };
}
