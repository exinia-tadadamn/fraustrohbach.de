import { test, expect } from '@playwright/test';

// Smoke-Tests für das Niederländisch-Lernspiel unter /drakenjager/
test.describe('Drakenjager', () => {
  // Die Seite ist hinter der Admin-Sperre; für die Tests die Sperre überspringen
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      document.addEventListener('DOMContentLoaded', () => document.documentElement.classList.add('ex-ok'));
    });
    await page.route(/admin-nav\.js$/, r => r.fulfill({ contentType: 'text/javascript', body: '' }));
  });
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
  test('Karteikarte wird erst nach Aussprache und Übersetzung abgehakt', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(() => {
      localStorage.setItem('drakenjager.save.v1', JSON.stringify({ v: 1, seenIntro: true, settings: { autoplay: false } }));
      class FakeSR { onresult: any; onend: any; start() { setTimeout(() => { this.onresult({ results: [[{ transcript: 'de man' }]] }); this.onend?.(); }, 20); } stop() {} }
      (window as any).SpeechRecognition = FakeSR; (window as any).webkitSpeechRecognition = FakeSR;
    });
    await page.goto('/drakenjager/#/karten');
    await page.locator('#start').click();
    await expect(page.locator('.front .fc-word')).toHaveText('de man');
    await page.locator('#tr').fill('Mann');
    await page.locator('#tf button').click();
    await expect(page.locator('#flip')).not.toHaveClass(/won/);
    await page.locator('#mic').click();
    await expect(page.locator('#flip')).toHaveClass(/won/);
    await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('drakenjager.save.v1')!).cards?.['de man']?.box)).toBe(1);
    expect(errors).toEqual([]);
  });
  test('Lese-Lupe zeigt immer eine Übersetzung; Verben lassen sich konjugieren', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(() => localStorage.setItem('drakenjager.save.v1', JSON.stringify({ v: 1, seenIntro: true, settings: { autoplay: false } })));
    await page.goto('/drakenjager/#/lernen/a0-1');
    const ws = page.locator('#view .w');
    const n = Math.min(await ws.count(), 12);
    for (let i = 0; i < n; i++) {
      await ws.nth(i).click();
      await expect(page.locator('.lupe-de')).not.toContainText('Keine Übersetzung');
      await page.locator('.modal [data-close]').last().click();
    }
    await page.goto('/drakenjager/#/karten/verben');
    await expect(page.locator('.verb-row').first()).toBeVisible();
    await page.locator('#konj').click();
    await page.locator('#ka').fill('falsch');
    await page.locator('#kf button').click();
    await expect(page.locator('#kfb')).toContainText('Richtig wäre');
    expect(errors).toEqual([]);
  });
});
