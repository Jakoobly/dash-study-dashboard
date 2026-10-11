import { useState } from 'react';
import type { StudyModule } from '../../types/study';
import { getForecastModules } from '../../utils/forecastCalculations';
import { calculateGradeSensitivity } from '../../utils/sensitivityCalculations';
import { formatDelta, formatGrade, formatNumber } from '../../utils/format';
import { Panel } from '../cards/Panel';

export function GradeSensitivityPanel({ modules }: { modules: StudyModule[] }) {
  const available = getForecastModules(modules).filter(
    (module) => Number.isFinite(module.ects) && module.ects > 0,
  );
  const [selectedId, setSelectedId] = useState(available[0]?.id ?? '');
  const selected = available.find((module) => module.id === selectedId) ?? available[0];
  const results = selected ? calculateGradeSensitivity(modules, selected.id) : [];
  return (
    <Panel
      title="Was bewirkt die nächste Note?"
      description="Einzelne offene Leistung zum aktuellen Schnitt hinzufügen – mit ihren tatsächlichen ECTS."
    >
      {selected ? (
        <>
          <label className="target-input">
            Leistung auswählen
            <select
              aria-label="Leistung für Notensensitivität"
              value={selected.id}
              onChange={(event) => setSelectedId(event.target.value)}
            >
              {available.map((module) => (
                <option key={module.id} value={module.id}>
                  {module.name} · {formatNumber(module.ects)} ECTS
                </option>
              ))}
            </select>
          </label>
          <div className="table-scroll">
            <table className="forecast-table">
              <thead>
                <tr>
                  <th>Angenommene Note</th>
                  <th>Neuer Schnitt</th>
                  <th>Änderung</th>
                </tr>
              </thead>
              <tbody>
                {results.map((result) => (
                  <tr key={result.grade}>
                    <td>{formatGrade(result.grade)}</td>
                    <td>{formatGrade(result.gpa)}</td>
                    <td>{formatDelta(result.impact)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="footnote">
            Nur die ausgewählte Leistung wird ergänzt. Die übrigen offenen Leistungen und deine
            gespeicherten Szenarioannahmen gehen hier nicht ein.
          </p>
        </>
      ) : (
        <p className="footnote">Keine offenen benoteten Leistungen vorhanden.</p>
      )}
    </Panel>
  );
}
