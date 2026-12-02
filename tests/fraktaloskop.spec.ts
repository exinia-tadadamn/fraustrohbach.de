/**
 * Fraktaloskop — End-to-End Tests
 */
import { test, expect, type Page } from '@playwright/test';

const URL = '/fraktaloskop/';

// Anteil heller Pixel im Bild (rendert das Fraktal wirklich?)
async function litFraction(page: Page): Promise<number> {
  return page.locator('#img').evaluate((c: HTMLCanvasElement) => {
    const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
    let lit = 0;
    for (let i = 0; i < d.length; i += 16) if (d[i] + d[i + 1] + d[i + 2] > 90) lit++;
    return lit / (d.length / 16);
  });
}

async function stubAuth(page: Page, signedIn: boolean) {
  const user = signedIn ? "{ displayName: 'Testerin' }" : 'null';
  await page.route(/firebase-auth-compat\.js/, (r) => r.fulfill({
    contentType: 'text/javascript',
    body: `firebase.auth = () => ({ onAuthStateChanged: (cb) => setTimeout(() => cb(${user}), 20) });`,
  }));
}

test.describe('Fraktaloskop', () => {
  test('lädt, zeigt Bausteine und rendert ein Fraktal', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await stubAuth(page, false);
    await page.goto(URL);
    await expect(page.locator('[data-frame-card]')).toBeVisible();
    await expect.poll(() => litFraction(page), { timeout: 10_000 }).toBeGreaterThan(0.02);
    expect(errors).toEqual([]);
  });

  test('Vorlage laden, Rahmen hinzufügen, Rückgängig', async ({ page }) => {
    await stubAuth(page, false);
    await page.goto(URL);
    await page.click('[data-tab="start"]');
    await page.click('[data-act="template"][data-id="fern"]');
    await expect(page.locator('[data-act="select"]')).toHaveCount(3); // 4 Rahmen, einer aufgeklappt
    await page.click('[data-act="addframe"]');
    await expect(page.locator('[data-act="select"]')).toHaveCount(4);
    await page.click('#btn-undo');
    await expect(page.locator('[data-act="select"]')).toHaveCount(3);
  });

  test('Baustein hinzufügen über die Auswahl', async ({ page }) => {
    await stubAuth(page, false);
    await page.goto(URL);
    const before = await page.locator('[data-frame-card] [data-act="rmvar"]').count();
    await page.click('[data-act="addvar"]');
    await page.locator('[data-act="pickvar"]').first().click();
    await expect(page.locator('[data-frame-card] [data-act="rmvar"]')).toHaveCount(before + 1);
  });

  test('Teilen-Link stellt das Rezept wieder her', async ({ page, context }) => {
    await stubAuth(page, false);
    await page.goto(URL);
    await page.click('[data-tab="whole"]');
    await page.fill('[data-k="name"]', 'Linktest');
    await page.locator('[data-k="name"]').blur();
    await page.waitForTimeout(400);
    const url = page.url();
    expect(url).toContain('#r=');
    const p2 = await context.newPage();
    await stubAuth(p2, false);
    await p2.goto(url);
    await p2.click('[data-tab="whole"]');
    await expect(p2.locator('[data-k="name"]')).toHaveValue('Linktest');
  });

  test('Export-Knopf ist nur für angemeldete Nutzer sichtbar', async ({ page }) => {
    await stubAuth(page, false);
    await page.goto(URL);
    await expect(page.locator('[data-frame-card]')).toBeVisible();
    await expect(page.locator('#btn-export')).toBeHidden();
    await expect(page.locator('#auth-area a[href*="auth-terminal"]')).toBeVisible();
  });

  test('Angemeldet: Export liefert eine PNG-Datei', async ({ page }) => {
    test.setTimeout(120_000);
    await stubAuth(page, true);
    await page.goto(URL);
    await expect(page.locator('#btn-export')).toBeVisible();
    await page.click('#btn-export');
    await page.click('[data-fmt="hd"]');
    await page.click('[data-q="draft"]');
    const [dl] = await Promise.all([
      page.waitForEvent('download', { timeout: 110_000 }),
      page.click('#exp-start'),
    ]);
    expect(dl.suggestedFilename()).toMatch(/^fraktaloskop-.*-1920x1080\.png$/);
  });

  test('Video-Tab nur für angemeldete Nutzer', async ({ page }) => {
    await stubAuth(page, false);
    await page.goto(URL);
    await expect(page.locator('[data-frame-card]')).toBeVisible();
    await expect(page.locator('#tab-video')).toBeHidden();
  });

  test('Angemeldet: Video aus Momenten, Zoom-Reise und Farbfluss', async ({ page }) => {
    test.setTimeout(180_000);
    await stubAuth(page, true);
    await page.goto(URL);
    await page.click('#tab-video');
    await page.click('[data-vact="add"]');
    await page.click('#btn-zoom-in');
    await page.click('[data-vact="add"]');
    await expect(page.locator('[data-vact="del"]')).toHaveCount(2);
    await page.locator('[data-k="a.cycles"]').evaluate((el: HTMLInputElement) => { el.value = '1'; el.dispatchEvent(new Event('input', { bubbles: true })); });
    await page.locator('[data-k="a.duration"]').evaluate((el: HTMLInputElement) => { el.value = '2'; el.dispatchEvent(new Event('input', { bubbles: true })); });
    await page.click('[data-vfmt="hd720"]');
    await page.click('[data-vq="draft"]');
    const [dl] = await Promise.all([
      page.waitForEvent('download', { timeout: 170_000 }),
      page.click('[data-vact="render"]'),
    ]);
    expect(dl.suggestedFilename()).toMatch(/^fraktaloskop-.*-1280x720-30fps\.(mp4|webm)$/);
  });

  test('Eintrag im More-Menü der Startseite', async ({ page }) => {
    await page.goto('/index.html');
    await expect(page.locator('a[href="fraktaloskop/"]').first()).toHaveText(/Fractaloscope/);
  });
});
