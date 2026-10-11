import type { StudyModule } from '../../types/study';
import type { MonteCarloForecastResult } from '../../utils/monteCarloCalculations';
import { dataQualityLabels, getForecastDataQuality } from '../../utils/forecastDataQuality';
import { formatGrade, formatNumber, formatPercent } from '../../utils/format';
import { Panel } from '../cards/Panel';

export function MonteCarloPanel({
  modules,
  result,
  targetGrade,
  complete,
}: {
  modules: StudyModule[];
  result: MonteCarloForecastResult | null;
  targetGrade: number;
  complete: boolean;
}) {
  const quality = getForecastDataQuality(modules);
  return (
    <Panel
      title="Monte-Carlo-Forecast"
      description="Simulation auf Basis deiner historischen Notenverteilung und der ECTS offener benoteter Leistungen."
    >
      <p className="footnote">
        {dataQualityLabels[quality.level]} · {quality.gradedModuleCount} benotete Leistungen
      </p>
      {quality.level === 'very-low' ? (
        <p className="footnote">
          Für diese Simulation werden mindestens 6 gültige benotete Leistungen benötigt.
        </p>
      ) : result ? (
        <>
          {quality.level === 'low' && (
            <p className="footnote">
              Geringe Datenbasis: Wenige historische Noten begrenzen die Aussagekraft der
              Simulation.
            </p>
          )}
          <dl className="projection-details">
            <div className="total">
              <dt>
                Median{' '}
                {complete ? 'des simulierten Abschlussschnitts' : 'der simulierten erfassten Noten'}
              </dt>
              <dd>{formatGrade(result.median)}</dd>
            </div>
            <div>
              <dt>Mittelwert</dt>
              <dd>{formatGrade(result.mean)}</dd>
            </div>
            <div>
              <dt>Mittlere 50 % der Simulationen (Q25–Q75)</dt>
              <dd>
                {formatGrade(result.q25)} – {formatGrade(result.q75)}
              </dd>
            </div>
            <div>
              <dt>Mittlere 90 % der Simulationen (Q05–Q95)</dt>
              <dd>
                {formatGrade(result.q05)} – {formatGrade(result.q95)}
              </dd>
            </div>
            <div>
              <dt>Simulationsanteil mit Schnitt ≤ Profilziel {formatGrade(targetGrade)}</dt>
              <dd>{formatPercent(result.targetProbability * 100)}</dd>
            </div>
          </dl>
          <p className="footnote">
            {formatNumber(result.simulations)} Simulationen. Das Profilziel stammt aus deiner
            Studienkonfiguration; die manuelle Szenario-Zielnote kann davon abweichen.
          </p>
          <p className="footnote">
            Die Anteile und Quantile beschreiben dieses Modell, keine zugesicherte
            Wahrscheinlichkeit deiner tatsächlichen Abschlussnote.
            {!complete &&
              ' Die Leistungsliste ist unvollständig; nur erfasste benotete Leistungen werden simuliert.'}
          </p>
        </>
      ) : (
        <p className="footnote">
          Keine Simulation verfügbar: Es müssen offene benotete Leistungen und ein gültiges
          Profilziel vorhanden sein.
        </p>
      )}
    </Panel>
  );
}
