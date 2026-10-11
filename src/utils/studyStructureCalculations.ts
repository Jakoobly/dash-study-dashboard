import type { StudyConfig, StudyModule } from '../types/study';
import { calculateCompletedEcts, sumEcts } from './ectsCalculations';
import { getCategoryLabel } from './studyLabels';

export function calculatePerformanceCounts(modules: StudyModule[]) {
  return {
    total: modules.length,
    completed: modules.filter((module) => module.status === 'passed').length,
    current: modules.filter((module) => module.status === 'current').length,
    planned: modules.filter((module) => module.status === 'planned').length,
    failed: modules.filter((module) => module.status === 'failed').length,
  };
}

export function calculateStudyStructure(modules: StudyModule[], config: StudyConfig) {
  const categories = Object.entries(config.ectsStructure).map(([category, targetEcts]) => {
    const performances = modules.filter((module) => module.category === category);
    const recordedEcts = sumEcts(performances);
    return {
      category,
      name: getCategoryLabel(category),
      targetEcts,
      recordedEcts,
      completedEcts: calculateCompletedEcts(performances),
      unrecordedEcts: Math.max(0, targetEcts - recordedEcts),
      excessEcts: Math.max(0, recordedEcts - targetEcts),
    };
  });
  return {
    categories,
    recordedEcts: sumEcts(modules),
    unrecordedEcts: categories.reduce((sum, category) => sum + category.unrecordedEcts, 0),
    isComplete:
      categories.length > 0 &&
      categories.every((category) => category.recordedEcts === category.targetEcts) &&
      modules.every((module) => Object.hasOwn(config.ectsStructure, module.category)),
  };
}
