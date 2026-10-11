import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { StudyModule } from '../../../../src/types/study';
import { MonteCarloPanel } from '../../../../src/components/forecast/MonteCarloPanel';

describe('Monte-Carlo-Anzeige', () => {
  it('blendet Zahlen bei weniger als sechs tatsächlichen Noten aus', () => {
    const html = renderToStaticMarkup(
      <MonteCarloPanel modules={[]} result={null} targetGrade={1.5} complete={false} />,
    );
    expect(html).toContain('mindestens 6');
    expect(html).not.toContain('Simulationsanteil');
  });
  it('erklärt geringe Datenbasis, Quantile und Teilprognosen', () => {
    const modules: StudyModule[] = Array.from({ length: 6 }, (_, index) => ({
      id: `test-${index}`,
      name: 'Test',
      ects: 6,
      grade: 2,
      grading: 'graded',
      status: 'passed',
      category: 'compulsory',
    }));
    const result = {
      mean: 2,
      median: 2,
      q05: 1.7,
      q25: 1.8,
      q75: 2.2,
      q95: 2.3,
      targetProbability: 0.5,
      simulations: 10_000,
    };
    const html = renderToStaticMarkup(
      <MonteCarloPanel modules={modules} result={result} targetGrade={1.5} complete={false} />,
    );
    expect(html).toContain('Geringe Datenbasis:');
    expect(html).toContain('50 %');
    expect(html).toContain('Q05–Q95');
    expect(html).toContain('Profilziel 1,50');
    expect(html).toContain('nur erfasste benotete Leistungen');
    expect(html).not.toContain('Median des simulierten Abschlussschnitts');
  });
});
