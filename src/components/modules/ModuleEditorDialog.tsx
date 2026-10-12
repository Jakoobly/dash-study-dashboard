import { useEffect, useRef, useState, type RefObject } from 'react';
import { X } from 'lucide-react';
import { useStudyData } from '../../context/StudyDataContext';
import { gradingLabels, statusLabels, legacyCompulsoryAreaLabels } from '../../types/study';
import type { StudyData, StudyModule } from '../../types/study';
import {
  createModuleDraft,
  moduleFromDraft,
  getModuleDraftErrors,
  getExamTypeSuggestions,
  isModuleNumberInput,
  type ModuleDraft,
  type ModuleDraftErrors,
  type ModuleNumberField,
} from '../../utils/moduleEditor';
import { getCategoryLabel } from '../../utils/studyLabels';
import { createStudyDataDocument } from '../../utils/studyDataDocument';
import { validateStudyDataDocument } from '../../utils/studyDataValidation';

export type ModuleEditorAction = { type: 'add' } | { type: 'edit' | 'delete'; module: StudyModule };

export function ModuleEditorDialog({
  action,
  originalData,
  close,
  onSaved,
  fallbackFocus,
}: {
  action: ModuleEditorAction;
  originalData: StudyData;
  close: () => void;
  onSaved: (message: string) => void;
  fallbackFocus: RefObject<HTMLButtonElement | null>;
}) {
  const { data, replaceData } = useStudyData();
  const ref = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState(() =>
    createModuleDraft(data.studyConfig, action.type === 'add' ? undefined : action.module),
  );
  const [errors, setErrors] = useState<string[]>([]);
  const [touched, setTouched] = useState<Partial<Record<keyof ModuleDraft, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [inputErrors, setInputErrors] = useState<ModuleDraftErrors>({});
  const draftErrors = getModuleDraftErrors(data.studyConfig, draft);
  const formErrors = { ...draftErrors, ...inputErrors };
  const suggestions = getExamTypeSuggestions(data.modules);
  const deleting = action.type === 'delete';
  const title = deleting
    ? 'Leistung löschen'
    : action.type === 'add'
      ? 'Leistung hinzufügen'
      : 'Leistung bearbeiten';
  const changed = originalData !== data;
  useEffect(() => {
    const dialog = ref.current;
    const previousFocus = document.activeElement;
    const fallbackElement = fallbackFocus.current;
    dialog?.showModal();
    dialog?.querySelector<HTMLElement>('[data-initial-focus]')?.focus();
    return () => {
      dialog?.close();
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus();
      else fallbackElement?.focus();
    };
  }, [fallbackFocus]);

  const errorFor = (field: keyof ModuleDraft) =>
    inputErrors[field] ?? (submitted || touched[field] ? draftErrors[field] : undefined);
  function clearInputError(field: keyof ModuleDraft) {
    setInputErrors((previous) => {
      const next = { ...previous };
      delete next[field];
      return next;
    });
  }
  function touch(field: keyof ModuleDraft) {
    setTouched((previous) => ({ ...previous, [field]: true }));
    clearInputError(field);
  }
  function changeNumber(field: ModuleNumberField, value: string) {
    if (!isModuleNumberInput(field, value)) {
      setInputErrors((previous) => ({
        ...previous,
        [field]:
          field === 'semester'
            ? 'Hier sind nur Ziffern erlaubt. Für unbekannte Semester das Feld leer lassen.'
            : 'Hier sind nur Ziffern und ein Dezimalpunkt oder -komma erlaubt.',
      }));
      return;
    }
    clearInputError(field);
    setErrors([]);
    setDraft({ ...draft, [field]: value });
  }
  function fieldAria(field: keyof ModuleDraft, hint?: string) {
    const error = errorFor(field);
    return {
      'aria-invalid': Boolean(error),
      'aria-describedby':
        [hint, error ? `module-${field}-error` : ''].filter(Boolean).join(' ') || undefined,
      'data-module-field': field,
    };
  }
  function fieldMessage(field: keyof ModuleDraft, hint?: string) {
    const error = errorFor(field);
    return (
      <div className={`module-field-message ${field === 'name' ? 'compact' : ''}`}>
        <p
          id={`module-${field}-hint`}
          className="module-field-hint"
          hidden={Boolean(error) || !hint}
        >
          {hint}
        </p>
        <p
          className="module-field-error"
          id={`module-${field}-error`}
          aria-live="polite"
          hidden={!error}
        >
          {error}
        </p>
      </div>
    );
  }

  function submit() {
    if (changed) return;
    setSubmitted(true);
    setErrors([]);
    if (!deleting && Object.values(formErrors).some(Boolean)) {
      const firstField = Object.keys(formErrors)[0];
      ref.current?.querySelector<HTMLElement>(`[data-module-field="${firstField}"]`)?.focus();
      return;
    }
    const id = action.type === 'add' ? crypto.randomUUID() : action.module.id;
    const module = moduleFromDraft(draft, id);
    const modules =
      action.type === 'add'
        ? [...data.modules, module]
        : deleting
          ? data.modules.filter((entry) => entry.id !== id)
          : data.modules.map((entry) => (entry.id === id ? module : entry));
    const next = { ...data, modules };
    const validation = validateStudyDataDocument(createStudyDataDocument(next));
    if (!validation.valid) {
      const labels: Record<string, string> = {
        name: 'Name',
        ects: 'ECTS',
        semester: 'Semester',
        category: 'Hauptbereich',
        compulsoryArea: 'Unterbereich',
        grade: 'Note',
        code: 'Code',
        examType: 'Prüfungsform',
      };
      setErrors(
        validation.errors.map((error) =>
          error.replace(
            /^modules\[\d+\]\.([a-zA-Z]+):/,
            (_, field: string) => `${labels[field] ?? field}:`,
          ),
        ),
      );
      return;
    }
    try {
      replaceData(next);
      onSaved(
        deleting
          ? `„${action.module.name}“ wurde gelöscht.`
          : `„${module.name}“ wurde gespeichert.`,
      );
      close();
    } catch {
      setErrors(['Die Änderung konnte nicht übernommen werden. Bitte versuche es erneut.']);
    }
  }

  return (
    <dialog
      ref={ref}
      className="profile-dialog module-editor-dialog"
      aria-labelledby="module-editor-title"
      onCancel={close}
    >
      <button className="dialog-close icon-button" onClick={close} aria-label="Editor schließen">
        <X size={20} />
      </button>
      <h2 id="module-editor-title">{title}</h2>
      {deleting ? (
        <p>
          „{action.module.name}“ wirklich löschen? Die Leistung wird aus allen Analysen und dem
          Forecast entfernt. Eine Wiederherstellung ist über ein vorher exportiertes Backup möglich.
        </p>
      ) : (
        <p>
          Pflichtfelder sind mit * markiert. Unbekannte optionale Angaben kannst du leer lassen.
        </p>
      )}
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        {!deleting && (
          <div className="module-form-grid">
            <div>
              <label>
                Name *
                <input
                  data-initial-focus
                  value={draft.name}
                  onChange={(event) => {
                    setDraft({ ...draft, name: event.target.value });
                    setErrors([]);
                  }}
                  onBlur={() => touch('name')}
                  {...fieldAria('name')}
                  required
                />
              </label>
              {fieldMessage('name')}
            </div>
            <label>
              Code
              <input
                value={draft.code}
                onChange={(event) => setDraft({ ...draft, code: event.target.value })}
              />
            </label>
            <div>
              <label>
                ECTS *
                <input
                  inputMode="decimal"
                  pattern="[0-9]+([.,][0-9]+)?"
                  value={draft.ects}
                  onChange={(event) => changeNumber('ects', event.target.value)}
                  onBlur={() => touch('ects')}
                  {...fieldAria('ects', 'module-ects-hint')}
                  required
                />
              </label>
              {fieldMessage('ects', 'Größer als 0; Dezimalpunkt oder -komma erlaubt.')}
            </div>
            <div>
              <label>
                Semester
                <input
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={draft.semester}
                  onChange={(event) => changeNumber('semester', event.target.value)}
                  onBlur={() => touch('semester')}
                  {...fieldAria('semester', 'module-semester-hint')}
                />
              </label>
              {fieldMessage('semester', 'Positive ganze Zahl, z. B. 3. Leer = nicht zugeordnet.')}
            </div>
            <label>
              Hauptbereich *
              <select
                value={draft.category}
                onChange={(event) => setDraft({ ...draft, category: event.target.value })}
                required
              >
                {Object.keys(data.studyConfig.ectsStructure).map((category) => (
                  <option key={category} value={category}>
                    {getCategoryLabel(category)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Unterbereich
              {data.studyConfig.compulsoryStructure ? (
                <select
                  value={draft.compulsoryArea}
                  onChange={(event) => setDraft({ ...draft, compulsoryArea: event.target.value })}
                >
                  <option value="">Nicht zugeordnet</option>
                  {Object.keys(data.studyConfig.compulsoryStructure).map((area) => (
                    <option key={area} value={area}>
                      {Object.hasOwn(legacyCompulsoryAreaLabels, area)
                        ? legacyCompulsoryAreaLabels[area]
                        : area}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  value={draft.compulsoryArea}
                  onChange={(event) => setDraft({ ...draft, compulsoryArea: event.target.value })}
                />
              )}
            </label>
            <div>
              <label>
                Prüfungsform
                <input
                  list="module-exam-types"
                  autoComplete="off"
                  aria-describedby="module-exam-type-hint"
                  value={draft.examType}
                  onChange={(event) => setDraft({ ...draft, examType: event.target.value })}
                />
              </label>
              <datalist id="module-exam-types">
                {suggestions.map((value) => (
                  <option key={value} value={value} />
                ))}
              </datalist>
              <p id="module-exam-type-hint" className="module-field-hint">
                Vorschlag auswählen oder eigene Prüfungsform eingeben.
              </p>
            </div>
            <label>
              Status *
              <select
                value={draft.status}
                onChange={(event) =>
                  setDraft({ ...draft, status: event.target.value as StudyModule['status'] })
                }
              >
                {Object.entries(statusLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Benotung *
              <select
                value={draft.grading}
                onChange={(event) => {
                  clearInputError('grade');
                  setDraft({
                    ...draft,
                    grading: event.target.value as StudyModule['grading'],
                    grade: event.target.value === 'graded' ? draft.grade : '',
                  });
                }}
              >
                {Object.entries(gradingLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <div>
              <label>
                Tatsächliche Note
                <input
                  inputMode="decimal"
                  pattern="[0-9]+([.,][0-9]+)?"
                  disabled={draft.grading !== 'graded'}
                  value={draft.grade}
                  onChange={(event) => changeNumber('grade', event.target.value)}
                  onBlur={() => touch('grade')}
                  {...fieldAria('grade', 'module-grading-note')}
                />
              </label>
              {fieldMessage('grade')}
            </div>
            <p id="module-grading-note" className="footnote module-form-wide">
              Noten von 1,0 bis 5,0. Bei „Unbenotet“ oder „Benotung offen“ wird die Note entfernt.
              Der Status wird unabhängig davon gewählt.
            </p>
          </div>
        )}
        {changed && (
          <p className="import-errors" role="alert">
            Die Daten wurden zwischenzeitlich geändert. Schließe den Editor und öffne die Leistung
            erneut.
          </p>
        )}
        {((!deleting && submitted && Object.values(formErrors).some(Boolean)) ||
          !!errors.length) && (
          <div className="import-errors" role="alert">
            <strong>Bitte prüfe deine Angaben.</strong>
            <ul>
              {!deleting &&
                submitted &&
                Object.entries(formErrors).map(([field, error]) => {
                  const labels: Record<string, string> = {
                    name: 'Name',
                    ects: 'ECTS',
                    semester: 'Semester',
                    grade: 'Note',
                    category: 'Hauptbereich',
                    compulsoryArea: 'Unterbereich',
                  };
                  return (
                    <li key={field}>
                      {labels[field] ?? field}: {error}
                    </li>
                  );
                })}
              {errors.map((error) => (
                <li key={error}>{error}</li>
              ))}
            </ul>
          </div>
        )}
        <div className="data-actions module-dialog-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={close}
            data-initial-focus={deleting ? true : undefined}
          >
            Abbrechen
          </button>
          <button
            type="submit"
            className={`secondary-button ${deleting ? 'danger-button' : 'primary-button'}`}
            disabled={changed}
          >
            {deleting ? 'Endgültig löschen' : 'Leistung speichern'}
          </button>
        </div>
        <p className="footnote">
          Änderungen werden im Browser gespeichert. Eine JSON-Datei kannst du unter Einstellungen
          speichern.
        </p>
      </form>
    </dialog>
  );
}
