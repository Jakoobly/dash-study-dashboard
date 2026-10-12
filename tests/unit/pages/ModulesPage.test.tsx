import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import type { StudyModule } from '../../../src/types/study';
import { ModulesPage } from '../../../src/pages/ModulesPage';
import { StudyDataProvider } from '../../../src/context/StudyDataContext';
import type * as StudyConfigModule from '../../../src/data/studyConfig.example';
import { createGenericTestStudyData } from '../../fixtures/studyFixtures';

vi.mock('../../../src/data/modules.example', () => ({
  exampleModules: [
    {
      id: 'passed',
      name: 'Abgeschlossene Testleistung',
      ects: 1,
      grade: 2,
      semester: 1,
      category: 'compulsory',
      status: 'passed',
      grading: 'graded',
    },
    {
      id: 'current',
      name: 'Aktuelle Testleistung',
      ects: 1,
      semester: 2,
      category: 'compulsory',
      status: 'current',
      grading: 'graded',
    },
    {
      id: 'planned',
      name: 'Geplante Testleistung',
      ects: 1,
      semester: 3,
      category: 'compulsory',
      status: 'planned',
      grading: 'graded',
    },
  ] satisfies StudyModule[],
}));

vi.mock('../../../src/data/studyConfig.example', async (importOriginal) => {
  const original = await importOriginal<typeof StudyConfigModule>();
  return { exampleStudyConfig: { ...original.exampleStudyConfig, totalEcts: 6 } };
});

describe('ECTS-Anzeige der Modulansicht', () => {
  it('zeigt Prüfung als Schriftliche Prüfung und lässt andere Prüfungsformen bestehen', () => {
    const data = createGenericTestStudyData();
    data.modules[0].examType = 'Prüfung';
    data.modules[1].examType = 'Mündliche Prüfung';
    const html = renderToStaticMarkup(
      <StudyDataProvider initialData={data}>
        <ModulesPage search="" setSearch={() => {}} />
      </StudyDataProvider>,
    );
    expect(html).toContain('<td class="muted">Schriftliche Prüfung</td>');
    expect(html).toContain('<td class="muted">Mündliche Prüfung</td>');
    expect(data.modules[0].examType).toBe('Prüfung');
  });
  it('zeigt ausschließlich die konfigurierten eigenen Kategorien in Filter und Leistungsliste', () => {
    const data = createGenericTestStudyData();
    const html = renderToStaticMarkup(
      <StudyDataProvider initialData={data}>
        <ModulesPage search="" setSearch={() => {}} />
      </StudyDataProvider>,
    );
    expect(html).toContain('<option value="Grundstudium">Grundstudium</option>');
    expect(html).toContain('<option value="Labor &amp; Praxis">Labor &amp; Praxis</option>');
    expect(html).toContain('<option value="Masterarbeit">Masterarbeit</option>');
    expect(html).not.toContain('Bachelorarbeit');
    expect(html).not.toContain('Wahlpflicht');
    expect(html).toContain('<td class="muted">Masterarbeit</td>');
  });
  it('bietet den UI-Editor und verweist für JSON-Dateien auf Einstellungen', () => {
    const html = renderToStaticMarkup(
      <StudyDataProvider>
        <ModulesPage search="" setSearch={() => {}} />
      </StudyDataProvider>,
    );
    expect(html).toContain('JSON-Datei unter Einstellungen speichern oder importieren');
    expect(html).toContain('Leistung hinzufügen');
    expect(html).toContain('bearbeiten');
    expect(html).not.toContain('modules.ts');
  });
  it('zeigt den fehlenden Anteil und insgesamt 100 Prozent ohne künstliche Leistungen', () => {
    const html = renderToStaticMarkup(
      <StudyDataProvider>
        <ModulesPage search="" setSearch={() => {}} />
      </StudyDataProvider>,
    );
    const distribution = html.split('ECTS nach Status</h2>')[1]?.split('</section>')[0];
    expect(distribution).toBeDefined();
    expect(distribution).toContain('<span>Noch nicht erfasst</span>');
    expect(distribution).toContain('<strong>3 / 6</strong><small>50 %</small>');
    const percentages = [...(distribution ?? '').matchAll(/<small>(\d+) %<\/small>/g)].map(
      (match) => Number(match[1]),
    );
    expect(percentages).toHaveLength(4);
    expect(percentages.reduce((sum, percentage) => sum + percentage, 0)).toBe(100);
    expect(html).toContain('3 von 3 Leistungen');
  });
});
