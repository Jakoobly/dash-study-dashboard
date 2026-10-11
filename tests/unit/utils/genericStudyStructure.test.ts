import { describe, expect, it } from 'vitest';
import { createGenericTestStudyData, testModule } from '../../fixtures/studyFixtures';
import { calculateStudyStructure } from '../../../src/utils/studyStructureCalculations';
import { calculateCategoryGpa, calculateWeightedGpa } from '../../../src/utils/gradeCalculations';
import { calculateForecastGpa, getForecastModules } from '../../../src/utils/forecastCalculations';

describe('Frei wählbare Hauptbereiche', () => {
  it('ermittelt die Abdeckung aller selbst definierten Bereiche ohne feste Kategorien', () => {
    const { modules, studyConfig } = createGenericTestStudyData();
    expect(calculateStudyStructure(modules, studyConfig)).toEqual({
      recordedEcts: 36,
      unrecordedEcts: 0,
      isComplete: true,
      categories: [
        {
          category: 'Grundstudium',
          name: 'Grundstudium',
          targetEcts: 12,
          recordedEcts: 12,
          completedEcts: 12,
          unrecordedEcts: 0,
          excessEcts: 0,
        },
        {
          category: 'Labor & Praxis',
          name: 'Labor & Praxis',
          targetEcts: 6,
          recordedEcts: 6,
          completedEcts: 0,
          unrecordedEcts: 0,
          excessEcts: 0,
        },
        {
          category: 'Masterarbeit',
          name: 'Masterarbeit',
          targetEcts: 18,
          recordedEcts: 18,
          completedEcts: 0,
          unrecordedEcts: 0,
          excessEcts: 0,
        },
      ],
    });
  });
  it('erkennt fehlende und überzählige ECTS im jeweiligen eigenen Bereich', () => {
    const { modules, studyConfig } = createGenericTestStudyData();
    modules[2].ects = 12;
    modules[1].ects = 12;
    const result = calculateStudyStructure(modules, studyConfig);
    expect(result.recordedEcts).toBe(36);
    expect(result.isComplete).toBe(false);
    expect(result.unrecordedEcts).toBe(6);
    expect(result.categories[1].excessEcts).toBe(6);
    expect(result.categories[2].unrecordedEcts).toBe(6);
  });
  it('gibt bei unbekannten Leistungsbereichen oder leerer Struktur keine Vollständigkeit vor', () => {
    const { modules, studyConfig } = createGenericTestStudyData();
    modules.push(testModule({ id: 'outside', category: 'Nicht konfiguriert' }));
    expect(calculateStudyStructure(modules, studyConfig).isComplete).toBe(false);
    expect(calculateStudyStructure([], { ...studyConfig, ectsStructure: {} }).isComplete).toBe(
      false,
    );
  });
  it('berechnet GPA und Forecast bei eigenen Kategorien nach derselben ECTS-Gewichtung', () => {
    const { modules } = createGenericTestStudyData();
    expect(calculateCategoryGpa(modules, 'Grundstudium')).toBe(2);
    expect(calculateCategoryGpa(modules, 'Labor & Praxis')).toBeNull();
    expect(getForecastModules(modules).map((module) => module.id)).toEqual(['thesis']);
    expect(calculateWeightedGpa(modules)).toBe(2);
    expect(calculateForecastGpa(modules, { thesis: 1 })).toBeCloseTo(1.4);
  });
});
