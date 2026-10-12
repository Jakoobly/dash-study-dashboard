import { expect, test } from '@playwright/test';
import { createGenericTestStudyData } from '../fixtures/studyFixtures';

test('Profiländerungen aktualisieren Planung, Forecast, Header, Reload und JSON-Backup', async ({
  page,
}, testInfo) => {
  const studyDocument = { version: 1, ...createGenericTestStudyData() };
  await page.addInitScript((data) => {
    if (localStorage.getItem('studyly.study-data.v1') === null)
      localStorage.setItem('studyly.study-data.v1', JSON.stringify(data));
  }, studyDocument);
  await page.goto('/#forecast');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await expect(page.getByText('Studyly ist jetzt offline verfügbar.')).toBeVisible();
  await page.getByRole('button', { name: 'Schließen', exact: true }).click();
  await page.getByLabel('Angenommene Note für Masterarbeit').selectOption('3.7');
  await page.getByRole('button', { name: 'Studienprofil von Testperson anzeigen' }).click();
  await page.getByRole('button', { name: 'Profil bearbeiten', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Studienprofil bearbeiten' });
  await expect(dialog.getByLabel('Anzeigename *', { exact: true })).toBeFocused();
  const planned = dialog.getByLabel('Geplante Studiendauer *', { exact: true });
  await planned.fill('1.5');
  await expect(planned).toHaveValue('4');
  await planned.fill('0');
  await dialog.getByRole('button', { name: 'Profil speichern', exact: true }).click();
  await expect(planned).toBeFocused();
  await expect(dialog.getByRole('alert')).toContainText('markierten');
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem('studyly.study-data.v1')!).studyConfig.plannedSemesters,
    ),
  ).toBe(4);
  await dialog.getByLabel('Anzeigename *', { exact: true }).fill('Profil-Testperson');
  await dialog.getByLabel('Studiengang *', { exact: true }).fill('Testmaster');
  await dialog.getByLabel('Abschluss *', { exact: true }).fill('M.Sc.');
  await dialog.getByLabel('Hochschule *', { exact: true }).fill('Testuniversität');
  await dialog.getByLabel('Regelstudienzeit *', { exact: true }).fill('6');
  await planned.fill('8');
  await dialog.getByLabel('Aktuelles Semester *', { exact: true }).fill('5');
  await dialog.getByLabel('Zielnote *', { exact: true }).fill('2,35');
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    await dialog.locator('input').first().scrollIntoViewIfNeeded();
    const fields = await dialog.locator('input').evaluateAll((elements) =>
      elements.map((element) => {
        const { x, y, width, height } = element.getBoundingClientRect();
        return { x, y, width, height };
      }),
    );
    expect(fields).toHaveLength(8);
    for (const field of fields) {
      expect(field.height).toBe(40);
      expect(Math.abs(field.width - fields[0].width)).toBeLessThan(1);
    }
    if (width === 1440) {
      for (let index = 0; index < fields.length; index += 2)
        expect(Math.abs(fields[index].y - fields[index + 1].y)).toBeLessThan(1);
    }
    expect(await dialog.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(
      true,
    );
    await page.screenshot({
      path: testInfo.outputPath(`profile-editor-${width}.png`),
      animations: 'disabled',
    });
  }
  await dialog.getByRole('button', { name: 'Profil speichern', exact: true }).click();
  const summary = page.getByRole('dialog', { name: 'Dein Studienprofil' });
  await expect(summary.getByRole('status')).toContainText('übernommen');
  await expect(
    summary.getByRole('button', { name: 'Profil bearbeiten', exact: true }),
  ).toBeFocused();
  await expect(summary).toContainText('8 Semester');
  await expect(summary).toContainText('6 Semester');
  await expect(summary).toContainText('5. Semester');
  await expect(summary).toContainText('2,35');
  const stored = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('studyly.study-data.v1')!),
  );
  expect(stored.studyConfig).toEqual({
    ...studyDocument.studyConfig,
    studentName: 'Profil-Testperson',
    degreeName: 'Testmaster',
    degreeType: 'M.Sc.',
    university: 'Testuniversität',
    regularSemesters: 6,
    plannedSemesters: 8,
    currentSemester: 5,
    targetGrade: 2.35,
  });
  expect(stored.modules).toEqual(JSON.parse(JSON.stringify(studyDocument.modules)));
  expect(
    await page.evaluate(() => JSON.parse(localStorage.getItem('studyly.forecast.v1')!)),
  ).toMatchObject({ target: 2.35, grades: { thesis: 3.7 } });
  await summary.getByRole('button', { name: 'Profil schließen', exact: true }).click();
  await expect(
    page.getByRole('button', { name: 'Studienprofil von Profil-Testperson anzeigen' }),
  ).toBeFocused();
  await expect(page.getByLabel('Angenommene Note für Masterarbeit')).toHaveValue('3.7');
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.getByRole('link', { name: 'Semester', exact: true }).click();
  await expect(page.locator('.semester-card')).toHaveCount(8);
  await expect(page.locator('.stat-card').filter({ hasText: 'Aktuelles Semester' })).toContainText(
    'von 8 geplanten Semestern',
  );
  await page.reload();
  await expect(page.locator('.semester-card')).toHaveCount(8);
  await expect(
    page.getByRole('button', { name: 'Studienprofil von Profil-Testperson anzeigen' }),
  ).toBeVisible();
  await page.goto('/#settings');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Studiendaten exportieren', exact: true }).click();
  const stream = await (await download).createReadStream();
  if (!stream) throw new Error('Profil-Backup fehlt');
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  expect(JSON.parse(Buffer.concat(chunks).toString())).toEqual(stored);
});

test('Profilbearbeitung verwirft Abbrechen und Escape und erholt sich nach ungültigen Eingaben', async ({
  page,
}) => {
  const studyDocument = { version: 1, ...createGenericTestStudyData() };
  await page.addInitScript((data) => {
    if (localStorage.getItem('studyly.study-data.v1') === null)
      localStorage.setItem('studyly.study-data.v1', JSON.stringify(data));
  }, studyDocument);
  await page.goto('/#overview');
  const profileButton = page.getByRole('button', { name: 'Studienprofil von Testperson anzeigen' });
  await profileButton.click();
  await page.getByRole('button', { name: 'Profil bearbeiten', exact: true }).click();
  await page.getByLabel('Geplante Studiendauer *', { exact: true }).fill('12');
  await page.getByRole('button', { name: 'Abbrechen', exact: true }).click();
  await page.getByRole('button', { name: 'Profil bearbeiten', exact: true }).click();
  await expect(page.getByLabel('Geplante Studiendauer *', { exact: true })).toHaveValue('4');
  await page.getByLabel('Anzeigename *', { exact: true }).fill('Nicht speichern');
  await page.keyboard.press('Escape');
  await expect(profileButton).toBeFocused();
  await profileButton.click();
  await page.getByRole('button', { name: 'Profil bearbeiten', exact: true }).click();
  await expect(page.getByLabel('Anzeigename *', { exact: true })).toHaveValue('Testperson');
  await page.getByLabel('Zielnote *', { exact: true }).fill('4,1');
  await page.getByRole('button', { name: 'Profil speichern', exact: true }).click();
  await expect(page.getByLabel('Zielnote *', { exact: true })).toBeFocused();
  await page.getByLabel('Zielnote *', { exact: true }).fill('4,0');
  await page.getByLabel('Aktuelles Semester *', { exact: true }).fill('12');
  await page.getByRole('button', { name: 'Profil speichern', exact: true }).click();
  await page.getByRole('button', { name: 'Profil schließen', exact: true }).click();
  await page.getByRole('link', { name: 'Semester', exact: true }).click();
  await expect(page.locator('.semester-card')).toHaveCount(12);
});
