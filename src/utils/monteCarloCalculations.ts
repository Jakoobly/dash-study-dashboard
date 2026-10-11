import type { StudyModule } from '../types/study';
import { getForecastModules } from './forecastCalculations';
import { getForecastDataQuality } from './forecastDataQuality';
import { getGradedModules } from './gradeCalculations';

export interface MonteCarloForecastResult {
  mean: number;
  median: number;
  q05: number;
  q25: number;
  q75: number;
  q95: number;
  targetProbability: number;
  simulations: number;
}

interface MonteCarloOptions {
  modules: StudyModule[];
  targetGrade: number;
  simulations?: number;
  random?: () => number;
}

// Lineare Interpolation zwischen benachbarten Werten der sortierten Stichprobe.
function quantile(sorted: number[], probability: number): number {
  const position = (sorted.length - 1) * probability;
  const lower = Math.floor(position);
  const upper = Math.ceil(position);
  return sorted[lower] + (sorted[upper] - sorted[lower]) * (position - lower);
}

export function runMonteCarloForecast({
  modules,
  targetGrade,
  simulations = 10_000,
  random = Math.random,
}: MonteCarloOptions): MonteCarloForecastResult | null {
  if (
    getForecastDataQuality(modules).gradedModuleCount < 6 ||
    !Number.isInteger(simulations) ||
    simulations < 1 ||
    !Number.isFinite(targetGrade) ||
    targetGrade < 1 ||
    targetGrade > 4
  )
    return null;
  const historical = getGradedModules(modules);
  const future = getForecastModules(modules).filter(
    (module) => Number.isFinite(module.ects) && module.ects > 0,
  );
  if (future.length === 0) return null;
  const actualPoints = historical.reduce((sum, module) => sum + module.grade! * module.ects, 0);
  const totalEcts = [...historical, ...future].reduce((sum, module) => sum + module.ects, 0);
  const results: number[] = [];
  let successful = 0;
  let sum = 0;
  for (let iteration = 0; iteration < simulations; iteration++) {
    let points = actualPoints;
    for (const module of future) {
      const draw = random();
      if (!Number.isFinite(draw) || draw < 0 || draw >= 1)
        throw new RangeError(
          'Die Zufallsfunktion muss Werte von 0 einschließlich bis 1 ausschließlich liefern.',
        );
      const grade = historical[Math.floor(draw * historical.length)].grade!;
      points += grade * module.ects;
    }
    const gpa = points / totalEcts;
    results.push(gpa);
    sum += gpa;
    if (gpa <= targetGrade) successful++;
  }
  results.sort((a, b) => a - b);
  return {
    mean: sum / simulations,
    median: quantile(results, 0.5),
    q05: quantile(results, 0.05),
    q25: quantile(results, 0.25),
    q75: quantile(results, 0.75),
    q95: quantile(results, 0.95),
    targetProbability: successful / simulations,
    simulations,
  };
}
