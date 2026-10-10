import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ModelComparisonPanel } from './ModelComparisonPanel';
import { calculateModelComparison } from '../../utils/modelComparisonCalculations';

describe('Modellvergleich in der UI', () => {
  it('beschriftet alle Perspektiven und lässt nicht verfügbare Ergebnisse leer', () => {
    const models = calculateModelComparison({ modules: [], grades: {}, currentSemester: 5, trendSemester: 7, monteCarlo: null });
    const html = renderToStaticMarkup(<ModelComparisonPanel models={models} />);
    for (const model of models) expect(html).toContain(model.name);
    expect(html).toContain('7. Semester');
    expect(html).toContain('unterschiedlichen Bezugsgrößen');
    expect(html).toContain('keine Abschlussrechnung');
    expect(html).not.toContain('0,00');
  });
});
