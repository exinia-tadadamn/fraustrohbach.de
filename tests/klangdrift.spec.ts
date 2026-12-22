import { test, expect } from '@playwright/test';

// Klangdrift: endlose Sci-Fi-Musik unter /klangdrift/
test.describe('Klangdrift', () => {
  test.setTimeout(60_000);
  test('spielt, reagiert auf Welt und Regler, bleibt schmal genug', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto('/klangdrift/');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
    await page.click('#play2');
    await expect(page.locator('#status-text')).toHaveText('Auf Sendung');
    await expect(page.locator('#ro-time')).toHaveText(/00:00:0[2-9]/, { timeout: 8000 });
    await page.click('[data-w=urzeit]');
    await expect(page.locator('#ro-scene')).toContainText('Urzeit');
    await page.click('#play2');
    await expect(page.locator('#status-text')).toHaveText('Standby');
    expect(errors).toEqual([]);
  });

  test('Schiffskommandos und gesperrter Bildschirm', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto('/klangdrift/');
    for (const b of await page.locator('#fx button').all()) await b.click();
    await page.click('#lock');
    await page.click('#play2');
    await expect(page.locator('#lock-text')).toHaveText(/Bereit/, { timeout: 28_000 });
    // die Musik läuft jetzt im <audio>-Element, das auch bei gesperrtem Bildschirm weiterspielt
    const at = () => page.evaluate(() => { const a = document.querySelector('#bg') as HTMLAudioElement; return a.paused ? -1 : a.currentTime; });
    await expect.poll(at).toBeGreaterThan(1);
    expect(await page.evaluate(() => (document.querySelector('#bg') as HTMLAudioElement).duration)).toBeGreaterThan(140);
    // ein Regler holt sie sofort zurück ins Live-Spiel
    await page.locator('#m-bell').fill('10');
    await expect(page.locator('#lock-text')).toHaveText(/vorbereitet/);
    await page.click('#play2');
    await expect.poll(at).toBe(-1);
    expect(errors).toEqual([]);
  });

  test('gemerkte Stücke aus früheren Welten bleiben spielbar', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('klangdrift.v1', JSON.stringify({ S: { scene: 'orbit', seed: 'ALT234' }, log: [{ scene: 'gefecht', seed: 'ALT567', energy: 0.7, bpm: 70, bright: 0.4, room: 0.6, mix: { pad: 0.8 } }] })));
    await page.goto('/klangdrift/');
    await expect(page.locator('[data-w=zeit]')).toHaveAttribute('aria-checked', 'true');
    await page.click('#log .go');
    await expect(page.locator('#ro-scene')).toHaveText('Raumgefecht // ALT567');
    await expect(page.locator('#status-text')).toHaveText('Auf Sendung');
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
      expect(dl.suggestedFilename()).toMatch(new RegExp(`^klangdrift-zeitmaschine-.*-1min-schleife\\.${format}$`));
      const fs = await import('fs');
      const buf = fs.readFileSync((await dl.path())!);
      expect(buf[0]).toBe(magic);
      expect(buf.length).toBeGreaterThan(2_000_000);
    });
  }
});
