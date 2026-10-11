import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { RecentPerformancePanel } from '../../../../src/components/forecast/RecentPerformancePanel';

describe('Recent-Performance-Anzeige', () => {
  it('erklärt fehlende Noten statt 0 anzuzeigen', () => {
    const html = renderToStaticMarkup(<RecentPerformancePanel modules={[]} currentSemester={5} />);
    expect(html).toContain('Noch keine gültigen Noten');
    expect(html).toContain('–');
  });
  it('zeigt den gewichteten Schnitt und seine Semesterbasis', () => {
    const html = renderToStaticMarkup(
      <RecentPerformancePanel
        currentSemester={5}
        modules={[
          {
            id: 'test',
            name: 'Test',
            ects: 6,
            semester: 4,
            grade: 1.7,
            category: 'compulsory',
            status: 'passed',
            grading: 'graded',
          },
        ]}
      />,
    );
    expect(html).toContain('1,70');
    expect(html).toContain('4. Semester');
    expect(html).toContain('Ausstehende Noten');
  });
});
