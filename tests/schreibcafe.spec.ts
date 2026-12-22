import { test, expect, Page } from '@playwright/test';

// Smoke-Tests für das Café Katzmos unter /schreibcafe/ (ohne Konto, nur Gerätespeicher)
const auf = async (page: Page) => {
  await page.waitForLoadState();
  await page.evaluate(() => { document.documentElement.classList.add('ex-ok'); document.getElementById('ex-gate')?.remove(); });
};

test.describe('Café Katzmos', () => {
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

  test('Schreiben, speichern, neu laden, Baum als Ansicht der Seite', async ({ page, context }) => {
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

    await page.locator('[data-nav=baum]').click();
    expect(context.pages()).toHaveLength(1);
    await expect(page.locator('[data-nav=baum]')).toHaveAttribute('aria-current', 'page');
    await expect(page.locator('[data-k="/gedicht/nacht/mond"]')).toBeVisible();
    await page.locator('.blatt').click();
    await expect(page.locator('#lese h2')).toHaveText('Orbit');
    // Direkt geöffnet, während die Anmeldesperre noch davor liegt: Der Baum muss trotzdem im Bild sein
    await page.reload();
    await auf(page);
    await page.waitForTimeout(300);
    const feld = (await page.locator('.baumfeld').boundingBox())!, stern = (await page.locator('.blatt').boundingBox())!;
    expect(stern.x > feld.x && stern.y > feld.y && stern.x + stern.width < feld.x + feld.width).toBe(true);
    await page.locator('.blatt').click();
    await page.locator('#lese a').click();
    await expect(page.locator('#titel')).toHaveValue('Orbit');

    await page.locator('#weg').click();
    await page.locator('#weg').click();
    await page.locator('[data-nav=baum]').click();
    await expect(page.locator('.knoten')).toHaveCount(3);
    await expect(page.locator('.blatt')).toHaveCount(0);
    await page.goBack();
    await page.locator('#toast button').click();
    await page.locator('[data-nav=baum]').click();
    await expect(page.locator('.blatt')).toHaveCount(1);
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

test.describe('Rechtschreibung', () => {
  test('Deutsch, Englisch, Niederländisch: markieren, ersetzen, lernen', async ({ page, context }) => {
    await context.route(/firebasejs|admin-nav\.js|fonts\.g/, r => r.fulfill({ contentType: 'text/javascript', body: '' }));
    await context.addInitScript(() => localStorage.setItem('schreibcafe.uid', 'test'));
    await page.goto('/schreibcafe/');
    await auf(page);
    const text = page.locator('#text'), marken = page.locator('.marken mark');

    await text.fill('Der Schmeterling trinkt Mondlicht, wie geht’s?');
    await expect(marken).toHaveText(['Schmeterling']);
    await page.locator('#fehler').click();
    // Vorschläge stehen direkt unter dem Wort
    await expect.poll(async () => {
      const wort = await marken.first().boundingBox(), menue = await page.locator('.korrektur').boundingBox();
      return wort && menue ? Math.abs(menue.y - wort.y - wort.height) : 999;
    }).toBeLessThan(20);
    await page.locator('.vorschlaege button', { hasText: /^Schmetterling$/ }).click();
    await expect(text).toHaveValue('Der Schmetterling trinkt Mondlicht, wie geht’s?');
    await expect(marken).toHaveCount(0);

    await text.fill('Katzmos schnurrt.');
    await expect(marken).toHaveText(['Katzmos']);
    await page.locator('#fehler').click();
    await page.locator('.mehr button').first().click();
    await expect(marken).toHaveCount(0);

    await page.locator('#sprache').selectOption('en');
    await text.fill('I don’t recieve the colour or color of moonlight.');
    await expect(marken).toHaveText(['recieve']);

    await page.locator('#sprache').selectOption('nl');
    await text.fill('Het is gezelig in zo’n kattencafé.');
    await expect(marken).toHaveText(['gezelig']);

    await page.locator('#sprache').selectOption('alle');
    await text.fill('Die Katze says goedemorgen, xqzt nochmal.');
    await expect(marken).toHaveText(['xqzt']);
    await page.reload();
    await auf(page);
    await expect(page.locator('#sprache')).toHaveValue('alle');

    await page.locator('#sprache').selectOption('aus');
    await expect(marken).toHaveCount(0);
  });

  test('Das deutsche Wörterbuch kennt fast alle Hauptwörter der App', async ({ page }) => {
    await page.goto('/schreibcafe/');
    const falsch = await page.evaluate(async () => {
      const W = await import('/schreibcafe/js/woerter.js' as string);
      const w = new Worker('/schreibcafe/js/spell-worker.js', { type: 'module' });
      return new Promise(ok => { w.onmessage = e => ok(e.data); w.postMessage({ nr: 1, art: 'pruefen', sprachen: ['de'], woerter: Object.values(W.FELDER).flat() }); });
    }) as { antwort: string[]; fehler?: string };
    expect(falsch.fehler).toBeUndefined();
    console.log('unbekannt:', falsch.antwort.join(' '));
    expect(falsch.antwort.length).toBeLessThan(12);
  });
});

test.describe('Artikel', () => {
  test('Falsche, fehlende und überflüssige Artikel: markieren, erklären, ausbessern', async ({ page, context }) => {
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(e.message));
    await context.route(/firebasejs|admin-nav\.js|fonts\.g/, r => r.fulfill({ contentType: 'text/javascript', body: '' }));
    await context.addInitScript(() => localStorage.setItem('schreibcafe.uid', 'test'));
    await page.goto('/schreibcafe/');
    await auf(page);
    const text = page.locator('#text'), falsch = page.locator('mark.falsch'), fehlt = page.locator('mark.fehlt'), zuviel = page.locator('mark.zuviel');

    await text.fill('Das Mond scheint auf der Dach. Katze schläft. Das Berlin ist groß. ');
    await expect(falsch).toHaveText(['Das', 'der']);
    await expect(fehlt).toHaveText(['Katze']);
    await expect(zuviel).toHaveText(['Das']);
    await expect(page.locator('#artikel')).toHaveText('4 Hinweise zur Grammatik');
    await page.locator('#artikel').click();
    await expect(page.locator('.korrektur.artikel')).toBeVisible();
    await page.keyboard.press('Escape');
    const oeffne = async (stelle: number) => { await text.evaluate((t: HTMLTextAreaElement, n) => { t.focus(); t.setSelectionRange(n, n); t.click(); }, stelle); };
    await oeffne(1);
    await expect(page.locator('.korrektur p')).toContainText('„Mond“ ist männlich: der Mond');
    await page.locator('.vorschlaege button').first().click();
    await expect(text).toHaveValue(/^Der Mond scheint auf der Dach/);
    await oeffne(22);
    await page.locator('.vorschlaege button', { hasText: 'dem' }).click();
    await oeffne(33);
    await expect(page.locator('.korrektur p')).toContainText('fehlt vielleicht ein Artikel');
    await page.locator('.vorschlaege button').first().click();
    await oeffne(52);
    await page.locator('.vorschlaege button', { hasText: 'ohne Artikel' }).click();
    await expect(text).toHaveValue('Der Mond scheint auf dem Dach. Die Katze schläft. Berlin ist groß. ');
    await expect(page.locator('#artikel')).toHaveText('Keine Grammatikhinweise');

    // Dichterische Freiheit: „Passt so“ gilt auch nach dem Neuladen, und die Prüfung lässt sich abschalten
    await text.fill('Katze schläft. Der Mond. ');
    await oeffne(2);
    await page.locator('.mehr button').click();
    await expect(fehlt).toHaveCount(0);
    await page.reload();
    await auf(page);
    await expect(page.locator('#artikel')).toHaveText('Keine Grammatikhinweise');
    await text.fill('Das Mond scheint. ');
    await expect(falsch).toHaveCount(1);
    await page.locator('#artikelschalter').click();
    await expect(falsch).toHaveCount(0);
    await page.locator('#artikelschalter').click();
    await expect(falsch).toHaveCount(1);
    await page.locator('#sprache').selectOption('en');
    await expect(page.locator('#artikelschalter')).toBeHidden();
    expect(errors).toEqual([]);
  });
});

test.describe('Grammatik', () => {
  test('Endungen, Verbformen und Wortstellung: markieren, erklären, ausbessern', async ({ page, context }) => {
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(e.message));
    await context.route(/firebasejs|admin-nav\.js|fonts\.g/, r => r.fulfill({ contentType: 'text/javascript', body: '' }));
    await context.addInitScript(() => localStorage.setItem('schreibcafe.uid', 'test'));
    await page.goto('/schreibcafe/');
    await auf(page);
    const text = page.locator('#text'), knopf = page.locator('#artikel');
    await text.fill('Heute ich gehe ins Kino. Die kleine Katzen schlafen. Du geht nach Hause. Ich bleibe hier, weil ich bin müde. ');
    await expect(page.locator('mark.stellung')).toHaveText(['ich gehe', 'bin']);
    await expect(page.locator('mark.endung')).toHaveText(['kleine']);
    await expect(page.locator('mark.form')).toHaveText(['geht']);
    for (const [stelle, erklaerung] of [['ich gehe', 'zweiter Stelle'], ['kleine', 'Endung'], ['geht', 'passt nicht zu „Du“'], ['bin', 'Verb am Ende']]) {
      await text.evaluate((t: HTMLTextAreaElement, s) => { const n = t.value.indexOf(s) + 1; t.focus(); t.setSelectionRange(n, n); t.click(); }, stelle);
      await expect(page.locator('.korrektur p')).toContainText(erklaerung);
      await page.locator('.vorschlaege button').first().click();
    }
    await expect(text).toHaveValue('Heute gehe ich ins Kino. Die kleinen Katzen schlafen. Du gehst nach Hause. Ich bleibe hier, weil ich müde bin. ');
    await expect(knopf).toHaveText('Keine Grammatikhinweise');
    expect(errors).toEqual([]);
  });
});

test.describe('Wörter: Synonyme und Reime', () => {
  test('Zwanzig Synonyme mit deutscher Erklärung, Reime in drei Sprachen', async ({ page, context }) => {
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(e.message));
    await context.route(/firebasejs|admin-nav\.js|fonts\.g/, r => r.fulfill({ contentType: 'text/javascript', body: '' }));
    await context.addInitScript(() => localStorage.setItem('schreibcafe.uid', 'test'));
    await page.goto('/schreibcafe/');
    await auf(page);
    await page.locator('[data-nav=woerter]').click();
    await expect(page.locator('[data-nav=woerter]')).toHaveAttribute('aria-current', 'page');
    await expect(page.locator('#fund .vorschlag')).toHaveCount(15);
    await page.locator('#suchwort').fill('Träume');
    await page.keyboard.press('Enter');
    await expect(page.locator('#fund li')).toHaveCount(20);
    await expect(page.locator('#fund')).toContainText('Grundform von „Träume“');
    await expect(page.locator('#fund li', { hasText: 'Sehnsucht' }).first()).toContainText('Bedeutet:');
    for (const t of await page.locator('#fund li p').allTextContents()) expect(t.length).toBeGreaterThan(10);
    await page.locator('#mehr').click();
    expect(await page.locator('#fund li').count()).toBeGreaterThan(20);

    for (const [lang, wort, syn, reim] of [['de', 'Licht', 'Schein', 'Gesicht'], ['en', 'light', 'brightness', 'night'], ['nl', 'mooi', 'fraai', 'gooi']]) {
      await page.goto(`/schreibcafe/#/woerter/synonyme/${lang}/${wort}`);
      await expect(page.locator(`[data-kopie="${syn}"]`)).toBeVisible();
      await page.locator('[data-suchart=reime]').click();
      await expect(page.locator('#fund h3').first()).toHaveText('Reine Reime');
      await expect(page.locator('.sinn').first().locator(`[data-kopie="${reim}"]`)).toBeVisible();
    }
    await page.goto('/schreibcafe/#/woerter/synonyme/de/xqzvw');
    await expect(page.locator('#fund .leer')).toContainText('kein Synonym');
    await page.goBack();
    await expect(page.locator('#suchwort')).toHaveValue('mooi');
    expect(errors).toEqual([]);
  });
});
