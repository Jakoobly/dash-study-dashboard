import type { StudyModule } from '../../types/study';
import { calculateRecentPerformance } from '../../utils/recentPerformanceCalculations';
import { formatGrade } from '../../utils/format';
import { Panel } from '../cards/Panel';

export function RecentPerformancePanel({
  modules,
  currentSemester,
}: {
  modules: StudyModule[];
  currentSemester: number;
}) {
  const recent = calculateRecentPerformance(modules, currentSemester);
  return (
    <Panel
      title="Letzte Semester"
      description="ECTS-gewichteter Schnitt der letzten zwei vergangenen Semester mit verfügbaren Noten."
    >
      <p className="stat-value">{formatGrade(recent.gpa)}</p>
      <p className="footnote">
        {recent.semesters.length
          ? `Berücksichtigt: ${recent.semesters.map((semester) => `${semester}. Semester`).join(' und ')}. Ausstehende Noten gehen erst nach ihrer Erfassung ein.`
          : 'Noch keine gültigen Noten aus vergangenen Semestern vorhanden.'}
      </p>
    </Panel>
  );
}
