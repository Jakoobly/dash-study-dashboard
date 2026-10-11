import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createGenericTestStudyData, createTestStudyData } from '../../fixtures/studyFixtures';
import {
  clearStudyData,
  loadStudyData,
  saveStudyData,
  studyDataStorageKey,
} from '../../../src/utils/studyDataStorage';
import { forecastStorageKey } from '../../../src/utils/forecastStorage';

const entries = new Map<string, string>();
beforeEach(() => {
  entries.clear();
  vi.stubGlobal('window', {
    localStorage: {
      getItem: (key: string) => entries.get(key) ?? null,
      setItem: (key: string, value: string) => entries.set(key, value),
      removeItem: (key: string) => entries.delete(key),
    },
  });
});
afterEach(() => vi.unstubAllGlobals());
describe('Lokaler Studiendatenspeicher', () => {
  it('stellt eigene Hauptbereiche und Unterzuordnungen unverändert wieder her', () => {
    const data = createGenericTestStudyData();
    data.studyConfig.compulsoryCategory = 'Grundstudium';
    data.studyConfig.compulsoryStructure = { Grundlagen: 12 };
    data.modules[0].compulsoryArea = 'Grundlagen';
    expect(saveStudyData(data)).toBe('saved');
    expect(loadStudyData(createTestStudyData())).toEqual({ data, persistenceStatus: 'restored' });
  });
  it.each([undefined, { Grundlagen: 6, Vertiefung: 6 }])(
    'stellt optionale eigene Unterbereiche nach dem Speichern unverändert wieder her',
    (structure) => {
      const data = createTestStudyData();
      if (structure === undefined) delete data.studyConfig.compulsoryStructure;
      else data.studyConfig.compulsoryStructure = structure;
      expect(saveStudyData(data)).toBe('saved');
      expect(loadStudyData(createTestStudyData())).toEqual({ data, persistenceStatus: 'restored' });
    },
  );
  it('löscht gezielt die App-Schlüssel und lässt fremde Daten bestehen', () => {
    entries.set(studyDataStorageKey, 'study');
    entries.set(forecastStorageKey, 'forecast');
    entries.set('other', 'keep');
    expect(clearStudyData()).toBe(true);
    expect([...entries.entries()]).toEqual([['other', 'keep']]);
  });
  it('meldet beim Löschen gesperrten Speicher oder fehlenden Browser', () => {
    vi.stubGlobal('window', {
      localStorage: {
        removeItem: () => {
          throw new Error('Blocked');
        },
      },
    });
    expect(clearStudyData()).toBe(false);
    vi.stubGlobal('window', undefined);
    expect(clearStudyData()).toBe(false);
  });
  it('verwendet ohne gespeicherten Stand unabhängige Standarddaten', () => {
    const defaults = createTestStudyData();
    const result = loadStudyData(defaults);
    expect(result).toEqual({ data: defaults, persistenceStatus: 'default' });
    result.data.modules[0].grade = 4;
    expect(defaults.modules[0].grade).toBe(2);
  });
  it('speichert versionierte Daten und stellt sie statt Standards wieder her', () => {
    const data = createTestStudyData();
    data.studyConfig.studentName = 'Speicher-Testperson';
    expect(saveStudyData(data)).toBe('saved');
    expect(JSON.parse(entries.get(studyDataStorageKey)!).version).toBe(1);
    expect(loadStudyData(createTestStudyData())).toEqual({
      data: JSON.parse(JSON.stringify(data)),
      persistenceStatus: 'restored',
    });
  });
  it.each(['{', '{"version":2}', '{"version":1,"modules":[]}'])(
    'meldet ungültige gespeicherte Daten und erhält sie unangetastet: %s',
    (raw) => {
      entries.set(studyDataStorageKey, raw);
      const result = loadStudyData(createTestStudyData());
      expect(result.persistenceStatus).toBe('invalid');
      expect(result.data).toEqual(createTestStudyData());
      expect(entries.get(studyDataStorageKey)).toBe(raw);
    },
  );
  it('überschreibt einen gültigen Speicherstand nicht mit ungültigen Daten', () => {
    const data = createTestStudyData();
    saveStudyData(data);
    const before = entries.get(studyDataStorageKey);
    data.modules[0].ects = -1;
    expect(saveStudyData(data)).toBe('invalid');
    expect(entries.get(studyDataStorageKey)).toBe(before);
  });
  it('fängt gesperrten Speicher ab und funktioniert ohne Browser', () => {
    vi.stubGlobal(
      'window',
      Object.defineProperty({}, 'localStorage', {
        get: () => {
          throw new Error('Blocked');
        },
      }),
    );
    expect(loadStudyData(createTestStudyData()).persistenceStatus).toBe('unavailable');
    expect(saveStudyData(createTestStudyData())).toBe('unavailable');
    vi.stubGlobal('window', undefined);
    expect(loadStudyData(createTestStudyData()).persistenceStatus).toBe('default');
    expect(saveStudyData(createTestStudyData())).toBe('unavailable');
  });
});
