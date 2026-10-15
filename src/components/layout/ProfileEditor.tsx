import { useEffect, useRef, useState } from 'react';
import { useStudyData } from '../../context/StudyDataContext';
import type { StudyData } from '../../types/study';
import {
  createProfileDraft,
  configFromProfileDraft,
  getProfileDraftErrors,
  type ProfileDraft,
  type ProfileDraftErrors,
} from '../../utils/profileEditor';
import { isNumericInput } from '../../utils/formNumbers';
import { formatNumber } from '../../utils/format';

const fields: {
  key: keyof ProfileDraft;
  label: string;
  kind: 'text' | 'integer' | 'decimal';
  hint: string;
}[] = [
  {
    key: 'studentName',
    label: 'Anzeigename',
    kind: 'text',
    hint: 'Dein Name oder gewünschter Anzeigename.',
  },
  { key: 'degreeName', label: 'Studiengang', kind: 'text', hint: 'Name deines Studiengangs.' },
  {
    key: 'degreeType',
    label: 'Abschluss',
    kind: 'text',
    hint: 'Zum Beispiel B.Sc., B.A. oder M.Sc.',
  },
  { key: 'university', label: 'Hochschule', kind: 'text', hint: 'Name deiner Hochschule.' },
  {
    key: 'regularSemesters',
    label: 'Regelstudienzeit',
    kind: 'integer',
    hint: 'Offizielle Regelstudienzeit in Semestern.',
  },
  {
    key: 'plannedSemesters',
    label: 'Geplante Studiendauer',
    kind: 'integer',
    hint: 'Deine persönlich geplante Semesteranzahl.',
  },
  {
    key: 'currentSemester',
    label: 'Aktuelles Semester',
    kind: 'integer',
    hint: 'Aktuelles Fachsemester, ausdrücklich festgelegt.',
  },
  {
    key: 'targetGrade',
    label: 'Zielnote',
    kind: 'decimal',
    hint: 'Ziel für die Prognosemodelle: 1,0 bis 4,0.',
  },
];

export function ProfileEditor({
  originalData,
  cancel,
  saved,
}: {
  originalData: StudyData;
  cancel: () => void;
  saved: () => void;
}) {
  const { data, replaceData } = useStudyData();
  const ref = useRef<HTMLFormElement>(null);
  const [draft, setDraft] = useState(() => createProfileDraft(originalData.studyConfig));
  const [touched, setTouched] = useState<Partial<Record<keyof ProfileDraft, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [inputErrors, setInputErrors] = useState<ProfileDraftErrors>({});
  const [error, setError] = useState('');
  const draftErrors = getProfileDraftErrors(data, draft);
  const changed = originalData !== data;
  useEffect(() => {
    ref.current?.querySelector<HTMLInputElement>('input')?.focus();
  }, []);

  function clearInputError(key: keyof ProfileDraft) {
    setInputErrors((previous) => {
      const next = { ...previous };
      delete next[key];
      return next;
    });
  }
  function change(field: (typeof fields)[number], value: string) {
    if (field.kind !== 'text' && !isNumericInput(field.kind, value)) {
      setInputErrors((previous) => ({
        ...previous,
        [field.key]:
          field.kind === 'integer'
            ? 'Hier sind nur Ziffern erlaubt.'
            : 'Nur Ziffern und ein Dezimalpunkt oder -komma erlaubt.',
      }));
      return;
    }
    clearInputError(field.key);
    setError('');
    setDraft({ ...draft, [field.key]: value });
  }
  function submit() {
    if (changed) return;
    setSubmitted(true);
    setError('');
    const errors = { ...draftErrors, ...inputErrors };
    const first = fields.find((field) => errors[field.key]);
    if (first) {
      ref.current?.querySelector<HTMLInputElement>(`[name="${first.key}"]`)?.focus();
      return;
    }
    try {
      replaceData({ ...data, studyConfig: configFromProfileDraft(data.studyConfig, draft) });
      saved();
    } catch {
      setError(
        'Das Profil konnte nicht übernommen werden. Bitte prüfe deine Angaben und versuche es erneut.',
      );
    }
  }
  return (
    <form
      ref={ref}
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <div className="module-form-grid profile-form-grid">
        {fields.map((field) => {
          const error =
            inputErrors[field.key] ??
            (submitted || touched[field.key] ? draftErrors[field.key] : undefined);
          const descriptionId = `profile-${field.key}-description`;
          return (
            <div key={field.key}>
              <label>
                {field.label} *
                <input
                  name={field.key}
                  value={draft[field.key]}
                  inputMode={
                    field.kind === 'integer'
                      ? 'numeric'
                      : field.kind === 'decimal'
                        ? 'decimal'
                        : undefined
                  }
                  required
                  aria-invalid={Boolean(error)}
                  aria-describedby={descriptionId}
                  onChange={(event) => change(field, event.target.value)}
                  onBlur={() => {
                    setTouched((previous) => ({ ...previous, [field.key]: true }));
                    clearInputError(field.key);
                  }}
                />
              </label>
              <div className="module-field-message">
                <p
                  id={descriptionId}
                  className={error ? 'module-field-error' : 'module-field-hint'}
                  aria-live="polite"
                >
                  {error ?? field.hint}
                </p>
              </div>
            </div>
          );
        })}
      </div>
      <p className="footnote">
        Studienumfang: {formatNumber(data.studyConfig.totalEcts)} ECTS. Bereiche und ECTS-Ziele
        bearbeitest du unter Einstellungen → Studienstruktur.
      </p>
      <p className="footnote">
        Alle Felder sind erforderlich. Speichern übernimmt die Profilzielnote auch für das aktuelle
        Szenario; offene Notenannahmen bleiben erhalten.
      </p>
      {changed && (
        <p role="alert" className="import-errors">
          Die Daten wurden zwischenzeitlich geändert. Brich die Bearbeitung ab und öffne das Profil
          erneut.
        </p>
      )}
      {submitted && Object.values({ ...draftErrors, ...inputErrors }).some(Boolean) && (
        <p className="import-errors" role="alert">
          Bitte prüfe die markierten Profilfelder.
        </p>
      )}
      {error && (
        <p role="alert" className="import-errors">
          {error}
        </p>
      )}
      <div className="data-actions module-dialog-actions">
        <button type="button" className="secondary-button" onClick={cancel}>
          Abbrechen
        </button>
        <button type="submit" className="secondary-button primary-button" disabled={changed}>
          Profil speichern
        </button>
      </div>
      <p className="footnote">
        Änderungen werden im Browser gespeichert. Unter Einstellungen kannst du den Stand in deine
        JSON-Datei schreiben.
      </p>
    </form>
  );
}
