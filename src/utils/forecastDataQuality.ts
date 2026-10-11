import type { StudyModule } from '../types/study';
import { getGradedModules } from './gradeCalculations';

export interface ForecastDataQuality {
  gradedModuleCount: number;
  level: 'very-low' | 'low' | 'usable' | 'good' | 'very-good';
}

export const dataQualityLabels: Record<ForecastDataQuality['level'], string> = {
  'very-low': 'Sehr geringe Datenbasis',
  low: 'Geringe Datenbasis',
  usable: 'Brauchbare Datenbasis',
  good: 'Gute Datenbasis',
  'very-good': 'Sehr gute Datenbasis',
};

export function getForecastDataQuality(modules: StudyModule[]): ForecastDataQuality {
  const gradedModuleCount = getGradedModules(modules).length;
  const level =
    gradedModuleCount < 6
      ? 'very-low'
      : gradedModuleCount < 10
        ? 'low'
        : gradedModuleCount < 15
          ? 'usable'
          : gradedModuleCount <= 20
            ? 'good'
            : 'very-good';
  return { gradedModuleCount, level };
}
