import { expect, test } from '@playwright/test';
import { createGenericTestStudyData } from '../fixtures/studyFixtures';

for (const width of [1440, 390]) {
  test(`Begrüßung, Navigation und erneutes Öffnen bei ${width}px`, async ({ page }, testInfo) => {
    const data = { version: 1, ...createGenericTestStudyData() };
    data.studyConfig.studentName = 'Testperson mit einem besonders langen Anzeigenamen';
    await page.addInitScript((data) => {
      localStorage.setItem('studyly.study-data.v1', JSON.stringify(data));
    }, data);
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const close = page.getByRole('button', { name: 'Begrüßung schließen' });
    await expect(close).toBeVisible();
    await expect(
      page.getByText(`Hallo ${data.studyConfig.studentName}, willkommen zurück!`),
    ).toBeVisible();
    const bounds = await close.boundingBox();
    expect(bounds).not.toBeNull();
    expect(bounds!.x).toBeGreaterThanOrEqual(0);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width);
    await page.screenshot({ path: testInfo.outputPath(`welcome-${width}.png`) });
    await close.focus();
    await page.keyboard.press('Enter');
    await expect(close).toHaveCount(0);
    if (width === 390) await page.getByRole('button', { name: 'Navigation öffnen' }).click();
    await page.getByRole('link', { name: 'Module', exact: true }).click();
    await expect(page).toHaveURL(/#modules$/);
    await expect(close).toHaveCount(0);
    await page.reload();
    await expect(close).toBeVisible();
    await expect(close).toHaveCount(0, { timeout: 7000 });
  });
}
