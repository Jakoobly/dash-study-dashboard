import { expect, test } from '@playwright/test';

test('Manifest, Icons und App-Shell stehen lokal vollständig bereit', async ({
  page,
  request,
}, testInfo) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Study Dashboard', exact: true })).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Studienprofil von Dein Name anzeigen' }),
  ).toBeVisible();
  const manifestUrl = await page.locator('link[rel="manifest"]').getAttribute('href');
  expect(manifestUrl).toBeTruthy();
  const response = await request.get(manifestUrl!);
  expect(response.ok()).toBe(true);
  const manifest = await response.json();
  expect(manifest).toMatchObject({
    short_name: 'Studyly',
    start_url: '/',
    display: 'standalone',
    theme_color: '#5A738E',
    background_color: '#F4F5F6',
  });
  for (const icon of manifest.icons) {
    const response = await request.get(icon.src);
    expect(response.ok()).toBe(true);
    const png = await response.body();
    const size = Number(icon.sizes.split('x')[0]);
    expect(png.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
    expect(png.readUInt32BE(16)).toBe(size);
    expect(png.readUInt32BE(20)).toBe(size);
  }
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await expect(page.getByText('Studyly ist jetzt offline verfügbar.')).toBeVisible();
  await page.screenshot({
    path: testInfo.outputPath('desktop.png'),
    fullPage: true,
    animations: 'disabled',
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole('heading', { name: 'Study Dashboard', exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  await page.screenshot({
    path: testInfo.outputPath('mobile.png'),
    fullPage: true,
    animations: 'disabled',
  });
});

test('startet nach dem ersten Online-Besuch offline und erhält lokale Annahmen', async ({
  page,
  context,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/#forecast');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await expect(page.getByText('Studyly ist jetzt offline verfügbar.')).toBeVisible();
  await page.getByRole('button', { name: 'Schließen', exact: true }).click();
  const grade = page.locator('.forecast-table select').first();
  await grade.selectOption('4');
  await expect
    .poll(() =>
      page.evaluate(
        () => JSON.parse(localStorage.getItem('studyly.forecast.v1')!).grades['example-databases'],
      ),
    )
    .toBe(4);
  await page.reload();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Forecast', exact: true })).toBeVisible();
  await expect(page.locator('.forecast-table select').first()).toHaveValue('4');
  await page.getByRole('button', { name: 'Einstellungen', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Einstellungen', exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});
