import { expect, test } from '@playwright/test';
import { createGenericTestStudyData } from '../fixtures/studyFixtures';

test('Studienstruktur bearbeitet Ziele und Zuordnungen, persistiert und exportiert', async ({
  page,
}, testInfo) => {
  const initial = { version: 1, ...createGenericTestStudyData() };
  await page.addInitScript((data) => {
    if (!localStorage.getItem('studyly.study-data.v1'))
      localStorage.setItem('studyly.study-data.v1', JSON.stringify(data));
  }, initial);
  await page.goto('/#settings');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.getByRole('button', { name: 'Schließen', exact: true }).click();
  await page.getByRole('button', { name: 'Studienstruktur bearbeiten', exact: true }).click();
  const section = page.getByRole('region', { name: 'Studienstruktur', exact: true });
  await expect(section.getByLabel('Gesamt-ECTS', { exact: true })).toBeFocused();
  await section.getByLabel('Hauptbereich 1: Name', { exact: true }).fill('Fachstudium');
  await section.getByLabel('Gesamt-ECTS', { exact: true }).fill('42');
  await section.getByRole('button', { name: 'Studienstruktur speichern', exact: true }).click();
  await expect(section.getByRole('alert')).toContainText('zusammen');
  await section.getByRole('button', { name: 'Hauptbereich hinzufügen', exact: true }).click();
  await section.getByLabel('Hauptbereich 4: Name', { exact: true }).fill('Vertiefung');
  await section.getByLabel('Hauptbereich 4: ECTS-Ziel', { exact: true }).fill('6');
  await section.getByLabel('Unterbereiche verwenden', { exact: true }).check();
  await section.getByRole('button', { name: 'Unterbereich hinzufügen', exact: true }).click();
  await section.getByLabel('Unterbereich 1: Name', { exact: true }).fill('Methoden');
  await section.getByLabel('Unterbereich 1: ECTS-Ziel', { exact: true }).fill('12');
  await expect(
    section.getByRole('button', { name: 'Hauptbereich 1 entfernen', exact: true }),
  ).toBeDisabled();
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    await section.scrollIntoViewIfNeeded();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await page.screenshot({
      path: testInfo.outputPath(`structure-${width}.png`),
      fullPage: true,
      animations: 'disabled',
    });
  }
  await section.getByRole('button', { name: 'Studienstruktur speichern', exact: true }).click();
  await expect(section.getByRole('status')).toContainText('übernommen');
  await expect(
    section.getByRole('button', { name: 'Studienstruktur bearbeiten', exact: true }),
  ).toBeFocused();
  await page.reload();
  await expect(section).toContainText('42 ECTS');
  const stored = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('studyly.study-data.v1')!),
  );
  expect(stored.studyConfig.ectsStructure).toEqual({
    Fachstudium: 12,
    'Labor & Praxis': 6,
    Masterarbeit: 18,
    Vertiefung: 6,
  });
  expect(stored.studyConfig.compulsoryCategory).toBe('Fachstudium');
  expect(stored.studyConfig.compulsoryStructure).toEqual({ Methoden: 12 });
  expect(stored.modules).toEqual(
    JSON.parse(
      JSON.stringify(
        initial.modules.map((m) => ({
          ...m,
          category: m.category === 'Grundstudium' ? 'Fachstudium' : m.category,
        })),
      ),
    ),
  );
  const downloadEvent = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Studiendaten exportieren', exact: true }).click();
  const download = await downloadEvent;
  const stream = await download.createReadStream();
  let json = '';
  for await (const chunk of stream) json += chunk.toString();
  expect(JSON.parse(json)).toEqual(stored);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.getByRole('link', { name: 'Module', exact: true }).click();
  await expect(page.getByRole('option', { name: 'Fachstudium', exact: true })).toHaveCount(1);
  await expect(page.getByRole('option', { name: 'Grundstudium', exact: true })).toHaveCount(0);
});
