import { Line, LineChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Panel } from '../cards/Panel';
import type { StudyModule } from '../../types/study';
import { calculateHistoricalTrend } from '../../utils/regressionCalculations';
import { formatGrade, formatNumber } from '../../utils/format';

export function HistoricalTrendPanel({ modules, semesterCount }: { modules: StudyModule[]; semesterCount: number }) {
  const history = calculateHistoricalTrend(modules, semesterCount);
  return <Panel title="Historischer Trend" description="Trendbasierte Entwicklung auf Basis deiner bisherigen Leistungen.">
    {history.regression ? <>
      <div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><LineChart data={history.series} margin={{ top: 15, right: 15, bottom: 0, left: -18 }}>
        <CartesianGrid stroke="#e9eef2" /><XAxis dataKey="label" tick={{ fill: '#7a8da5', fontSize: 11 }} tickLine={false} />
        <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} tickFormatter={formatNumber} tick={{ fill: '#7a8da5', fontSize: 11 }} tickLine={false} />
        <Tooltip formatter={(value, name) => [formatGrade(value == null ? null : Number(value)), name === 'actual' ? 'Semester-GPA' : 'Trend (1,0–4,0)']} />
        <Line dataKey="actual" stroke="#5a738e" strokeWidth={2.5} dot={{ r: 4 }} isAnimationActive={false} />
        <Line dataKey="trend" stroke="#b68f76" strokeDasharray="6 4" dot={false} isAnimationActive={false} />
      </LineChart></ResponsiveContainer></div>
      <p className="chart-note">Blau: ECTS-gewichteter Semester-GPA · Gestrichelt: linearer Trend, begrenzt auf 1,0–4,0.</p>
    </> : <p className="footnote">Für eine Trendlinie werden benotete Leistungen aus mindestens zwei unterschiedlichen Semestern benötigt.</p>}
    <p className="footnote">Die Trendlinie ist keine Vorhersage tatsächlicher Prüfungsergebnisse.</p>
  </Panel>;
}
