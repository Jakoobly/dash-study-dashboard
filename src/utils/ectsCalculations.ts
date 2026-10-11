import type { ModuleStatus, StudyModule } from '../types/study';

export const sumEcts = (modules: StudyModule[]) =>
  modules.reduce(
    (sum, module) => sum + (Number.isFinite(module.ects) && module.ects > 0 ? module.ects : 0),
    0,
  );
export const calculateStatusEcts = (modules: StudyModule[], status: ModuleStatus) =>
  sumEcts(modules.filter((module) => module.status === status));
export const calculateCompletedEcts = (modules: StudyModule[]) =>
  calculateStatusEcts(modules, 'passed');
export const calculateRemainingEcts = (modules: StudyModule[], totalEcts: number) =>
  Math.max(0, totalEcts - calculateCompletedEcts(modules));
export const calculateEctsProgress = (modules: StudyModule[], totalEcts: number) =>
  totalEcts > 0 ? Math.min(100, (calculateCompletedEcts(modules) / totalEcts) * 100) : 0;

export function calculateEctsStatusDistribution(modules: StudyModule[], totalEcts: number) {
  const targetEcts = Number.isFinite(totalEcts) && totalEcts > 0 ? totalEcts : 0;
  const recordedEcts = sumEcts(modules);
  const unrecordedEcts = Math.max(0, targetEcts - recordedEcts);
  const statuses: ModuleStatus[] = ['passed', 'current', 'planned', 'failed'];
  const entries: { status: ModuleStatus | 'unrecorded'; ects: number }[] = statuses.map(
    (status) => ({ status, ects: calculateStatusEcts(modules, status) }),
  );
  if (unrecordedEcts > 0) entries.push({ status: 'unrecorded', ects: unrecordedEcts });
  const parts = entries
    .filter((entry) => entry.ects > 0)
    .map((entry) => {
      const percentage = targetEcts > 0 ? (entry.ects / targetEcts) * 100 : 0;
      return { ...entry, percentage, roundedPercentage: Math.floor(percentage) };
    });

  // Ganze Prozentpunkte nach den größten Nachkommaresten verteilen.
  // Der Bezugswert bleibt das Studienziel, auch bei zu vielen erfassten ECTS.
  const percentageTotal = parts.reduce((sum, part) => sum + part.percentage, 0);
  const roundedTotal = parts.reduce((sum, part) => sum + part.roundedPercentage, 0);
  const roundingOrder = parts
    .map((part, index) => ({ index, remainder: part.percentage - part.roundedPercentage }))
    .sort((a, b) => b.remainder - a.remainder || a.index - b.index);
  for (const { index } of roundingOrder.slice(0, Math.round(percentageTotal) - roundedTotal)) {
    parts[index].roundedPercentage += 1;
  }

  return { parts, unrecordedEcts, excessEcts: Math.max(0, recordedEcts - targetEcts) };
}
