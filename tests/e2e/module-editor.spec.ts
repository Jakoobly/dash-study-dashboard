import { expect, test } from '@playwright/test';
import { createGenericTestStudyData } from '../fixtures/studyFixtures';

test('Leistungen hinzufügen, bearbeiten und löschen aktualisiert Forecast, Reload und Backup', async ({
  page,
}, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/#settings');
  await page.getByLabel('Studiendaten-Datei auswählen').setInputFiles({
    name: 'synthetic.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ version: 1, ...createGenericTestStudyData() })),
  });
  await page.getByRole('button', { name: 'Diese Studiendaten übernehmen' }).click();
  await page.goto('/#modules');
  await page.getByRole('button', { name: 'Leistung hinzufügen', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toHaveAccessibleName('Leistung hinzufügen');
  await expect(dialog.getByLabel('Name *', { exact: true })).toBeFocused();
  await dialog.getByLabel('Name *', { exact: true }).fill('Neue Testprüfung');
  await dialog.getByLabel('ECTS *', { exact: true }).fill('0');
  await dialog.getByRole('button', { name: 'Leistung speichern' }).click();
  await expect(dialog.getByRole('alert')).toContainText('ECTS:');
  await expect(dialog).toHaveAccessibleName('Leistung hinzufügen');
  await dialog.getByLabel('ECTS *', { exact: true }).fill('4,5');
  await dialog.getByLabel('Semester', { exact: true }).fill('7');
  await dialog.getByRole('combobox', { name: 'Benotung *', exact: true }).selectOption('graded');
  await dialog.getByRole('button', { name: 'Leistung speichern' }).click();
  await expect(dialog).not.toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Leistung hinzufügen', exact: true }),
  ).toBeFocused();
  await expect(page.locator('.module-table tbody tr')).toHaveCount(4);
  const id = await page.evaluate(
    () =>
      JSON.parse(localStorage.getItem('studyly.study-data.v1')!).modules.find(
        (module: { name: string }) => module.name === 'Neue Testprüfung',
      ).id,
  );
  await page.goto('/#forecast');
  const select = page.getByLabel('Angenommene Note für Neue Testprüfung');
  await expect(select).toBeVisible();
  await select.selectOption('2.7');
  await page.goto('/#modules');
  await page.getByRole('button', { name: '„Neue Testprüfung“ bearbeiten' }).click();
  await page.getByRole('dialog').getByLabel('Code', { exact: true }).fill('UI-7');
  await page.getByRole('dialog').getByLabel('Prüfungsform', { exact: true }).fill('Klausur');
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    await expect(page.getByRole('dialog')).toBeVisible();
    expect(
      await page
        .getByRole('dialog')
        .evaluate((element) => element.scrollWidth <= element.clientWidth),
    ).toBe(true);
    await page.screenshot({
      path: testInfo.outputPath(`module-editor-${width}.png`),
      animations: 'disabled',
    });
    if (width === 390) {
      await page
        .getByRole('dialog')
        .getByRole('button', { name: 'Leistung speichern' })
        .scrollIntoViewIfNeeded();
      await page.screenshot({
        path: testInfo.outputPath('module-editor-390-actions.png'),
        animations: 'disabled',
      });
    }
  }
  await page.getByRole('dialog').getByRole('button', { name: 'Leistung speichern' }).click();
  await page.reload();
  await page.getByRole('button', { name: '„Neue Testprüfung“ bearbeiten' }).click();
  await expect(page.getByRole('dialog').getByLabel('Code', { exact: true })).toHaveValue('UI-7');
  await page
    .getByRole('dialog')
    .getByRole('combobox', { name: 'Status *', exact: true })
    .selectOption('passed');
  await page.getByRole('dialog').getByLabel('Tatsächliche Note', { exact: true }).fill('1,7');
  await page.getByRole('dialog').getByRole('button', { name: 'Leistung speichern' }).click();
  expect(
    await page.evaluate(
      (id: string) =>
        JSON.parse(localStorage.getItem('studyly.study-data.v1')!).modules.find(
          (module: { id: string }) => module.id === id,
        ).grade,
      id,
    ),
  ).toBe(1.7);
  expect(
    await page.evaluate(
      (id: string) =>
        Object.hasOwn(JSON.parse(localStorage.getItem('studyly.forecast.v1')!).grades, id),
      id,
    ),
  ).toBe(false);
  await page.getByRole('button', { name: '„Neue Testprüfung“ löschen' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Abbrechen' }).click();
  await expect(page.locator('.module-table tbody tr')).toHaveCount(4);
  await page.getByRole('button', { name: '„Neue Testprüfung“ löschen' }).click();
  await expect(page.getByRole('dialog').getByRole('button', { name: 'Abbrechen' })).toBeFocused();
  await page.getByRole('dialog').getByRole('button', { name: 'Endgültig löschen' }).click();
  await expect(page.locator('.module-table tbody tr')).toHaveCount(3);
  await expect(
    page.getByRole('button', { name: 'Leistung hinzufügen', exact: true }),
  ).toBeFocused();
  await page.getByRole('button', { name: 'Leistung hinzufügen', exact: true }).click();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.goto('/#settings');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Studiendaten exportieren', exact: true }).click();
  const stream = await (await download).createReadStream();
  if (!stream) throw new Error('Backup fehlt');
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  expect(JSON.parse(Buffer.concat(chunks).toString()).modules).toEqual(
    JSON.parse(JSON.stringify(createGenericTestStudyData().modules)),
  );
  expect(errors).toEqual([]);
});

test('JSON-Speicherbutton schreibt und aktualisiert eine echte isolierte Browserdatei', async ({
  page,
}, testInfo) => {
  // Nur der OS-Dateidialog wird ersetzt; getFile/createWritable schreiben in den isolierten OPFS.
  await page.addInitScript(() => {
    Object.defineProperty(window, 'showSaveFilePicker', {
      configurable: true,
      value: async () => {
        const directory = await navigator.storage.getDirectory();
        return directory.getFileHandle('synthetic-study.json', { create: true });
      },
    });
  });
  await page.goto('/#settings');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await expect(page.getByText('Studyly ist jetzt offline verfügbar.')).toBeVisible();
  await page.getByRole('button', { name: 'Schließen', exact: true }).click();
  await page.getByRole('button', { name: 'JSON-Datei speichern', exact: true }).click();
  await expect(
    page.getByRole('status').filter({ hasText: 'JSON-Datei gespeichert:' }),
  ).toContainText('synthetic-study.json');
  await page.goto('/#modules');
  await page.getByRole('button', { name: 'Leistung hinzufügen', exact: true }).click();
  await page.getByRole('dialog').getByLabel('Name *', { exact: true }).fill('Dateitestleistung');
  await page.getByRole('dialog').getByLabel('ECTS *', { exact: true }).fill('6');
  await page.getByRole('dialog').getByRole('button', { name: 'Leistung speichern' }).click();
  await page.goto('/#settings');
  await expect(
    page.getByText('Änderungen noch nicht in dieser Datei gespeichert.', { exact: false }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'JSON-Datei speichern', exact: true }).click();
  await expect(
    page.getByText('Aktueller Stand in dieser Datei gespeichert.', { exact: false }),
  ).toBeVisible();
  const stored = await page.evaluate(async () => {
    const directory = await navigator.storage.getDirectory();
    return JSON.parse(
      await (await (await directory.getFileHandle('synthetic-study.json')).getFile()).text(),
    );
  });
  expect(stored.modules.at(-1).name).toBe('Dateitestleistung');
  await page.evaluate(async () => {
    const directory = await navigator.storage.getDirectory();
    const writer = await (await directory.getFileHandle('synthetic-study.json')).createWritable();
    await writer.write('Extern geändert');
    await writer.close();
  });
  await page.getByRole('button', { name: 'JSON-Datei speichern', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('außerhalb der App geändert');
  await page.screenshot({
    path: testInfo.outputPath('file-conflict.png'),
    animations: 'disabled',
    fullPage: true,
  });
  expect(
    await page.evaluate(async () => {
      const directory = await navigator.storage.getDirectory();
      return (await (await directory.getFileHandle('synthetic-study.json')).getFile()).text();
    }),
  ).toBe('Extern geändert');
});
