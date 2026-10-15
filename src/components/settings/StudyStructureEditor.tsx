import { useEffect, useRef, useState } from 'react';
import { useStudyData } from '../../context/StudyDataContext';
import type { StudyData } from '../../types/study';
import {
  applyStructureDraft,
  createStructureDraft,
  type StructureRow,
} from '../../utils/structureEditor';
import { isNumericInput } from '../../utils/formNumbers';
import { formatNumber } from '../../utils/format';
import { getCategoryLabel } from '../../utils/studyLabels';

function StructureForm({
  original,
  close,
}: {
  original: StudyData;
  close: (saved: boolean) => void;
}) {
  const { data, replaceData } = useStudyData();
  const [draft, setDraft] = useState(() => createStructureDraft(original.studyConfig));
  const [errors, setErrors] = useState<string[]>([]);
  const sequence = useRef(0);
  const form = useRef<HTMLFormElement>(null);
  const changed = data !== original;
  useEffect(() => {
    form.current?.querySelector('input')?.focus();
  }, []);
  function numeric(value: string, update: () => void) {
    if (!isNumericInput('decimal', value)) {
      setErrors(['Nur Ziffern und ein Dezimalpunkt oder -komma sind erlaubt.']);
      return;
    }
    setErrors([]);
    update();
  }
  function rows(kind: 'categories' | 'subareas') {
    const main = kind === 'categories';
    return draft[kind].map((row, index) => {
      const used =
        row.originalKey !== undefined &&
        original.modules.some(
          (module) => (main ? module.category : module.compulsoryArea) === row.originalKey,
        );
      const parent = main && draft.hasSubareas && draft.parentId === row.id;
      const label = `${main ? 'Hauptbereich' : 'Unterbereich'} ${index + 1}`;
      function update(patch: Partial<StructureRow>) {
        setErrors([]);
        setDraft({
          ...draft,
          [kind]: draft[kind].map((item) => (item.id === row.id ? { ...item, ...patch } : item)),
        });
      }
      return (
        <fieldset className="structure-row" key={row.id}>
          <legend>{label}</legend>
          <div className="structure-row-fields">
            <label>
              Name
              <input
                aria-label={`${label}: Name`}
                value={row.name}
                required
                onChange={(event) => update({ name: event.target.value })}
              />
            </label>
            <label>
              ECTS-Ziel
              <input
                aria-label={`${label}: ECTS-Ziel`}
                value={row.ects}
                inputMode="decimal"
                required
                onChange={(event) =>
                  numeric(event.target.value, () => update({ ects: event.target.value }))
                }
              />
            </label>
            <button
              type="button"
              className="secondary-button"
              disabled={used || parent}
              aria-label={`${label} entfernen`}
              onClick={() =>
                setDraft({ ...draft, [kind]: draft[kind].filter((item) => item.id !== row.id) })
              }
            >
              Entfernen
            </button>
          </div>
          {(used || parent) && (
            <p className="footnote">
              {used
                ? 'Belegt: Leistungen vor dem Entfernen auf der Modulseite umordnen.'
                : 'Als Elternbereich gewählt: zuerst einen anderen Hauptbereich auswählen.'}
            </p>
          )}
        </fieldset>
      );
    });
  }
  function add(kind: 'categories' | 'subareas') {
    setDraft({
      ...draft,
      [kind]: [...draft[kind], { id: `new-${sequence.current++}`, name: '', ects: '0' }],
    });
  }
  return (
    <form
      ref={form}
      noValidate
      className="structure-form"
      onSubmit={(event) => {
        event.preventDefault();
        if (changed) return;
        const result = applyStructureDraft(data, draft);
        if (!result.valid) {
          setErrors(result.errors);
          return;
        }
        try {
          replaceData(result.data);
          close(true);
        } catch {
          setErrors([
            'Die Studienstruktur konnte nicht übernommen werden. Bitte versuche es erneut.',
          ]);
        }
      }}
    >
      <label>
        Gesamt-ECTS
        <input
          name="totalEcts"
          value={draft.totalEcts}
          inputMode="decimal"
          required
          onChange={(event) =>
            numeric(event.target.value, () => setDraft({ ...draft, totalEcts: event.target.value }))
          }
        />
      </label>
      <h3>Hauptbereiche</h3>
      <p className="footnote">
        Die Ziele müssen zusammen die Gesamt-ECTS ergeben. Umbenennen aktualisiert alle
        Leistungszuordnungen; IDs bleiben erhalten. Bestehende technische Namen werden unverändert
        geladen.
      </p>
      {rows('categories')}
      <button type="button" className="secondary-button" onClick={() => add('categories')}>
        Hauptbereich hinzufügen
      </button>
      <label className="structure-toggle">
        <input
          type="checkbox"
          checked={draft.hasSubareas}
          onChange={(event) => setDraft({ ...draft, hasSubareas: event.target.checked })}
        />
        Unterbereiche verwenden
      </label>
      <p className="footnote">
        Optional: Ein Hauptbereich kann in Unterbereiche aufgeteilt werden. Ohne Unterstruktur
        bleiben bestehende Unterbereichszuordnungen als freie Texte erhalten.
      </p>
      {draft.hasSubareas && (
        <>
          <label>
            Elternbereich
            <select
              value={draft.parentId}
              onChange={(event) => setDraft({ ...draft, parentId: event.target.value })}
            >
              <option value="">Bitte wählen</option>
              {draft.categories.map((row) => (
                <option key={row.id} value={row.id}>
                  {row.name || 'Unbenannter Hauptbereich'}
                </option>
              ))}
            </select>
          </label>
          <p className="footnote">
            Die Unterbereichsziele müssen zusammen das Ziel des Elternbereichs ergeben. Freie
            vorhandene Zuordnungen benötigen einen gleichnamigen Unterbereich.
          </p>
          {rows('subareas')}
          <button type="button" className="secondary-button" onClick={() => add('subareas')}>
            Unterbereich hinzufügen
          </button>
        </>
      )}
      {changed && (
        <p role="alert">
          Die Daten wurden zwischenzeitlich geändert. Brich die Bearbeitung ab und öffne sie erneut.
        </p>
      )}
      {errors.length > 0 && (
        <div
          className="import-errors"
          role="alert"
          tabIndex={-1}
          ref={(element) => element?.focus()}
        >
          <ul>
            {errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        </div>
      )}
      <div className="data-actions">
        <button type="button" className="secondary-button" onClick={() => close(false)}>
          Abbrechen
        </button>
        <button type="submit" className="secondary-button primary-button" disabled={changed}>
          Studienstruktur speichern
        </button>
      </div>
      <p className="footnote">
        Änderungen werden im Browser gespeichert. Sichere den Stand bei Bedarf zusätzlich als
        JSON-Datei.
      </p>
    </form>
  );
}

export function StudyStructureEditor() {
  const { data } = useStudyData();
  const [original, setOriginal] = useState<StudyData | null>(null);
  const [saved, setSaved] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const restoreFocus = useRef(false);
  useEffect(() => {
    if (!original && restoreFocus.current) {
      button.current?.focus();
      restoreFocus.current = false;
    }
  }, [original]);
  return (
    <section aria-label="Studienstruktur">
      {original ? (
        <StructureForm
          original={original}
          close={(success) => {
            setOriginal(null);
            setSaved(success);
          }}
        />
      ) : (
        <>
          <p>
            {formatNumber(data.studyConfig.totalEcts)} ECTS insgesamt ·{' '}
            {Object.keys(data.studyConfig.ectsStructure).length} Hauptbereiche
          </p>
          <p className="footnote">
            {Object.entries(data.studyConfig.ectsStructure)
              .map(([name, ects]) => `${getCategoryLabel(name)}: ${formatNumber(ects)} ECTS`)
              .join(' · ')}
          </p>
          <div className="data-actions">
            <button
              ref={button}
              className="secondary-button"
              onClick={() => {
                setSaved(false);
                restoreFocus.current = true;
                setOriginal(data);
              }}
            >
              Studienstruktur bearbeiten
            </button>
          </div>
          {saved && <p role="status">Studienstruktur übernommen.</p>}
        </>
      )}
    </section>
  );
}
