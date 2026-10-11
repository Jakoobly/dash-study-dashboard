import type { useStudyAnalytics } from '../../hooks/useStudyAnalytics';
import { legacyCompulsoryAreaLabels } from '../../types/study';
import { getCategoryLabel } from '../../utils/studyLabels';
import { Panel } from './Panel';
import { ProgressBar } from './StatCard';

export function StudyStructurePanel({ study }: { study: ReturnType<typeof useStudyAnalytics> }) {
  const compulsoryAreas = Object.entries(study.config.compulsoryStructure ?? {});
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
      {compulsoryAreas.length > 0 && (
        <div className="compulsory-breakdown">
          <strong>
            {study.config.compulsoryCategory === undefined
              ? 'Pflichtbereich'
              : getCategoryLabel(study.config.compulsoryCategory)}
          </strong>
          {compulsoryAreas.map(([area, ects]) => (
            <span key={area}>
              {Object.hasOwn(legacyCompulsoryAreaLabels, area)
                ? legacyCompulsoryAreaLabels[area]
                : area}{' '}
              <b>{ects} ECTS</b>
            </span>
          ))}
        </div>
      )}
      <p className="footnote">
        „Erfasst“ zählt die ECTS aller eingetragenen Leistungen. „Noch nicht erfasst“ zeigt, für wie
        viele ECTS du noch keine Leistung hinterlegt hast.
      </p>
    </Panel>
  );
}
