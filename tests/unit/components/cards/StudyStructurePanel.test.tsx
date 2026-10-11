import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { StudyDataProvider } from '../../../../src/context/StudyDataContext';
import { useStudyAnalytics } from '../../../../src/hooks/useStudyAnalytics';
import { StudyStructurePanel } from '../../../../src/components/cards/StudyStructurePanel';
import { createGenericTestStudyData, createTestStudyData } from '../../../fixtures/studyFixtures';

function Structure() {
  return <StudyStructurePanel study={useStudyAnalytics()} />;
}

function renderStructure(compulsoryStructure?: Record<string, number>) {
  const data = createTestStudyData();
  if (compulsoryStructure === undefined) delete data.studyConfig.compulsoryStructure;
  else data.studyConfig.compulsoryStructure = compulsoryStructure;
  return renderToStaticMarkup(
    <StudyDataProvider initialData={data}>
      <Structure />
    </StudyDataProvider>,
  );
}

describe('Personalisierbare Pflichtunterbereiche', () => {
  it('zeigt Unterbereiche unter einem selbst benannten Hauptbereich', () => {
    const data = createGenericTestStudyData();
    data.studyConfig.compulsoryCategory = 'Grundstudium';
    data.studyConfig.compulsoryStructure = { Grundlagen: 6, Vertiefung: 6 };
    const html = renderToStaticMarkup(
      <StudyDataProvider initialData={data}>
        <Structure />
      </StudyDataProvider>,
    );
    expect(html).toContain('<strong>Grundstudium</strong>');
    expect(html).toContain('Vertiefung <b>6 ECTS</b>');
    expect(html).not.toContain('Pflichtbereich');
    expect(html).not.toContain('Bachelorarbeit');
  });
  it.each([undefined, {}])(
    'zeigt ohne Unterbereiche weiterhin die gesamte Studienstruktur',
    (structure) => {
      const html = renderStructure(structure);
      expect(html).toContain('Studienstruktur');
      expect(html).toContain('36 ECTS insgesamt');
      expect(html).toContain('Wahlpflicht');
      expect(html).not.toContain('compulsory-breakdown');
    },
  );
  it('zeigt selbst benannte Bereiche mit ihren konfigurierten ECTS', () => {
    const html = renderStructure({ Mathematik: 8, 'Naturwissenschaften & Technik': 4 });
    expect(html).toContain('Mathematik <b>8 ECTS</b>');
    expect(html).toContain('Naturwissenschaften &amp; Technik <b>4 ECTS</b>');
    expect(html).not.toContain('Wirtschaftswissenschaften');
  });
  it('erhält die deutschen Anzeigenamen bestehender Bereichsschlüssel', () => {
    const html = renderStructure({ economics: 6, computerScience: 6 });
    expect(html).toContain('Wirtschaftswissenschaften <b>6 ECTS</b>');
    expect(html).toContain('Informatik <b>6 ECTS</b>');
  });
  it('verwechselt selbst benannte Bereiche nicht mit geerbten Objekteigenschaften', () => {
    const html = renderStructure({ constructor: 6, toString: 6 });
    expect(html).toContain('constructor <b>6 ECTS</b>');
    expect(html).toContain('toString <b>6 ECTS</b>');
  });
});
