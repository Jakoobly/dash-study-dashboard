import {
  ChartNoAxesColumnIncreasing,
  Coins,
  GraduationCap,
  MoveUpRight,
  RotateCcw,
  Target,
} from 'lucide-react';
import { useStudyAnalytics } from '../hooks/useStudyAnalytics';
import type { useForecast } from '../hooks/useForecast';
import { formatDelta, formatGrade, formatPercent } from '../utils/format';
import { Panel } from '../components/cards/Panel';
import { ProgressBar, StatCard } from '../components/cards/StatCard';
import { GradeTrend } from '../components/cards/GradeTrend';
import { ScenarioChart } from '../components/charts/StudyCharts';
import { ForecastTable } from '../components/forecast/ForecastTable';
import { TargetCalculator } from '../components/forecast/TargetCalculator';
import { ForecastDataQualityPanel } from '../components/forecast/ForecastDataQualityPanel';
import { RecentPerformancePanel } from '../components/forecast/RecentPerformancePanel';
import { MonteCarloPanel } from '../components/forecast/MonteCarloPanel';
import { GradeSensitivityPanel } from '../components/forecast/GradeSensitivityPanel';
import { ModelComparisonPanel } from '../components/forecast/ModelComparisonPanel';
import { calculateModelComparison } from '../utils/modelComparisonCalculations';

export function ForecastPage({ forecast }: { forecast: ReturnType<typeof useForecast> }) {
  const study = useStudyAnalytics();
  const models = calculateModelComparison({
    modules: study.modules,
    grades: forecast.grades,
    currentSemester: study.config.currentSemester,
    monteCarlo: forecast.monteCarlo,
  });
  const goalReached =
    forecast.canCalculateFinalGrade &&
    forecast.projectedGpa !== null &&
    forecast.projectedGpa <= forecast.target;
  const persistenceMessages = {
    pending: 'Deine Einstellungen werden automatisch in diesem Browser gespeichert.',
    saved: 'Notenannahmen und Zielnote sind in diesem Browser gespeichert.',
    invalid:
      'Bitte gib eine gültige Zielnote zwischen 1,0 und 4,0 ein, damit deine Einstellungen gespeichert werden.',
    unavailable:
      'Speichern ist in diesem Browser nicht möglich. Deine Einstellungen bleiben nur bis zum Neuladen erhalten.',
  };
  return (
    <div className="page-content">
      <div className="stats-grid">
        <StatCard
          label="Aktueller Schnitt"
          value={formatGrade(study.currentGpa)}
          icon={GraduationCap}
        >
          <p className="stat-note">aus deinen bisherigen Noten</p>
        </StatCard>
        <StatCard label="Ziel" value={formatGrade(forecast.target)} icon={Target}>
          <div className="inline-success">
            <MoveUpRight size={16} />
            {goalReached ? 'Du bist auf einem guten Weg!' : 'Dein persönliches Notenziel'}
          </div>
        </StatCard>
        <StatCard
          label="Prognose"
          value={formatGrade(forecast.projectedGpa)}
          icon={ChartNoAxesColumnIncreasing}
        >
          <GradeTrend delta={forecast.delta} description="bei aktueller Planung" />
        </StatCard>
        <StatCard label="Verbleibende ECTS" value={study.remainingEcts} icon={Coins}>
          <p className="stat-note">von {study.config.totalEcts} ECTS</p>
          <div className="stat-progress">
            <ProgressBar value={100 - study.progress} />
            <strong>{formatPercent(100 - study.progress)}</strong>
          </div>
        </StatCard>
      </div>
      <div className="forecast-top">
        <Panel
          title="What-if-Szenario"
          description="Simuliere offene benotete Leistungen. Unbenotete Leistungen zählen nur zu ECTS."
          action={
            <button
              className="secondary-button"
              onClick={forecast.reset}
              title="Notenannahmen und Zielnote auf die Standardwerte zurücksetzen"
            >
              <RotateCcw size={15} />
              Zurücksetzen
            </button>
          }
        >
          <ForecastTable
            modules={study.modules}
            forecastModules={forecast.forecastModules}
            grades={forecast.grades}
            setGrade={forecast.setGrade}
          />
          <div className="table-footer">
            <span>
              {forecast.forecastModules.length} offene Leistungen · {forecast.futureEcts} ECTS
            </span>
            <span>
              {forecast.futureGradedEcts} benotete ECTS · {forecast.futureUngradedEcts} unbenotete
              ECTS
            </span>
          </div>
          <p className="footnote" role="status">
            {persistenceMessages[forecast.persistenceStatus]}
          </p>
        </Panel>
        <Panel
          title="Prognose"
          description="Dein möglicher Schnitt auf Basis der erfassten benoteten Leistungen."
        >
          <div className="forecast-banner">
            <div className="icon-circle sand">
              <ChartNoAxesColumnIncreasing size={27} />
            </div>
            <div>
              <p>{forecast.forecastLabel}</p>
              <strong>{formatGrade(forecast.projectedGpa)}</strong>
            </div>
            <span className={`forecast-pill ${goalReached ? 'success' : ''}`}>
              <MoveUpRight size={19} />
              <span>
                {!forecast.canCalculateFinalGrade
                  ? 'Teilprognose · persönliches Ziel'
                  : goalReached
                    ? 'Du kannst dein Ziel von'
                    : 'Deine Planung liegt über'}
                <b>
                  {formatGrade(forecast.target)} {goalReached ? 'erreichen!' : ''}
                </b>
              </span>
            </span>
          </div>
          <dl className="projection-details">
            <div>
              <dt>Aktueller Schnitt (benotete Leistungen)</dt>
              <dd>{formatGrade(study.currentGpa)}</dd>
            </div>
            <div>
              <dt>Einfluss der simulierten Noten</dt>
              <dd
                className={
                  forecast.delta !== null && forecast.delta <= 0 ? 'text-green' : 'text-sand'
                }
              >
                {formatDelta(forecast.delta)}
              </dd>
            </div>
            <div className="total">
              <dt>{forecast.forecastLabel}</dt>
              <dd>{formatGrade(forecast.projectedGpa)}</dd>
            </div>
          </dl>
          <p className="footnote">
            Nach Bestehen aller erfassten offenen Leistungen:{' '}
            {study.completedEcts + forecast.futureEcts} / {study.config.totalEcts} ECTS,
            einschließlich unbenoteter Leistungen. Deine echten Daten bleiben unverändert.
          </p>
        </Panel>
      </div>
      <div className="two-column">
        <Panel title="Szenarien" description="Vergleiche klare Annahmen auf derselben ECTS-Basis.">
          <ScenarioChart data={forecast.scenarios} />
          <p className="chart-note">Kleinere Noten sind besser.</p>
        </Panel>
        <TargetCalculator forecast={forecast} />
      </div>
      <div className="two-column">
        <ForecastDataQualityPanel modules={study.modules} />
        <RecentPerformancePanel
          modules={study.modules}
          currentSemester={study.config.currentSemester}
        />
      </div>
      <MonteCarloPanel
        modules={study.modules}
        result={forecast.monteCarlo}
        targetGrade={study.config.targetGrade}
        complete={forecast.canCalculateFinalGrade}
      />
      <GradeSensitivityPanel modules={study.modules} />
      <ModelComparisonPanel models={models} />
    </div>
  );
}
