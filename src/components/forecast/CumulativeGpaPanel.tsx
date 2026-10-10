import type { StudyModule } from '../../types/study';
import { calculateCumulativeGpa } from '../../utils/cumulativeGpaCalculations';
import { CumulativeGpaChart } from '../charts/StudyCharts';
import { Panel } from '../cards/Panel';

export function CumulativeGpaPanel({ modules }: { modules: StudyModule[] }) {
  const data = calculateCumulativeGpa(modules);
  return <Panel title="Kumulierter Notenschnitt" description="Entwicklung deines ECTS-gewichteten Schnitts mit zunehmenden benoteten ECTS.">
    {data.length ? <CumulativeGpaChart data={data} /> : <p className="footnote">Keine gültigen benoteten Leistungen mit bekannter Semesterzuordnung vorhanden.</p>}
    <p className="footnote">Ein Punkt je Semester mit Noten. Nur gültige tatsächlich benotete Leistungen mit bekanntem Semester zählen; unbenotete ECTS und zukünftige Annahmen gehen nicht ein.</p>
  </Panel>;
}
