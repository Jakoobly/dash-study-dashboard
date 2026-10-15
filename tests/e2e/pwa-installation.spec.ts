import { expect, test } from '@playwright/test';

test('PWA-Angebot lässt sich schließen und aus Einstellungen ausdrücklich starten', async ({
  page,
}, testInfo) => {
  await page.addInitScript(() => {
    window.addEventListener('beforeinstallprompt', (event) => {
      if (event.isTrusted) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    });
  });
  await page.goto('/#settings');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.getByRole('button', { name: 'Schließen', exact: true }).click();
  const settings = page.getByRole('region', { name: 'App-Installation', exact: true });
  await expect(settings).toContainText('Browsermenü');
  // Nur das Browserangebot wird simuliert; der native OS-Dialog wird nicht geöffnet.
  await page.evaluate(() => {
    document.documentElement.dataset.installCalls = '0';
    window.dispatchEvent(
      Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
        prompt: async () => {
          document.documentElement.dataset.installCalls = String(
            Number(document.documentElement.dataset.installCalls) + 1,
          );
        },
        userChoice: Promise.resolve({ outcome: 'accepted' }),
      }),
    );
  });
  const popup = page.getByRole('complementary', { name: 'App-Status', exact: true });
  await expect(popup).toContainText('Studyly als App installieren');
  await expect(page.locator('html')).toHaveAttribute('data-install-calls', '0');
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(popup.getByRole('button', { name: 'Installieren', exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await page.screenshot({
      path: testInfo.outputPath(`installation-${width}.png`),
      animations: 'disabled',
    });
  }
  await popup.getByRole('button', { name: 'Später', exact: true }).click();
  await expect(popup).toHaveCount(0);
  await expect(
    settings.getByRole('button', { name: 'App installieren', exact: true }),
  ).toBeVisible();
  await settings.getByRole('button', { name: 'App installieren', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('data-install-calls', '1');
  await expect(settings.getByRole('button', { name: 'App installieren', exact: true })).toHaveCount(
    0,
  );
  await page.evaluate(() => window.dispatchEvent(new Event('appinstalled')));
  await expect(settings).toContainText('bereits als App');
});
