import { useEffect, useRef, useState } from 'react';
import { GraduationCap, X } from 'lucide-react';
import { useStudyData } from '../../context/StudyDataContext';
import { formatGrade } from '../../utils/format';
import type { StudyData } from '../../types/study';
import { ProfileEditor } from './ProfileEditor';
import { StudyDataStorageNotice } from '../settings/StudyDataStorageNotice';

export function ProfileDialog({ open, close }: { open: boolean; close: () => void }) {
  const { data } = useStudyData();
  const { studyConfig } = data;
  const ref = useRef<HTMLDialogElement>(null);
  const editButton = useRef<HTMLButtonElement>(null);
  const [editorData, setEditorData] = useState<StudyData | null>(null);
  const [message, setMessage] = useState('');
  useEffect(() => {
    const dialog = ref.current;
    if (!open) {
      dialog?.close();
      setEditorData(null);
      setMessage('');
      return;
    }
    const previousFocus = document.activeElement;
    dialog?.showModal();
    return () => {
      dialog?.close();
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus();
    };
  }, [open]);
  useEffect(() => {
    if (open && !editorData) editButton.current?.focus();
  }, [open, editorData]);
  function dismiss() {
    setEditorData(null);
    ref.current?.close();
    close();
  }
  return (
    <dialog
      ref={ref}
      className={`profile-dialog ${editorData ? 'profile-editor-dialog' : ''}`}
      onCancel={dismiss}
      onClick={(event) => {
        if (event.target === event.currentTarget) dismiss();
      }}
      aria-labelledby="profile-title"
    >
      <button className="dialog-close icon-button" onClick={dismiss} aria-label="Profil schließen">
        <X size={20} />
      </button>
      {!editorData && (
        <div className="icon-circle sand">
          <GraduationCap size={28} />
        </div>
      )}
      <h2 id="profile-title">{editorData ? 'Studienprofil bearbeiten' : 'Dein Studienprofil'}</h2>
      {editorData ? (
        <>
          <p>Passe dein Profil und deine Semesterplanung an. Pflichtfelder sind mit * markiert.</p>
          <ProfileEditor
            originalData={editorData}
            cancel={() => setEditorData(null)}
            saved={() => {
              setEditorData(null);
              setMessage('Dein Studienprofil wurde übernommen.');
            }}
          />
        </>
      ) : (
        <>
          <p>
            {studyConfig.studentName} · {studyConfig.degreeName}
          </p>
          <dl>
            <div>
              <dt>Abschluss</dt>
              <dd>{studyConfig.degreeType}</dd>
            </div>
            <div>
              <dt>Hochschule</dt>
              <dd>{studyConfig.university}</dd>
            </div>
            <div>
              <dt>Studienumfang</dt>
              <dd>{studyConfig.totalEcts} ECTS</dd>
            </div>
            <div>
              <dt>Geplante Studiendauer</dt>
              <dd>{studyConfig.plannedSemesters} Semester</dd>
            </div>
            <div>
              <dt>Regelstudienzeit</dt>
              <dd>{studyConfig.regularSemesters} Semester</dd>
            </div>
            <div>
              <dt>Aktuelles Semester</dt>
              <dd>{studyConfig.currentSemester}. Semester</dd>
            </div>
            <div>
              <dt>Zielnote</dt>
              <dd>{formatGrade(studyConfig.targetGrade)}</dd>
            </div>
          </dl>
          {studyConfig.semesterSchedule && (
            <p className="footnote">
              Semesterermittlung:{' '}
              {studyConfig.semesterSchedule.mode === 'automatic'
                ? 'Automatisch nach Zeiträumen'
                : 'Manuell'}
              . Manueller Rückfallwert: {studyConfig.semesterSchedule.fallbackSemester}. Semester.
            </p>
          )}
          <button
            ref={editButton}
            className="secondary-button primary-button"
            onClick={() => {
              setMessage('');
              setEditorData(data);
            }}
          >
            Profil bearbeiten
          </button>
          {message && (
            <p className="footnote" role="status">
              {message}
            </p>
          )}
          <StudyDataStorageNotice onlyProblems />
          <p className="profile-note">
            Passe dein Profil direkt hier an. Import, Export, JSON-Dateispeichern und Zurücksetzen
            findest du unter Einstellungen.
          </p>
        </>
      )}
    </dialog>
  );
}
