import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ProgressBar } from '../../../../src/components/cards/StatCard';

describe('Begrenzter Fortschritt für Darstellung und Screenreader', () => {
  it.each([
    { value: 140, width: 100, accessible: 100 },
    { value: -20, width: 0, accessible: 0 },
    { value: 40.4, width: 40.4, accessible: 40 },
    { value: Number.NaN, width: 0, accessible: 0 },
    { value: Number.POSITIVE_INFINITY, width: 0, accessible: 0 },
  ])(
    'zeigt für $value denselben begrenzten Fortschritt visuell und zugänglich',
    ({ value, width, accessible }) => {
      const html = renderToStaticMarkup(<ProgressBar value={value} />);
      expect(html).toContain(`aria-valuenow="${accessible}"`);
      expect(html).toContain(`width:${width}%`);
      expect(html).toContain('aria-valuemin="0" aria-valuemax="100"');
    },
  );
});
