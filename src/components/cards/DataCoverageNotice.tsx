import { Info } from 'lucide-react';
import { useStudyAnalytics } from '../../hooks/useStudyAnalytics';

export function DataCoverageNotice() {
  const study = useStudyAnalytics();
  if (study.structure.isComplete && study.unknownGradingCount === 0) return null;
  const missing = study.structure.categories.filter((category) => category.unrecordedEcts > 0);
  return (
    <div className="data-coverage-note" role="status">
      <Info size={18} />
      <div>
        <strong>Deine Leistungsliste ist noch nicht vollständig</strong>
        <p>
          {study.counts.total} Leistungen mit {study.structure.recordedEcts} von{' '}
          {study.config.totalEcts} ECTS erfasst.
          {missing.length > 0 &&
            ` Noch ohne konkrete Leistung: ${missing.map((category) => `${category.name} (${category.unrecordedEcts} ECTS)`).join(', ')}.`}
          {study.structure.categories.some((category) => category.excessEcts > 0) &&
            ' Mindestens ein Bereich enthält mehr ECTS als vorgesehen.'}
          {study.unknownGradingCount > 0 &&
            ` Bei ${study.unknownGradingCount} Leistungen ist die Benotung noch offen.`}{' '}
          Die Notenprognose bezieht sich auf erfasste benotete Leistungen; eine vollständige
          Abschlussrechnung braucht die restlichen Daten.
        </p>
      </div>
    </div>
  );
}
