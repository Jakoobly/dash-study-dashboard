import { expect, test } from '@playwright/test';
import { createGenericTestStudyData } from '../fixtures/studyFixtures';

test.use({ timezoneId: 'Europe/Berlin' });

test('Semesterautomatik validiert Zeiträume, aktualisiert gemeinsam und erhält Backup und manuelle Auswahl', async ({
  page,
}, testInfo) => {
  const original = { version: 1, ...createGenericTestStudyData() };
  await page.clock.install({ time: new Date('2026-10-15T12:00:00+02:00') });
  await page.addInitScript((data) => {
    if (!localStorage.getItem('studyly.study-data.v1'))
      localStorage.setItem('studyly.study-data.v1', JSON.stringify(data));
  }, original);
  await page.goto('/');
  await page.getByRole('button', { name: 'Studienprofil von Testperson anzeigen' }).click();
  await page.getByRole('button', { name: 'Profil bearbeiten', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Studienprofil bearbeiten' });
  await dialog.getByLabel('Modus', { exact: true }).selectOption('automatic');
  await dialog.getByLabel('Manuelles Rückfallsemester *', { exact: true }).fill('7');
  await dialog.getByRole('button', { name: 'Profil speichern', exact: true }).click();
  await expect(dialog.getByText(/Für die Automatik mindestens einen Zeitraum/)).toBeVisible();
  await dialog.getByRole('button', { name: 'Zeitraum hinzufügen', exact: true }).click();
  await dialog.getByLabel('Zeitraum 1: Fachsemester', { exact: true }).fill('3');
  await dialog.getByLabel('Zeitraum 1: Beginn', { exact: true }).fill('2026-04-01');
  await dialog.getByLabel('Zeitraum 1: Ende', { exact: true }).fill('2026-10-15');
  await dialog.getByRole('button', { name: 'Zeitraum hinzufügen', exact: true }).click();
  await dialog.getByLabel('Zeitraum 2: Fachsemester', { exact: true }).fill('4');
  await dialog.getByLabel('Zeitraum 2: Beginn', { exact: true }).fill('2026-10-15');
  await dialog.getByLabel('Zeitraum 2: Ende', { exact: true }).fill('2027-03-31');
  await dialog.getByRole('button', { name: 'Profil speichern', exact: true }).click();
  await expect(dialog.getByText(/auch am Grenztag nicht überschneiden/)).toBeVisible();
  await dialog.getByLabel('Zeitraum 2: Beginn', { exact: true }).fill('2026-10-16');
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    await dialog.getByLabel('Zeitraum 2: Beginn', { exact: true }).scrollIntoViewIfNeeded();
    expect(await dialog.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(
      true,
    );
    await page.screenshot({
      path: testInfo.outputPath(`schedule-${width}.png`),
      animations: 'disabled',
    });
  }
  await dialog.getByRole('button', { name: 'Profil speichern', exact: true }).click();
  const summary = page.getByRole('dialog', { name: 'Dein Studienprofil' });
  await expect(summary).toContainText('3. Semester');
  await page.clock.setSystemTime(new Date('2026-10-16T12:00:00+02:00'));
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await expect(summary).toContainText('4. Semester');
  await page.getByRole('button', { name: 'Profil schließen', exact: true }).click();
  await page.goto('/#settings');
  await page.reload();
  await page.getByRole('button', { name: 'Studienprofil von Testperson anzeigen' }).click();
  await expect(summary).toContainText('4. Semester');
  await page.getByRole('button', { name: 'Profil schließen', exact: true }).click();
  const downloadEvent = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Studiendaten exportieren', exact: true }).click();
  const stream = await (await downloadEvent).createReadStream();
  let json = '';
  for await (const chunk of stream) json += chunk.toString();
  const backup = JSON.parse(json);
  expect(backup.studyConfig.currentSemester).toBe(4);
  expect(backup.studyConfig.semesterSchedule).toMatchObject({
    mode: 'automatic',
    fallbackSemester: 7,
    periods: [{ semester: 3 }, { semester: 4 }],
  });
  expect(backup.modules).toEqual(JSON.parse(JSON.stringify(original.modules)));
  await page.getByRole('button', { name: 'Studienprofil von Testperson anzeigen' }).click();
  await page.getByRole('button', { name: 'Profil bearbeiten', exact: true }).click();
  await dialog.getByLabel('Modus', { exact: true }).selectOption('manual');
  await dialog.getByRole('button', { name: 'Profil speichern', exact: true }).click();
  await expect(summary).toContainText('7. Semester');
});
