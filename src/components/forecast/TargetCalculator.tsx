import { Check, Target, TriangleAlert } from 'lucide-react';
import type { useForecast } from '../../hooks/useForecast';
import { formatGrade, formatNumber } from '../../utils/format';
import { Panel } from '../cards/Panel';

export function TargetCalculator({ forecast }: { forecast: ReturnType<typeof useForecast> }) {
  const { target, setTarget, targetResult, futureGradedEcts, canCalculateFinalGrade } = forecast;
  const messages = {
    reachable: [
      'Dein Ziel ist rechnerisch erreichbar.',
      `Auf den verbleibenden ${formatNumber(futureGradedEcts)} benoteten ECTS brauchst du durchschnittlich ${formatGrade(targetResult.requiredGrade)} oder besser.`,
    ],
    unreachable: [
      'Dieses Ziel ist rechnerisch nicht mehr erreichbar.',
      'Auch mit den bestmöglichen verbleibenden Noten lässt sich dieses Ziel nicht erreichen.',
    ],
    'already-secured': [
      'Dein Ziel ist bereits rechnerisch abgesichert.',
      'Selbst mit 4,0 auf allen verbleibenden benoteten ECTS erreichst du dein Ziel.',
    ],
    finished: ['Dein Ziel ist erreicht.', 'Alle berücksichtigten Leistungen sind bereits benotet.'],
    invalid: canCalculateFinalGrade
      ? ['Keine Berechnung möglich.', 'Es fehlen gültige Noten oder benotete ECTS.']
      : [
          'Abschlussrechnung noch unvollständig.',
          'Ergänze die fehlenden Leistungen und kläre ihre Benotung. Unbenotete ECTS werden nicht auf eine Zielnote umgerechnet.',
        ],
  };
  const [title, description] = messages[targetResult.status];
  const positive = ['reachable', 'already-secured', 'finished'].includes(targetResult.status);
  return (
    <Panel
      title="Zielrechner"
      description="Welche Durchschnittsnote brauchst du noch, um deinen Zielschnitt zu erreichen?"
      action={
        <label className="target-input">
          Zielnote
          <input
            aria-label="Gewünschte Zielnote"
            type="number"
            min="1"
            max="4"
            step="0.01"
            value={Number.isNaN(target) ? '' : target}
            onChange={(event) => setTarget(event.target.valueAsNumber)}
          />
        </label>
      }
    >
      <div className="target-summary">
        <div className="icon-circle sand">
          <Target size={27} />
        </div>
        <div>
          <p>{formatNumber(futureGradedEcts)} offene benotete ECTS erfasst</p>
          <div className="required-value">
            {formatGrade(targetResult.requiredGrade)}
            <span>für einen Abschlussschnitt von {formatGrade(target)}.</span>
          </div>
        </div>
      </div>
      <div className={`target-message ${positive ? 'positive' : 'negative'}`}>
        <span className="message-icon">
          {positive ? <Check size={19} /> : <TriangleAlert size={19} />}
        </span>
        <div>
          <strong>{title}</strong>
          <p>{description}</p>
        </div>
      </div>
      <p className="footnote">
        Nur ausdrücklich benotete Leistungen werden nach ECTS gewichtet. Unbenotete Leistungen
        zählen allein zum Studienfortschritt.
      </p>
    </Panel>
  );
}
