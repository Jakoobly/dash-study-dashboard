import { useEffect, useRef } from 'react';
import { GraduationCap, X } from 'lucide-react';
import { useStudyData } from '../../context/StudyDataContext';
import { formatGrade } from '../../utils/format';

export function ProfileDialog({ open, close }: { open: boolean; close: () => void }) {
  const {
    data: { studyConfig },
  } = useStudyData();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (open) ref.current?.showModal();
    else ref.current?.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      className="profile-dialog"
      onCancel={close}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
      aria-labelledby="profile-title"
    >
      <button className="dialog-close icon-button" onClick={close} aria-label="Profil schließen">
        <X size={20} />
      </button>
      <div className="icon-circle sand">
        <GraduationCap size={28} />
      </div>
      <h2 id="profile-title">Dein Studienprofil</h2>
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
          <dt>Zielnote</dt>
          <dd>{formatGrade(studyConfig.targetGrade)}</dd>
        </div>
      </dl>
      <p className="profile-note">
        Dein persönlicher Überblick mit lokalen Leistungsdaten. Import, Export und Zurücksetzen
        findest du unter Einstellungen.
      </p>
    </dialog>
  );
}
