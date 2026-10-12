import { useEffect, useRef, useState, type RefObject } from 'react';
import { X } from 'lucide-react';
import { useStudyData } from '../../context/StudyDataContext';
import { gradingLabels, statusLabels, legacyCompulsoryAreaLabels } from '../../types/study';
import type { StudyData, StudyModule } from '../../types/study';
import { createModuleDraft, moduleFromDraft } from '../../utils/moduleEditor';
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

  function submit() {
    if (changed) return;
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
            <label className="module-form-wide">
              Name *
              <input
                data-initial-focus
                value={draft.name}
                onChange={(event) => setDraft({ ...draft, name: event.target.value })}
                required
              />
            </label>
            <label>
              Code
              <input
                value={draft.code}
                onChange={(event) => setDraft({ ...draft, code: event.target.value })}
              />
            </label>
            <label>
              Prüfungsform
              <input
                value={draft.examType}
                onChange={(event) => setDraft({ ...draft, examType: event.target.value })}
              />
            </label>
            <label>
              ECTS *
              <input
                inputMode="decimal"
                value={draft.ects}
                onChange={(event) => setDraft({ ...draft, ects: event.target.value })}
                required
              />
            </label>
            <label>
              Semester
              <input
                inputMode="numeric"
                value={draft.semester}
                onChange={(event) => setDraft({ ...draft, semester: event.target.value })}
              />
            </label>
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
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    grading: event.target.value as StudyModule['grading'],
                    grade: event.target.value === 'graded' ? draft.grade : '',
                  })
                }
              >
                {Object.entries(gradingLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Tatsächliche Note
              <input
                inputMode="decimal"
                disabled={draft.grading !== 'graded'}
                value={draft.grade}
                onChange={(event) => setDraft({ ...draft, grade: event.target.value })}
                aria-describedby="module-grading-note"
              />
            </label>
            <p id="module-grading-note" className="footnote">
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
        {!!errors.length && (
          <div className="import-errors" role="alert">
            <strong>Bitte prüfe deine Angaben.</strong>
            <ul>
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
