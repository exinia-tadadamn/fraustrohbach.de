import { test, expect, Page } from '@playwright/test';

// Smoke-Tests für den Zeichenkurs unter /skizzonaut/ (ohne Konto, nur lokal)
const stand = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('skizzonaut.v1') || '{}'));
const FOTO = 'fraustrohbach.de/skizzonaut/muster/s1.jpg';

test.describe('Skizzonaut', () => {
  let errors: string[];
  test.beforeEach(async ({ page }) => {
    errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(() => {
      document.addEventListener('DOMContentLoaded', () => {
        document.documentElement.classList.add('ex-ok');
        document.getElementById('ex-gate')?.remove();
      });
    });
    await page.route(/gstatic\.com\/firebasejs|admin-nav\.js$/, r => r.fulfill({ contentType: 'text/javascript', body: '' }));
    await page.goto('/skizzonaut/');
  });
  test.afterEach(() => expect(errors).toEqual([]));

  test('Alle Ansichten öffnen sich', async ({ page }) => {
    await expect(page.locator('.karte .planet')).toHaveCount(12);
    for (let n = 1; n <= 12; n++) {
      await page.goto(`/skizzonaut/#sektor-${n}`);
      await expect(page.locator('h1')).toContainText(`${n}. `);
      for (let i = 0; i < 6; i++) await page.locator('#vor').click();
      for (const k of ['1', '2', '3', 'boss', 'mal']) {
        await page.goto(`/skizzonaut/#mission-${n}-${k}`);
        await expect(page.locator('#abgabe')).toBeVisible();
      }
    }
    for (const u of ['gerade', 'kreis', 'ellipse', 'echo', 'geist', 'flucht', 'teilen', 'grau', 'farbe', 'blitz']) {
      await page.goto(`/skizzonaut/#labor-${u}`);
      await expect(page.locator('.zurueck')).toBeVisible();
    }
    for (const u of ['frei', 'galerie', 'katze', 'unsinn']) { await page.goto(`/skizzonaut/#${u}`); await expect(page.locator('h1').first()).toBeVisible(); }
  });

  test('Starten, Bild abgeben, bleibt nach Neuladen, löschen', async ({ page }) => {
    await page.locator('#los').click();
    await expect(page.locator('h1')).toHaveText('Eine Katze steuert ein Raumschiff');
    await page.goto('/skizzonaut/#mission-1-1');
    await page.setInputFiles('#foto', FOTO);
    await expect(page.locator('#vorschau img')).toBeVisible();
    for (let i = 0; i < 3; i++) await page.locator(`.frage:nth-of-type(${i + 1}) label`).nth(2).click();
    await page.fill('#notiz', '<b>Test</b>');
    await page.locator('#ab').click();
    await expect(page.locator('#dlg .bildplatz img')).toBeVisible();
    await expect(page.locator('#dlg .checks li')).toHaveCount(3);
    let s = await stand(page);
    expect(s.fertig['1-1']).toBeTruthy();
    expect(s.verdient).toBe(75);
    await page.goto('/skizzonaut/#galerie'); await page.reload();
    await expect(page.locator('.kachel img')).toBeVisible();
    await page.locator('.kachel').click();
    await expect(page.locator('#dn')).toHaveValue('<b>Test</b>');
    await page.locator('#weg').click(); await page.locator('#weg').click();
    await expect(page.locator('.kachel')).toHaveCount(0);
  });

  test('Bossbild öffnet den nächsten Sektor, Datei ohne Bild wird abgelehnt', async ({ page }) => {
    await page.goto('/skizzonaut/#mission-1-boss');
    await page.setInputFiles('#foto', { name: 'x.heic', mimeType: 'image/heic', buffer: Buffer.from('kein bild') });
    await expect(page.locator('#meldung')).toContainText('nicht öffnen');
    await expect(page.locator('#ab')).toBeDisabled();
    await page.setInputFiles('#foto', FOTO);
    await page.locator('#ab').click();
    await expect(page.locator('#dlg')).toBeVisible();
    await page.goto('/skizzonaut/#sektor-2');
    await expect(page.locator('#frei')).toHaveCount(0);
    await page.goto('/skizzonaut/#sektor-3');
    await expect(page.locator('#frei')).toBeVisible();
  });

  test('Labor misst: genauer Strich gewinnt gegen schiefen', async ({ page }) => {
    const werte = await page.evaluate(async () => {
      const { UEBUNGEN: U } = await import('/skizzonaut/js/labor.js' as string);
      const kreis = (r: number, q = 1) => Array.from({ length: 80 }, (_, i) => [300 + Math.cos(i * .08) * r, 200 + Math.sin(i * .08) * r * q]);
      const l = { a: [100, 100], b: [500, 300] }, k = { x: 300, y: 200, r: 100 }, e = U.echo.neu(), g = U.geist.neu();
      const li = (dy: number) => Array.from({ length: 30 }, (_, i) => [100 + 400 * i / 29, 100 + 200 * i / 29 + Math.sin(i / 29 * Math.PI) * dy]);
      return {
        gut: [U.gerade.werte(li(1), l).p, U.kreis.werte(kreis(101), k).p, U.echo.werte(e.ziel, e).p, U.geist.werte(g.k, g).p, U.flucht.werte([[100, 100], [200, 150]], { a: [100, 100], v: [500, 300] }).p, U.teilen.werte([[300, 200]], { ...l, f: .5 }).p],
        schlecht: [U.gerade.werte(li(40), l).p, U.kreis.werte(kreis(100, .6), k).p, U.echo.werte(e.vor[0], e).p, U.geist.werte(g.k.map(([x, y]: number[]) => [x, y + 60]), g).p, U.flucht.werte([[100, 100], [200, 180]], { a: [100, 100], v: [500, 300] }).p, U.teilen.werte([[200, 150]], { ...l, f: .5 }).p]
      };
    });
    werte.gut.forEach(p => expect(p).toBeGreaterThan(85));
    werte.schlecht.forEach(p => expect(p).toBeLessThan(50));
  });

  test('Eine ganze Laborrunde wird gespeichert', async ({ page }) => {
    await page.goto('/skizzonaut/#labor-gerade');
    const b = (await page.locator('#cv').boundingBox())!;
    for (let i = 0; i < 6; i++) {
      await page.mouse.move(b.x + 40, b.y + 40); await page.mouse.down();
      await page.mouse.move(b.x + 200, b.y + 120, { steps: 8 }); await page.mouse.up();
      await expect(page.locator('#lp')).not.toBeEmpty();
      if (i < 5) await page.locator('#lnext').click();
    }
    expect((await stand(page)).labor.gerade).toHaveLength(1);
  });
});
