import { test, expect } from '@playwright/test';

// Smoke-Tests für das Niederländisch-Lernspiel unter /drakenjager/
test.describe('Drakenjager', () => {
  test('Karte lädt ohne Fehler, Lernstation und Lese-Lupe funktionieren, Spielstand wird gespeichert', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto('/drakenjager/');
    await page.locator('.modal [data-close]').click();
    await expect(page.locator('h1')).toContainText('Lese-Nebel');
    await page.locator('.planet.open').first().click();
    await expect(page.locator('h1')).toContainText('Silben-Regel');
    await page.locator('.step .btn', { hasText: 'Start' }).first().click();
    await page.locator('.concept .w').first().click();
    await expect(page.locator('.lupe-word')).toBeVisible();
    await page.locator('.modal [data-close]').click();
    await page.locator('#learn-done').click();
    await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('drakenjager.save.v1') || '{}').lessons?.['a0-1']?.learn)).toBe(true);
    expect(errors).toEqual([]);
  });

  test('Quest-Lücke gibt Punkte', async ({ page }) => {
    await page.goto('/drakenjager/#/quest/a0-1');
    await page.locator('.modal [data-close]').click();
    await page.locator('.qgap').first().locator('.qopt', { hasText: /^naam$/ }).click();
    await expect(page.locator('.qgap.solved')).toHaveCount(1);
  });
});
