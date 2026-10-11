import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ForecastDataQualityPanel } from '../../../../src/components/forecast/ForecastDataQualityPanel';

describe('Datenbasis-Anzeige', () => {
  it('zeigt eine qualitative Bewertung und den tatsächlichen Umfang ohne Konfidenzprozente', () => {
    const html = renderToStaticMarkup(<ForecastDataQualityPanel modules={[]} />);
    expect(html).toContain('Sehr geringe Datenbasis');
    expect(html).toContain('0 benotete Leistungen');
    expect(html).toContain('kein statistisches Konfidenzniveau');
    expect(html).not.toContain('%');
  });
});
