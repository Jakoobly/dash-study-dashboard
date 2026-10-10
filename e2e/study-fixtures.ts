import type { StudyDataDocument } from '../src/types/studyDataDocument';

// Ausschließlich synthetische Daten; sechs Noten ermöglichen alle Forecast-Modelle.
export const regressionDocument: StudyDataDocument = {
  version: 1,
  studyConfig: {
    studentName: 'Regression-Testperson', degreeName: 'Regression-Teststudium', degreeType: 'B.Sc.', university: 'Testhochschule',
    totalEcts: 90, regularSemesters: 6, plannedSemesters: 7, currentSemester: 4, targetGrade: 1.49,
    ectsStructure: { compulsory: 36, elective: 12, freeElective: 12, project: 18, thesis: 12 },
    compulsoryStructure: { economics: 0, computerScience: 18, informationSystems: 18, dataScience: 0, socialSciences: 0 },
  },
  modules: [
    ...[1, 2, 1.3, 1.7, 2.3, 2.7].map((grade, index) => ({
      id: `history-${index + 1}`, name: `Testleistung ${index + 1}`, ects: 6, grade, semester: Math.floor(index / 2) + 1,
      category: 'compulsory' as const, status: 'passed' as const, grading: 'graded' as const,
      compulsoryArea: index < 3 ? 'computerScience' as const : 'informationSystems' as const,
    })),
    { id: 'ungraded-passed', name: 'Unbenotete Testanerkennung', ects: 6, semester: 2, category: 'freeElective', status: 'passed', grading: 'ungraded' },
    { id: 'ungraded-open', name: 'Unbenotete offene Testleistung', ects: 6, semester: 4, category: 'freeElective', status: 'current', grading: 'ungraded' },
    { id: 'elective-one', name: 'Testwahlpflicht A', ects: 6, semester: 5, category: 'elective', status: 'planned', grading: 'graded' },
    { id: 'elective-two', name: 'Testwahlpflicht B', ects: 6, semester: 6, category: 'elective', status: 'planned', grading: 'graded' },
    { id: 'test-project', name: 'Testabschlussprojekt', ects: 18, semester: 7, category: 'project', status: 'planned', grading: 'graded' },
    { id: 'test-thesis', name: 'Testbachelorarbeit', ects: 12, semester: 7, category: 'thesis', status: 'planned', grading: 'graded' },
  ],
};
