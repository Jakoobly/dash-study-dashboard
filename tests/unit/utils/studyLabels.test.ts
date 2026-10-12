import { describe, expect, it } from 'vitest';
import { getCategoryLabel, getExamTypeLabel } from '../../../src/utils/studyLabels';

describe('Prüfungsform-Bezeichnungen', () => {
  it.each(['Prüfung', 'Klausur', 'klausur', ' PRÜFUNG '])(
    'zeigt %s einheitlich als schriftliche Prüfung',
    (value) => {
      expect(getExamTypeLabel(value)).toBe('Schriftliche Prüfung');
    },
  );
  it.each([
    'Mündliche Prüfung',
    'Klausur mit Fachgespräch',
    'Schriftliche Prüfung',
    'Laborprüfung',
    'Prüfung mit Fachgespräch',
    '',
  ])('erhält spezifische und freie Prüfungsformen: %s', (value) => {
    expect(getExamTypeLabel(value)).toBe(value);
  });
});

describe('Anzeigenamen frei wählbarer Hauptbereiche', () => {
  it.each(['Masterarbeit', 'Labor & Praxis', 'all', 'constructor', 'toString', '__proto__'])(
    'verwendet eigene Namen unverändert: %s',
    (name) => {
      expect(getCategoryLabel(name)).toBe(name);
    },
  );
  it.each([
    ['compulsory', 'Pflicht'],
    ['elective', 'Wahlpflicht'],
    ['freeElective', 'Freier Wahlbereich'],
    ['project', 'Abschlussprojekt'],
    ['thesis', 'Bachelorarbeit'],
  ])('erhält den bisherigen Anzeigenamen für %s', (key, label) => {
    expect(getCategoryLabel(key)).toBe(label);
  });
});
