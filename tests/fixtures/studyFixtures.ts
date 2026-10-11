import type { StudyData, StudyModule } from '../../src/types/study';

export const testModule = (overrides: Partial<StudyModule> = {}): StudyModule => ({
  id: 'test',
  name: 'Testleistung',
  ects: 6,
  semester: 1,
  grade: 2,
  category: 'compulsory',
  grading: 'graded',
  status: 'passed',
  ...overrides,
});
export const createTestStudyData = (): StudyData => ({
  studyConfig: {
    studentName: 'Testperson',
    degreeName: 'Teststudium',
    degreeType: 'B.Sc.',
    university: 'Testhochschule',
    totalEcts: 36,
    regularSemesters: 3,
    plannedSemesters: 4,
    currentSemester: 2,
    targetGrade: 1.5,
    ectsStructure: { compulsory: 12, elective: 6, freeElective: 6, project: 6, thesis: 6 },
    compulsoryStructure: {
      economics: 6,
      computerScience: 6,
      informationSystems: 0,
      dataScience: 0,
      socialSciences: 0,
    },
  },
  modules: [
    testModule(),
    testModule({
      id: 'future',
      name: 'Offene Testleistung',
      grade: undefined,
      semester: 3,
      status: 'planned',
    }),
  ],
});
