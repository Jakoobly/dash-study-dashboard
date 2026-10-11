import {
  BookCheck,
  ChartNoAxesColumnIncreasing,
  Coins,
  GraduationCap,
  MoveUpRight,
  Target,
} from 'lucide-react';
import { useStudyAnalytics } from '../hooks/useStudyAnalytics';
import type { useForecast } from '../hooks/useForecast';
import type { PageId } from '../types/study';
import { formatGrade, formatPercent, formatSemester } from '../utils/format';
import { Panel } from '../components/cards/Panel';
import { ProgressBar, StatCard } from '../components/cards/StatCard';
import { GradeTrend } from '../components/cards/GradeTrend';
import { DonutChart, GradeHistoryChart, SemesterBarChart } from '../components/charts/StudyCharts';
import { StatusBadge } from '../components/tables/StatusBadge';
import { ForecastTable } from '../components/forecast/ForecastTable';

export function OverviewPage({
  forecast,
  navigate,
}: {
  forecast: ReturnType<typeof useForecast>;
  navigate: (page: PageId) => void;
}) {
  const study = useStudyAnalytics();
  const latestModules = [...study.modules]
    .sort((a, b) => (b.semester ?? 0) - (a.semester ?? 0))
    .filter((module) => module.status !== 'planned')
    .slice(0, 6);
  const goalReached =
    forecast.canCalculateFinalGrade &&
    forecast.projectedGpa !== null &&
    forecast.projectedGpa <= forecast.target;
  return (
    <div className="page-content">
      <div className="stats-grid">
        <StatCard
          label="Aktueller Schnitt"
          value={formatGrade(study.currentGpa)}
          icon={GraduationCap}
        >
          <GradeTrend delta={study.gradeChange} description="seit letztem benoteten Semester" />
        </StatCard>
        <StatCard
          label="ECTS"
          value={
            <>
              {study.completedEcts}
              <span className="value-denominator"> / {study.config.totalEcts}</span>
            </>
          }
          icon={Coins}
        >
          <div className="stat-progress">
            <ProgressBar value={study.progress} />
            <strong>{formatPercent(study.progress)}</strong>
          </div>
        </StatCard>
        <StatCard label="Abgeschlossene Leistungen" value={study.counts.completed} icon={BookCheck}>
          <p className="stat-note">von {study.counts.total} erfassten Leistungen</p>
        </StatCard>
        <StatCard label="Ziel" value={formatGrade(forecast.target)} icon={Target}>
          <div className="inline-success">
            <MoveUpRight size={16} />
            {goalReached ? 'Du bist auf einem guten Weg!' : 'Mit deiner Planung im Blick.'}
          </div>
        </StatCard>
      </div>
      <div className="overview-charts">
        <Panel
          title="Notenverlauf"
          description="Dein gewichteter Schnitt nach jedem benoteten Semester."
        >
          <GradeHistoryChart data={study.semesters} target={forecast.target} />
          <p className="chart-note">Kleinere Noten sind besser.</p>
        </Panel>
        <Panel title="ECTS-Fortschritt" description="Dein aktueller Fortschritt im Studium.">
          <DonutChart
            data={[
              { name: 'Abgeschlossen', value: study.completedEcts, color: '#6483a0' },
              { name: 'Offen', value: study.remainingEcts, color: '#e0e7ed' },
            ]}
            value={study.completedEcts}
            caption={`von ${study.config.totalEcts} ECTS`}
            unit="ECTS"
          />
        </Panel>
        <Panel title="Semestervergleich" description="Dein Notendurchschnitt pro Semester.">
          <SemesterBarChart data={study.semesters} />
          <p className="chart-note">Unbenotete Semester bleiben frei.</p>
        </Panel>
      </div>
      <div className="overview-bottom">
        <Panel
          title="Leistungsübersicht"
          description="Deine aktuellen und zuletzt abgeschlossenen Leistungen."
          action={
            <button className="text-button" onClick={() => navigate('modules')}>
              Alle ansehen <MoveUpRight size={14} />
            </button>
          }
        >
          <div className="table-scroll">
            <table className="compact-table">
              <thead>
                <tr>
                  <th>Leistung</th>
                  <th>ECTS</th>
                  <th>Note</th>
                  <th>Sem.</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {latestModules.map((module) => (
                  <tr key={module.id}>
                    <td>{module.name}</td>
                    <td>{module.ects}</td>
                    <td>
                      {module.grading === 'ungraded' ? 'Unbenotet' : formatGrade(module.grade)}
                    </td>
                    <td>{formatSemester(module.semester)}</td>
                    <td>
                      <StatusBadge status={module.status} />
                    </td>
                  </tr>
                ))}
                {!latestModules.length && (
                  <tr>
                    <td colSpan={5} className="empty-state">
                      Noch keine aktuellen oder abgeschlossenen Leistungen.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Panel>
        <Panel
          title="Prognose"
          description="Was wäre, wenn? Entdecke deinen möglichen Abschlussschnitt."
          action={
            <button className="text-button" onClick={() => navigate('forecast')}>
              Zum Forecast <MoveUpRight size={14} />
            </button>
          }
        >
          <div className="forecast-banner compact">
            <div className="icon-circle sand">
              <ChartNoAxesColumnIncreasing size={26} />
            </div>
            <div>
              <p>{forecast.forecastLabel}</p>
              <strong>{formatGrade(forecast.projectedGpa)}</strong>
            </div>
            <span className={`forecast-pill ${goalReached ? 'success' : ''}`}>
              {goalReached
                ? `Ziel ${formatGrade(forecast.target)} erreichbar`
                : `Ziel: ${formatGrade(forecast.target)}`}
            </span>
          </div>
          <ForecastTable
            modules={study.modules}
            forecastModules={forecast.forecastModules}
            grades={forecast.grades}
            setGrade={forecast.setGrade}
            compact
          />
          <p className="footnote">
            Auszug aus {forecast.forecastModules.length} offenen Leistungen. Unbenotete Leistungen
            beeinflussen nur ECTS.
          </p>
        </Panel>
      </div>
    </div>
  );
}
