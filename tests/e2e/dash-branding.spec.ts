import { expect, test } from '@playwright/test';
import { createGenericTestStudyData } from '../fixtures/studyFixtures';

test('Dash zeigt den neuen Auftritt und übernimmt bestehende Studiendaten und Szenarien', async ({
  page,
  request,
}, testInfo) => {
  const original = { version: 1, ...createGenericTestStudyData() };
  await page.addInitScript((data) => {
    localStorage.setItem('studyly.study-data.v1', JSON.stringify(data));
    localStorage.setItem(
      'studyly.forecast.v1',
      JSON.stringify({ version: 1, grades: { thesis: 3.7 }, target: 2.7 }),
    );
  }, original);
  await page.goto('/#forecast');
  await expect(page).toHaveTitle('Dash · Study Dashboard');
  const brand = page.getByRole('link', { name: 'Dash – Overview', exact: true });
  await expect(brand).toBeVisible();
  await expect(brand).toHaveText('DASH');
  await expect(brand.locator('img')).toHaveAttribute('src', '/favicon.svg');
  expect(
    await brand
      .locator('img')
      .evaluate(
        (img) => (img as HTMLImageElement).complete && (img as HTMLImageElement).naturalWidth > 0,
      ),
  ).toBe(true);
  await expect(
    page.getByRole('button', { name: 'Studienprofil von Testperson anzeigen' }),
  ).toBeVisible();
  await expect(page.getByLabel('Angenommene Note für Masterarbeit')).toHaveValue('3.7');
  const manifest = await (await request.get('/manifest.webmanifest')).json();
  expect(manifest).toMatchObject({
    name: 'Dash · Study Dashboard',
    short_name: 'Dash',
    id: '/',
    start_url: '/',
    scope: '/',
  });
  const svg = await (await request.get('/favicon.svg')).text();
  expect(svg).toContain('Dash – D mit vier Dashboard-Flächen');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await expect(page.getByText('Dash ist jetzt offline verfügbar.')).toBeVisible();
  await page.getByRole('button', { name: 'Schließen', exact: true }).click();
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    if (width === 390)
      await page.getByRole('button', { name: 'Navigation öffnen', exact: true }).click();
    await expect(brand).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await page.screenshot({
      path: testInfo.outputPath(`dash-${width}.png`),
      animations: 'disabled',
    });
  }
});
