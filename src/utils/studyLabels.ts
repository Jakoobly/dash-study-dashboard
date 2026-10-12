import { legacyCategoryLabels } from '../types/study';

export const getCategoryLabel = (category: string): string =>
  Object.hasOwn(legacyCategoryLabels, category) ? legacyCategoryLabels[category] : category;

export function getExamTypeLabel(examType: string): string {
  const value = examType.trim().toLocaleLowerCase('de');
  return value === 'prüfung' || value === 'klausur' ? 'Schriftliche Prüfung' : examType;
}
