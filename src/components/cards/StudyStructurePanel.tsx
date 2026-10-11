import type { useStudyAnalytics } from '../../hooks/useStudyAnalytics';
import { compulsoryAreaLabels, type CompulsoryArea } from '../../types/study';
import { Panel } from './Panel';
import { ProgressBar } from './StatCard';

export function StudyStructurePanel({ study }: { study: ReturnType<typeof useStudyAnalytics> }) {
  return (
    <Panel
      title="Studienstruktur"
      description={`${study.config.totalEcts} ECTS insgesamt. Fortschritt und erfasste Leistungen je Bereich.`}
    >
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Bereich</th>
              <th>Abgeschlossen</th>
              <th>Erfasst</th>
              <th>Vorgesehen</th>
              <th>Noch nicht erfasst</th>
            </tr>
          </thead>
          <tbody>
            {study.structure.categories.map((category) => (
              <tr key={category.category}>
                <td>
                  {category.name}
                  <ProgressBar
                    value={
                      category.targetEcts > 0
                        ? (category.completedEcts / category.targetEcts) * 100
                        : 0
                    }
                  />
                </td>
                <td>{category.completedEcts} ECTS</td>
                <td>{category.recordedEcts} ECTS</td>
                <td>{category.targetEcts} ECTS</td>
                <td>
                  {category.excessEcts > 0
                    ? `${category.excessEcts} ECTS zu viel`
                    : `${category.unrecordedEcts} ECTS`}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="compulsory-breakdown">
        <strong>Pflichtbereich</strong>
        {(Object.keys(study.config.compulsoryStructure) as CompulsoryArea[]).map((area) => (
          <span key={area}>
            {compulsoryAreaLabels[area]} <b>{study.config.compulsoryStructure[area]} ECTS</b>
          </span>
        ))}
      </div>
      <p className="footnote">
        „Erfasst“ zählt die ECTS aller eingetragenen Leistungen. „Noch nicht erfasst“ zeigt, für wie
        viele ECTS du noch keine Leistung hinterlegt hast.
      </p>
    </Panel>
  );
}
