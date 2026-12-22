import { test, expect, Page } from '@playwright/test';

// Smoke-Tests für das Schnurrversum unter /schreibcafe/ (ohne Konto, nur Gerätespeicher)
const auf = async (page: Page) => {
  await page.waitForLoadState();
  await page.evaluate(() => { document.documentElement.classList.add('ex-ok'); document.getElementById('ex-gate')?.remove(); });
};

test.describe('Schnurrversum', () => {
  let errors: string[];
  test.beforeEach(async ({ page, context }) => {
    errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await context.route(/firebasejs|admin-nav\.js|fonts\.g/, r => r.fulfill({ contentType: 'text/javascript', body: '' }));
    await context.addInitScript(() => localStorage.setItem('schreibcafe.uid', 'test'));
    await page.goto('/schreibcafe/');
    await auf(page);
  });
  test.afterEach(() => expect(errors).toEqual([]));

  test('Jede Bestellung hat genau 15 verschiedene Hauptwörter', async ({ page }) => {
    const schlecht = await page.evaluate(async () => {
      const P = await import('/schreibcafe/js/prompts.js' as string), out: string[] = [];
      for (const k of Object.keys(P.KATEGORIEN)) for (let i = 0; i < 150; i++) {
        const b = P.bestellen(k);
        if (b.woerter.length !== 15 || new Set(b.woerter).size !== 15 || /undefined/.test(b.prompt)) out.push(JSON.stringify(b));
      }
      return out;
    });
    expect(schlecht).toEqual([]);
    await expect(page.locator('#woerter li')).toHaveCount(15);
  });

  test('Gebeugte Wörter und Silben werden erkannt', async ({ page }) => {
    const r = await page.evaluate(async () => {
      const W = await import('/schreibcafe/js/woerter.js' as string), P = await import('/schreibcafe/js/prompts.js' as string);
      return [[...W.benutzt(['Hand', 'Katze', 'Mut', 'Haus'], 'Die Hände der Katzen, sagt Mutter.')], P.silben('Eine Katze schnurrt im All')];
    });
    expect(r).toEqual([['Hand', 'Katze'], 7]);
  });

  test('Schreiben, speichern, neu laden, Baum in eigenem Fenster', async ({ page, context }) => {
    await page.locator('[data-kat=gedicht]').click();
    await page.locator('#titel').fill('Orbit');
    await page.locator('[data-wort]').first().click();
    await expect(page.locator('.woerter .da')).not.toHaveCount(0);
    for (const t of ['nacht', 'mond']) { await page.locator('#tag').fill(t); await page.keyboard.press('Enter'); }
    await expect(page.locator('#pfad')).toContainText('Gedicht › nacht › mond');
    await page.reload();
    await auf(page);
    await expect(page.locator('#titel')).toHaveValue('Orbit');
    expect(await page.locator('#text').evaluate(e => getComputedStyle(e).fontFamily)).toMatch(/^"American Typewriter"/);

    const [baum] = await Promise.all([context.waitForEvent('page'), page.locator('#baum-auf').click()]);
    await auf(baum);
    await expect(baum.locator('[data-k="/gedicht/nacht/mond"]')).toBeVisible();
    await baum.locator('.blatt').click();
    await expect(baum.locator('#lese h2')).toHaveText('Orbit');

    await page.locator('#weg').click();
    await page.locator('#weg').click();
    await expect(baum.locator('.blatt')).toHaveCount(0);
    await page.locator('#toast button').click();
    await expect(baum.locator('.blatt')).toHaveCount(1);
  });

  test('Vier Katzen geben Tipps', async ({ page }) => {
    await expect(page.locator('.katze svg')).toHaveCount(4);
    for (let i = 0; i < 4; i++) {
      await page.locator(`[data-katze="${i}"]`).click();
      await expect(page.locator('.blase h3')).not.toBeEmpty();
      await page.keyboard.press('Escape');
    }
  });
});
