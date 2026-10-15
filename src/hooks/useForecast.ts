import { useEffect, useMemo, useState } from 'react';
import { useStudyData } from '../context/StudyDataContext';
import { gradeOptions, type ForecastGrades } from '../types/study';
import {
  calculateForecastGpa,
  calculateGradedEcts,
  calculateRequiredGrade,
  calculateScenarioComparison,
  getForecastModules,
  getOpenModules,
  type TargetResult,
} from '../utils/forecastCalculations';
import { calculateWeightedGpa } from '../utils/gradeCalculations';
import { sumEcts } from '../utils/ectsCalculations';
import { calculateStudyStructure } from '../utils/studyStructureCalculations';
import {
  loadForecastSettings,
  saveForecastSettings,
  type ForecastPersistenceStatus,
} from '../utils/forecastStorage';
import { runMonteCarloForecast } from '../utils/monteCarloCalculations';

export function useForecast() {
  const { data, resetRevision } = useStudyData();
  const { modules, studyConfig } = data;
  const forecastModules = getOpenModules(modules);
  const gradedForecastModules = getForecastModules(modules);
  const initialGrades: ForecastGrades = Object.fromEntries(
    gradedForecastModules.map((module, index) => [module.id, index % 3 === 1 ? 1.7 : 1.3]),
  );
  const monteCarlo = useMemo(
    () => runMonteCarloForecast({ modules, targetGrade: studyConfig.targetGrade }),
    [modules, studyConfig.targetGrade],
  );
  const [state, setState] = useState(() => ({
    data,
    resetRevision,
    settings: loadForecastSettings({ grades: initialGrades, target: studyConfig.targetGrade }),
  }));
  let settings = state.settings;
  // Abgleich vor Ausgabe und Autosave: entfernte IDs dürfen nie einen alten Datenstand speichern.
  if (state.data !== data || state.resetRevision !== resetRevision) {
    const automaticSemesterChange =
      state.resetRevision === resetRevision &&
      state.data.modules === modules &&
      state.data.studyConfig.semesterSchedule === studyConfig.semesterSchedule &&
      state.data.studyConfig.targetGrade === studyConfig.targetGrade &&
      state.data.studyConfig.currentSemester !== studyConfig.currentSemester;
    settings = {
      grades: Object.fromEntries(
        Object.entries(initialGrades).map(([id, fallback]) => [
          id,
          state.resetRevision === resetRevision &&
          Object.hasOwn(state.settings.grades, id) &&
          gradeOptions.includes(state.settings.grades[id])
            ? state.settings.grades[id]
            : fallback,
        ]),
      ),
      target: automaticSemesterChange ? state.settings.target : studyConfig.targetGrade,
    };
    setState({ data, resetRevision, settings });
  }
  const [persistenceStatus, setPersistenceStatus] = useState<ForecastPersistenceStatus | 'pending'>(
    'pending',
  );
  const { grades, target } = settings;
  useEffect(() => {
    setPersistenceStatus(saveForecastSettings(settings));
  }, [settings]);
  const currentGpa = calculateWeightedGpa(modules);
  const projectedGpa = calculateForecastGpa(modules, grades);
  const futureEcts = sumEcts(forecastModules);
  const futureGradedEcts = sumEcts(gradedForecastModules);
  const futureUngradedEcts = sumEcts(
    forecastModules.filter((module) => module.grading === 'ungraded'),
  );
  const structure = calculateStudyStructure(modules, studyConfig);
  const hasUnknownGrading = modules.some((module) => module.grading === 'unknown');
  const canCalculateFinalGrade = structure.isComplete && !hasUnknownGrading;
  const targetResult: TargetResult = canCalculateFinalGrade
    ? calculateRequiredGrade(currentGpa, calculateGradedEcts(modules), futureGradedEcts, target)
    : { status: 'invalid', requiredGrade: null };
  return {
    grades,
    target,
    persistenceStatus,
    forecastModules,
    currentGpa,
    projectedGpa,
    futureEcts,
    monteCarlo,
    futureGradedEcts,
    futureUngradedEcts,
    structure,
    hasUnknownGrading,
    canCalculateFinalGrade,
    forecastLabel: canCalculateFinalGrade
      ? 'Prognostizierter Abschlussschnitt'
      : 'Prognose erfasster Noten',
    setTarget: (target: number) =>
      setState((previous) => ({ ...previous, settings: { ...previous.settings, target } })),
    setGrade: (id: string, grade: number) => {
      if (Object.hasOwn(initialGrades, id) && gradeOptions.includes(grade)) {
        setState((previous) => ({
          ...previous,
          settings: { ...previous.settings, grades: { ...previous.settings.grades, [id]: grade } },
        }));
      }
    },
    reset: () =>
      setState({
        data,
        resetRevision,
        settings: { grades: { ...initialGrades }, target: studyConfig.targetGrade },
      }),
    delta: currentGpa !== null && projectedGpa !== null ? projectedGpa - currentGpa : null,
    targetResult,
    scenarios: calculateScenarioComparison(modules, grades),
  };
}
