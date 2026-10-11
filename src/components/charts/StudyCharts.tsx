import { useId } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatGrade, formatNumber, formatPercent } from '../../utils/format';
import type { calculateSemesterStats } from '../../utils/semesterCalculations';
import type { calculateScenarioComparison } from '../../utils/forecastCalculations';

type SemesterStats = ReturnType<typeof calculateSemesterStats>;
const gridColor = '#e9eef2';
const axisStyle = { fill: '#7a8da5', fontSize: 11 };
const tooltipStyle = {
  border: '1px solid #e5eaf0',
  borderRadius: 10,
  fontSize: 12,
  boxShadow: '0 6px 20px #233c5010',
};

export function GradeHistoryChart({ data, target }: { data: SemesterStats; target: number }) {
  const id = useId().replace(/:/g, '');
  const lastGradedSemester = data.filter((semester) => semester.grade !== null).at(-1)?.semester;
  if (lastGradedSemester === undefined)
    return <div className="chart-empty">Noch keine benoteten Semester vorhanden.</div>;
  const chartData = data.map((semester) => ({
    ...semester,
    cumulativeGrade: semester.semester <= lastGradedSemester ? semester.cumulativeGrade : null,
  }));
  return (
    <div className="chart-wrap">
      <div className="chart-key">
        <span>
          <i />
          Schnitt
        </span>
        <span>
          <i className="dashed" />
          Ziel ({formatGrade(target)})
        </span>
      </div>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 12, right: 12, bottom: 0, left: -18 }}>
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7b96ad" stopOpacity={0.25} />
              <stop offset="100%" stopColor="#7b96ad" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke={gridColor} vertical />
          <XAxis
            dataKey="label"
            tick={axisStyle}
            axisLine={{ stroke: '#d9e2ea' }}
            tickLine={false}
            tickMargin={12}
          />
          <YAxis
            domain={[1, 5]}
            ticks={[1, 2, 3, 4, 5]}
            tick={axisStyle}
            tickFormatter={formatNumber}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={tooltipStyle}
            formatter={(value) => [formatGrade(Number(value)), 'Gewichteter Schnitt']}
          />
          <ReferenceLine y={target} stroke="#b68f76" strokeDasharray="5 5" />
          <Area
            type="monotone"
            dataKey="cumulativeGrade"
            stroke="#6483a0"
            strokeWidth={2.5}
            fill={`url(#${id})`}
            dot={{ r: 4.5, fill: '#6483a0', stroke: '#fff', strokeWidth: 2 }}
            activeDot={{ r: 6 }}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function SemesterBarChart({ data }: { data: SemesterStats }) {
  const graded = data.filter((semester) => semester.grade !== null);
  const last = graded.at(-1)?.semester;
  if (!graded.length)
    return <div className="chart-empty">Noch keine benoteten Semester vorhanden.</div>;
  return (
    <div className="chart-wrap">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 23, right: 6, bottom: 0, left: -18 }} barSize={38}>
          <CartesianGrid stroke={gridColor} vertical={false} />
          <XAxis
            dataKey="label"
            tick={axisStyle}
            tickLine={false}
            axisLine={{ stroke: '#d9e2ea' }}
            tickMargin={12}
          />
          <YAxis
            domain={[0, 5]}
            ticks={[1, 2, 3, 4, 5]}
            tick={axisStyle}
            tickLine={false}
            axisLine={false}
            tickFormatter={formatNumber}
          />
          <Tooltip
            contentStyle={tooltipStyle}
            cursor={{ fill: '#f4f6f8' }}
            formatter={(value) => [formatGrade(Number(value)), 'Semesterschnitt']}
          />
          <Bar dataKey="grade" radius={[4, 4, 0, 0]} isAnimationActive={false}>
            {data.map((semester) => (
              <Cell
                key={semester.semester}
                fill={semester.semester === last ? '#6483a0' : '#d0b8a8'}
              />
            ))}
            <LabelList
              dataKey="grade"
              position="top"
              formatter={(value) => formatGrade(value == null ? null : Number(value))}
              style={{ fill: '#253b54', fontSize: 11 }}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function EctsHistoryChart({ data, total }: { data: SemesterStats; total: number }) {
  const id = useId().replace(/:/g, '');
  return (
    <div className="chart-wrap">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 22, right: 22, bottom: 0, left: -10 }}>
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6483a0" stopOpacity={0.23} />
              <stop offset="100%" stopColor="#6483a0" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke={gridColor} />
          <XAxis
            dataKey="label"
            tick={axisStyle}
            tickLine={false}
            axisLine={{ stroke: '#d9e2ea' }}
            tickMargin={12}
          />
          <YAxis domain={[0, total]} tick={axisStyle} tickLine={false} axisLine={false} />
          <Tooltip
            contentStyle={tooltipStyle}
            formatter={(value) => [`${formatNumber(Number(value))} ECTS`, 'Bestanden, kumuliert']}
          />
          <Area
            type="linear"
            dataKey="cumulativeEcts"
            stroke="#6483a0"
            strokeWidth={2.5}
            fill={`url(#${id})`}
            dot={{ r: 4.5, fill: '#6483a0', stroke: '#fff', strokeWidth: 2 }}
            isAnimationActive={false}
          >
            <LabelList
              dataKey="cumulativeEcts"
              position="top"
              style={{ fill: '#253b54', fontSize: 11 }}
            />
          </Area>
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

interface DonutPart {
  name: string;
  value: number;
  color: string;
}
export function DonutChart({
  data,
  value,
  caption,
  unit = '',
}: {
  data: DonutPart[];
  value: string | number;
  caption: string;
  unit?: string;
}) {
  const total = data.reduce((sum, part) => sum + part.value, 0);
  return (
    <div className="donut-layout">
      <div className="donut-graphic">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={total ? data : [{ name: 'Keine Daten', value: 1, color: '#e3e9ee' }]}
              dataKey="value"
              innerRadius="72%"
              outerRadius="96%"
              startAngle={90}
              endAngle={-270}
              stroke="#fff"
              strokeWidth={2}
              isAnimationActive={false}
            >
              {(total ? data : [{ color: '#e3e9ee' }]).map((part, index) => (
                <Cell key={index} fill={part.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={tooltipStyle}
              formatter={(val) => [`${formatNumber(Number(val))}${unit ? ` ${unit}` : ''}`, '']}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="donut-center">
          <strong>{value}</strong>
          <span>{caption}</span>
        </div>
      </div>
      <div className="donut-legend">
        {data
          .filter((part) => part.value > 0)
          .map((part) => (
            <div className="legend-row" key={part.name}>
              <i style={{ background: part.color }} />
              <div>
                <span>{part.name}</span>
                <small>
                  {formatNumber(part.value)} {unit} (
                  {formatPercent(total > 0 ? (part.value / total) * 100 : 0)})
                </small>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}

export function ScenarioChart({ data }: { data: ReturnType<typeof calculateScenarioComparison> }) {
  if (data.every((scenario) => scenario.grade === null))
    return (
      <div className="chart-empty">
        Noch keine benoteten Leistungen für einen Szenariovergleich.
      </div>
    );
  return (
    <>
      <div className="chart-wrap scenario-chart">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 26, right: 8, bottom: 0, left: -16 }} barSize={100}>
            <CartesianGrid vertical={false} stroke={gridColor} />
            <XAxis
              dataKey="name"
              tick={{ ...axisStyle, fill: '#263c54', fontSize: 12 }}
              tickLine={false}
              axisLine={{ stroke: '#d9e2ea' }}
              tickMargin={12}
            />
            <YAxis
              domain={[0, 5]}
              ticks={[1, 2, 3, 4, 5]}
              tick={axisStyle}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              cursor={{ fill: '#f5f7f8' }}
              contentStyle={tooltipStyle}
              formatter={(value) => [formatGrade(Number(value)), 'Prognose']}
            />
            <Bar dataKey="grade" radius={[4, 4, 0, 0]} isAnimationActive={false}>
              {data.map((part) => (
                <Cell key={part.name} fill={part.color} />
              ))}
              <LabelList
                dataKey="grade"
                position="top"
                formatter={(value) => formatGrade(value == null ? null : Number(value))}
                style={{ fill: '#253b54', fontSize: 12, fontWeight: 600 }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="scenario-descriptions">
        {data.map((scenario) => (
          <span key={scenario.name}>{scenario.description}</span>
        ))}
      </div>
    </>
  );
}
