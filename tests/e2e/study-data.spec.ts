import { expect, test } from '@playwright/test';
import { regressionDocument } from '../fixtures/e2eStudyFixtures';
import { createGenericTestStudyData } from '../fixtures/studyFixtures';

test('eigene Hauptbereiche steuern Import, Filter, Forecast und Datenabdeckung auf Desktop und mobil', async ({
  page,
}, testInfo) => {
  const studyDocument = { version: 1, ...createGenericTestStudyData() };
  studyDocument.studyConfig.compulsoryCategory = 'Grundstudium';
  studyDocument.studyConfig.compulsoryStructure = { Grundlagen: 6, Vertiefung: 6 };
  studyDocument.modules[0].compulsoryArea = 'Grundlagen';
  await page.goto('/#settings');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await expect(page.getByText('Studyly ist jetzt offline verfügbar.')).toBeVisible();
  await page.getByRole('button', { name: 'Schließen', exact: true }).click();
  await page.getByLabel('Studiendaten-Datei auswählen').setInputFiles({
    name: 'generic-test.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(studyDocument)),
  });
  await page.getByRole('button', { name: 'Diese Studiendaten übernehmen' }).click();
  await page.getByRole('link', { name: 'Module', exact: true }).click();
  const filter = page.getByLabel('Nach Kategorie filtern');
  await expect(filter.locator('option')).toHaveText([
    'Alle Kategorien',
    'Grundstudium',
    'Labor & Praxis',
    'Masterarbeit',
  ]);
  await filter.selectOption('Masterarbeit');
  await expect(page.locator('.module-table tbody tr')).toHaveCount(1);
  await expect(page.locator('.module-table tbody tr')).toContainText('18');
  await page.getByRole('button', { name: 'Filter zurücksetzen', exact: true }).click();
  await expect(page.locator('.module-table tbody tr')).toHaveCount(3);
  const structure = page
    .locator('.panel')
    .filter({ has: page.getByRole('heading', { name: 'Studienstruktur', exact: true }) });
  await expect(structure).not.toContainText('Bachelorarbeit');
  await expect(structure.locator('.compulsory-breakdown')).toContainText('Grundstudium');
  await expect(structure.locator('.compulsory-breakdown')).toContainText('Vertiefung 6 ECTS');
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    await structure.scrollIntoViewIfNeeded();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await page.screenshot({
      path: testInfo.outputPath(`generic-${width}.png`),
      animations: 'disabled',
    });
  }
  await page.getByRole('button', { name: 'Navigation öffnen', exact: true }).click();
  await page.getByRole('link', { name: 'Forecast', exact: true }).click();
  await expect(page.locator('.required-value')).toContainText('1,17');
  const scenario = page
    .locator('.panel')
    .filter({ has: page.getByRole('heading', { name: 'What-if-Szenario', exact: true }) });
  await expect(scenario.locator('select')).toHaveCount(1);
  await expect(scenario).toContainText('Masterarbeit');
  await expect(scenario).toContainText('Nur ECTS');
  await page.goto('/#settings');
  const pendingDownload = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Studiendaten exportieren', exact: true }).click();
  const stream = await (await pendingDownload).createReadStream();
  if (!stream) throw new Error('Backup fehlt');
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  expect(JSON.parse(Buffer.concat(chunks).toString())).toEqual(studyDocument);
  studyDocument.modules = studyDocument.modules.filter((module) => module.id !== 'thesis');
  await page.getByLabel('Studiendaten-Datei auswählen').setInputFiles({
    name: 'incomplete-generic-test.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(studyDocument)),
  });
  await page.getByRole('button', { name: 'Diese Studiendaten übernehmen' }).click();
  await page.goto('/#overview');
  await expect(page.getByText('Deine Leistungsliste ist noch nicht vollständig')).toBeVisible();
  await expect(page.locator('.data-coverage-note')).toContainText('Masterarbeit (18 ECTS)');
  await page.goto('/#forecast');
  await expect(page.locator('.required-value')).toContainText('–');
  await expect(
    page.getByText('Abschlussrechnung noch unvollständig.', { exact: true }),
  ).toBeVisible();
});

for (const withStructure of [false, true]) {
  test(`eigene Studiendaten ${withStructure ? 'mit frei benannten Pflichtunterbereichen' : 'ohne Pflichtunterbereiche'} bleiben nach Import und Reload erhalten`, async ({
    page,
  }, testInfo) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const studyDocument = structuredClone(regressionDocument);
    if (withStructure)
      studyDocument.studyConfig.compulsoryStructure = {
        'Mathematische Grundlagen': 18,
        'Fachliche Vertiefung': 18,
      };
    else delete studyDocument.studyConfig.compulsoryStructure;
    for (const module of studyDocument.modules) delete module.compulsoryArea;
    if (withStructure) studyDocument.modules[0].compulsoryArea = 'Mathematische Grundlagen';
    await page.goto('/#settings');
    await page.getByLabel('Studiendaten-Datei auswählen').setInputFiles({
      name: 'personalized-test.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(studyDocument)),
    });
    await expect(page.getByText('Vorschau – noch nicht übernommen')).toBeVisible();
    await page.getByRole('button', { name: 'Diese Studiendaten übernehmen' }).click();
    await page.reload();
    expect(
      await page.evaluate(() => JSON.parse(localStorage.getItem('studyly.study-data.v1')!)),
    ).toEqual(studyDocument);
    await page.getByRole('link', { name: 'Module', exact: true }).click();
    const structure = page
      .locator('.panel')
      .filter({ has: page.getByRole('heading', { name: 'Studienstruktur', exact: true }) });
    await expect(structure).toContainText('90 ECTS insgesamt');
    await expect(structure.locator('.compulsory-breakdown')).toHaveCount(withStructure ? 1 : 0);
    if (withStructure) {
      await expect(structure.locator('.compulsory-breakdown')).toContainText(
        'Mathematische Grundlagen 18 ECTS',
      );
      await expect(structure.locator('.compulsory-breakdown')).toContainText(
        'Fachliche Vertiefung 18 ECTS',
      );
      await expect(structure).not.toContainText('Wirtschaftswissenschaften');
    }
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 1000 });
      await structure.scrollIntoViewIfNeeded();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
      ).toBe(true);
      await page.screenshot({
        path: testInfo.outputPath(`structure-${width}.png`),
        animations: 'disabled',
      });
    }
    await page.getByRole('button', { name: 'Navigation öffnen', exact: true }).click();
    await page.getByRole('link', { name: 'Forecast', exact: true }).click();
    await expect(
      page.locator('.stat-card').filter({ hasText: 'Aktueller Schnitt' }).locator('.stat-value'),
    ).toHaveText('1,83');
    await expect(page.locator('.required-value')).toContainText('1,20');
    await page.getByRole('button', { name: 'Navigation öffnen', exact: true }).click();
    await page.getByRole('button', { name: 'Einstellungen', exact: true }).click();
    const pendingDownload = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Studiendaten exportieren', exact: true }).click();
    const stream = await (await pendingDownload).createReadStream();
    if (!stream) throw new Error('Backup-Download fehlt');
    const chunks: Buffer[] = [];
    for await (const chunk of stream) chunks.push(Buffer.from(chunk));
    expect(JSON.parse(Buffer.concat(chunks).toString())).toEqual(studyDocument);
    expect(errors).toEqual([]);
  });
}

test('bestätigter Import aktualisiert alle Ansichten und Forecast-Modelle gemeinsam', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/#settings');
  await page.getByLabel('Studiendaten-Datei auswählen').setInputFiles({
    name: 'test-study.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(regressionDocument)),
  });
  await expect(page.getByText('Vorschau – noch nicht übernommen')).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Studienprofil von Dein Name anzeigen' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Diese Studiendaten übernehmen' }).click();
  await expect(
    page.getByRole('button', { name: 'Studienprofil von Regression-Testperson anzeigen' }),
  ).toBeVisible();
  await page.getByRole('link', { name: 'Overview', exact: true }).click();
  await expect(
    page.locator('.stat-card').filter({ hasText: 'Aktueller Schnitt' }).locator('.stat-value'),
  ).toHaveText('1,83');
  await expect(page.getByRole('img', { name: 'Schnitt verschlechtert' })).toBeVisible();
  await expect(
    page
      .locator('.stat-card')
      .filter({ has: page.getByRole('heading', { name: 'ECTS', exact: true }) })
      .locator('.stat-value'),
  ).toHaveText('42 / 90');
  await expect(page.getByText('Deine Leistungsliste ist noch nicht vollständig')).toHaveCount(0);
  await page.getByRole('link', { name: 'Module', exact: true }).click();
  await expect(page.locator('.module-table tbody tr')).toHaveCount(12);
  await expect(
    page.getByText('JSON-Datei unter Einstellungen speichern oder importieren'),
  ).toBeVisible();
  await page.getByLabel('Nach Kategorie filtern').selectOption('freeElective');
  await expect(page.locator('.module-table tbody tr')).toHaveCount(2);
  await expect(page.locator('.module-table tbody')).toContainText('Unbenotet');
  await page.getByRole('button', { name: 'Filter zurücksetzen' }).click();
  await page.getByLabel('Nach Semester filtern').selectOption('7');
  await expect(page.locator('.module-table tbody tr')).toHaveCount(2);
  await expect(page.locator('.module-table tbody')).toContainText('18');
  await expect(page.locator('.module-table tbody')).toContainText('12');
  await page.getByRole('link', { name: 'Semester', exact: true }).click();
  await expect(page.locator('.semester-card')).toHaveCount(7);
  await expect(page.locator('.stat-card').filter({ hasText: 'Aktuelles Semester' })).toContainText(
    'von 7 geplanten Semestern',
  );
  await expect(page.getByRole('img', { name: 'Schnitt verschlechtert' })).toBeVisible();
  await page.getByRole('link', { name: 'Forecast', exact: true }).click();
  const scenario = page
    .locator('.panel')
    .filter({ has: page.getByRole('heading', { name: 'What-if-Szenario' }) });
  await expect(scenario.locator('select')).toHaveCount(4);
  await expect(scenario).toContainText('42 benotete ECTS · 6 unbenotete ECTS');
  await expect(
    page
      .locator('.stat-card')
      .filter({ has: page.getByRole('heading', { name: 'Prognose', exact: true }) })
      .locator('.stat-value'),
  ).toHaveText('1,58');
  await expect(page.getByRole('img', { name: 'Schnitt verbessert' })).toBeVisible();
  await expect(page.locator('.required-value')).toContainText('1,20');
  const comparison = page
    .locator('.panel')
    .filter({ has: page.getByRole('heading', { name: 'Modelle im Vergleich' }) });
  await expect(
    comparison
      .getByRole('row')
      .filter({ has: page.getByRole('cell', { name: 'Letzte Semester', exact: true }) }),
  ).toContainText('2,00');
  await expect(comparison.locator('tbody tr')).toHaveCount(4);
  await expect(page.getByRole('heading', { name: 'Historischer Trend', exact: true })).toHaveCount(
    0,
  );
  await expect(
    page.getByRole('heading', { name: 'Kumulierter Notenschnitt', exact: true }),
  ).toHaveCount(0);
  await expect(
    comparison.getByRole('cell', { name: 'Historischer Trend', exact: true }),
  ).toHaveCount(0);
  await expect(
    page
      .locator('.panel')
      .filter({ has: page.getByRole('heading', { name: 'Monte-Carlo-Forecast' }) }),
  ).toContainText('10.000 Simulationen');
  await page.getByLabel('Leistung für Notensensitivität').selectOption('test-project');
  const sensitivity = page
    .locator('.panel')
    .filter({ has: page.getByRole('heading', { name: 'Was bewirkt die nächste Note?' }) });
  await expect(
    sensitivity
      .getByRole('row')
      .filter({ has: page.getByRole('cell', { name: '1,00', exact: true }) }),
  ).toContainText('1,56');
  await scenario.locator('select').first().selectOption('4');
  await expect(
    page
      .locator('.stat-card')
      .filter({ has: page.getByRole('heading', { name: 'Prognose', exact: true }) })
      .locator('.stat-value'),
  ).toHaveText('1,78');
  await scenario
    .locator('tr')
    .filter({ has: page.getByRole('cell', { name: 'Testabschlussprojekt', exact: true }) })
    .locator('select')
    .selectOption('4');
  await expect(
    page
      .locator('.stat-card')
      .filter({ has: page.getByRole('heading', { name: 'Prognose', exact: true }) })
      .locator('.stat-value'),
  ).toHaveText('2,41');
  await expect(page.getByRole('img', { name: 'Schnitt verschlechtert' })).toBeVisible();
  await page.reload();
  await expect(scenario.locator('select').first()).toHaveValue('4');
  await expect(
    page.locator('.stat-card').filter({ hasText: 'Aktueller Schnitt' }).locator('.stat-value'),
  ).toHaveText('1,83');
  expect(errors).toEqual([]);
});

test('Export, bestätigter Reset und Reimport erhalten den Studienstand', async ({ page }) => {
  await page.addInitScript(
    (document) => localStorage.setItem('studyly.study-data.v1', JSON.stringify(document)),
    regressionDocument,
  );
  await page.goto('/#settings');
  await page.evaluate(() => localStorage.setItem('unrelated-test-app', 'keep'));
  const pendingDownload = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Studiendaten exportieren', exact: true }).click();
  const download = await pendingDownload;
  expect(download.suggestedFilename()).toMatch(/^study-dashboard-\d{4}-\d{2}-\d{2}\.json$/);
  const stream = await download.createReadStream();
  if (!stream) throw new Error('Backup-Download fehlt');
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  const backup = Buffer.concat(chunks);
  expect(JSON.parse(backup.toString())).toEqual(regressionDocument);
  await page.getByRole('button', { name: 'Daten zurücksetzen', exact: true }).click();
  await expect(
    page.getByRole('button', { name: 'Studienprofil von Regression-Testperson anzeigen' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Abbrechen', exact: true }).click();
  expect(
    await page.evaluate(() => JSON.parse(localStorage.getItem('studyly.study-data.v1')!)),
  ).toEqual(regressionDocument);
  await page.getByRole('button', { name: 'Daten zurücksetzen', exact: true }).click();
  await page.getByRole('button', { name: 'Ja, Daten zurücksetzen', exact: true }).click();
  await expect(
    page.getByRole('button', { name: 'Studienprofil von Dein Name anzeigen' }),
  ).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('studyly.study-data.v1'))).toBeNull();
  expect(await page.evaluate(() => localStorage.getItem('unrelated-test-app'))).toBe('keep');
  await page.getByLabel('Studiendaten-Datei auswählen').setInputFiles({
    name: download.suggestedFilename(),
    mimeType: 'application/json',
    buffer: backup,
  });
  await page.getByRole('button', { name: 'Diese Studiendaten übernehmen' }).click();
  expect(
    await page.evaluate(() => JSON.parse(localStorage.getItem('studyly.study-data.v1')!)),
  ).toEqual(regressionDocument);
});

test('weist ungültige Dateien zurück und entfernt veraltete Szenario-IDs nach einem Import', async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      'studyly.forecast.v1',
      JSON.stringify({
        version: 1,
        target: 3,
        grades: { 'example-databases': 4, 'removed-module': 2 },
      }),
    ),
  );
  await page.goto('/#settings');
  await page.getByLabel('Studiendaten-Datei auswählen').setInputFiles({
    name: 'invalid.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{'),
  });
  await expect(page.getByRole('alert')).toContainText('kein gültiges JSON');
  await expect(page.getByRole('button', { name: 'Diese Studiendaten übernehmen' })).toHaveCount(0);
  await expect(
    page.getByRole('button', { name: 'Studienprofil von Dein Name anzeigen' }),
  ).toBeVisible();
  await page.getByLabel('Studiendaten-Datei auswählen').setInputFiles({
    name: 'unknown-version.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ ...regressionDocument, version: 9 })),
  });
  await expect(page.getByRole('alert')).toContainText('Version 1');
  await page.getByLabel('Studiendaten-Datei auswählen').setInputFiles({
    name: 'valid.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(regressionDocument)),
  });
  await page.getByRole('button', { name: 'Diese Studiendaten übernehmen' }).click();
  await expect
    .poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('studyly.forecast.v1')!)))
    .toEqual({
      version: 1,
      target: 1.49,
      grades: { 'elective-one': 1.3, 'elective-two': 1.7, 'test-project': 1.3, 'test-thesis': 1.3 },
    });
});

test('zeigt bei beschädigtem Speicher Standards und erhält den alten Rohstand', async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem('studyly.study-data.v1', '{'));
  await page.goto('/#settings');
  await expect(
    page.getByRole('button', { name: 'Studienprofil von Dein Name anzeigen' }),
  ).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('studyly.study-data.v1'))).toBe('{');
  await expect(page.locator('main')).toContainText('ungültig');
});

test('alle Ansichten sind auf Desktop und mobil nutzbar und bleiben ohne externe Datenrequests', async ({
  page,
}, testInfo) => {
  const errors: string[] = [];
  const external: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('request', (request) => {
    if (!request.url().startsWith('http://127.0.0.1:4175/')) external.push(request.url());
  });
  await page.addInitScript(
    (document) => localStorage.setItem('studyly.study-data.v1', JSON.stringify(document)),
    regressionDocument,
  );
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await expect(page.getByText('Studyly ist jetzt offline verfügbar.')).toBeVisible();
  await page.getByRole('button', { name: 'Schließen', exact: true }).click();
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 });
    for (const [id, label] of [
      ['overview', 'Study Dashboard'],
      ['modules', 'Module'],
      ['semesters', 'Semester'],
      ['forecast', 'Forecast'],
      ['settings', 'Einstellungen'],
    ]) {
      if (width === 390)
        await page.getByRole('button', { name: 'Navigation öffnen', exact: true }).click();
      if (id === 'settings')
        await page.getByRole('button', { name: 'Einstellungen', exact: true }).click();
      else
        await page
          .getByRole('link', { name: id === 'overview' ? 'Overview' : label, exact: true })
          .click();
      await expect(page.getByRole('heading', { level: 1, name: label, exact: true })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
      await page.screenshot({
        path: testInfo.outputPath(`${id}-${width}.png`),
        fullPage: true,
        animations: 'disabled',
      });
    }
  }
  expect(errors).toEqual([]);
  expect(external).toEqual([]);
});
