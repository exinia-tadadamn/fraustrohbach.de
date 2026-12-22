import { test, expect } from '@playwright/test';

// Klangdrift: endlose Sci-Fi-Musik unter /klangdrift/
test.describe('Klangdrift', () => {
  test('spielt, reagiert auf Welt und Regler, bleibt schmal genug', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto('/klangdrift/');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
    await page.click('#play2');
    await expect(page.locator('#status-text')).toHaveText('Auf Sendung');
    await expect(page.locator('#ro-time')).toHaveText(/00:00:0[2-9]/, { timeout: 8000 });
    await page.click('[data-w=void]');
    await expect(page.locator('#ro-scene')).toContainText('Void');
    await page.click('#play2');
    await expect(page.locator('#status-text')).toHaveText('Standby');
    expect(errors).toEqual([]);
  });

  for (const [format, magic] of [['mp3', 0xff], ['wav', 0x52]] as const) {
    test(`exportiert eine Minute als ${format}`, async ({ page }) => {
      await page.goto('/klangdrift/');
      await page.click('#quick [data-v="1"]');
      await page.click('#ending [data-v=loop]');
      await page.click(`#format [data-v=${format}]`);
      await page.click('#go');
      await expect(page.locator('#ready')).toBeVisible({ timeout: 25_000 });
      const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#save')]);
      expect(dl.suggestedFilename()).toMatch(new RegExp(`^klangdrift-orbit-.*-1min-schleife\\.${format}$`));
      const fs = await import('fs');
      const buf = fs.readFileSync((await dl.path())!);
      expect(buf[0]).toBe(magic);
      expect(buf.length).toBeGreaterThan(2_000_000);
    });
  }
});
