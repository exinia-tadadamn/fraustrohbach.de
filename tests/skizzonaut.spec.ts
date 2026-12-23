import { test, expect, Page } from '@playwright/test';

// Smoke-Tests für den Zeichenkurs unter /skizzonaut/ (ohne Konto, nur lokal)
const stand = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('skizzonaut.v1') || '{}'));
const FOTO = 'fraustrohbach.de/skizzonaut/muster/s1.webp';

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

  test('Nur der Stift zeichnet, die aufliegende Hand stört nicht', async ({ browser }) => {
    const ctx = await browser.newContext({ hasTouch: true, viewport: { width: 1024, height: 1366 } });
    const page = await ctx.newPage();
    await page.addInitScript(() => document.addEventListener('DOMContentLoaded', () => { document.documentElement.classList.add('ex-ok'); document.getElementById('ex-gate')?.remove(); }));
    await page.route(/gstatic\.com\/firebasejs|admin-nav\.js$/, r => r.fulfill({ contentType: 'text/javascript', body: '' }));
    await page.goto('http://localhost:3000/skizzonaut/#labor-gerade');
    const b = (await page.locator('#cv').boundingBox())!, k = (await page.locator('#lnext').boundingBox())!;
    const cdp = await ctx.newCDPSession(page);
    const hand = (type: string, x = 0, y = 0) => cdp.send('Input.dispatchTouchEvent', { type: type as any, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
    const stift = (type: string, x: number, y: number) => cdp.send('Input.dispatchMouseEvent', { type: type as any, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, pointerType: 'pen' });
    const strichFinger = async () => { await hand('touchStart', b.x + 60, b.y + 60); for (let i = 1; i < 9; i++) await hand('touchMove', b.x + 60 + i * 30, b.y + 60 + i * 15); await hand('touchEnd'); };
    const kasten = () => page.locator('#cv').evaluate((c: HTMLCanvasElement) => c.toDataURL());

    const vorher = await kasten();
    await strichFinger();
    expect(await kasten()).toBe(vorher);
    await expect(page.locator('#lp')).toBeEmpty();

    // Handballen liegt auf dem Knopf, während der Stift zeichnet
    await hand('touchStart', k.x + 20, k.y + 20);
    await stift('mousePressed', b.x + 60, b.y + 60);
    for (let i = 1; i < 9; i++) await stift('mouseMoved', b.x + 60 + i * 30, b.y + 60 + i * 15);
    await stift('mouseReleased', b.x + 300, b.y + 180);
    await expect(page.locator('#lp')).not.toBeEmpty();
    await hand('touchEnd');
    await page.waitForTimeout(100);
    await expect(page.locator('#lp')).not.toBeEmpty();

    // Bewusstes Tippen danach geht, und der Finger lässt sich einschalten
    await page.waitForTimeout(500);
    await page.locator('#lnext').tap();
    await expect(page.locator('#lp')).toBeEmpty();
    await page.locator('.schalter', { hasText: 'Finger' }).tap();
    await strichFinger();
    await expect(page.locator('#lp')).not.toBeEmpty();
    await ctx.close();
  });

  test('Kater bewertet die Ziele mit Sternen, Unbrauchbares wird nicht gespeichert', async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as any; w.fragen = [];
      w.antwort = '1 | 3 | Links <b>klar</b>.\n2 | 1 | Unten fehlt es.\n3 | 0 | Verdeckt.\n---\nErster Absatz.\n\nZweiter Absatz.';
      const sample = Object.assign(async (t: string, o: any) => { w.fragen.push([t, o.cache]); o.onText({ text: w.antwort.slice(0, 20) }); w.zwischen = document.querySelector('#kritik')!.textContent; return { text: w.antwort, truncated: false }; }, { limits: async () => ({ images: {} }) });
      Object.defineProperty(w, 'claude', { value: { use: async (k: string) => k === 'sample' ? sample : null }, writable: false });
    });
    await page.goto('/skizzonaut/?k#mission-1-1');
    await page.setInputFiles('#foto', FOTO);
    await expect(page.locator('#vorschau img')).toBeVisible();
    for (const [i, v] of [[1, 1], [2, 0]]) await page.locator(`.frage:nth-of-type(${i}) label`).nth(v).click();
    await page.locator('#ab').click();
    await page.locator('#frag').click();
    await expect(page.locator('#dlg .sterne')).toHaveCount(2);
    await expect(page.locator('#dlg .sterne .an')).toHaveCount(4);
    await expect(page.locator('#ziele')).toContainText('nicht zu erkennen');
    await expect(page.locator('#ziele')).toContainText('Links <b>klar</b>.');
    await expect(page.locator('#ziele')).toContainText('strenger mit dir');
    await expect(page.locator('#kritik')).toHaveText('Erster Absatz.\n\nZweiter Absatz.');
    expect(await page.evaluate(() => (window as any).zwischen)).toContain('Brille');
    const [prompt, cache] = await page.evaluate(() => (window as any).fragen[0]);
    expect(prompt).toContain('Ziel 3: '); expect(prompt).not.toContain('Einschätzung'); expect(cache).toBe(true);

    // Antwort ohne Sterne: die alte Bewertung bleibt
    await page.evaluate(() => { (window as any).antwort = 'Nur Text.'; });
    await page.locator('#frag').click();
    await expect(page.locator('#kritik')).toHaveText('Die neue Antwort hat nicht geklappt. Hier ist die letzte:\n\nErster Absatz.\n\nZweiter Absatz.');
    expect(await page.evaluate(() => (window as any).fragen[1][1])).toBe(false);
    await page.reload(); await page.goto('/skizzonaut/?k#galerie');
    await page.locator('.kachel').click();
    await expect(page.locator('#dlg .sterne .an')).toHaveCount(4);

    // Freiflug bleibt ohne Sterne
    await page.goto('/skizzonaut/?k#frei');
    await page.setInputFiles('#foto', FOTO);
    await page.evaluate(() => { (window as any).antwort = 'Nur Text.'; });
    await page.locator('#ab').click();
    await expect(page.locator('#frag')).toHaveText('Kater um Rat fragen');
    await page.locator('#frag').click();
    await expect(page.locator('#kritik')).toHaveText('Nur Text.');
    await expect(page.locator('#dlg .sterne')).toHaveCount(0);
  });

  test('Fehlerkatalog ohne Claude: Fehlersuche, Hilfe, Prüftrick, Logbuch', async ({ page }) => {
    const gib = async (noten: number[]) => {
      await page.goto('/skizzonaut/#karte'); await page.goto('/skizzonaut/#mission-4-1');
      await page.setInputFiles('#foto', FOTO);
      await expect(page.locator('#vorschau img')).toBeVisible();
      for (const [i, v] of noten.entries()) await page.locator(`.frage:nth-of-type(${i + 1}) label`).nth(v).click();
      await page.locator('#ab').click();
      await expect(page.locator('#dlg')).toBeVisible();
    };
    await gib([0, 2, 1]);
    await expect(page.locator('#frag')).toHaveCount(0);
    await expect(page.locator('.befund')).toHaveCount(2);
    await page.locator('[data-f=zitrone]').click();
    await expect(page.locator('.hilfen article')).toHaveCount(1);
    await expect(page.locator('.hilfen .fbild svg')).toHaveCount(2);
    await page.locator('[data-f=schief]').click();
    await page.locator('[data-zeig=spiegel]').click();
    await expect(page.locator('#dlg .bildplatz')).toHaveAttribute('data-pruef', 'spiegel');
    await page.locator('[data-f=schief]').click();
    await expect(page.locator('.hilfen article')).toHaveCount(1);
    await page.locator('.hilfen a[href="#labor-ellipse"]').click();
    await expect(page.locator('#dlg')).toBeHidden();
    await expect(page.locator('h1')).toBeVisible();

    await page.goto('/skizzonaut/#fehler'); await page.reload();
    await expect(page.locator('.flist').first().locator('a')).toHaveCount(1);
    await expect(page.locator('.flist').first()).toContainText('einmal gefunden');
    for (let k = 0; k < 2; k++) await gib([2, 2, 2]);
    await expect(page.locator('.befund')).toHaveCount(0);
    await page.goto('/skizzonaut/#fehler');
    await expect(page.locator('.flist').first()).toContainText('überwunden');
    await page.fill('#fs', 'zitrone');
    await expect(page.locator('#fl a')).toHaveCount(1);
    await page.locator('#fl a').click();
    await expect(page.locator('h1')).toContainText('Zitronen');
    await expect(page.locator('.kachel')).toHaveCount(1);
    await expect(page.locator('.missionen a')).not.toHaveCount(0);
  });

  test('Fehlerkatalog ist vollständig: jede Aufgabe, jeder Eintrag öffnet sich', async ({ page }) => {
    const r = await page.evaluate(async () => {
      const K = await import('/skizzonaut/js/katalog.js' as any), C = await import('/skizzonaut/js/kurs.js' as any), B = await import('/skizzonaut/js/fehlerbilder.js' as any);
      const falsch: string[] = [], benutzt = new Set<string>();
      for (const s of C.SEKTOREN) for (const k of [1, 2, 3, 'boss', 'mal']) {
        const z = K.zieleVon(`${s.n}-${k}`), soll = k === 'mal' ? 3 : (k === 'boss' ? s.boss : s.missionen[(k as number) - 1]).c.length;
        if (z.length !== soll || z.some((x: any) => !x.ids.length && !x.fragen.length)) falsch.push(`${s.n}-${k}`);
        z.forEach((x: any) => x.ids.forEach((i: string) => { benutzt.add(i); if (!K.FEHLER[i]) falsch.push(i); }));
      }
      const F = await import('/skizzonaut/js/formen.js' as any);
      for (const f of F.FORMEN) {
        const z = K.zieleVon('form-' + f.id);
        if (z.length !== f.c.length) falsch.push('form-' + f.id);
        z.forEach((x: any) => x.ids.forEach((i: string) => { benutzt.add(i); if (!K.FEHLER[i]) falsch.push(i); }));
        if (/NaN|undefined/.test(JSON.stringify(f))) falsch.push('Zeichnung ' + f.id);
      }
      for (const i of Object.keys(B.BILDER)) if (!K.FEHLER[i] || /NaN|undefined/.test(B.BILDER[i].join(''))) falsch.push('Bild ' + i);
      const alle = Object.keys(K.FEHLER);
      for (const i of alle) if (!benutzt.has(i)) falsch.push('ungenutzt ' + i);
      for (const i of alle) { location.hash = '#fehler-' + i; await new Promise(f => setTimeout(f, 5)); if (!document.querySelector('.einfehler .hilfe')) falsch.push('Seite ' + i); }
      return { falsch, n: alle.length };
    });
    expect(r.falsch).toEqual([]); expect(r.n).toBeGreaterThan(100);
  });

  test('iPad: Übung passt auf den Bildschirm, Finger scrollt, nach dem Stift ruht die Hand', async ({ browser }) => {
    const ctx = await browser.newContext({ hasTouch: true, viewport: { width: 1180, height: 740 } });
    const page = await ctx.newPage();
    await page.addInitScript(() => document.addEventListener('DOMContentLoaded', () => { document.documentElement.classList.add('ex-ok'); document.getElementById('ex-gate')?.remove(); }));
    await page.route(/gstatic\.com\/firebasejs|admin-nav\.js$/, r => r.fulfill({ contentType: 'text/javascript', body: '' }));
    await page.goto('http://localhost:3000/skizzonaut/#labor');
    await page.locator('a[href="#labor-gerade"]').click();
    const navOben = (await page.locator('#nav').boundingBox())!.y, kopf = (await page.locator('.kopf').boundingBox())!;
    for (const q of ['.lkopf', '#lwas', '#cv', '#lnext']) {
      const b = (await page.locator(q).boundingBox())!;
      expect(b.y, q).toBeGreaterThanOrEqual(kopf.y + kopf.height); expect(b.y + b.height, q).toBeLessThanOrEqual(navOben);
    }
    const cdp = await ctx.newCDPSession(page);
    const b = (await page.locator('#cv').boundingBox())!, x = b.x + b.width / 2, y = b.y + b.height / 2;
    const wisch = async () => {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
      for (let i = 1; i < 9; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y + i * 12 }] });
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await page.waitForTimeout(200);
    };
    const s0 = await page.evaluate(() => scrollY); expect(s0).toBeGreaterThan(20);
    await wisch();
    expect(await page.evaluate(() => scrollY)).toBeLessThan(s0);
    await expect(page.locator('#lp')).toBeEmpty();
    const s1 = await page.evaluate(() => { scrollTo(0, 40); return scrollY; });
    const stift = (type: string, dx: number) => cdp.send('Input.dispatchMouseEvent', { type: type as any, x: x + dx, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, pointerType: 'pen' });
    await stift('mousePressed', 0); for (let i = 1; i < 9; i++) await stift('mouseMoved', i * 20); await stift('mouseReleased', 160);
    await expect(page.locator('#lp')).not.toBeEmpty();
    await wisch();
    expect(await page.evaluate(() => scrollY)).toBe(s1);
    await ctx.close();
  });

  test('Astronautenkater fliegt beim Skizzieren mit, sagt an und stört den Stift nicht', async ({ page }) => {
    await page.setViewportSize({ width: 1180, height: 740 });
    await page.route(/gstatic\.com\/firebasejs|admin-nav\.js$/, r => r.fulfill({ contentType: 'text/javascript', body: '' }));
    await page.addInitScript(() => {
      document.addEventListener('DOMContentLoaded', () => { document.documentElement.classList.add('ex-ok'); document.getElementById('ex-gate')?.remove(); });
      const w = window as any; w.gesagt = [];
      Object.defineProperty(window, 'speechSynthesis', { value: { speaking: false, getVoices: () => [{ lang: 'de-DE', localService: true }], cancel() {}, speak: (u: any) => w.gesagt.push(u.text) } });
      w.SpeechSynthesisUtterance = class { constructor(public text: string) {} };
    });
    await page.goto('http://localhost:3000/skizzonaut/#labor-gerade'); await page.reload();
    const f = page.locator('#flieger'), blase = f.locator('p');
    await expect(blase).toBeVisible();
    const gesagt = () => page.evaluate(() => (window as any).gesagt.length);
    expect(await gesagt()).toBe(1);
    const c = (await page.locator('#cv').boundingBox())!;
    await page.waitForTimeout(100);
    const k = (await f.boundingBox())!;
    expect(k.x + k.width <= c.x + 2 || k.x >= c.x + c.width - 2 || k.y >= c.y + c.height - 2).toBe(true);
    await page.mouse.move(c.x + 60, c.y + 60); await page.mouse.down();
    await expect(f).toHaveClass(/leise/);
    await page.mouse.move(c.x + 300, c.y + 200, { steps: 8 }); await page.mouse.up();
    await expect(f).not.toHaveClass(/leise/);
    expect(await gesagt()).toBe(2);
    // Stimme aus: Er zeigt den Text weiter, spricht aber nicht
    await page.locator('.schalter', { hasText: 'spricht' }).click();
    await page.locator('#lnext').click();
    await page.mouse.move(c.x + 60, c.y + 60); await page.mouse.down(); await page.mouse.move(c.x + 300, c.y + 200, { steps: 8 }); await page.mouse.up();
    await expect(blase).toBeVisible(); expect(await gesagt()).toBe(2);
    // Auf Papier fliegt er, solange der Timer läuft
    await page.goto('http://localhost:3000/skizzonaut/#mission-1-1');
    await expect(f).toBeHidden();
    await page.locator('#uhrstart').click(); await expect(blase).toContainText('Los geht');
    await page.locator('#uhrstart').click(); await expect(f).toBeHidden();
    await page.locator('#uhrstart').click(); await expect(f).toBeVisible();
    await page.goto('http://localhost:3000/skizzonaut/#karte'); await expect(f).toBeHidden();
  });

  for (const teil of [0, 1, 2, 3]) test(`Formenlabor: Schritte und Vorlagen, Teil ${teil + 1} von 4`, async ({ page }) => {
    const ids: string[] = await page.evaluate(async () => (await import('/skizzonaut/js/formen.js' as any)).FORMEN.map((f: any) => f.id));
    expect(new Set(ids).size).toBe(100);
    for (const id of ids.filter((_, i) => i % 4 === teil)) {
      await page.evaluate(h => { location.hash = h; }, `#form-${id}`);
      await expect(page.locator(`a[href="#form-${id}-los"]`)).toBeVisible();
      await expect(page.locator('.teile figure')).toHaveCount(3);
      const n = Number((await page.locator('#fno').textContent())!.split(' ')[2]);
      await page.evaluate(n => { for (let i = 1; i < n; i++) (document.querySelector('#vor') as HTMLElement).click(); }, n);
      await expect(page.locator('#ftx')).toContainText('Sci-Fi');
      // Beide Vorlagen sind echte Bilder mit Linien, nicht nur weiß
      for (const [k, min] of [['hilfe', 40], ['ganz', 300]] as const) await expect.poll(() => page.locator(`[data-vl="${k}"]`).evaluate((im: HTMLImageElement) => { if (!im.naturalWidth) return 0; const c = document.createElement('canvas'); c.width = 212; c.height = 150; const x = c.getContext('2d')!; x.drawImage(im, 0, 0, 212, 150); return [...x.getImageData(0, 0, 212, 150).data].filter((v, i) => i % 4 === 0 && v < 240).length; }), { message: `${id} ${k}` }).toBeGreaterThan(min);
    }
  });

  test('Formenlabor: Auswahl, Zufall, Abgabe', async ({ page }) => {
    await page.goto('/skizzonaut/#formen');
    await expect(page.locator('.formen a')).toHaveCount(100);
    await page.locator('.gruppen a', { hasText: 'Videofeedback' }).click();
    await expect(page.locator('.formen a')).toHaveCount(17);
    await expect(page.locator('.formen svg').first()).toBeVisible();
    await page.locator('#zufall').click();
    await expect(page).toHaveURL(/#form-/);
    await page.locator('.zurueck a').click();
    await expect(page.locator('.formen a')).toHaveCount(17);
    await page.goto('/skizzonaut/#form-kleeblatt-los');
    await page.setInputFiles('#foto', FOTO); await page.locator('#ab').click();
    await expect(page.locator('#dlg')).toContainText('Kleeblattknoten');
    await page.goto('/skizzonaut/#sektor-1');
    await expect(page.locator('.missionen a[href="#form-kleeblatt"]')).toHaveClass(/ok/);
  });
});
