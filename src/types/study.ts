export type ModuleStatus = 'planned' | 'current' | 'passed' | 'failed';
export type ModuleCategory = string;
export type GradingType = 'graded' | 'ungraded' | 'unknown';
export type CompulsoryArea = string;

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

export interface SemesterPeriod {
  semester: number;
  startDate: string;
  endDate: string;
}
export interface SemesterSchedule {
  mode: 'manual' | 'automatic';
  fallbackSemester: number;
  periods: SemesterPeriod[];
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
  semesterSchedule?: SemesterSchedule;
  targetGrade: number;
  ectsStructure: Record<ModuleCategory, number>;
  compulsoryStructure?: Record<CompulsoryArea, number>;
  compulsoryCategory?: ModuleCategory;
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
export const legacyCategoryLabels: Record<ModuleCategory, string> = {
  compulsory: 'Pflicht',
  elective: 'Wahlpflicht',
  freeElective: 'Freier Wahlbereich',
  project: 'Abschlussprojekt',
  thesis: 'Bachelorarbeit',
};
// Anzeigenamen früherer Bereichsschlüssel für bestehende Version-1-Dateien.
export const legacyCompulsoryAreaLabels: Record<string, string> = {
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
