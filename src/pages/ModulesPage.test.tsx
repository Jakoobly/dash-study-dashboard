import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import type { StudyModule } from '../types/study';
import { ModulesPage } from './ModulesPage';
import { StudyDataProvider } from '../context/StudyDataContext';
import type * as StudyConfigModule from '../data/studyConfig';

vi.mock('../data/modules', () => ({
  modules: [
    { id: 'passed', name: 'Abgeschlossene Testleistung', ects: 1, grade: 2, semester: 1, category: 'compulsory', status: 'passed', grading: 'graded' },
    { id: 'current', name: 'Aktuelle Testleistung', ects: 1, semester: 2, category: 'compulsory', status: 'current', grading: 'graded' },
    { id: 'planned', name: 'Geplante Testleistung', ects: 1, semester: 3, category: 'compulsory', status: 'planned', grading: 'graded' },
  ] satisfies StudyModule[],
}));

vi.mock('../data/studyConfig', async importOriginal => {
  const original = await importOriginal<typeof StudyConfigModule>();
  return { studyConfig: { ...original.studyConfig, totalEcts: 6 } };
});

describe('ECTS-Anzeige der Modulansicht', () => {
  it('verweist für eigene Daten auf den Import statt auf öffentliche Vorlagendateien', () => {
    const html = renderToStaticMarkup(<StudyDataProvider><ModulesPage search="" setSearch={() => {}} /></StudyDataProvider>);
    expect(html).toContain('Studiendaten unter Einstellungen importieren');
    expect(html).not.toContain('modules.ts');
  });
  it('zeigt den fehlenden Anteil und insgesamt 100 Prozent ohne künstliche Leistungen', () => {
    const html = renderToStaticMarkup(<StudyDataProvider><ModulesPage search="" setSearch={() => {}} /></StudyDataProvider>);
    const distribution = html.split('ECTS nach Status</h2>')[1]?.split('</section>')[0];
    expect(distribution).toBeDefined();
    expect(distribution).toContain('<span>Noch nicht erfasst</span>');
    expect(distribution).toContain('<strong>3 / 6</strong><small>50 %</small>');
    const percentages = [...(distribution ?? '').matchAll(/<small>(\d+) %<\/small>/g)].map(match => Number(match[1]));
    expect(percentages).toHaveLength(4);
    expect(percentages.reduce((sum, percentage) => sum + percentage, 0)).toBe(100);
    expect(html).toContain('3 von 3 Leistungen');
  });
});
