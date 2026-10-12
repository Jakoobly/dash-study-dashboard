import { expect, test } from '@playwright/test';
import { createGenericTestStudyData } from '../fixtures/studyFixtures';

test('Zahlenfelder blockieren falsche Zeichen, zeigen Feldfehler und Prüfungsformen bleiben frei', async ({
  page,
}, testInfo) => {
  const studyDocument = { version: 1, ...createGenericTestStudyData() };
  studyDocument.modules[0].examType = 'Prüfung';
  studyDocument.modules[1].examType = 'Laborprüfung';
  await page.goto('/#settings');
  await page.getByLabel('Studiendaten-Datei auswählen').setInputFiles({
    name: 'synthetic-inputs.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(studyDocument)),
  });
  await page.getByRole('button', { name: 'Diese Studiendaten übernehmen' }).click();
  await page.getByRole('link', { name: 'Module', exact: true }).click();
  await expect(page.locator('.module-table tbody')).toContainText('Schriftliche Prüfung');
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem('studyly.study-data.v1')!).modules[0].examType,
    ),
  ).toBe('Prüfung');
  await page.getByRole('button', { name: 'Leistung hinzufügen', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: 'Leistung speichern' }).click();
  await expect(dialog.getByLabel('Name *', { exact: true })).toBeFocused();
  await expect(dialog.locator('#module-name-error')).toBeVisible();
  await dialog.getByLabel('Name *', { exact: true }).fill('Validierte Testleistung');
  const semester = dialog.getByLabel('Semester', { exact: true });
  await semester.fill('3');
  await semester.pressSequentially('abc');
  await expect(semester).toHaveValue('3');
  await expect(dialog.locator('#module-semester-error')).toContainText('nur Ziffern');
  for (const value of ['1,5', '1.5', '1e2', '-1', '3a4']) {
    await semester.fill(value);
    await expect(semester).toHaveValue('3');
  }
  await semester.fill('0');
  const ects = dialog.getByLabel('ECTS *', { exact: true });
  await ects.fill('0');
  await expect(dialog.locator('#module-semester-error')).toContainText('positive ganze');
  await dialog.getByRole('combobox', { name: 'Benotung *', exact: true }).selectOption('graded');
  await expect(dialog.locator('#module-ects-error')).toContainText('größer als 0');
  const grade = dialog.getByLabel('Tatsächliche Note', { exact: true });
  await grade.fill('5,1');
  await grade.press('Tab');
  await expect(grade).toHaveAttribute('aria-invalid', 'true');
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    await ects.scrollIntoViewIfNeeded();
    expect(await dialog.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(
      true,
    );
    const fields = await dialog
      .locator('.module-form-grid input, .module-form-grid select')
      .evaluateAll((elements) =>
        elements.map((element) => {
          const { x, y, width, height } = element.getBoundingClientRect();
          return { x, y, width, height };
        }),
      );
    expect(fields).toHaveLength(10);
    for (const field of fields) {
      expect(field.height).toBe(40);
      expect(Math.abs(field.width - fields[0].width)).toBeLessThan(1);
    }
    if (width === 1440) {
      for (let index = 0; index < fields.length; index += 2) {
        expect(Math.abs(fields[index].y - fields[index + 1].y)).toBeLessThan(1);
        expect(fields[index + 1].x).toBeGreaterThan(fields[index].x);
      }
    }
    await page.screenshot({
      path: testInfo.outputPath(`input-validation-${width}.png`),
      animations: 'disabled',
    });
  }
  await semester.fill('12');
  await ects.fill('4,5');
  await ects.fill('4,5a');
  await expect(ects).toHaveValue('4,5');
  await ects.fill('4.5');
  await grade.fill('5,0');
  const examType = dialog.getByRole('combobox', { name: 'Prüfungsform', exact: true });
  await expect(examType).toHaveAttribute('list', 'module-exam-types');
  expect(
    await dialog
      .locator('datalist option')
      .evaluateAll((options) => options.map((option) => option.getAttribute('value'))),
  ).toEqual(expect.arrayContaining(['Schriftliche Prüfung', 'Mündliche Prüfung', 'Laborprüfung']));
  await expect(dialog.locator('datalist option[value="Prüfung"]')).toHaveCount(0);
  await expect(dialog.locator('datalist option[value="Klausur"]')).toHaveCount(0);
  // Die native Popup-Auswahl wird vom Browser dargestellt. Hier werden ihre tatsächliche
  // Bindung an das Eingabefeld sowie vorgeschlagene und freie Werte geprüft.
  const suggested = await examType.evaluate((element) =>
    element instanceof HTMLInputElement
      ? [...(element.list?.options ?? [])].find((option) => option.value === 'Schriftliche Prüfung')
          ?.value
      : undefined,
  );
  expect(suggested).toBe('Schriftliche Prüfung');
  await examType.fill(suggested ?? '');
  await expect(examType).toHaveValue('Schriftliche Prüfung');
  await examType.fill('Experiment mit Fachgespräch');
  await dialog.getByRole('button', { name: 'Leistung speichern' }).click();
  await expect(dialog).not.toBeVisible();
  const added = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('studyly.study-data.v1')!).modules.at(-1),
  );
  expect(added).toMatchObject({
    semester: 12,
    ects: 4.5,
    grade: 5,
    examType: 'Experiment mit Fachgespräch',
  });
});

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
