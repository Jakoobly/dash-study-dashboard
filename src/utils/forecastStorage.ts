import { gradeOptions, type ForecastGrades } from '../types/study';

export interface ForecastSettings {
  grades: ForecastGrades;
  target: number;
}

export type ForecastPersistenceStatus = 'saved' | 'unavailable' | 'invalid';
export const forecastStorageKey = 'studyly.forecast.v1';

export function loadForecastSettings(defaults: ForecastSettings): ForecastSettings {
  const fallback = { grades: { ...defaults.grades }, target: defaults.target };
  try {
    if (typeof window === 'undefined') return fallback;
    const raw = window.localStorage.getItem(forecastStorageKey);
    if (raw === null) return fallback;
    const stored: unknown = JSON.parse(raw);
    if (
      stored === null ||
      typeof stored !== 'object' ||
      Array.isArray(stored) ||
      !('version' in stored) ||
      stored.version !== 1
    )
      return fallback;

    const savedGrades =
      'grades' in stored &&
      stored.grades !== null &&
      typeof stored.grades === 'object' &&
      !Array.isArray(stored.grades)
        ? (stored.grades as Record<string, unknown>)
        : {};
    const grades = Object.fromEntries(
      Object.entries(defaults.grades).map(([id, defaultGrade]) => {
        const savedGrade = Object.hasOwn(savedGrades, id) ? savedGrades[id] : undefined;
        return [
          id,
          typeof savedGrade === 'number' && gradeOptions.includes(savedGrade)
            ? savedGrade
            : defaultGrade,
        ];
      }),
    );
    const target =
      'target' in stored &&
      typeof stored.target === 'number' &&
      Number.isFinite(stored.target) &&
      stored.target >= 1 &&
      stored.target <= 4
        ? stored.target
        : defaults.target;
    return { grades, target };
  } catch {
    return fallback;
  }
}

export function saveForecastSettings(settings: ForecastSettings): ForecastPersistenceStatus {
  if (!Number.isFinite(settings.target) || settings.target < 1 || settings.target > 4)
    return 'invalid';
  try {
    if (typeof window === 'undefined') return 'unavailable';
    const grades = Object.fromEntries(
      Object.entries(settings.grades).filter(([, grade]) => gradeOptions.includes(grade)),
    );
    window.localStorage.setItem(
      forecastStorageKey,
      JSON.stringify({ version: 1, grades, target: settings.target }),
    );
    return 'saved';
  } catch {
    return 'unavailable';
  }
}
