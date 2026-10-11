import { ArrowDown, ArrowUp, Minus } from 'lucide-react';
import { formatDelta } from '../../utils/format';

export function GradeTrend({ delta, description }: { delta: number | null; description: string }) {
  const known = delta !== null && Number.isFinite(delta);
  const improved = known && delta < 0;
  const worsened = known && delta > 0;
  const Icon = improved ? ArrowDown : worsened ? ArrowUp : Minus;
  const label = !known
    ? 'Kein Vergleich verfügbar'
    : improved
      ? 'Schnitt verbessert'
      : worsened
        ? 'Schnitt verschlechtert'
        : 'Schnitt unverändert';
  return (
    <div className="stat-trend">
      <span
        className={`trend-icon ${improved ? 'green' : worsened ? 'sand' : 'neutral'}`}
        role="img"
        aria-label={label}
      >
        <Icon size={15} aria-hidden="true" />
      </span>
      <div>
        <strong>{formatDelta(known ? delta : null)}</strong>
        <small>{description}</small>
      </div>
    </div>
  );
}
