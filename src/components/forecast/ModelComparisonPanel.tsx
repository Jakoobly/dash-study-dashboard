import type { calculateModelComparison } from '../../utils/modelComparisonCalculations';
import { formatGrade } from '../../utils/format';
import { Panel } from '../cards/Panel';

export function ModelComparisonPanel({
  models,
}: {
  models: ReturnType<typeof calculateModelComparison>;
}) {
  return (
    <Panel
      title="Modelle im Vergleich"
      description="Verschiedene Perspektiven auf deine Noten – mit unterschiedlichen Bezugsgrößen."
    >
      <div className="table-scroll">
        <table className="forecast-table">
          <thead>
            <tr>
              <th>Modell / Kennzahl</th>
              <th>Schnitt</th>
              <th>Bedeutung</th>
            </tr>
          </thead>
          <tbody>
            {models.map((model) => (
              <tr key={model.name}>
                <td>{model.name}</td>
                <td>{formatGrade(model.grade)}</td>
                <td>{model.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="footnote">
        Die Werte sind weder gleichartige Abschlussprognosen noch eine zugesicherte Abschlussnote.
        Fehlende Daten bleiben als „–“ sichtbar; die Modelle werden nicht zu einem gemeinsamen Score
        vermischt.
      </p>
    </Panel>
  );
}
