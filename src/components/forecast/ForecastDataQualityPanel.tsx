import type { StudyModule } from '../../types/study';
import { dataQualityLabels, getForecastDataQuality } from '../../utils/forecastDataQuality';
import { Panel } from '../cards/Panel';

export function ForecastDataQualityPanel({ modules }: { modules: StudyModule[] }) {
  const quality = getForecastDataQuality(modules);
  return (
    <Panel title="Datenbasis" description="Umfang deiner bisherigen gültigen benoteten Leistungen.">
      <p>
        <strong>{dataQualityLabels[quality.level]}</strong> · {quality.gradedModuleCount} benotete
        Leistungen
      </p>
      <p className="footnote">
        Die Bewertung beschreibt die Anzahl vorhandener Noten, kein statistisches Konfidenzniveau
        und keine Verlässlichkeit der Prognose.
      </p>
    </Panel>
  );
}
