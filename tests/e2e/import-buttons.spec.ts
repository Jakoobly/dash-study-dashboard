import { expect, test } from '@playwright/test';
import { createGenericTestStudyData } from '../fixtures/studyFixtures';

test('Import verwendet die Backup-Buttons und öffnet die Dateiauswahl per Tastatur', async ({
  page,
}, testInfo) => {
  const studyDocument = { version: 1, ...createGenericTestStudyData() };
  await page.goto('/#settings');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await expect(page.getByText('Studyly ist jetzt offline verfügbar.')).toBeVisible();
  await page.getByRole('button', { name: 'Schließen', exact: true }).click();
  const importSection = page.getByRole('region', { name: 'Studiendaten importieren', exact: true });
  const choose = importSection.getByRole('button', { name: 'JSON-Datei auswählen', exact: true });
  const backup = page.getByRole('button', { name: 'Studiendaten exportieren', exact: true });
  const input = page.getByLabel('Studiendaten-Datei auswählen');
  const fileName = `${'synthetisches-backup-'.repeat(8)}.json`;
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    await expect(input).toBeHidden();
    await expect(importSection.getByRole('button')).toHaveCount(1);
    const style = (element: HTMLElement | SVGElement) => {
      const css = getComputedStyle(element);
      return {
        background: css.backgroundColor,
        border: css.border,
        radius: css.borderRadius,
        padding: css.padding,
        fontSize: css.fontSize,
        color: css.color,
      };
    };
    expect(await choose.evaluate(style)).toEqual(await backup.evaluate(style));
    await page.screenshot({
      path: testInfo.outputPath(`import-buttons-${width}.png`),
      fullPage: true,
      animations: 'disabled',
    });
    const fileChooser = page.waitForEvent('filechooser');
    await choose.focus();
    await expect(choose).toBeFocused();
    await page.keyboard.press(width === 1440 ? 'Enter' : 'Space');
    await (
      await fileChooser
    ).setFiles({
      name: fileName,
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(studyDocument)),
    });
    await expect(importSection).toContainText(`Ausgewählte Datei: ${fileName}`);
    await expect(importSection).toContainText('Vorschau – noch nicht übernommen');
    expect(await page.evaluate(() => localStorage.getItem('studyly.study-data.v1'))).toBeNull();
    for (const name of ['Diese Studiendaten übernehmen', 'Abbrechen']) {
      const action = importSection.getByRole('button', { name, exact: true });
      await expect(action).toHaveAttribute('type', 'button');
      expect(await action.evaluate(style)).toEqual(await backup.evaluate(style));
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await page.screenshot({
      path: testInfo.outputPath(`import-preview-${width}.png`),
      fullPage: true,
      animations: 'disabled',
    });
    await importSection.getByRole('button', { name: 'Abbrechen', exact: true }).click();
    await expect(importSection).not.toContainText('Ausgewählte Datei:');
    await expect(importSection).not.toContainText('Vorschau –');
  }
});
