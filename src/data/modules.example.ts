import type { StudyModule } from '../types/study';

// Neutrale Beispiele für den ersten Start; keine persönlichen Leistungsdaten.
export const exampleModules: StudyModule[] = [
  { id: 'example-programming', name: 'Beispiel: Programmierung', ects: 6, grade: 1.7, semester: 1, category: 'compulsory', grading: 'graded', status: 'passed', examType: 'Klausur' },
  { id: 'example-math', name: 'Beispiel: Mathematik', ects: 6, grade: 2.3, semester: 1, category: 'compulsory', grading: 'graded', status: 'passed', examType: 'Klausur' },
  { id: 'example-databases', name: 'Beispiel: Datenbanken', ects: 6, semester: 2, category: 'compulsory', grading: 'graded', status: 'current' },
  { id: 'example-elective', name: 'Beispiel: Wahlpflichtleistung', ects: 6, semester: 3, category: 'elective', grading: 'graded', status: 'planned' },
  { id: 'example-internship', name: 'Beispiel: Unbenotetes Praktikum', ects: 6, semester: 3, category: 'freeElective', grading: 'ungraded', status: 'planned' },
  { id: 'example-project', name: 'Beispiel: Abschlussprojekt', ects: 18, semester: 7, category: 'project', grading: 'graded', status: 'planned' },
  { id: 'example-thesis', name: 'Beispiel: Bachelorarbeit', ects: 12, semester: 7, category: 'thesis', grading: 'graded', status: 'planned' },
];
