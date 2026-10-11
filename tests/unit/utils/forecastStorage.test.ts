import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  forecastStorageKey,
  loadForecastSettings,
  saveForecastSettings,
  type ForecastSettings,
} from '../../../src/utils/forecastStorage';

const defaults: ForecastSettings = { grades: { first: 1.3, second: 1.7 }, target: 1.5 };

function createStorage() {
  const entries = new Map<string, string>();
  const storage = {
    getItem: vi.fn((key: string) => entries.get(key) ?? null),
    setItem: vi.fn((key: string, value: string) => {
      entries.set(key, value);
    }),
  };
  vi.stubGlobal('window', { localStorage: storage });
  return storage;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Gespeicherte Forecast-Einstellungen', () => {
  it('verwendet beim ersten Öffnen unabhängige Kopien der Standardwerte', () => {
    createStorage();
    const settings = loadForecastSettings(defaults);
    expect(settings).toEqual(defaults);
    expect(settings.grades).not.toBe(defaults.grades);
  });

  it('stellt Noten und Zielnote nach erneutem Öffnen unverändert wieder her', () => {
    const storage = createStorage();
    const settings = { grades: { first: 2.3, second: 1 }, target: 1.49 };
    expect(saveForecastSettings(settings)).toBe('saved');
    expect(loadForecastSettings(defaults)).toEqual(settings);
    expect(JSON.parse(storage.getItem(forecastStorageKey)!)).toEqual({ version: 1, ...settings });
    expect(defaults).toEqual({ grades: { first: 1.3, second: 1.7 }, target: 1.5 });
  });

  it('ergänzt neue Module und ignoriert gespeicherte IDs ohne offene benotete Leistung', () => {
    const storage = createStorage();
    storage.setItem(
      forecastStorageKey,
      JSON.stringify({ version: 1, grades: { first: 2.3, removed: 4, ungraded: 1 }, target: 1.8 }),
    );
    const result = loadForecastSettings({ grades: { first: 1.3, newlyAdded: 1.7 }, target: 1.5 });
    expect(result).toEqual({ grades: { first: 2.3, newlyAdded: 1.7 }, target: 1.8 });
  });

  it('verwendet für ungültige gespeicherte Noten die jeweilige Standardannahme', () => {
    const storage = createStorage();
    for (const grade of ['1.3', null, 0, 5, 1.49, {}, NaN, Infinity]) {
      storage.setItem(
        forecastStorageKey,
        JSON.stringify({ version: 1, grades: { first: grade, second: 2 }, target: 1.8 }),
      );
      expect(loadForecastSettings(defaults)).toEqual({
        grades: { first: 1.3, second: 2 },
        target: 1.8,
      });
    }
  });

  it('ersetzt ungültige gespeicherte Zielnoten, ohne gültige Notenannahmen zu verlieren', () => {
    const storage = createStorage();
    for (const target of ['1.5', null, 0.9, 4.1, NaN, Infinity]) {
      storage.setItem(
        forecastStorageKey,
        JSON.stringify({ version: 1, grades: { first: 2 }, target }),
      );
      expect(loadForecastSettings(defaults)).toEqual({
        grades: { first: 2, second: 1.7 },
        target: 1.5,
      });
    }
  });

  it('fällt bei beschädigten Daten und unbekannten Speicherformaten auf Standards zurück', () => {
    const storage = createStorage();
    for (const raw of [
      'kaputtes JSON',
      'null',
      '[]',
      '42',
      '"text"',
      '{}',
      '{"version":2,"grades":{"first":4},"target":2}',
    ]) {
      storage.setItem(forecastStorageKey, raw);
      expect(loadForecastSettings(defaults)).toEqual(defaults);
    }
  });

  it('übernimmt gültige Zielnoten auch bei einem ungültigen Notenobjekt', () => {
    const storage = createStorage();
    for (const grades of [null, [], 'text', 42]) {
      storage.setItem(forecastStorageKey, JSON.stringify({ version: 1, grades, target: 2.1 }));
      expect(loadForecastSettings(defaults)).toEqual({ grades: defaults.grades, target: 2.1 });
    }
  });

  it('überschreibt einen gespeicherten Stand nicht mit einer leeren oder ungültigen Zielnote', () => {
    const storage = createStorage();
    saveForecastSettings(defaults);
    const original = storage.getItem(forecastStorageKey);
    for (const target of [NaN, Infinity, -Infinity, 0, 4.1]) {
      expect(saveForecastSettings({ grades: { first: 4 }, target })).toBe('invalid');
      expect(storage.getItem(forecastStorageKey)).toBe(original);
    }
  });

  it('speichert ausschließlich erlaubte angenommene Noten und akzeptiert Zielnoten an beiden Grenzen', () => {
    const storage = createStorage();
    for (const target of [1, 4]) {
      expect(
        saveForecastSettings({
          grades: { first: 1, invalid: 5, invalidOption: 1.49, missing: NaN },
          target,
        }),
      ).toBe('saved');
      expect(JSON.parse(storage.getItem(forecastStorageKey)!)).toEqual({
        version: 1,
        grades: { first: 1 },
        target,
      });
    }
  });

  it('ersetzt beim Zurücksetzen auch den gespeicherten Stand durch die Standards', () => {
    createStorage();
    saveForecastSettings({ grades: { first: 4, second: 4 }, target: 2.5 });
    saveForecastSettings(defaults);
    expect(loadForecastSettings(defaults)).toEqual(defaults);
  });

  it('bleibt ohne Browser verwendbar', () => {
    vi.stubGlobal('window', undefined);
    expect(loadForecastSettings(defaults)).toEqual(defaults);
    expect(saveForecastSettings(defaults)).toBe('unavailable');
  });

  it('fängt einen vom Browser gesperrten Zugriff auf localStorage ab', () => {
    const browser = Object.defineProperty({}, 'localStorage', {
      get: () => {
        throw new Error('Storage blocked');
      },
    });
    vi.stubGlobal('window', browser);
    expect(loadForecastSettings(defaults)).toEqual(defaults);
    expect(saveForecastSettings(defaults)).toBe('unavailable');
  });

  it('fängt Lesefehler ab', () => {
    const storage = createStorage();
    storage.getItem.mockImplementation(() => {
      throw new Error('Read failed');
    });
    expect(loadForecastSettings(defaults)).toEqual(defaults);
  });

  it('meldet Schreibfehler statt einen erfolgreichen Speicherstatus vorzutäuschen', () => {
    const storage = createStorage();
    storage.setItem.mockImplementation(() => {
      throw new Error('Quota exceeded');
    });
    expect(saveForecastSettings(defaults)).toBe('unavailable');
  });
});
