import { describe, expect, it } from 'vitest';
import { applyStructureDraft, createStructureDraft } from '../../../src/utils/structureEditor';
import { createGenericTestStudyData, createTestStudyData } from '../../fixtures/studyFixtures';

describe('Studienstruktur-Entwurf', () => {
  it('erhält implizite Standard-Eltern und explizite Eltern auch ohne Unterstruktur', () => {
    const legacy = createTestStudyData();
    expect(applyStructureDraft(legacy, createStructureDraft(legacy.studyConfig))).toEqual({
      valid: true,
      data: legacy,
    });
    const data = createGenericTestStudyData();
    data.studyConfig.compulsoryCategory = 'Grundstudium';
    const draft = createStructureDraft(data.studyConfig);
    draft.categories[0].name = 'Fachstudium';
    const result = applyStructureDraft(data, draft);
    expect(result.valid && result.data.studyConfig.compulsoryCategory).toBe('Fachstudium');
  });
  it('erhält einen unveränderten Stand einschließlich optionaler Daten und Modul-IDs', () => {
    const data = createGenericTestStudyData();
    expect(applyStructureDraft(data, createStructureDraft(data.studyConfig))).toEqual({
      valid: true,
      data,
    });
  });
  it('benennt Haupt- und Unterbereiche samt Eltern- und Leistungszuordnungen atomar um', () => {
    const data = createTestStudyData();
    data.modules[0].compulsoryArea = 'economics';
    const before = structuredClone(data);
    const draft = createStructureDraft(data.studyConfig);
    draft.categories[0].name = 'Grundlagen';
    draft.subareas[0].name = 'Wirtschaft';
    const result = applyStructureDraft(data, draft);
    expect(result.valid).toBe(true);
    if (!result.valid) throw new Error('Ungültiger Testentwurf');
    expect(result.data.studyConfig.compulsoryCategory).toBe('Grundlagen');
    expect(result.data.studyConfig.ectsStructure).toEqual({
      Grundlagen: 12,
      elective: 6,
      freeElective: 6,
      project: 6,
      thesis: 6,
    });
    expect(result.data.modules[0]).toEqual({
      ...data.modules[0],
      category: 'Grundlagen',
      compulsoryArea: 'Wirtschaft',
    });
    expect(result.data.modules[1]).toEqual({ ...data.modules[1], category: 'Grundlagen' });
    expect(data).toEqual(before);
  });
  it('tauscht Namen ohne Verkettung oder verlorene Zuordnungen', () => {
    const data = createGenericTestStudyData();
    const draft = createStructureDraft(data.studyConfig);
    draft.categories[0].name = 'Labor & Praxis';
    draft.categories[1].name = 'Grundstudium';
    const result = applyStructureDraft(data, draft);
    expect(result.valid && result.data.modules.map((m) => m.category)).toEqual([
      'Labor & Praxis',
      'Grundstudium',
      'Masterarbeit',
    ]);
  });
  it('ergänzt einen eigenen Bereich und erlaubt Nullziele sowie Dezimalkommas', () => {
    const data = createGenericTestStudyData();
    const draft = createStructureDraft(data.studyConfig);
    draft.totalEcts = '36,5';
    draft.categories.push(
      { id: 'new', name: 'Freier Bereich', ects: '0,5' },
      { id: 'zero', name: 'Reserve', ects: '0' },
    );
    const result = applyStructureDraft(data, draft);
    expect(result.valid && result.data.studyConfig.ectsStructure['Freier Bereich']).toBe(0.5);
    expect(result.valid && result.data.studyConfig.totalEcts).toBe(36.5);
  });
  it.each(['', '   ', 'Labor & Praxis', ' Labor & Praxis '])(
    'weist leere oder doppelte Namen zurück: %s',
    (name) => {
      const data = createGenericTestStudyData();
      const draft = createStructureDraft(data.studyConfig);
      draft.categories[0].name = name;
      expect(applyStructureDraft(data, draft).valid).toBe(false);
    },
  );
  it.each(['0', '-1', 'NaN', 'Infinity', '37', ''])(
    'verhindert ungültige Gesamtziele oder abweichende Summen: %s',
    (total) => {
      const data = createGenericTestStudyData();
      const draft = createStructureDraft(data.studyConfig);
      draft.totalEcts = total;
      expect(applyStructureDraft(data, draft).valid).toBe(false);
    },
  );
  it('verhindert Entfernen belegter Bereiche und erlaubt unbenutzte Bereiche', () => {
    const data = createGenericTestStudyData();
    const draft = createStructureDraft(data.studyConfig);
    draft.categories.shift();
    expect(applyStructureDraft(data, draft)).toMatchObject({
      valid: false,
      errors: [expect.stringContaining('belegter Hauptbereich')],
    });
    const empty = createTestStudyData();
    const removable = createStructureDraft(empty.studyConfig);
    removable.categories = removable.categories.filter((r) => r.name !== 'thesis');
    removable.totalEcts = '30';
    expect(applyStructureDraft(empty, removable).valid).toBe(true);
  });
  it('verhindert Entfernen belegter Unterbereiche, deaktiviert aber die Struktur ohne Datenverlust', () => {
    const data = createTestStudyData();
    data.modules[0].compulsoryArea = 'economics';
    const draft = createStructureDraft(data.studyConfig);
    draft.subareas.shift();
    expect(applyStructureDraft(data, draft).valid).toBe(false);
    draft.hasSubareas = false;
    const result = applyStructureDraft(data, draft);
    expect(result.valid && result.data.modules).toEqual(data.modules);
    expect(result.valid && result.data.studyConfig.compulsoryStructure).toBeUndefined();
  });
  it('prüft neue Unterstruktur, gültigen Elternbereich und bestehende freie Zuordnungen', () => {
    const data = createGenericTestStudyData();
    data.modules[0].compulsoryArea = 'Mathematik';
    const draft = createStructureDraft(data.studyConfig);
    draft.hasSubareas = true;
    draft.subareas = [{ id: 'math', name: 'Mathematik', ects: '12' }];
    expect(applyStructureDraft(data, draft).valid).toBe(true);
    draft.subareas[0].ects = '11';
    expect(applyStructureDraft(data, draft).valid).toBe(false);
    draft.subareas[0].ects = '12';
    draft.parentId = 'missing';
    expect(applyStructureDraft(data, draft).valid).toBe(false);
    draft.parentId = draft.categories[0].id;
    draft.subareas[0].name = 'Anders';
    expect(applyStructureDraft(data, draft).valid).toBe(false);
  });
  it('behandelt __proto__, constructor und all als eigene Bereichsnamen', () => {
    const data = createGenericTestStudyData();
    const draft = createStructureDraft(data.studyConfig);
    draft.categories.forEach((row, i) => {
      row.name = ['__proto__', 'constructor', 'all'][i];
    });
    const result = applyStructureDraft(data, draft);
    expect(result.valid).toBe(true);
    if (!result.valid) throw new Error('Ungültiger Testentwurf');
    expect(Object.keys(result.data.studyConfig.ectsStructure)).toEqual([
      '__proto__',
      'constructor',
      'all',
    ]);
    expect(result.data.studyConfig.ectsStructure['__proto__']).toBe(12);
    expect(result.data.modules[0].category).toBe('__proto__');
  });
});
