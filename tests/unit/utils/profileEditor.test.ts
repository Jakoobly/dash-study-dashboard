import { describe, expect, it } from 'vitest';
import {
  createProfileDraft,
  configFromProfileDraft,
  getProfileDraftErrors,
} from '../../../src/utils/profileEditor';
import { createGenericTestStudyData } from '../../fixtures/studyFixtures';

describe('Profilentwurf', () => {
  it('stellt alle bearbeitbaren Werte wieder her, ohne ECTS oder Strukturen zu verändern', () => {
    const data = createGenericTestStudyData();
    data.studyConfig.compulsoryCategory = 'Grundstudium';
    data.studyConfig.compulsoryStructure = { Grundlagen: 12 };
    data.modules[0].compulsoryArea = 'Grundlagen';
    const before = structuredClone(data);
    const draft = createProfileDraft(data.studyConfig);
    expect(draft).toMatchObject({
      studentName: 'Testperson',
      regularSemesters: '3',
      plannedSemesters: '4',
      currentSemester: '2',
      targetGrade: '1,5',
    });
    expect(configFromProfileDraft(data.studyConfig, draft)).toEqual(data.studyConfig);
    expect(getProfileDraftErrors(data, draft)).toEqual({});
    expect(data).toEqual(before);
  });
  it('übernimmt Profilangaben und trennt die drei Semesterangaben', () => {
    const data = createGenericTestStudyData();
    const draft = {
      ...createProfileDraft(data.studyConfig),
      studentName: ' Neue Testperson ',
      degreeName: 'Testmaster',
      degreeType: 'M.Sc.',
      university: 'Testuni',
      regularSemesters: '6',
      plannedSemesters: '8',
      currentSemester: '9',
      targetGrade: '2,35',
    };
    const config = configFromProfileDraft(data.studyConfig, draft);
    expect(config).toMatchObject({
      studentName: 'Neue Testperson',
      degreeName: 'Testmaster',
      degreeType: 'M.Sc.',
      university: 'Testuni',
      regularSemesters: 6,
      plannedSemesters: 8,
      currentSemester: 9,
      targetGrade: 2.35,
    });
    expect(config.totalEcts).toBe(36);
    expect(config.ectsStructure).toEqual(data.studyConfig.ectsStructure);
    expect(getProfileDraftErrors(data, draft)).toEqual({});
  });
  it.each([
    ['studentName', ' '],
    ['degreeName', ''],
    ['degreeType', ''],
    ['university', ''],
    ['regularSemesters', ''],
    ['regularSemesters', '0'],
    ['regularSemesters', '-1'],
    ['plannedSemesters', '0'],
    ['plannedSemesters', '1,5'],
    ['currentSemester', '0'],
    ['currentSemester', '2.5'],
    ['targetGrade', ''],
    ['targetGrade', '0,9'],
    ['targetGrade', '4,1'],
    ['targetGrade', 'Infinity'],
  ])('ordnet ungültige Eingabe %s=%j dem Profilfeld zu', (key, value) => {
    const data = createGenericTestStudyData();
    const draft = { ...createProfileDraft(data.studyConfig), [key]: value };
    expect(getProfileDraftErrors(data, draft)).toHaveProperty(key);
  });
  it.each(['1,0', '4.0'])('erhält erlaubte Zielnoten-Grenzen: %s', (targetGrade) => {
    const data = createGenericTestStudyData();
    expect(
      getProfileDraftErrors(data, { ...createProfileDraft(data.studyConfig), targetGrade }),
    ).toEqual({});
  });
});
