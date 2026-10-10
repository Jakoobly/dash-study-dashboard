import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { HistoricalTrendPanel } from './HistoricalTrendPanel';
import type { StudyModule } from '../../types/study';

describe('Historischer Trend in der UI', () => {
  it('erklärt eine fehlende Datenbasis statt eine Trendnote zu erfinden', () => {
    const html = renderToStaticMarkup(<HistoricalTrendPanel modules={[]} semesterCount={7} />);
    expect(html).toContain('mindestens zwei unterschiedlichen Semestern');
    expect(html).toContain('keine Vorhersage tatsächlicher Prüfungsergebnisse');
  });
  it('zeigt die Modellbedeutung und Begrenzung bei vorhandener Regression', () => {
    const modules: StudyModule[] = [1, 2].map(semester => ({ id: `test-${semester}`, name: 'Test', ects: 6, grade: 3 - semester, semester, category: 'compulsory', status: 'passed', grading: 'graded' }));
    const html = renderToStaticMarkup(<HistoricalTrendPanel modules={modules} semesterCount={7} />);
    expect(html).toContain('ECTS-gewichteter Semester-GPA');
    expect(html).toContain('begrenzt auf 1,0–4,0');
    expect(html).not.toContain('mindestens zwei unterschiedlichen Semestern');
  });
});
