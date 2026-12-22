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
    for (let n = 1; n <= 3; n++) { // jedes Zeichen wird mehrmals nachgezogen
      await expect(page.locator('.tab.on')).toHaveText(`Nachziehen ${n}/3`);
      await draw(page, 'क');
      await expect.poll(async () => (await save(page)).signs?.['क']?.n).toBe(n);
    }
    await expect(page.locator('.tab.on')).toHaveText('Aus dem Kopf 1/3');
    await draw(page, 'म');
    await page.locator('[data-tool=check]').click();
    await expect(page.locator('.pad-msg')).toContainText('sieht eher aus wie');
    await draw(page, 'क');
    await page.locator('[data-tool=check]').click();
    await expect.poll(async () => (await save(page)).signs?.['क']?.m).toBe(3);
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

  test('Mit Stift wird der Handballen ignoriert', async ({ page }) => {
    await page.goto('/akshara/#/schreiben/' + encodeURIComponent('क'));
    await page.locator('[data-ph=kopf]').click();
    const r = await page.evaluate(async () => {
      const cv = document.querySelector('.pad-cv')!, b = cv.getBoundingClientRect();
      const ev = (el: Element, n: string, type: string, id: number, x: number, y: number) =>
        el.dispatchEvent(new PointerEvent(n, { bubbles: true, cancelable: true, pointerType: type, pointerId: id, clientX: b.left + x, clientY: b.top + y }));
      const ink = () => { const c = cv as HTMLCanvasElement, d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 90 && d[i + 2] > 220 && d[i + 3] > 200) n++; return n; };
      const line = (type: string, id: number, y: number) => { ev(cv, 'pointerdown', type, id, 60, y); for (let x = 60; x < 200; x += 10) ev(cv, 'pointermove', type, id, x, y); ev(cv, 'pointerup', type, id, 200, y); };
      const none = ink();
      line('touch', 11, 40); const finger = ink();               // ohne Stift schreibt der Finger
      (document.querySelector('[data-tool=clear]') as HTMLElement).click();
      ev(cv, 'pointerdown', 'touch', 12, 200, 250);              // Ballen liegt schon auf …
      line('pen', 13, 100); const pen = ink();                   // … und der Stift schreibt trotzdem
      ev(cv, 'pointerup', 'touch', 12, 200, 250);
      line('touch', 14, 180); const palm = ink();                // weitere Berührung hinterlässt nichts
      const btn = document.querySelector('[data-tool=clear]') as HTMLElement; // Ballen auf dem Knopf „Leeren“
      ev(btn, 'pointerdown', 'touch', 15, 0, 0); ev(btn, 'pointerup', 'touch', 15, 0, 0); btn.click(); const guarded = ink();
      await new Promise(q => setTimeout(q, 700));
      ev(btn, 'pointerdown', 'touch', 16, 0, 0); ev(btn, 'pointerup', 'touch', 16, 0, 0); btn.click(); const cleared = ink();
      (document.querySelector('.pad-pen') as HTMLElement).click();
      line('touch', 17, 60);
      return { none, finger, pen, palm, guarded, cleared, again: ink() };
    });
    expect(r.finger).toBeGreaterThan(r.none);
    expect(r.pen).toBeGreaterThan(r.none);
    expect(r.palm).toBe(r.pen);
    expect(r.guarded).toBe(r.pen);
    expect(r.cleared).toBe(r.none);
    expect(r.again).toBeGreaterThan(r.none);
  });

  // Browser unterscheiden sich darin, welche Ereignisse sie beim Schreiben liefern. Jeder Weg muss zum Strich führen.
  for (const [name, breakIt] of Object.entries({
    'normal': () => {},
    'leere Zwischenpunkte': () => { PointerEvent.prototype.getCoalescedEvents = () => []; },
    'falsche Zwischenpunkte': () => { PointerEvent.prototype.getCoalescedEvents = () => [new PointerEvent('pointermove', { clientX: 0, clientY: 0 })]; },
    'keine Zeiger-Bewegung': () => window.addEventListener('pointermove', e => e.stopImmediatePropagation(), true),
    'nur Touch': () => ['pointerdown', 'pointermove', 'pointerup', 'pointercancel'].forEach(n => window.addEventListener(n, e => e.stopImmediatePropagation(), true))
  })) test('Mit dem Finger schreiben, schon beim Zuschauen: ' + name, async ({ browser, baseURL }) => {
    const ctx = await browser.newContext({ hasTouch: true, viewport: { width: 820, height: 1180 }, baseURL });
    const p = await ctx.newPage();
    await p.addInitScript(() => document.addEventListener('DOMContentLoaded', () => { document.documentElement.classList.add('ex-ok'); document.getElementById('ex-gate')?.remove(); }));
    await p.addInitScript(breakIt);
    await p.route(/admin-nav\.js$/, r => r.fulfill({ contentType: 'text/javascript', body: '' }));
    await p.goto('/akshara/#/schreiben/' + encodeURIComponent('क'));
    await p.locator('.modal [data-close]').tap();
    const cdp = await ctx.newCDPSession(p), box = (await p.locator('.pad-cv').boundingBox())!;
    const strokes: number[][][] = await p.evaluate(async () => { const M = await import('/akshara/js/schrift.js' as string), f = M.frame('क'); return M.strokesOf('क').map((s: number[][]) => s.map(q => [(q[0] - f.x) / f.s, (q[1] - f.y) / f.s])); });
    for (const s of strokes) {
      const at = (q: number[]) => [{ x: box.x + q[0] * box.width + 6, y: box.y + q[1] * box.width - 5 }];
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(s[0]) });
      for (const q of s) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(q) });
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    }
    await expect.poll(async () => (await save(p)).signs?.['क']?.n).toBe(1);
    await expect(p.locator('.tab.on')).toHaveText('Nachziehen 2/3');
    await ctx.close();
  });
});
