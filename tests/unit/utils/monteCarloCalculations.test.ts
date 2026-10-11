import { describe, expect, it } from 'vitest';
import type { StudyModule } from '../../../src/types/study';
import { runMonteCarloForecast } from '../../../src/utils/monteCarloCalculations';

const historical: StudyModule[] = Array.from({ length: 6 }, (_, index) => ({
  id: `actual-${index}`,
  name: 'Test',
  ects: 6,
  grade: index < 3 ? 1 : 3,
  grading: 'graded',
  category: 'compulsory',
  status: 'passed',
}));
const future = (ects = 6): StudyModule => ({
  id: `future-${ects}`,
  name: 'Offene Testleistung',
  ects,
  grading: 'graded',
  category: 'elective',
  status: 'planned',
});
const sequence = (draws: number[]) => {
  let index = 0;
  return () => draws[index++ % draws.length];
};

describe('Empirischer Monte-Carlo-Forecast', () => {
  it('ist mit injizierten Ziehungen reproduzierbar und mutiert keine Daten', () => {
    const modules = [...historical, future()];
    const snapshot = structuredClone(modules);
    const options = { modules, targetGrade: 2, simulations: 4 };
    expect(runMonteCarloForecast({ ...options, random: sequence([0, 0, 0.99, 0.99]) })).toEqual(
      runMonteCarloForecast({ ...options, random: sequence([0, 0, 0.99, 0.99]) }),
    );
    expect(modules).toEqual(snapshot);
  });
  it('berechnet Mittelwert, interpolierte Quantile und Zielwahrscheinlichkeit exakt', () => {
    const result = runMonteCarloForecast({
      modules: [...historical, future()],
      targetGrade: 2,
      simulations: 4,
      random: sequence([0, 0, 0.99, 0.99]),
    });
    expect(result?.mean).toBeCloseTo(2);
    expect(result?.median).toBe(2);
    expect(result?.q05).toBeCloseTo(13 / 7);
    expect(result?.q25).toBeCloseTo(13 / 7);
    expect(result?.q75).toBeCloseTo(15 / 7);
    expect(result?.q95).toBeCloseTo(15 / 7);
    expect(result?.targetProbability).toBe(0.5);
    expect(result?.simulations).toBe(4);
  });
  it('interpoliert Quantile zwischen zwei unterschiedlichen Ergebnissen', () => {
    const result = runMonteCarloForecast({
      modules: [...historical, future()],
      targetGrade: 2,
      simulations: 2,
      random: sequence([0, 0.99]),
    });
    expect(result?.q05).toBeCloseTo(13 / 7 + (2 / 7) * 0.05);
    expect(result?.q25).toBeCloseTo(13 / 7 + (2 / 7) * 0.25);
    expect(result?.q95).toBeCloseTo(13 / 7 + (2 / 7) * 0.95);
  });
  it.each([6, 12, 18])(
    'berücksichtigt eine Leistung mit %i ECTS mit ihrem tatsächlichen Gewicht',
    (ects) => {
      const result = runMonteCarloForecast({
        modules: [...historical, future(ects)],
        targetGrade: 2,
        simulations: 1,
        random: () => 0.99,
      });
      expect(result?.median).toBe((72 + 3 * ects) / (36 + ects));
    },
  );
  it('zieht jede zukünftige Leistung separat; 12 und 18 ECTS wiegen doppelt und dreifach gegenüber 6', () => {
    const result = runMonteCarloForecast({
      modules: [...historical, future(6), future(12), future(18)],
      targetGrade: 2,
      simulations: 1,
      random: sequence([0, 0.99, 0.99]),
    });
    expect(result?.median).toBe((72 + 6 + 36 + 54) / 72);
  });
  it('ignoriert unbenotete, ungeklärte und ungültige Leistungen sowie schon erfasste echte Noten', () => {
    const baseline = [...historical, future()];
    const additions: StudyModule[] = [
      { ...future(18), grading: 'ungraded', grade: 1 },
      { ...future(12), grading: 'unknown' },
      { ...future(), ects: 0 },
      { ...historical[0], grading: 'ungraded' },
    ];
    expect(
      runMonteCarloForecast({
        modules: [...baseline, ...additions],
        targetGrade: 2,
        simulations: 1,
        random: () => 0,
      }),
    ).toEqual(
      runMonteCarloForecast({ modules: baseline, targetGrade: 2, simulations: 1, random: () => 0 }),
    );
  });
  it('erhält die empirische 5,0 und gewichtet die Stichprobenziehung nicht nach historischen ECTS', () => {
    const actual = historical.map((module, index) => ({
      ...module,
      grade: index === 0 ? 5 : 1,
      ects: index === 0 ? 12 : 6,
    }));
    expect(
      runMonteCarloForecast({
        modules: [...actual, future()],
        targetGrade: 4,
        simulations: 1,
        random: () => 0,
      })?.median,
    ).toBe((60 + 30 + 30) / 48);
  });
  it('verwendet 10.000 Läufe als Standard und zählt Ziele einschließlich Gleichheit', () => {
    const result = runMonteCarloForecast({
      modules: [...historical, future()],
      targetGrade: 13 / 7,
      random: () => 0,
    });
    expect(result?.simulations).toBe(10_000);
    expect(result?.targetProbability).toBe(1);
    expect(
      runMonteCarloForecast({
        modules: [...historical, future()],
        targetGrade: 1,
        simulations: 1,
        random: () => 0,
      })?.targetProbability,
    ).toBe(0);
  });
  it('liefert bei zu geringer Basis, fehlenden offenen Noten oder ungültigen Parametern keinen Forecast', () => {
    expect(
      runMonteCarloForecast({ modules: [...historical.slice(0, 5), future()], targetGrade: 2 }),
    ).toBeNull();
    expect(runMonteCarloForecast({ modules: historical, targetGrade: 2 })).toBeNull();
    for (const simulations of [0, -1, 1.5, NaN])
      expect(
        runMonteCarloForecast({ modules: [...historical, future()], targetGrade: 2, simulations }),
      ).toBeNull();
    expect(
      runMonteCarloForecast({ modules: [...historical, future()], targetGrade: NaN }),
    ).toBeNull();
  });
  it('weist ungültige Zufallsfunktionen zurück statt ungültige Noten zu erzeugen', () => {
    for (const draw of [-1, 1, NaN])
      expect(() =>
        runMonteCarloForecast({
          modules: [...historical, future()],
          targetGrade: 2,
          simulations: 1,
          random: () => draw,
        }),
      ).toThrow(RangeError);
  });
});
