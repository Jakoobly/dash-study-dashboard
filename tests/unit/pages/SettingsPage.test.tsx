import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { StudyDataProvider } from '../../../src/context/StudyDataContext';
import { createTestStudyData } from '../../fixtures/studyFixtures';
import { SettingsPage } from '../../../src/pages/SettingsPage';

describe('Datenverwaltung in den Einstellungen', () => {
  it('bündelt Import, Export, bestätigten Reset und verständliche Speicher-/Versionshinweise', () => {
    const html = renderToStaticMarkup(
      <StudyDataProvider initialData={createTestStudyData()}>
        <SettingsPage />
      </StudyDataProvider>,
    );
    for (const label of [
      'Studiendaten importieren',
      'Studiendaten exportieren',
      'Daten zurücksetzen',
      'Alle Studiendaten werden lokal auf diesem Gerät gespeichert.',
      'Datenformat: Version 1',
      'App-Version:',
      'diesen Browser und diese Adresse',
    ])
      expect(html).toContain(label);
    expect(html).not.toContain('Ja, Daten zurücksetzen');
  });
});
