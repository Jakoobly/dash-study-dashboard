import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { StudyDataProvider } from '../../../src/context/StudyDataContext';
import { useForecast } from '../../../src/hooks/useForecast';
import { createTestStudyData, testModule } from '../../fixtures/studyFixtures';
import type { StudyData } from '../../../src/types/study';
import { ForecastPage } from '../../../src/pages/ForecastPage';

vi.mock('../../../src/components/charts/StudyCharts', () => ({ ScenarioChart: () => null }));

function Probe() {
  return <ForecastPage forecast={useForecast()} />;
}
const renderForecast = (data: StudyData) =>
  renderToStaticMarkup(
    <StudyDataProvider initialData={data}>
      <Probe />
    </StudyDataProvider>,
  );

describe('Vereinfachte Forecast-Seite', () => {
  it('zeigt die verbleibenden Analysen ohne zusätzliche Trend- und kumulative Diagramme', () => {
    const data = createTestStudyData();
    data.modules = [...data.modules, testModule({ id: 'later', semester: 2, grade: 3 })];
    const html = renderForecast(data);
    for (const title of [
      'What-if-Szenario',
      'Monte-Carlo-Forecast',
      'Modelle im Vergleich',
      'Was bewirkt die nächste Note?',
      'Letzte Semester',
    ])
      expect(html).toContain(title);
    expect(html).not.toContain('Historischer Trend');
    expect(html).not.toContain('Kumulierter Notenschnitt');
    expect(html).not.toContain('Kumulierte benotete ECTS');
  });
  it('behält leere Datenbasis und Modellvergleich ohne entfernte Panels verständlich', () => {
    const data = createTestStudyData();
    data.modules = [];
    const html = renderForecast(data);
    expect(html).toContain('Keine vergangenen Semester mit gültigen Noten vorhanden.');
    expect(html).toContain('Modelle im Vergleich');
    expect(html).not.toContain('Historischer Trend');
    expect(html).not.toContain('Kumulierter Notenschnitt');
  });
});
