import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CumulativeGpaPanel } from './CumulativeGpaPanel';

describe('Kumulierte GPA-Anzeige', () => {
  it('erklärt den ECTS-Bezugswert und einen leeren Verlauf', () => {
    const html = renderToStaticMarkup(<CumulativeGpaPanel modules={[]} />);
    expect(html).toContain('zunehmenden benoteten ECTS');
    expect(html).toContain('Keine gültigen benoteten Leistungen');
    expect(html).toContain('zukünftige Annahmen gehen nicht ein');
  });
  it('rendert bei bekannten tatsächlichen Noten den bezeichneten Chart statt den leeren Zustand', () => {
    const html = renderToStaticMarkup(<CumulativeGpaPanel modules={[{ id: 'test', name: 'Test', ects: 12, grade: 2, semester: 1, category: 'compulsory', grading: 'graded', status: 'passed' }]} />);
    expect(html).toContain('aria-label="Kumulierter Notenschnitt nach benoteten ECTS"');
    expect(html).not.toContain('Keine gültigen benoteten Leistungen');
  });
});
