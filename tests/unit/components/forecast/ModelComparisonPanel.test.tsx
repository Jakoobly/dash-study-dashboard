import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ModelComparisonPanel } from '../../../../src/components/forecast/ModelComparisonPanel';
import { calculateModelComparison } from '../../../../src/utils/modelComparisonCalculations';

describe('Modellvergleich in der UI', () => {
  it('beschriftet alle Perspektiven und lässt nicht verfügbare Ergebnisse leer', () => {
    const models = calculateModelComparison({
      modules: [],
      grades: {},
      currentSemester: 5,
      monteCarlo: null,
    });
    const html = renderToStaticMarkup(<ModelComparisonPanel models={models} />);
    for (const model of models) expect(html).toContain(model.name);
    expect(html).toContain('unterschiedlichen Bezugsgrößen');
    expect(html).not.toContain('0,00');
  });
  it('zeigt den Modellvergleich ohne Trendzeile oder Trendwert-Spalte', () => {
    const models = calculateModelComparison({
      modules: [],
      grades: {},
      currentSemester: 7,
      monteCarlo: null,
    });
    const html = renderToStaticMarkup(<ModelComparisonPanel models={models} />);
    expect(html).toContain('<th>Schnitt</th>');
    expect(html).not.toContain('Historischer Trend');
    expect(html).not.toContain('Trendwert');
    expect(html.match(/<tbody>(.*?)<\/tbody>/)?.[1].match(/<tr>/g)).toHaveLength(4);
  });
});
