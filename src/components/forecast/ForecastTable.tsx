import {
  gradeOptions,
  gradingLabels,
  type ForecastGrades,
  type StudyModule,
} from '../../types/study';
import { calculateModuleImpact } from '../../utils/forecastCalculations';
import { formatDelta, formatNumber } from '../../utils/format';

export function ForecastTable({
  modules,
  forecastModules,
  grades,
  setGrade,
  compact = false,
}: {
  modules: StudyModule[];
  forecastModules: StudyModule[];
  grades: ForecastGrades;
  setGrade: (id: string, grade: number) => void;
  compact?: boolean;
}) {
  const shown = compact ? forecastModules.slice(0, 4) : forecastModules;
  return (
    <div className={`table-scroll ${compact ? '' : 'forecast-table-scroll'}`}>
      <table className="forecast-table">
        <thead>
          <tr>
            <th>Offene Leistung</th>
            <th>ECTS</th>
            <th>Angenommene Note</th>
            <th>
              <abbr title="Änderung des aktuellen Schnitts, wenn nur diese benotete Leistung hinzukommt. Die Einflüsse sind nicht addierbar.">
                Einfluss auf Schnitt
              </abbr>
            </th>
          </tr>
        </thead>
        <tbody>
          {shown.map((module) => {
            const impact = calculateModuleImpact(modules, module, grades[module.id]);
            return (
              <tr key={module.id}>
                <td title={module.name}>{module.name}</td>
                <td>{formatNumber(module.ects)}</td>
                <td>
                  {module.grading === 'graded' ? (
                    <select
                      aria-label={`Angenommene Note für ${module.name}`}
                      value={grades[module.id]}
                      onChange={(event) => setGrade(module.id, Number(event.target.value))}
                    >
                      {gradeOptions.map((grade) => (
                        <option key={grade} value={grade}>
                          {grade.toFixed(1).replace('.', ',')}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <span className="muted">{gradingLabels[module.grading]}</span>
                  )}
                </td>
                <td className={impact !== null && impact <= 0 ? 'text-green' : 'text-sand'}>
                  {module.grading === 'ungraded' ? 'Nur ECTS' : formatDelta(impact)}
                </td>
              </tr>
            );
          })}
          {!shown.length && (
            <tr>
              <td colSpan={4} className="empty-state">
                Keine offenen erfassten Leistungen zu simulieren.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
