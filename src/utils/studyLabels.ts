import { legacyCategoryLabels } from '../types/study';

export const getCategoryLabel = (category: string): string =>
  Object.hasOwn(legacyCategoryLabels, category) ? legacyCategoryLabels[category] : category;
