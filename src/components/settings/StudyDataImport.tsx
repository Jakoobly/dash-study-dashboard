import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { useStudyData } from '../../context/StudyDataContext';
import type { StudyDataDocument } from '../../types/studyDataDocument';
import { sumEcts } from '../../utils/ectsCalculations';
import { formatNumber } from '../../utils/format';
import { parseStudyDataDocument } from '../../utils/studyDataValidation';
import { readStudyDataFile } from '../../utils/readStudyDataFile';

export function StudyDataImport() {
  const { replaceData } = useStudyData();
  const [candidate, setCandidate] = useState<StudyDataDocument | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [reading, setReading] = useState(false);
  const [message, setMessage] = useState('');
  const [fileName, setFileName] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);
  const requestId = useRef(0);
  useEffect(
    () => () => {
      requestId.current++;
    },
    [],
  );

  async function selectFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    const currentRequest = ++requestId.current;
    setCandidate(null);
    setErrors([]);
    setMessage('');
    setFileName(file?.name ?? '');
    setReading(!!file);
    if (!file) return;
    try {
      const result = parseStudyDataDocument(await readStudyDataFile(file));
      if (currentRequest !== requestId.current) return;
      if (result.valid) setCandidate(result.document);
      else setErrors(result.errors);
    } catch (error) {
      if (currentRequest === requestId.current)
        setErrors([
          error instanceof Error ? error.message : 'Die Datei konnte nicht gelesen werden.',
        ]);
    } finally {
      if (currentRequest === requestId.current) setReading(false);
    }
  }
  function acceptImport() {
    if (!candidate) return;
    replaceData({ studyConfig: candidate.studyConfig, modules: candidate.modules });
    setCandidate(null);
    setFileName('');
    setMessage('Studiendaten übernommen. Alle Ansichten wurden aktualisiert.');
  }

  return (
    <section className="data-management-section" aria-label="Studiendaten importieren">
      <h3>Studiendaten importieren</h3>
      <p className="footnote">
        Wähle eine JSON-Datei im Datenformat Version 1. Deine bisherigen Daten werden erst nach
        deiner Bestätigung ersetzt.
      </p>
      <div className="data-actions">
        <button
          type="button"
          className="secondary-button"
          onClick={() => fileInput.current?.click()}
        >
          JSON-Datei auswählen
        </button>
      </div>
      <input
        ref={fileInput}
        type="file"
        accept=".json,application/json"
        aria-label="Studiendaten-Datei auswählen"
        hidden
        onChange={selectFile}
      />
      {fileName && <p className="footnote import-file-name">Ausgewählte Datei: {fileName}</p>}
      {reading && (
        <p role="status" className="footnote">
          Datei wird gelesen und geprüft …
        </p>
      )}
      {errors.length > 0 && (
        <div role="alert" className="import-errors">
          <p>
            <strong>Import nicht möglich</strong>
          </p>
          <ul>
            {errors.map((error, index) => (
              <li key={`${index}-${error}`}>{error}</li>
            ))}
          </ul>
        </div>
      )}
      {candidate && (
        <div className="import-preview">
          <h4>Vorschau – noch nicht übernommen</h4>
          <p>
            {candidate.studyConfig.studentName} · {candidate.studyConfig.degreeName}
          </p>
          <p>
            {candidate.modules.length} Leistungen · {formatNumber(sumEcts(candidate.modules))} von{' '}
            {formatNumber(candidate.studyConfig.totalEcts)} ECTS erfasst ·{' '}
            {candidate.studyConfig.plannedSemesters} geplante Semester
          </p>
          <p className="footnote">
            Die Übernahme ersetzt dein aktuelles Studienprofil und deine gesamte Leistungsliste.
          </p>
          <div className="data-actions">
            <button type="button" className="secondary-button" onClick={acceptImport}>
              Diese Studiendaten übernehmen
            </button>
            <button
              type="button"
              className="secondary-button"
              onClick={() => {
                setCandidate(null);
                setFileName('');
              }}
            >
              Abbrechen
            </button>
          </div>
        </div>
      )}
      {message && (
        <p role="status" className="footnote">
          {message}
        </p>
      )}
    </section>
  );
}
