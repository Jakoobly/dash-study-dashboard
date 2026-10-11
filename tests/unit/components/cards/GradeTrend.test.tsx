import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { GradeTrend } from '../../../../src/components/cards/GradeTrend';

describe('Kleinere Noten bedeuten bessere Leistung', () => {
  it.each([
    { delta: -0.2, label: 'Schnitt verbessert', tone: 'green', value: '− 0,20' },
    { delta: 0.2, label: 'Schnitt verschlechtert', tone: 'sand', value: '+ 0,20' },
    { delta: 0, label: 'Schnitt unverändert', tone: 'neutral', value: '± 0,00' },
    { delta: null, label: 'Kein Vergleich verfügbar', tone: 'neutral', value: '–' },
    { delta: Number.NaN, label: 'Kein Vergleich verfügbar', tone: 'neutral', value: '–' },
  ])('ordnet $delta mit Bedeutung, Farbe und Zahlenwert ein', ({ delta, label, tone, value }) => {
    const html = renderToStaticMarkup(<GradeTrend delta={delta} description="Testvergleich" />);
    expect(html).toContain(`aria-label="${label}"`);
    expect(html).toContain(`trend-icon ${tone}`);
    expect(html).toContain(`<strong>${value}</strong>`);
    expect(html).toContain('Testvergleich');
  });
});
