import {
  BookOpen,
  ChartNoAxesColumnIncreasing,
  Coins,
  GraduationCap,
  MoveUpRight,
  Trophy,
  CalendarDays,
} from 'lucide-react';
import { useStudyAnalytics } from '../hooks/useStudyAnalytics';
import { formatGrade, formatNumber, formatPercent } from '../utils/format';
import { Panel } from '../components/cards/Panel';
import { ProgressBar, StatCard } from '../components/cards/StatCard';
import { GradeTrend } from '../components/cards/GradeTrend';
import { EctsHistoryChart, SemesterBarChart } from '../components/charts/StudyCharts';

export function SemestersPage() {
  const study = useStudyAnalytics();
  const first = study.gradedSemesters.at(0)?.grade;
  const last = study.gradedSemesters.at(-1)?.grade;
  const improvement = first != null && last != null ? last - first : null;
  const isImproving = improvement !== null && improvement < 0;
  return (
    <div className="page-content">
      <div className="stats-grid">
        <StatCard
          label="Aktuelles Semester"
          value={study.config.currentSemester}
          icon={CalendarDays}
        >
          <p className="stat-note">von {study.config.plannedSemesters} geplanten Semestern</p>
          <div className="stat-progress">
            <ProgressBar
              value={(study.config.currentSemester / study.config.plannedSemesters) * 100}
            />
            <strong>
              {formatPercent((study.config.currentSemester / study.config.plannedSemesters) * 100)}
            </strong>
          </div>
        </StatCard>
        <StatCard
          label="Ø Semesterschnitt"
          value={formatGrade(study.averageSemesterGrade)}
          icon={ChartNoAxesColumnIncreasing}
        >
          <GradeTrend delta={improvement} description="letztes vs. erstes benotetes Semester" />
        </StatCard>
        <StatCard
          label="Beste Semesterleistung"
          value={formatGrade(study.bestSemester?.grade)}
          icon={Trophy}
        >
          <p className="stat-note">
            {study.bestSemester
              ? `im ${study.bestSemester.semester}. Semester`
              : 'Noch keine benoteten Semester'}
          </p>
          {study.bestSemester && (
            <div className="inline-success">
              <Trophy size={15} />
              Deine bisher beste Leistung!
            </div>
          )}
        </StatCard>
        <StatCard
          label="ECTS pro Semester"
          value={formatNumber(study.averageSemesterEcts)}
          icon={Coins}
        >
          <p className="stat-note">Ø bis zum aktuellen Semester</p>
          <div className="stat-progress">
            <ProgressBar
              value={
                (study.averageSemesterEcts /
                  (study.config.totalEcts / study.config.plannedSemesters)) *
                100
              }
              color="#d0b8a8"
            />
            <small>
              Plan: {formatNumber(study.config.totalEcts / study.config.plannedSemesters)} ECTS
            </small>
          </div>
        </StatCard>
      </div>
      <div className="two-column">
        <Panel
          title="Semestervergleich"
          description="Dein gewichteter Notendurchschnitt pro Semester."
        >
          <SemesterBarChart data={study.semesters} />
          <p className="chart-note">
            Kleinere Noten sind besser. Unbenotete Semester bleiben frei.
          </p>
        </Panel>
        <Panel
          title="ECTS-Verlauf"
          description="Deine bestandenen ECTS, über die Semester aufsummiert."
        >
          <EctsHistoryChart data={study.semesters} total={study.config.totalEcts} />
          <p className="chart-note">Geplante und aktuelle Leistungen zählen erst nach Bestehen.</p>
        </Panel>
      </div>
      <div className="semester-bottom">
        <Panel
          title="Semesterübersicht"
          description="Alle wichtigen Kennzahlen deiner Semester auf einen Blick."
        >
          <div className="semester-cards">
            {study.semesters.map((semester) => (
              <article
                className={`semester-card ${semester.semester === study.bestSemester?.semester ? 'best' : ''}`}
                key={semester.semester}
              >
                <h3>
                  {semester.semester}. Semester
                  {semester.semester === study.bestSemester?.semester && <Trophy size={16} />}
                </h3>
                <div className="semester-card-body">
                  <strong className="semester-grade">{formatGrade(semester.grade)}</strong>
                  <span className="muted">Ø Note</span>
                  <div className="semester-detail">
                    <Coins size={18} />
                    <div>
                      <strong>{semester.completedEcts}</strong>
                      <small>ECTS abgeschlossen</small>
                    </div>
                  </div>
                  <div className="semester-detail">
                    <BookOpen size={18} />
                    <div>
                      <strong>
                        {semester.passedModules} / {semester.moduleCount}
                      </strong>
                      <small>Leistungen abgeschlossen</small>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
          {study.unassignedModules.length > 0 && (
            <p className="footnote">
              {study.unassignedModules.length} Leistungen ohne bestätigtes Semester erscheinen nur
              in den Gesamtauswertungen.
            </p>
          )}
        </Panel>
        <Panel title="Leistungsentwicklung" description="Dein Studium im Zeitverlauf.">
          <div className="insight-list">
            <div className="insight">
              <span className={`icon-circle ${isImproving ? 'green' : 'sand'}`}>
                <MoveUpRight size={23} />
              </span>
              <div>
                <strong>{isImproving ? 'Positiver Trend' : 'Notenentwicklung'}</strong>
                <p>
                  {improvement !== null
                    ? `Dein Semesterschnitt hat sich vom ersten zum letzten benoteten Semester um ${formatGrade(Math.abs(improvement))} ${isImproving ? 'verbessert' : improvement > 0 ? 'verschlechtert' : 'nicht verändert'}.`
                    : 'Sobald Noten vorliegen, wird dein Trend sichtbar.'}
                </p>
              </div>
            </div>
            <div className="insight">
              <span className="icon-circle sand">
                <Trophy size={23} />
              </span>
              <div>
                <strong>Bestes Semester</strong>
                <p>
                  {study.bestSemester
                    ? `Im ${study.bestSemester.semester}. Semester hast du mit ${formatGrade(study.bestSemester.grade)} deinen bisher besten Schnitt erreicht.`
                    : 'Noch keine benoteten Leistungen vorhanden.'}
                </p>
              </div>
            </div>
            <div className="insight">
              <span className="icon-circle blue">
                <GraduationCap size={23} />
              </span>
              <div>
                <strong>{study.completedEcts} ECTS erreicht</strong>
                <p>
                  Du hast {formatPercent(study.progress)} der für dein Studium vorgesehenen ECTS
                  gesammelt.
                </p>
              </div>
            </div>
          </div>
        </Panel>
      </div>
    </div>
  );
}
