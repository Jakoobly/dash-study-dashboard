import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { exampleModules as modules } from '../data/modules.example';
import { exampleStudyConfig as studyConfig } from '../data/studyConfig.example';
import type { StudyData } from '../types/study';
import {
  clearStudyData,
  loadStudyData,
  saveStudyData,
  type StudyDataPersistenceStatus,
} from '../utils/studyDataStorage';
import { createStudyDataDocument } from '../utils/studyDataDocument';
import { validateStudyDataDocument } from '../utils/studyDataValidation';
import { resolveDefaultStudyData } from '../utils/defaultStudyData';
import { useStudyDataFile } from '../hooks/useStudyDataFile';

const localDefaults = import.meta.glob('../data/study-data.local.json', {
  eager: true,
  import: 'default',
});
export const createDefaultStudyData = (): StudyData =>
  resolveDefaultStudyData(
    { modules, studyConfig },
    import.meta.env.MODE === 'test' ? undefined : localDefaults['../data/study-data.local.json'],
  );

interface StudyDataContextValue {
  data: StudyData;
  replaceData: (data: StudyData) => void;
  persistenceStatus: StudyDataPersistenceStatus;
  resetRevision: number;
  resetData: () => boolean;
  file: ReturnType<typeof useStudyDataFile>;
}

const StudyDataContext = createContext<StudyDataContextValue | null>(null);

export function StudyDataProvider({
  children,
  initialData,
}: {
  children: ReactNode;
  initialData?: StudyData;
}) {
  const [state, setState] = useState(() => ({
    ...(initialData
      ? {
          data: structuredClone(initialData),
          persistenceStatus: 'default' as StudyDataPersistenceStatus,
        }
      : loadStudyData(createDefaultStudyData())),
    resetRevision: 0,
  }));
  const replaceData = useCallback((next: StudyData) => {
    const result = validateStudyDataDocument(createStudyDataDocument(next));
    if (!result.valid) throw new Error(`Studiendaten nicht übernommen: ${result.errors.join(' ')}`);
    const data = { studyConfig: result.document.studyConfig, modules: result.document.modules };
    const persistenceStatus = saveStudyData(data);
    setState((previous) => ({ ...previous, data, persistenceStatus }));
  }, []);
  const resetData = useCallback(() => {
    if (!clearStudyData()) return false;
    const data = createDefaultStudyData();
    setState((previous) => ({
      data,
      persistenceStatus: 'default',
      resetRevision: previous.resetRevision + 1,
    }));
    return true;
  }, []);
  const file = useStudyDataFile(state.data);
  const value = useMemo(
    () => ({ ...state, replaceData, resetData, file }),
    [state, replaceData, resetData, file],
  );
  return <StudyDataContext.Provider value={value}>{children}</StudyDataContext.Provider>;
}

export function useStudyData() {
  const context = useContext(StudyDataContext);
  if (!context)
    throw new Error('useStudyData muss innerhalb des StudyDataProvider verwendet werden.');
  return context;
}
