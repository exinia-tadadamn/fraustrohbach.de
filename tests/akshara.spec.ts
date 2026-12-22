import { test, expect, Page } from '@playwright/test';

// Smoke-Tests für das Sanskrit-Lernspiel unter /akshara/
const save = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('akshara.save.v1') || '{}'));

// Zeichnet ein Zeichen mit der Maus nach den Strichdaten der App
async function draw(page: Page, sign: string) {
  await page.locator('.pad-cv').scrollIntoViewIfNeeded();
  const box = (await page.locator('.pad-cv').boundingBox())!;
  const strokes: number[][][] = await page.evaluate(async z => {
    const M = await import('/akshara/js/schrift.js' as string);
    const f = M.frame(z);
    return M.strokesOf(z).map((s: number[][]) => s.map(q => [(q[0] - f.x) / f.s, (q[1] - f.y) / f.s]));
  }, sign);
  for (const s of strokes) {
    await page.mouse.move(box.x + s[0][0] * box.width, box.y + s[0][1] * box.width);
    await page.mouse.down();
    for (const q of s) await page.mouse.move(box.x + q[0] * box.width, box.y + q[1] * box.width);
    await page.mouse.up();
  }
}

test.describe('Akshara', () => {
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
    await page.route(/admin-nav\.js$/, r => r.fulfill({ contentType: 'text/javascript', body: '' }));
    await page.goto('/akshara/');
    await page.locator('.modal [data-close]').click();
  });
  test.afterEach(() => expect(errors).toEqual([]));

  test('Lernstation, Wort-Lupe und Spielstand', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('Lipi-Nebel');
    await page.locator('.planet.open').first().click();
    await page.locator('.step .btn', { hasText: 'Start' }).first().click();
    await page.locator('.view .w').first().click();
    await expect(page.locator('.lupe-word')).toBeVisible();
    await page.locator('.modal [data-close]').click();
    await page.locator('#done').click();
    await expect.poll(async () => (await save(page)).lessons?.l1?.learn).toBe(true);
  });

  test('Zeichen nachziehen und aus dem Kopf schreiben; falsches Zeichen wird erkannt', async ({ page }) => {
    await page.goto('/akshara/#/schreiben/' + encodeURIComponent('क'));
    await page.locator('[data-ph=nachziehen]').click();
    await draw(page, 'क');
    await expect.poll(async () => (await save(page)).signs?.['क']?.m).toBe(1);
    await expect(page.locator('.tab.on')).toHaveText('Aus dem Kopf');
    await draw(page, 'म');
    await page.locator('[data-tool=check]').click();
    await expect(page.locator('.pad-msg')).toContainText('sieht eher aus wie');
    await draw(page, 'क');
    await page.locator('[data-tool=check]').click();
    await expect.poll(async () => (await save(page)).signs?.['क']?.m).toBe(2);
  });

  test('Mantra-Werkstatt setzt Endungen und Sandhi', async ({ page }) => {
    await page.goto('/akshara/#/buecher/werkstatt');
    await expect(page.locator('.mantra .m-big')).toHaveText('ॐ शिवाय नमः');
    await page.locator('[data-mu=weg]').click();
    await expect(page.locator('.mantra .m-ia')).toHaveText('duḥkhān mā śāntiṃ gamaya');
    await page.locator('#fr').fill('zAntiH');
    await expect(page.locator('.mantra .m-big')).toHaveText('शान्तिः');
    await page.locator('#m-s').click();
    await expect.poll(async () => (await save(page)).mantras?.length).toBe(1);
  });

  test('Alle Aufgaben aller Lektionen sind lösbar', async ({ page }) => {
    const bad = await page.evaluate(async () => {
      const G = await import('/akshara/js/game.js' as string), C = await import('/akshara/js/content.js' as string), out: string[] = [];
      for (const l of C.LESSONS) for (const it of [...G.trainingItems(l.id), ...G.examItems(l.id)])
        if (it.o && (!it.o.includes(it.a) || new Set(it.o).size !== it.o.length || it.o.length < 2)) out.push(it.key);
      return out;
    });
    expect(bad).toEqual([]);
  });

  test('Freies Lesen: eingefügter Text wird antippbar', async ({ page }) => {
    await page.goto('/akshara/#/buecher/frei');
    await page.locator('#tx').fill('धर्मक्षेत्रे कुरुक्षेत्रे समवेता युयुत्सवः ।');
    await page.locator('#go').click();
    await expect(page.locator('.text .w')).toHaveCount(4);
    await page.locator('.text .w').first().click();
    await expect(page.locator('.lupe-ia')).toHaveText('dharmakṣetre');
  });
});
