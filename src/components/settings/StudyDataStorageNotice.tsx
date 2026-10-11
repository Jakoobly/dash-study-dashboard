import { useStudyData } from '../../context/StudyDataContext';

export function StudyDataStorageNotice({ onlyProblems = false }: { onlyProblems?: boolean }) {
  const { persistenceStatus } = useStudyData();
  const problem = persistenceStatus === 'invalid' || persistenceStatus === 'unavailable';
  if (onlyProblems && !problem) return null;
  const messages = {
    default:
      'Standarddaten geladen. Übernommene Änderungen werden automatisch in diesem Browser gespeichert.',
    restored: 'Deine Studiendaten wurden aus diesem Browser wiederhergestellt.',
    saved: 'Deine Studiendaten sind in diesem Browser gespeichert.',
    invalid:
      'Die gespeicherten Studiendaten sind ungültig oder haben eine nicht unterstützte Version. Standarddaten wurden geladen. Der gespeicherte Bestand bleibt bis zu einer bewussten Übernahme oder einem Reset unverändert.',
    unavailable:
      'Der Browser kann deine Studiendaten nicht speichern oder laden. Änderungen bleiben nur bis zum Neuladen erhalten. Sichere sie über den JSON-Export.',
  };
  return (
    <p className={`footnote ${problem ? 'import-errors' : ''}`} role={problem ? 'alert' : 'status'}>
      {messages[persistenceStatus]}
    </p>
  );
}
