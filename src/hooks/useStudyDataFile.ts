import { useRef, useState } from 'react';
import type { StudyData } from '../types/study';
import { createStudyDataExport } from '../utils/studyDataExport';
import {
  canSaveStudyDataFile,
  chooseStudyDataFile,
  writeStudyDataFile,
  type StudyDataFileHandle,
} from '../utils/studyDataFile';

export function useStudyDataFile(data: StudyData) {
  const session = useRef<{ handle: StudyDataFileHandle; contents: string } | null>(null);
  const busy = useRef(false);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState('');
  const [savedData, setSavedData] = useState<StudyData | null>(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function saveFile(chooseAnother = false) {
    if (busy.current) return;
    busy.current = true;
    setSaving(true);
    setError('');
    setMessage('');
    let phase: 'pick' | 'write' = 'pick';
    try {
      const current = chooseAnother ? null : session.current;
      const handle = current?.handle ?? (await chooseStudyDataFile());
      phase = 'write';
      const { json } = createStudyDataExport(data);
      await writeStudyDataFile(handle, json, current?.contents);
      session.current = { handle, contents: json };
      setName(handle.name);
      setSavedData(data);
      setMessage(`JSON-Datei gespeichert: ${handle.name}`);
    } catch (cause) {
      if (phase === 'pick' && cause instanceof DOMException && cause.name === 'AbortError')
        setMessage('Dateiauswahl abgebrochen. Es wurde keine Datei gespeichert.');
      else {
        setSavedData(null);
        setError(
          cause instanceof DOMException
            ? 'Die JSON-Datei konnte nicht gespeichert werden. Prüfe die Schreibfreigabe und ob die Datei noch erreichbar ist. Deine Studiendaten bleiben im Browser erhalten.'
            : cause instanceof Error
              ? cause.message
              : 'Die JSON-Datei konnte nicht gespeichert werden. Deine Studiendaten bleiben im Browser erhalten.',
        );
      }
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }

  return {
    supported: canSaveStudyDataFile(),
    saving,
    name,
    error,
    message,
    hasChanges: name !== '' && savedData !== data,
    saveFile,
  };
}
