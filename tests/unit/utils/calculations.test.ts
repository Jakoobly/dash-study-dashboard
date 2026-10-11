import { describe, expect, it } from 'vitest';
import type { StudyModule } from '../../../src/types/study';
import {
  calculateCategoryGpa,
  calculateSemesterGpa,
  calculateWeightedGpa,
} from '../../../src/utils/gradeCalculations';
import {
  calculateCompletedEcts,
  calculateEctsProgress,
  calculateRemainingEcts,
  calculateStatusEcts,
  calculateEctsStatusDistribution,
} from '../../../src/utils/ectsCalculations';
import {
  calculateForecastGpa,
  calculateGradedEcts,
  calculateModuleImpact,
  calculateRequiredGrade,
  calculateScenarioComparison,
  getForecastModules,
  getOpenModules,
} from '../../../src/utils/forecastCalculations';
import { calculateSemesterStats } from '../../../src/utils/semesterCalculations';
import { exampleModules as modules } from '../../../src/data/modules.example';
import { exampleStudyConfig as studyConfig } from '../../../src/data/studyConfig.example';
import {
  calculatePerformanceCounts,
  calculateStudyStructure,
} from '../../../src/utils/studyStructureCalculations';
import { sumEcts } from '../../../src/utils/ectsCalculations';
import { formatGrade, formatSemester } from '../../../src/utils/format';

const module = (overrides: Partial<StudyModule> = {}): StudyModule => ({
  id: 'a',
  name: 'Test',
  ects: 6,
  grade: 1.3,
  semester: 1,
  category: 'compulsory',
  status: 'passed',
  grading: 'graded',
  ...overrides,
});

describe('Notenberechnungen', () => {
  it('gewichtet nach ECTS ohne Zwischenrundung', () => {
    expect(
      calculateWeightedGpa([module({ grade: 1, ects: 6 }), module({ grade: 2.3, ects: 12 })]),
    ).toBeCloseTo(1.8666666666667);
  });
  it('ignoriert fehlende oder ungültige Noten und nicht positive ECTS', () => {
    expect(
      calculateWeightedGpa([
        module(),
        ...[undefined, NaN, Infinity, 0, 6].map((grade) => module({ grade })),
        module({ grade: 2, ects: 0 }),
        module({ grade: 2, ects: -6 }),
      ]),
    ).toBe(1.3);
  });
  it('liefert null, wenn keine benoteten Leistungen existieren', () => {
    expect(calculateWeightedGpa([])).toBeNull();
    expect(calculateWeightedGpa([module({ grade: undefined })])).toBeNull();
  });
  it('berücksichtigt auch die gültige deutsche Note 5,0', () => {
    expect(calculateWeightedGpa([module({ grade: 5, status: 'failed' })])).toBe(5);
  });
  it('berechnet Semester und Kategorien getrennt', () => {
    const data = [module({ grade: 1 }), module({ grade: 3, semester: 2, category: 'elective' })];
    expect(calculateSemesterGpa(data, 1)).toBe(1);
    expect(calculateSemesterGpa(data, 3)).toBeNull();
    expect(calculateCategoryGpa(data, 'elective')).toBe(3);
  });
});

describe('ECTS und Semester', () => {
  const data = [
    module(),
    module({ id: 'b', status: 'current', grade: undefined }),
    module({ id: 'c', ects: 12, status: 'planned', grade: undefined }),
    module({ id: 'd', status: 'failed', grade: 5 }),
  ];
  it('zählt bestandene, aktuelle und geplante ECTS nach explizitem Status', () => {
    expect(calculateCompletedEcts(data)).toBe(6);
    expect(calculateStatusEcts(data, 'current')).toBe(6);
    expect(calculateStatusEcts(data, 'planned')).toBe(12);
    expect(calculateRemainingEcts(data, 180)).toBe(174);
  });
  it('berechnet Fortschritt und behandelt Nullziel sowie Übererfüllung', () => {
    expect(calculateEctsProgress(data, 30)).toBe(20);
    expect(calculateEctsProgress(data, 0)).toBe(0);
    expect(calculateEctsProgress(data, 3)).toBe(100);
    expect(calculateRemainingEcts(data, 3)).toBe(0);
  });
  it('zählt unbenotete bestandene Leistungen für ECTS, aber nicht für die Note', () => {
    const ungraded = [module({ grade: undefined, grading: 'ungraded' })];
    expect(calculateCompletedEcts(ungraded)).toBe(6);
    expect(calculateWeightedGpa(ungraded)).toBeNull();
  });
  it('bildet kumulierte ECTS und gewichtete Noten und längere Studienverläufe ab', () => {
    const stats = calculateSemesterStats(
      [module({ grade: 2 }), module({ grade: 1, ects: 12, semester: 7 })],
      6,
    );
    expect(stats).toHaveLength(7);
    expect(stats[1].grade).toBeNull();
    expect(stats[6].cumulativeEcts).toBe(18);
    expect(stats[6].cumulativeGrade).toBeCloseTo(4 / 3);
  });
  it('zeigt alle geplanten Semester auch ohne Leistungen in späteren Semestern', () => {
    const stats = calculateSemesterStats([module({ grade: 2 })], 7);
    expect(stats).toHaveLength(7);
    expect(stats.map((semester) => semester.semester)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(stats[6].grade).toBeNull();
    expect(stats[6].moduleCount).toBe(0);
    expect(stats[6].completedEcts).toBe(0);
    expect(calculateSemesterStats([], 7)).toHaveLength(7);
  });
  it('erhält tatsächliche Leistungen über der geplanten Studiendauer hinaus', () => {
    const stats = calculateSemesterStats([module({ semester: 8 })], 7);
    expect(stats).toHaveLength(8);
    expect(stats[7].completedEcts).toBe(6);
    expect(stats[7].grade).toBe(1.3);
  });
});

describe('ECTS-Verteilung nach Status', () => {
  it('weist fehlende ECTS separat aus, ohne neue Leistungsdatensätze anzulegen', () => {
    const data = [
      module(),
      module({ id: 'b', status: 'current', grade: undefined }),
      module({ id: 'c', status: 'planned', grade: undefined }),
    ];
    const snapshot = structuredClone(data);
    const result = calculateEctsStatusDistribution(data, 30);
    expect(result.parts.map((part) => [part.status, part.ects, part.roundedPercentage])).toEqual([
      ['passed', 6, 20],
      ['current', 6, 20],
      ['planned', 6, 20],
      ['unrecorded', 12, 40],
    ]);
    expect(result.unrecordedEcts).toBe(12);
    expect(result.excessEcts).toBe(0);
    expect(data).toEqual(snapshot);
  });
  it('verhindert eine Summe von 101 Prozent durch unabhängiges Runden', () => {
    const data = [
      module({ ects: 1 }),
      module({ ects: 1, status: 'current' }),
      module({ ects: 1, status: 'planned' }),
    ];
    const result = calculateEctsStatusDistribution(data, 6);
    expect(result.parts.reduce((sum, part) => sum + Math.round(part.percentage), 0)).toBe(101);
    expect(result.parts.map((part) => part.roundedPercentage)).toEqual([17, 17, 16, 50]);
    expect(result.parts.reduce((sum, part) => sum + part.roundedPercentage, 0)).toBe(100);
    expect(result.parts[0].percentage).toBeCloseTo(100 / 6);
  });
  it('zeigt bei leerer Liste den gesamten Studienumfang als noch nicht erfasst', () => {
    expect(calculateEctsStatusDistribution([], 30).parts).toEqual([
      { status: 'unrecorded', ects: 30, percentage: 100, roundedPercentage: 100 },
    ]);
  });
  it('berücksichtigt alle Status und unbenotete Leistungen ohne fehlenden Rest bei vollständigen Daten', () => {
    const data = [
      module({ ects: 1 }),
      module({ ects: 1, status: 'current', grading: 'ungraded', grade: undefined }),
      module({ ects: 1, status: 'planned' }),
      module({ ects: 1, status: 'failed', grade: 5 }),
    ];
    const result = calculateEctsStatusDistribution(data, 4);
    expect(result.parts.map((part) => [part.status, part.roundedPercentage])).toEqual([
      ['passed', 25],
      ['current', 25],
      ['planned', 25],
      ['failed', 25],
    ]);
    expect(result.unrecordedEcts).toBe(0);
    expect(result.excessEcts).toBe(0);
  });
  it('verändert bei Übererfassung weder ECTS noch den Bezugswert', () => {
    const result = calculateEctsStatusDistribution([module()], 4);
    expect(result.parts).toEqual([
      { status: 'passed', ects: 6, percentage: 150, roundedPercentage: 150 },
    ]);
    expect(result.unrecordedEcts).toBe(0);
    expect(result.excessEcts).toBe(2);
  });
  it('ignoriert ungültige ECTS und liefert bei ungültigem Gesamtziel keine ungültigen Prozentwerte', () => {
    const data = [module({ ects: 2 }), ...[0, -6, NaN, Infinity].map((ects) => module({ ects }))];
    const result = calculateEctsStatusDistribution(data, 6);
    expect(result.parts.map((part) => [part.ects, part.roundedPercentage])).toEqual([
      [2, 33],
      [4, 67],
    ]);
    for (const total of [0, -6, NaN, Infinity]) {
      const invalid = calculateEctsStatusDistribution(data, total);
      expect(
        invalid.parts.every((part) => part.percentage === 0 && part.roundedPercentage === 0),
      ).toBe(true);
    }
  });
});

describe('Forecast', () => {
  const data = [
    module({ grade: 2 }),
    module({ id: 'future', ects: 12, grade: undefined, status: 'planned' }),
    module({ id: 'current', grade: undefined, status: 'current' }),
  ];
  it('kombiniert echte und simulierte Noten, ohne die Quelldaten zu verändern', () => {
    const snapshot = structuredClone(data);
    expect(calculateForecastGpa(data, { future: 1, current: 1.7 })).toBeCloseTo(1.425);
    expect(data).toEqual(snapshot);
  });
  it('überschreibt keine echten Noten und simuliert nur offene Leistungen', () => {
    expect(getForecastModules(data)).toHaveLength(2);
    expect(calculateForecastGpa(data, { a: 1, future: 1 })).toBeCloseTo(4 / 3);
    expect(calculateForecastGpa(data, { future: 5, current: NaN })).toBe(2);
  });
  it('berechnet den Einfluss je Modul unabhängig', () => {
    expect(calculateModuleImpact(data, data[1], 1)).toBeCloseTo(-2 / 3);
  });
  it('nutzt dieselben Module und ECTS für nachvollziehbare Szenarien', () => {
    const cases = calculateScenarioComparison(data, { future: 1.3, current: 1.7 });
    expect(cases[0].grade).toBe(1.25);
    expect(cases[2].grade).toBe(3.5);
    expect(cases[1].grade).toBeCloseTo(1.575);
  });
});

describe('Zielnotenberechnung', () => {
  it('löst den gewichteten Zielwert ohne Rundung', () => {
    const result = calculateRequiredGrade(1.6, 72, 108, 1.5);
    expect(result.status).toBe('reachable');
    expect(result.requiredGrade).toBeCloseTo(1.43333333333);
  });
  it('erkennt unerreichbare und bereits abgesicherte Ziele', () => {
    expect(calculateRequiredGrade(3, 150, 30, 1.5).status).toBe('unreachable');
    expect(calculateRequiredGrade(1, 150, 30, 2).status).toBe('already-secured');
  });
  it('behandelt keine verbleibenden ECTS und einen Studienstart ohne Noten', () => {
    expect(calculateRequiredGrade(1.3, 180, 0, 1.5).status).toBe('finished');
    expect(calculateRequiredGrade(2, 180, 0, 1.5).status).toBe('unreachable');
    expect(calculateRequiredGrade(null, 0, 180, 1.5).requiredGrade).toBe(1.5);
    expect(calculateRequiredGrade(null, 0, 0, 1.5).status).toBe('invalid');
  });
  it('validiert Eingaben und den erreichbaren Grenzwert 1,0', () => {
    expect(calculateRequiredGrade(null, 72, 108, 1.5).status).toBe('invalid');
    expect(calculateRequiredGrade(1.3, 72, -1, 1.5).status).toBe('invalid');
    expect(calculateRequiredGrade(1.3, 72, 108, NaN).status).toBe('invalid');
    expect(calculateRequiredGrade(1, 72, 108, 1).status).toBe('reachable');
  });
});

describe('Studienstruktur', () => {
  it('konfiguriert insgesamt 180 ECTS ohne künstliche Leistungszeilen', () => {
    expect(studyConfig.totalEcts).toBe(180);
    expect(Object.values(studyConfig.ectsStructure).reduce((sum, ects) => sum + ects, 0)).toBe(
      studyConfig.totalEcts,
    );
    expect(
      Object.values(studyConfig.compulsoryStructure).reduce((sum, ects) => sum + ects, 0),
    ).toBe(studyConfig.ectsStructure.compulsory);
    expect(studyConfig.compulsoryStructure).toEqual({
      economics: 24,
      computerScience: 24,
      informationSystems: 24,
      dataScience: 18,
      socialSciences: 6,
    });
  });
  it.each([
    ['compulsory', 96],
    ['elective', 36],
    ['freeElective', 18],
    ['project', 18],
    ['thesis', 12],
  ] as const)('hinterlegt den korrekten Umfang für %s', (category, ects) => {
    expect(studyConfig.ectsStructure[category]).toBe(ects);
  });
  it('ermittelt Anzahl und Status dynamisch, unabhängig von der ECTS-Größe', () => {
    const data = [
      module(),
      module({ id: 'p', ects: 18, category: 'project', status: 'planned', grade: undefined }),
      module({ id: 't', ects: 12, category: 'thesis', status: 'current', grade: undefined }),
    ];
    expect(calculatePerformanceCounts(data)).toEqual({
      total: data.length,
      completed: 1,
      planned: 1,
      current: 1,
      failed: 0,
    });
    expect(calculatePerformanceCounts([...data, module({ id: 'x', ects: 3 })]).total).toBe(
      data.length + 1,
    );
    expect(calculatePerformanceCounts([]).total).toBe(0);
  });
  it('zählt Abschlussprojekt und Bachelorarbeit jeweils einmal mit ihren tatsächlichen ECTS', () => {
    const data = [
      module({ id: 'p', category: 'project', ects: 18 }),
      module({ id: 't', category: 'thesis', ects: 12 }),
    ];
    expect(calculatePerformanceCounts(data).completed).toBe(data.length);
    expect(calculateCompletedEcts(data)).toBe(30);
    expect(
      calculateStudyStructure(data, studyConfig).categories.find(
        (category) => category.category === 'project',
      )?.completedEcts,
    ).toBe(18);
    expect(
      calculateStudyStructure(data, studyConfig).categories.find(
        (category) => category.category === 'thesis',
      )?.completedEcts,
    ).toBe(12);
  });
  it('erkennt unbesetzte Bereiche, ohne die Zahl der Leistungen zu erhöhen', () => {
    const data = [module({ category: 'freeElective' })];
    const structure = calculateStudyStructure(data, studyConfig);
    expect(structure.isComplete).toBe(false);
    expect(
      structure.categories.find((category) => category.category === 'freeElective')?.unrecordedEcts,
    ).toBe(12);
    expect(structure.recordedEcts).toBe(6);
    expect(calculatePerformanceCounts(data).total).toBe(data.length);
  });
  it('erkennt Bereichsüberschreitungen auch bei insgesamt 180 ECTS', () => {
    const data = [module({ ects: 180 })];
    const structure = calculateStudyStructure(data, studyConfig);
    expect(structure.isComplete).toBe(false);
    expect(
      structure.categories.find((category) => category.category === 'compulsory')?.excessEcts,
    ).toBe(84);
  });
});

describe('Explizite Benotung', () => {
  it('zählt bestandene benotete Leistungen sowohl zu ECTS als auch zum GPA', () => {
    const data = [module({ grade: 1.7 })];
    expect(calculateCompletedEcts(data)).toBe(6);
    expect(calculateGradedEcts(data)).toBe(6);
    expect(calculateWeightedGpa(data)).toBe(1.7);
  });
  it('ignoriert ausdrücklich unbenotete Leistungen selbst bei versehentlich eingetragener Note', () => {
    const data = [
      module({ grade: 2 }),
      module({ id: 'internship', grading: 'ungraded', grade: 1 }),
    ];
    expect(calculateCompletedEcts(data)).toBe(12);
    expect(calculateGradedEcts(data)).toBe(6);
    expect(calculateWeightedGpa(data)).toBe(2);
  });
  it.each(['current', 'planned'] as const)(
    'zählt unbenotete %s Leistungen weder zu abgeschlossenen ECTS noch zum GPA',
    (status) => {
      const data = [module({ grading: 'ungraded', grade: undefined, status })];
      expect(calculateCompletedEcts(data)).toBe(0);
      expect(calculateWeightedGpa(data)).toBeNull();
      expect(calculateGradedEcts(data)).toBe(0);
    },
  );
  it('nimmt nur explizit benotete offene Leistungen in den Notenforecast auf', () => {
    const data = [
      module({ grade: 2 }),
      module({ id: 'future', grade: undefined, status: 'planned' }),
      module({ id: 'internship', grading: 'ungraded', grade: undefined, status: 'current' }),
      module({ id: 'unknown', grading: 'unknown', grade: undefined, status: 'planned' }),
    ];
    expect(getOpenModules(data)).toHaveLength(3);
    expect(getForecastModules(data).map((module) => module.id)).toEqual(['future']);
    expect(calculateForecastGpa(data, { future: 1.3, internship: 1, unknown: 1 })).toBeCloseTo(
      1.65,
    );
    expect(calculateForecastGpa(data, { future: 2.3, internship: 4, unknown: 4 })).toBeCloseTo(
      2.15,
    );
    expect(calculateModuleImpact(data, data[2], 1)).toBeNull();
  });
  it('verändert den GPA und Szenariovergleich nicht durch unbenotete Forecast-Leistungen', () => {
    const data = [
      module({ grade: 2 }),
      module({ id: 'future', grade: undefined, status: 'planned' }),
    ];
    const withInternship = [
      ...data,
      module({ id: 'internship', grading: 'ungraded', status: 'current', grade: undefined }),
    ];
    expect(calculateForecastGpa(withInternship, { future: 1.3, internship: 1 })).toBe(
      calculateForecastGpa(data, { future: 1.3 }),
    );
    expect(calculateScenarioComparison(withInternship, { future: 1.3 })).toEqual(
      calculateScenarioComparison(data, { future: 1.3 }),
    );
    expect(sumEcts(getOpenModules(withInternship))).toBe(12);
    expect(sumEcts(getForecastModules(withInternship))).toBe(6);
  });
  it('unterstützt benotete und unbenotete Portfoliomodule ohne neue Kategorie', () => {
    const data = [
      module({ id: 'graded-portfolio', category: 'freeElective', grade: 1.7 }),
      module({
        id: 'ungraded-portfolio',
        category: 'freeElective',
        grading: 'ungraded',
        grade: undefined,
      }),
    ];
    expect(calculateCompletedEcts(data)).toBe(12);
    expect(calculateWeightedGpa(data)).toBe(1.7);
  });
  it('ordnet unbekannte Semester nicht stillschweigend einem Semester zu', () => {
    const data = [module({ semester: undefined })];
    expect(
      calculateSemesterStats(data, 6).every(
        (semester) => semester.moduleCount === 0 && semester.cumulativeEcts === 0,
      ),
    ).toBe(true);
    expect(calculateCompletedEcts(data)).toBe(6);
    expect(formatSemester(undefined)).toBe('Nicht zugeordnet');
  });
  it('erhält das tatsächlich geplante 7. Semester über die Regelstudienzeit hinaus', () => {
    const data = [module({ semester: 7, category: 'project', ects: 18 })];
    const stats = calculateSemesterStats(data, 6);
    expect(stats).toHaveLength(7);
    expect(stats[6].completedEcts).toBe(18);
    expect(stats[5].completedEcts).toBe(0);
  });
  it('zeigt fehlende und ungültige Noten niemals als Nullnote an', () => {
    expect(formatGrade(undefined)).toBe('–');
    expect(formatGrade(null)).toBe('–');
    expect(formatGrade(NaN)).toBe('–');
    expect(formatGrade(1.49)).toBe('1,49');
  });
});

describe('Öffentliche Standarddaten', () => {
  it('haben eindeutige IDs und überschreiten keinen konfigurierten Bereich', () => {
    expect(new Set(modules.map((module) => module.id)).size).toBe(modules.length);
    expect(sumEcts(modules)).toBeLessThanOrEqual(studyConfig.totalEcts);
    expect(
      calculateStudyStructure(modules, studyConfig).categories.every(
        (category) => category.excessEcts === 0,
      ),
    ).toBe(true);
    expect(calculatePerformanceCounts(modules).total).toBe(modules.length);
  });
  it('hat getrennte Beispiel-Abschlussleistungen mit tatsächlicher ECTS-Größe im geplanten letzten Semester', () => {
    const project = modules.filter((module) => module.category === 'project');
    const thesis = modules.filter((module) => module.category === 'thesis');
    expect(project).toHaveLength(1);
    expect(thesis).toHaveLength(1);
    expect(project[0].ects).toBe(studyConfig.ectsStructure.project);
    expect(thesis[0].ects).toBe(studyConfig.ectsStructure.thesis);
    expect(project[0].semester).toBe(studyConfig.plannedSemesters);
    expect(thesis[0].semester).toBe(studyConfig.plannedSemesters);
  });
  it('trennt unbenotete Beispiele von der Notensimulation ohne persönliche Daten zu erwarten', () => {
    const ungraded = modules.filter((module) => module.grading === 'ungraded');
    expect(ungraded.length).toBeGreaterThan(0);
    for (const module of ungraded) {
      expect(module.grade).toBeUndefined();
      expect(getForecastModules(modules).some((future) => future.id === module.id)).toBe(false);
    }
    expect(modules.every((module) => module.name.startsWith('Beispiel:'))).toBe(true);
  });
});
