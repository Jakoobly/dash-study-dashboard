export type ModuleStatus = 'planned' | 'current' | 'passed' | 'failed';
export type ModuleCategory = 'compulsory' | 'elective' | 'freeElective' | 'project' | 'thesis';
export type GradingType = 'graded' | 'ungraded' | 'unknown';
export type CompulsoryArea =
  'economics' | 'computerScience' | 'informationSystems' | 'dataScience' | 'socialSciences';

export interface StudyModule {
  id: string;
  code?: string;
  name: string;
  ects: number;
  grade?: number;
  semester?: number;
  category: ModuleCategory;
  status: ModuleStatus;
  grading: GradingType;
  compulsoryArea?: CompulsoryArea;
  examType?: string;
}

export interface StudyConfig {
  studentName: string;
  degreeName: string;
  degreeType: string;
  university: string;
  totalEcts: number;
  regularSemesters: number;
  plannedSemesters: number;
  currentSemester: number;
  targetGrade: number;
  ectsStructure: Record<ModuleCategory, number>;
  compulsoryStructure: Record<CompulsoryArea, number>;
}

export type ForecastGrades = Record<string, number>;
export interface StudyData {
  studyConfig: StudyConfig;
  modules: StudyModule[];
}
export type PageId = 'overview' | 'modules' | 'semesters' | 'forecast' | 'settings';

export const statusLabels: Record<ModuleStatus, string> = {
  planned: 'Geplant',
  current: 'Aktuell',
  passed: 'Abgeschlossen',
  failed: 'Nicht bestanden',
};
export const categoryLabels: Record<ModuleCategory, string> = {
  compulsory: 'Pflicht',
  elective: 'Wahlpflicht',
  freeElective: 'Freier Wahlbereich',
  project: 'Abschlussprojekt',
  thesis: 'Bachelorarbeit',
};
export const compulsoryAreaLabels: Record<CompulsoryArea, string> = {
  economics: 'Wirtschaftswissenschaften',
  computerScience: 'Informatik',
  informationSystems: 'Wirtschaftsinformatik',
  dataScience: 'Data Science',
  socialSciences: 'Sozialwissenschaften',
};
export const gradingLabels: Record<GradingType, string> = {
  graded: 'Benotet',
  ungraded: 'Unbenotet',
  unknown: 'Benotung offen',
};
export const gradeOptions = [1, 1.3, 1.7, 2, 2.3, 2.7, 3, 3.3, 3.7, 4];
