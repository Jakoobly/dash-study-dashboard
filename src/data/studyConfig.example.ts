import type { StudyConfig } from '../types/study';

export const exampleStudyConfig: StudyConfig = {
  studentName: 'Dein Name',
  degreeName: 'Beispielstudium',
  degreeType: 'B.Sc.',
  university: 'Deine Hochschule',
  totalEcts: 180,
  regularSemesters: 6,
  plannedSemesters: 7,
  currentSemester: 2,
  targetGrade: 1.5,
  ectsStructure: {
    compulsory: 96,
    elective: 36,
    freeElective: 18,
    project: 18,
    thesis: 12,
  },
  compulsoryStructure: {
    economics: 24,
    computerScience: 24,
    informationSystems: 24,
    dataScience: 18,
    socialSciences: 6,
  },
};
