/**
 * Fractaloscope — End-to-End Tests
 */
import { test, expect, type Page } from '@playwright/test';

const URL = '/fractaloscope/';

// Anteil heller Pixel im Bild (rendert das Fraktal wirklich?)
async function litFraction(page: Page): Promise<number> {
  return page.locator('#img').evaluate((c: HTMLCanvasElement) => {
    const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
    let lit = 0;
    for (let i = 0; i < d.length; i += 16) if (d[i] + d[i + 1] + d[i + 2] > 90) lit++;
    return lit / (d.length / 16);
  });
}

// Firestore im Speicher (nur was die App beim Anmelden braucht); Startdaten aus window.__fsSeed
const FAKE_FIRESTORE = `(function () {
  const store = window.__fs = Object.assign({}, window.__fsSeed || {}); window.__fsReads = [];
  const docRef = (path) => ({ path,
    get: async () => { window.__fsReads.push(path); return { exists: path in store, data: () => store[path] }; },
    set: async (d) => { store[path] = JSON.parse(JSON.stringify(d)); },
    collection: (n) => col(path + '/' + n) });
  const col = (p) => ({ doc: (id) => docRef(p + '/' + id), orderBy() { return this; }, limit() { return this; },
    get: async () => ({ docs: [], size: 0, empty: true, forEach() {} }) });
  const fs = () => ({ collection: (n) => col(n), useEmulator() {}, runTransaction: async (f) => f({ get: (r) => r.get(), set: (r, d) => r.set(d) }) });
  fs.FieldValue = { serverTimestamp: () => 'ts', increment: (n) => n };
  firebase.firestore = fs;
})();`;

async function stubAuth(page: Page, signedIn: boolean) {
  const user = signedIn ? "{ displayName: 'Testerin' }" : 'null';
  await page.route(/firebase-auth-compat\.js/, (r) => r.fulfill({
    contentType: 'text/javascript',
    body: `firebase.auth = () => ({ onAuthStateChanged: (cb) => setTimeout(() => cb(${user}), 20) });`,
  }));
}

test.describe('Fractaloscope', () => {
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
    await page.waitForTimeout(800);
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
    expect(dl.suggestedFilename()).toMatch(/^fractaloscope-.*-1920x1080\.png$/);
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
    expect(dl.suggestedFilename()).toMatch(/^fractaloscope-.*-1280x720-30fps\.(mp4|webm)$/);
  });

  test('Teilen-Link enthält auch die Video-Momente', async ({ page, browser }) => {
    await stubAuth(page, true);
    await page.goto(URL);
    await page.click('#tab-video');
    await page.click('[data-vact="add"]');
    await page.click('#btn-zoom-in');
    await page.click('[data-vact="add"]');
    await expect.poll(() => page.url(), { timeout: 5000 }).toMatch(/[#&]a=/);
    const ctx2 = await browser.newContext();
    const p2 = await ctx2.newPage();
    await stubAuth(p2, true);
    await p2.goto(page.url());
    await p2.click('#tab-video');
    await expect(p2.locator('[data-vact="del"]')).toHaveCount(2);
    await ctx2.close();
  });

  test('Video: flüssig durch die Momente (Einstellung bleibt im Teilen-Link)', async ({ page, browser }) => {
    await stubAuth(page, true);
    await page.goto(URL);
    await page.click('#tab-video');
    await expect(page.locator('[data-vpace="flow"]')).toHaveClass(/neon-cyan/);
    await page.click('[data-vact="add"]');
    await page.click('#btn-zoom-in');
    await page.click('[data-vact="add"]');
    await page.click('#btn-zoom-in');
    await page.click('[data-vact="add"]');
    await page.click('[data-vpace="ease"]');
    await expect(page.locator('[data-vpace="ease"]')).toHaveClass(/neon-cyan/);
    await page.click('[data-vpace="flow"]');
    // Zoom wächst an den Momenten weiter (kein Halt): Geschwindigkeit bei T = 0,5 deutlich > 0
    const v = await page.evaluate(() => {
      const A = (window as any).FractalAnim;
      const a = JSON.parse(localStorage.getItem('fraktaloskop_anim')!);
      const spec = { moments: a.moments.map((m: any) => m.recipe), pace: a.pace, loop: false, cycles: 0 };
      const z = (T: number) => Math.log(A.sample(spec, null, T).view.zoom);
      const ease = { ...spec, pace: 'ease' };
      const ze = (T: number) => Math.log(A.sample(ease, null, T).view.zoom);
      return { flow: (z(0.501) - z(0.499)) / 0.002, ease: (ze(0.501) - ze(0.499)) / 0.002 };
    });
    expect(v.flow).toBeGreaterThan(0.3);
    expect(Math.abs(v.ease)).toBeLessThan(0.05);
    // Zoom-Puls: am mittleren Moment kurz hinein und wieder hinaus
    await page.locator('[data-k="a.bounce"]').evaluate((el: HTMLInputElement) => { el.value = '0.5'; el.dispatchEvent(new Event('input', { bubbles: true })); });
    const z = await page.evaluate(() => {
      const A = (window as any).FractalAnim;
      const a = JSON.parse(localStorage.getItem('fraktaloskop_anim')!);
      const spec = { moments: a.moments.map((m: any) => m.recipe), pace: 'ease', bounce: a.bounce, duration: 8, loop: false, cycles: 0 };
      const zoom = (T: number) => A.sample(spec, null, T).view.zoom;
      return { peak: zoom(0.5) / zoom(0.44), after: zoom(0.58) / zoom(0.56) };
    });
    expect(z.peak).toBeGreaterThan(1.3);
    expect(z.after).toBeLessThan(1.05);
    await page.click('[data-vpace="even"]');
    await expect.poll(() => page.url(), { timeout: 5000 }).toMatch(/[#&]a=/);
    const ctx2 = await browser.newContext();
    const p2 = await ctx2.newPage();
    await stubAuth(p2, true);
    await p2.goto(page.url());
    await p2.click('#tab-video');
    await expect(p2.locator('[data-vpace="even"]')).toHaveClass(/neon-cyan/);
    await expect(p2.locator('[data-k="a.bounce"]')).toHaveValue('0.5');
    await ctx2.close();
  });

  test('Video: Fortsetzung beginnt am Ende des vorigen Videos', async ({ page }) => {
    test.setTimeout(120_000);
    await stubAuth(page, true);
    page.on('dialog', (d) => d.accept());
    await page.goto(URL);
    await page.click('#tab-video');
    await expect(page.locator('[data-vact="continue"]')).toBeDisabled();
    await page.click('[data-vact="add"]');
    await page.click('#btn-zoom-in');
    await page.click('#btn-zoom-in');
    await page.click('[data-vact="add"]');
    await page.locator('[data-k="a.cycles"]').evaluate((el: HTMLInputElement) => { el.value = '0.5'; el.dispatchEvent(new Event('input', { bubbles: true })); });
    const before = await page.evaluate(() => {
      const a = JSON.parse(localStorage.getItem('fraktaloskop_anim')!);
      const last = a.moments[1].recipe;
      const end = (window as any).FractalAnim.sample({ moments: a.moments.map((m: any) => m.recipe), pace: a.pace, cycles: a.cycles, loop: false }, null, 1);
      return { zoom: last.view.zoom, cx: last.view.cx, offset: end.look.offset };
    });
    await page.click('[data-vact="continue"]');
    await expect(page.locator('[data-vact="del"]')).toHaveCount(1);
    const after = await page.evaluate(() => {
      const a = JSON.parse(localStorage.getItem('fraktaloskop_anim')!);
      const m = a.moments[0].recipe;
      return { zoom: m.view.zoom, cx: m.view.cx, offset: m.look.offset, part: a.part, cycles: a.cycles };
    });
    expect(after.zoom).toBeCloseTo(before.zoom, 6);
    expect(after.cx).toBeCloseTo(before.cx, 6);
    expect(after.offset).toBeCloseTo(before.offset, 4);
    expect(after.part).toBe(2);
    expect(after.cycles).toBe(0.5);
    await page.click('#btn-zoom-in');
    await page.click('[data-vact="add"]');
    await page.locator('[data-k="a.duration"]').evaluate((el: HTMLInputElement) => { el.value = '2'; el.dispatchEvent(new Event('input', { bubbles: true })); });
    await page.click('[data-vfmt="hd720"]');
    await page.click('[data-vq="draft"]');
    const [dl] = await Promise.all([
      page.waitForEvent('download', { timeout: 110_000 }),
      page.click('[data-vact="render"]'),
    ]);
    expect(dl.suggestedFilename()).toMatch(/-(teil|part)2-1280x720-30fps\.(mp4|webm)$/);
  });

  test('Bildformat der Bühne passt zu Video/Export, Zentrieren', async ({ page }) => {
    await stubAuth(page, true);
    await page.goto(URL);
    await page.click('[data-aspect="9:16"]');
    const box = await page.locator('#img').boundingBox();
    expect(box!.width / box!.height).toBeCloseTo(9 / 16, 1);
    await page.click('#tab-video');
    await expect(page.locator('[data-vfmt="vertical"]')).toHaveClass(/neon-cyan/);
    await page.click('[data-vfmt="hd"]');
    await expect(page.locator('[data-aspect="16:9"]')).toHaveClass(/neon-cyan/);
    const box2 = await page.locator('#img').boundingBox();
    expect(box2!.width / box2!.height).toBeCloseTo(16 / 9, 1);
    // Weit nach links schieben, dann zentrieren: Ansicht springt auf die optische Mitte
    await page.mouse.move(box2!.x + box2!.width / 2, box2!.y + box2!.height / 2);
    await page.mouse.down();
    await page.mouse.move(box2!.x + 50, box2!.y + box2!.height / 2, { steps: 5 });
    await page.mouse.up();
    await page.click('#btn-center');
    const d = await page.evaluate(() => {
      const r = JSON.parse(localStorage.getItem('fraktaloskop_last')!);
      const c = (window as any).FlameCore.visualCenter(r);
      return Math.hypot(r.view.cx - c.cx, r.view.cy - c.cy);
    });
    expect(d).toBeLessThan(0.01);
    await page.reload();
    await expect(page.locator('[data-aspect="16:9"]')).toHaveClass(/neon-cyan/);
  });

  test('Farbpunkte: anklicken wählt aus, nochmal anklicken wählt ab', async ({ page }) => {
    await page.goto(URL);
    await page.click('[data-tab="color"]');
    const color = page.locator('[data-k="stopcolor"]');
    await expect(page.locator('.stop-marker.sel')).toHaveCount(0);
    await expect(color).toBeDisabled();
    await expect(page.locator('#stop-hint')).toBeVisible();
    const m = page.locator('[data-stop="1"]');
    await m.click();
    await expect(m).toHaveClass(/sel/);
    await expect(color).toBeEnabled();
    await expect(page.locator('#stop-hint')).toBeHidden();
    await page.locator('[data-stop="0"]').click();
    await expect(page.locator('.stop-marker.sel')).toHaveCount(1);
    await expect(page.locator('[data-stop="0"]')).toHaveClass(/sel/);
    await page.locator('[data-stop="0"]').click();
    await expect(page.locator('.stop-marker.sel')).toHaveCount(0);
    await expect(color).toBeDisabled();
    await expect(page.locator('[data-act="rmstop"]')).toBeDisabled();
  });

  test('Video-Momente bleiben beim Wechsel des Fraktals im Start-Menü', async ({ page }) => {
    await stubAuth(page, true);
    await page.goto(URL);
    await page.click('#tab-video');
    await page.click('[data-vact="add"]');
    await page.click('#btn-zoom-in');
    await page.click('[data-vact="add"]');
    await page.click('[data-tab="start"]');
    await page.locator('[data-act="template"]').nth(1).click();
    await page.click('#btn-random');
    await page.click('#tab-video');
    await expect(page.locator('[data-vact="del"]')).toHaveCount(2);
    // Zoom-Reise fragt nach; Abbrechen lässt die Momente stehen
    page.once('dialog', (d) => d.dismiss());
    await page.click('[data-vact="zoomtrip"]');
    await expect(page.locator('[data-vact="del"]')).toHaveCount(2);
    await page.reload();
    await page.click('#tab-video');
    await expect(page.locator('[data-vact="del"]')).toHaveCount(2);
  });

  test('Teilen-Link mit Video fragt, bevor eigene Momente ersetzt werden', async ({ page }) => {
    await stubAuth(page, true);
    await page.goto(URL);
    await page.click('#tab-video');
    await page.click('[data-vact="add"]');
    await page.click('#btn-zoom-in');
    await page.click('[data-vact="add"]');
    await expect.poll(() => page.url(), { timeout: 5000 }).toMatch(/[#&]a=/);
    await page.waitForTimeout(800);
    const link = page.url();
    // Neuladen der eigenen Seite: keine Rückfrage
    let asked = 0;
    page.on('dialog', (d) => { asked++; d.dismiss(); });
    await page.reload();
    await page.click('#tab-video');
    await expect(page.locator('[data-vact="del"]')).toHaveCount(2);
    expect(asked).toBe(0);
    // Eigene Momente ändern (nur noch einer), dann den Link öffnen: Rückfrage, Abbrechen behält die eigenen
    await page.locator('[data-vact="del"]').first().click();
    await expect(page.locator('[data-vact="del"]')).toHaveCount(1);
    await page.goto('about:blank');
    await page.goto(link);
    await page.click('#tab-video');
    expect(asked).toBe(1);
    await expect(page.locator('[data-vact="del"]')).toHaveCount(1);
    // Nochmal öffnen und zustimmen: Momente aus dem Link
    page.removeAllListeners('dialog');
    page.on('dialog', (d) => { asked++; d.accept(); });
    await page.goto('about:blank');
    await page.goto(link);
    await page.click('#tab-video');
    expect(asked).toBe(2);
    await expect(page.locator('[data-vact="del"]')).toHaveCount(2);
  });

  test('Vorschau ohne Rahmen-Linien, auch ohne Anmeldung', async ({ page }) => {
    await page.goto(URL);
    await expect(page.locator('#btn-clean')).toBeVisible();
    await page.click('#btn-clean');
    await expect(page.locator('#stage')).toHaveClass(/clean/);
    await expect(page.locator('#stage-tools')).toBeHidden();
    await expect(page.locator('#aspect-bar')).toBeHidden();
    const vp = page.viewportSize()!;
    const box = await page.locator('#stage').boundingBox();
    expect(box!.width).toBe(vp.width);
    expect(box!.height).toBe(vp.height);
    // Overlay ist leer (keine Rahmen-Linien)
    const drawn = await page.evaluate(() => {
      const c = document.getElementById('overlay') as HTMLCanvasElement;
      const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
      for (let i = 3; i < d.length; i += 4) if (d[i]) return true;
      return false;
    });
    expect(drawn).toBe(false);
    await page.keyboard.press('Escape');
    await expect(page.locator('#stage')).not.toHaveClass(/clean/);
    await expect(page.locator('#stage-tools')).toBeVisible();
  });

  for (const signedIn of [false, true]) {
    test(`Kopfzeile passt auf schmale Handys (${signedIn ? 'angemeldet' : 'Gast'})`, async ({ page }) => {
      await stubAuth(page, signedIn);
      for (const width of [320, 360, 390]) {
        await page.setViewportSize({ width, height: 700 });
        await page.goto(URL);
        if (signedIn) await expect(page.locator('#btn-export')).toBeVisible();
        const r = await page.evaluate(() => {
          const row = document.querySelector('header > div') as HTMLElement;
          const last = [...row.querySelectorAll('button, #auth-area')].filter((e) => (e as HTMLElement).offsetParent)
            .reduce((m, e) => Math.max(m, e.getBoundingClientRect().right), 0);
          return { overflow: row.scrollWidth - row.clientWidth, last, vw: innerWidth };
        });
        expect(r.overflow, `Breite ${width}`).toBeLessThanOrEqual(0);
        expect(r.last, `Breite ${width}`).toBeLessThanOrEqual(r.vw);
      }
    });
  }

  test('Ganzes Bild drehen: Knöpfe, Umschalt + Ziehen, Regler, Video', async ({ page }) => {
    await page.goto(URL);
    const rot = () => page.evaluate(() => JSON.parse(localStorage.getItem('fraktaloskop_last')!).view.rot);
    await page.click('#btn-rot-left');
    await expect.poll(rot).toBeCloseTo(15, 3);
    await page.click('#btn-rot-right');
    await page.click('#btn-rot-right');
    await expect.poll(rot).toBeCloseTo(-15, 3);
    // Umschalt + Ziehen um die Bildmitte: Viertelkreis von rechts nach unten = 90° im Uhrzeigersinn
    const b = (await page.locator('#overlay').boundingBox())!;
    const cx = b.x + b.width / 2, cy = b.y + b.height / 2, R = Math.min(b.width, b.height) * 0.45;
    await page.keyboard.down('Shift');
    await page.mouse.move(cx + R, cy);
    await page.mouse.down();
    for (let i = 1; i <= 10; i++) { const a = (Math.PI / 2) * i / 10; await page.mouse.move(cx + R * Math.cos(a), cy + R * Math.sin(a)); }
    await page.mouse.up();
    await page.keyboard.up('Shift');
    await expect.poll(rot).toBeCloseTo(-105, 0);
    // Regler im Tab „Gesamtbild“ zeigt den Wert
    await page.click('[data-tab="whole"]');
    await expect(page.locator('[data-k="rot"]')).toHaveValue(/-105/);
    // Gedrehtes Bild sieht anders aus als ungedreht, Rahmen-Griffe liegen weiter auf den Rahmen
    const same = await page.evaluate(() => {
      const C = (window as any).FlameCore, r = JSON.parse(localStorage.getItem('fraktaloskop_last')!);
      const draw = (rec: any) => { const h = C.createHist(64, 64); C.iterate(C.newState(1), C.compile(rec), C.camera(rec.view, 64, 64), h, 64 * 64 * 20); return h.count; };
      const a = draw(r), b2 = draw({ ...r, view: { ...r.view, rot: 0 } });
      let diff = 0; for (let i = 0; i < a.length; i++) diff += Math.abs(a[i] - b2[i]);
      return diff;
    });
    expect(same).toBeGreaterThan(100);
    // Video: Drehung wird zwischen Momenten weich überblendet
    const mid = await page.evaluate(() => {
      const A = (window as any).FractalAnim, r = JSON.parse(localStorage.getItem('fraktaloskop_last')!);
      const m1 = { ...r, view: { ...r.view, rot: 0 } }, m2 = { ...r, view: { ...r.view, rot: 360 } };
      return A.sample({ moments: [m1, m2], pace: 'even', cycles: 0 }, null, 0.5).view.rot;
    });
    expect(mid).toBeCloseTo(180, 3);
  });

  test('Warteschlange: weiterarbeiten während ein Video rechnet, mehrere Videos nacheinander', async ({ page }) => {
    test.setTimeout(240_000);
    await stubAuth(page, true);
    page.on('dialog', (d) => d.accept());
    await page.goto(URL);
    await page.evaluate(() => { localStorage.removeItem('fraktaloskop_queue'); });
    await page.reload();
    await page.click('#tab-video');
    await page.click('[data-vfmt="hd720"]');
    await page.click('[data-vq="draft"]');
    await page.locator('[data-k="a.duration"]').evaluate((el: HTMLInputElement) => { el.value = '2'; el.dispatchEvent(new Event('input', { bubbles: true })); });
    await page.click('[data-vact="add"]');
    await page.click('#btn-zoom-in');
    await page.click('[data-vact="add"]');
    const downloads: string[] = [];
    page.on('download', (d) => downloads.push(d.suggestedFilename()));
    await page.click('[data-vact="render"]');
    // Während Video 1 läuft: Panel bleibt bedienbar, Fortsetzung ohne Rückfrage (Momente sind eingereiht)
    await expect(page.locator('[data-job] >> text=/läuft|rendering/i')).toHaveCount(1);
    await expect(page.locator('[data-vact="render"]')).toContainText(/Warteschlange|queue/i);
    await page.click('[data-vact="continue"]');
    await expect(page.locator('[data-vact="del"]')).toHaveCount(1);
    await page.click('#btn-zoom-in');
    await page.click('[data-vact="add"]');
    await page.click('[data-vact="render"]');
    await expect(page.locator('[data-job]')).toHaveCount(2);
    // Momente des laufenden/ersten Videos lassen sich wieder in den Editor holen
    await page.locator('[data-job]').first().locator('[data-qact="load"]').click();
    await expect(page.locator('[data-vact="del"]')).toHaveCount(2);
    // Beide Videos werden nacheinander fertig
    await expect(page.locator('[data-job] >> text=/fertig|done/i')).toHaveCount(2, { timeout: 200_000 });
    expect(downloads.length).toBe(2);
    expect(downloads[1]).toMatch(/-(teil|part)2-1280x720-30fps\.(mp4|webm)$/);
    // Warteschlange übersteht Neuladen
    await page.reload();
    await page.click('#tab-video');
    await expect(page.locator('[data-job]')).toHaveCount(2);
    await page.click('[data-qact="clear"]');
    await expect(page.locator('[data-job]')).toHaveCount(0);
  });

  test('Warteschlange: laufendes Video abbrechen, nächstes läuft weiter', async ({ page }) => {
    test.setTimeout(180_000);
    await stubAuth(page, true);
    page.on('dialog', (d) => d.accept());
    await page.goto(URL);
    await page.evaluate(() => { localStorage.removeItem('fraktaloskop_queue'); });
    await page.reload();
    await page.click('#tab-video');
    await page.click('[data-vfmt="hd720"]');
    await page.click('[data-vq="draft"]');
    await page.locator('[data-k="a.duration"]').evaluate((el: HTMLInputElement) => { el.value = '2'; el.dispatchEvent(new Event('input', { bubbles: true })); });
    await page.click('[data-vact="add"]');
    await page.click('[data-vact="render"]');
    await page.click('[data-vact="render"]');
    await expect(page.locator('[data-job]')).toHaveCount(2);
    await page.locator('[data-qact="cancel"]').click();
    await expect(page.locator('[data-job]').first()).toContainText(/abgebrochen|cancelled/i);
    await expect(page.locator('[data-job]').nth(1)).toContainText(/fertig|done/i, { timeout: 150_000 });
  });

  async function queueTwo(page: Page) {
    await page.click('#tab-video');
    await page.click('[data-vfmt="hd720"]');
    await page.click('[data-vq="draft"]');
    await page.locator('[data-k="a.duration"]').evaluate((el: HTMLInputElement) => { el.value = '2'; el.dispatchEvent(new Event('input', { bubbles: true })); });
    await page.click('[data-vact="add"]');
    await page.click('[data-vact="render"]');
    await expect(page.locator('[data-job]')).toHaveCount(1);
    await page.click('#btn-zoom-in');
    await page.click('[data-vact="add"]');
    await page.click('[data-vact="render"]');
    await expect(page.locator('[data-job]')).toHaveCount(2);
  }

  test('Zielordner: nur einmal fragen, auch nach dem Neuladen nicht wieder', async ({ page }) => {
    test.setTimeout(240_000);
    await stubAuth(page, true);
    // Ordner-Auswahl nachbilden: ein Ordner im Browser-Dateispeicher, Aufrufe zählen
    await page.addInitScript(() => {
      (window as any).showDirectoryPicker = async () => {
        localStorage.setItem('pickerCalls', String(+(localStorage.getItem('pickerCalls') || 0) + 1));
        return (await navigator.storage.getDirectory()).getDirectoryHandle('testziel', { create: true });
      };
    });
    page.on('dialog', (d) => d.accept());
    const downloads: string[] = [];
    page.on('download', (d) => downloads.push(d.suggestedFilename()));
    await page.goto(URL);
    await page.evaluate(() => { localStorage.removeItem('fraktaloskop_queue'); localStorage.removeItem('pickerCalls'); });
    await page.reload();
    await queueTwo(page);
    await expect(page.locator('[data-job] >> text=/fertig|done/i')).toHaveCount(2, { timeout: 200_000 });
    const files = await page.evaluate(async () => {
      const d = await (await navigator.storage.getDirectory()).getDirectoryHandle('testziel');
      const out: string[] = []; for await (const k of (d as any).keys()) out.push(k); return out;
    });
    expect(files.filter((f) => /\.(mp4|webm)$/.test(f)).length).toBeGreaterThanOrEqual(2);
    expect(downloads).toEqual([]);
    expect(await page.evaluate(() => localStorage.getItem('pickerCalls'))).toBe('1');
    // Nach dem Neuladen: gemerkter Ordner, keine neue Auswahl
    await page.reload();
    await page.click('#tab-video');
    await expect(page.locator('[data-qact="folder"]')).toContainText(/ändern|change/i);
    await page.click('[data-qact="clear"]');
    await page.click('[data-vact="render"]');
    await expect(page.locator('[data-job] >> text=/fertig|done/i')).toHaveCount(1, { timeout: 120_000 });
    expect(await page.evaluate(() => localStorage.getItem('pickerCalls'))).toBe('1');
    expect(downloads).toEqual([]);
  });

  test('Browser ohne Zielordner: Videos sammeln, am Ende ein einziger ZIP-Download', async ({ page }) => {
    test.setTimeout(240_000);
    await stubAuth(page, true);
    await page.addInitScript(() => { delete (window as any).showDirectoryPicker; delete (Window.prototype as any).showDirectoryPicker; });
    page.on('dialog', (d) => d.accept());
    const downloads: any[] = [];
    page.on('download', (d) => downloads.push(d));
    await page.goto(URL);
    await page.evaluate(() => { localStorage.removeItem('fraktaloskop_queue'); });
    await page.reload();
    await queueTwo(page);
    await expect(page.locator('[data-job] >> text=/fertig|done/i')).toHaveCount(2, { timeout: 200_000 });
    await expect.poll(() => downloads.length, { timeout: 20_000 }).toBe(1);
    expect(downloads[0].suggestedFilename()).toMatch(/^fractaloscope-videos-.*\.zip$/);
    const buf = require('fs').readFileSync(await downloads[0].path());
    // ZIP: zwei Einträge im Inhaltsverzeichnis, Endsignatur vorhanden
    const eocd = buf.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
    expect(eocd).toBeGreaterThan(0);
    expect(buf.readUInt16LE(eocd + 10)).toBe(2);
    await expect(page.locator('[data-qact="zip"]')).toContainText('2');
  });

  test('Admin-Paletten: aus Firestore, importieren, speichern, löschen', async ({ page }) => {
    // Admin: Admin-E-Mail und zweiter Faktor im Token (wie checkAdmin es prüft); Firestore im Speicher nachgebaut
    await page.route(/firebase-auth-compat\.js/, (r) => r.fulfill({
      contentType: 'text/javascript',
      body: "firebase.auth = () => ({ onAuthStateChanged: (cb) => setTimeout(() => cb({ uid: 'adm', displayName: 'Admin', email: 'exinia@fraustrohbach.de', getIdTokenResult: async () => ({ claims: { secondFactor: 'passkey' } }) }), 20) });",
    }));
    await page.route(/firebase-firestore-compat\.js/, (r) => r.fulfill({ contentType: 'text/javascript', body: FAKE_FIRESTORE }));
    const stops = (n: number, seed: number) => Array.from({ length: n }, (_, i) => [+(i / (n - 1)).toFixed(3), '#' + ((seed * 2654435761 + i * 40503) % 0xffffff).toString(16).padStart(6, '0')]);
    await page.addInitScript((seed) => { (window as any).__fsSeed = seed; }, {
      'fraktaloskopAdmin/palettes': { palettes: JSON.stringify([{ id: 'admin-a', name: { de: 'Erste', en: 'First' }, stops: stops(24, 1) }]) },
    });
    page.on('dialog', (d) => d.accept());
    await page.goto(URL);
    await page.click('[data-tab="color"]');
    await expect(page.locator('#admin-palettes [data-act="palette"]')).toHaveCount(1);
    // Import einer JSON-Datei: eine doppelte wird übersprungen, zwei neue kommen dazu
    const file = JSON.stringify([{ id: 'admin-a', name: { de: 'Erste', en: 'First' }, stops: stops(24, 1) }, { id: 'admin-b', name: 'Zweite', stops: stops(28, 2) }, { id: 'admin-c', name: { de: 'Dritte', en: 'Third' }, stops: stops(26, 3) }]);
    await page.setInputFiles('#admin-pal-file', { name: 'p.json', mimeType: 'application/json', buffer: Buffer.from(file) });
    await expect(page.locator('#admin-palettes [data-act="palette"]')).toHaveCount(3);
    const stored = await page.evaluate(() => JSON.parse((window as any).__fs['fraktaloskopAdmin/palettes'].palettes));
    expect(stored.map((p: any) => p.stops.length)).toEqual([24, 28, 26]);
    // Anwenden: alle Farbpunkte bleiben (nicht auf 16 gekürzt), auch nach dem Neuladen
    await page.locator('#admin-palettes [data-act="palette"]').nth(1).click();
    await expect(page.locator('#grad-bar [data-stop]')).toHaveCount(28);
    // Aktuellen Verlauf ändern und als Admin-Palette speichern
    await page.click('[data-act="addstop"]');
    await page.fill('#admin-pal-name', 'Neu');
    await page.click('[data-act="adminsave"]');
    await expect(page.locator('#admin-palettes [data-act="palette"]')).toHaveCount(4);
    await expect(page.locator('#admin-palettes [data-act="palette"]').first()).toContainText('Neu · 29');
    await page.locator('#admin-palettes [data-act="admindel"]').first().click();
    await expect(page.locator('#admin-palettes [data-act="palette"]')).toHaveCount(3);
    // Die öffentliche Datei gibt es nicht mehr
    expect((await page.request.get(URL + 'js/admin-palettes.js')).status()).toBe(404);
  });

  test('Admin-Paletten: ohne zweiten Faktor oder als normaler Nutzer unsichtbar', async ({ page }) => {
    await page.route(/firebase-auth-compat\.js/, (r) => r.fulfill({
      contentType: 'text/javascript',
      body: "firebase.auth = () => ({ onAuthStateChanged: (cb) => setTimeout(() => cb({ uid: 'a', displayName: 'A', email: 'exinia@fraustrohbach.de', getIdTokenResult: async () => ({ claims: {} }) }), 20) });",
    }));
    await page.route(/firebase-firestore-compat\.js/, (r) => r.fulfill({ contentType: 'text/javascript', body: FAKE_FIRESTORE }));
    await page.addInitScript(() => { (window as any).__fsSeed = { 'fraktaloskopAdmin/palettes': { palettes: '[]' } }; });
    await page.goto(URL);
    await page.click('[data-tab="color"]');
    await page.waitForTimeout(500);
    await expect(page.locator('#admin-palettes')).toHaveCount(0);
    expect(await page.evaluate(() => (window as any).__fsReads.includes('fraktaloskopAdmin/palettes'))).toBe(false);
  });

  test('Hintergrund komplett entfernen (transparent)', async ({ page }) => {
    await stubAuth(page, true);
    await page.goto(URL);
    await expect.poll(() => litFraction(page), { timeout: 10_000 }).toBeGreaterThan(0.02);
    const corner = () => page.locator('#img').evaluate((c: HTMLCanvasElement) => Array.from(c.getContext('2d')!.getImageData(1, 1, 1, 1).data));
    expect((await corner())[3]).toBe(255);
    await page.click('[data-tab="color"]');
    await page.click('[data-act="bgnone"]');
    await expect(page.locator('[data-act="bgnone"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#img')).toHaveClass(/checker/);
    await expect.poll(async () => (await corner())[3]).toBe(0); // leere Stellen durchsichtig
    // Teil des Rezepts: bleibt nach dem Neuladen
    await page.waitForTimeout(800);
    await page.reload();
    await page.click('[data-tab="color"]');
    await expect(page.locator('[data-act="bgnone"]')).toHaveAttribute('aria-pressed', 'true');
    // Video weist darauf hin, dass es die Hintergrundfarbe nutzt
    await page.click('[data-tab="video"]');
    await expect(page.locator('#video-bg-note')).toBeVisible();
    // Eine Hintergrundfarbe wählen schaltet ihn wieder ein
    await page.click('[data-tab="color"]');
    await page.click('[data-act="bg"][data-c="#000000"]');
    await expect(page.locator('[data-act="bgnone"]')).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('#img')).not.toHaveClass(/checker/);
    await expect.poll(async () => (await corner())[3]).toBe(255);
  });

  // Galerie gegen die Firebase-Emulatoren (auth + firestore mit firestore.rules):
  //   firebase emulators:start --only auth,firestore   (Auth auf 9099, Firestore auf 8080)
  //   FRAKTALOSKOP_EMULATOR=1 npx playwright test tests/fractaloscope.spec.ts
  test('Admin-Paletten in Firestore nur mit zweitem Faktor (Emulator)', async ({ page, request }) => {
    test.skip(!process.env.FRAKTALOSKOP_EMULATOR, 'nur mit laufenden Firebase-Emulatoren');
    const AUTH = 'http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1';
    const email = 'exinia@fraustrohbach.de';
    let res = await request.post(`${AUTH}/accounts:signUp?key=fake`, { data: { email, password: 'geheim123', returnSecureToken: true } });
    if (!res.ok()) res = await request.post(`${AUTH}/accounts:signInWithPassword?key=fake`, { data: { email, password: 'geheim123', returnSecureToken: true } });
    const { localId } = await res.json();
    // Zweiter Faktor als Claim (so wie ihn die Cloud Functions nach der Passkey-Prüfung setzen)
    await request.post(`${AUTH}/projects/demo-fraktal/accounts:update`, { headers: { Authorization: 'Bearer owner' }, data: { localId, customAttributes: JSON.stringify({ secondFactor: 'passkey' }) } });
    page.on('dialog', (d) => d.accept());
    await page.goto(URL + '?emulator');
    await page.evaluate(([e]) => (window as any).firebase.auth().signInWithEmailAndPassword(e, 'geheim123'), [email]);
    await page.click('[data-tab="color"]');
    await expect(page.locator('#admin-palettes')).toBeVisible();
    const before = await page.locator('#admin-palettes [data-act="palette"]').count();
    const stops = Array.from({ length: 25 }, (_, i) => [i / 24, '#' + (i * 9 + 16).toString(16).padStart(2, '0') + '40c0']);
    await page.setInputFiles('#admin-pal-file', { name: 'p.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify([{ id: 'admin-emu' + Date.now(), name: 'Emu', stops }])) });
    await expect(page.locator('#admin-palettes [data-act="palette"]')).toHaveCount(before + 1);
    await page.reload();
    await page.evaluate(([e]) => (window as any).firebase.auth().signInWithEmailAndPassword(e, 'geheim123'), [email]);
    await page.click('[data-tab="color"]');
    await expect(page.locator('#admin-palettes [data-act="palette"]')).toHaveCount(before + 1);
  });

  test('Galerie: speichern, öffnen, löschen (Emulator)', async ({ page, request }) => {
    test.skip(!process.env.FRAKTALOSKOP_EMULATOR, 'nur mit laufenden Firebase-Emulatoren');
    const email = `t${Date.now()}@example.com`;
    await request.post('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake', { data: { email, password: 'geheim123', returnSecureToken: true } });
    page.on('dialog', (d) => d.accept());
    await page.goto(URL + '?emulator');
    await page.evaluate(([e]) => (window as any).firebase.auth().signInWithEmailAndPassword(e, 'geheim123'), [email]);
    await expect(page.locator('#btn-save')).toBeVisible();
    await page.click('#btn-save');
    await page.fill('#save-name', 'Galerietest');
    await page.click('[data-save="new"]');
    await expect(page.locator('#toast')).toHaveText(/saved|gespeichert/i);
    await page.click('[data-tab="start"]');
    await expect(page.locator('[data-gact="open"]')).toHaveCount(1);
    await expect(page.locator('[data-gact="open"]').first()).toContainText(/Galerietest/i);
    await page.locator('[data-gact="open"]').first().click();
    await page.locator('[data-gact="delete"]').first().click();
    await expect(page.locator('[data-gact="open"]')).toHaveCount(0);
  });

  test('Galerie: Video-Momente gehören zum jeweiligen Fraktal (Emulator)', async ({ page, request }) => {
    test.skip(!process.env.FRAKTALOSKOP_EMULATOR, 'nur mit laufenden Firebase-Emulatoren');
    const email = `v${Date.now()}@example.com`;
    await request.post('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake', { data: { email, password: 'geheim123', returnSecureToken: true } });
    page.on('dialog', (d) => d.accept());
    await page.goto(URL + '?emulator');
    await page.evaluate(() => localStorage.removeItem('fraktaloskop_anim'));
    await page.reload();
    await page.evaluate(([e]) => (window as any).firebase.auth().signInWithEmailAndPassword(e, 'geheim123'), [email]);
    await expect(page.locator('#btn-save')).toBeVisible();
    // Ohne Momente: Häkchen nicht klickbar, nicht gesetzt
    await page.click('#btn-save');
    await expect(page.locator('#save-anim')).toBeDisabled();
    await expect(page.locator('#save-anim')).not.toBeChecked();
    await page.click('#save-close');
    // Zwei Momente setzen; Häkchen jetzt klickbar, aber nicht vorbelegt
    await page.click('#tab-video');
    await page.click('[data-vact="add"]');
    await page.click('#btn-zoom-in');
    await page.click('[data-vact="add"]');
    await page.click('#btn-save');
    await expect(page.locator('#save-anim')).toBeEnabled();
    await expect(page.locator('#save-anim')).not.toBeChecked();
    await page.fill('#save-name', 'MitVideo');
    await page.check('#save-anim');
    await page.click('[data-save="new"]');
    await expect(page.locator('#toast')).toHaveText(/gespeichert|saved/i);
    await page.click('#btn-save');
    await page.fill('#save-name', 'OhneVideo');
    await page.uncheck('#save-anim');
    await page.click('[data-save="new"]');
    await expect(page.locator('#toast')).toHaveText(/gespeichert|saved/i);
    await page.click('[data-tab="start"]');
    await expect(page.locator('[data-gact="open"]')).toHaveCount(2);
    // Fraktal ohne Video öffnen: die vorhandenen Momente bleiben stehen, Häkchen nicht vorbelegt
    await page.locator('[data-gact="open"]', { hasText: 'OhneVideo' }).click();
    await page.click('#tab-video');
    await expect(page.locator('[data-vact="del"]')).toHaveCount(2);
    await page.click('#btn-save');
    await expect(page.locator('#save-anim')).not.toBeChecked();
    await page.click('#save-close');
    // Fraktal mit Video öffnen: seine Momente, Häkchen vorbelegt
    await page.click('[data-tab="start"]');
    await page.locator('[data-gact="open"]', { hasText: 'MitVideo' }).click();
    await page.click('#tab-video');
    await expect(page.locator('[data-vact="del"]')).toHaveCount(2);
    await page.click('#btn-save');
    await expect(page.locator('#save-anim')).toBeChecked();
  });

  test('Paletten: viele fertige, eigene speichern, anwenden, löschen', async ({ page }) => {
    page.on('dialog', (d) => d.accept());
    await stubAuth(page, false);
    await page.goto(URL);
    await page.click('[data-tab="color"]');
    expect(await page.locator('[data-act="palette"]').count()).toBeGreaterThanOrEqual(26);
    await page.click('[data-act="palette"][data-id="spectrum"]');
    await page.fill('#pal-name', 'Meine Testpalette');
    await page.click('[data-act="savepal"]');
    await expect(page.locator('[data-act="mypal"]')).toHaveCount(1);
    await expect(page.locator('[data-act="mypal"]')).toContainText('Meine Testpalette');
    // bleibt nach dem Neuladen erhalten und lässt sich anwenden
    await page.reload();
    await page.click('[data-tab="color"]');
    await page.click('[data-act="palette"][data-id="fire"]');
    await page.click('[data-act="mypal"]');
    await expect(page.locator('#grad-bar [data-stop]')).toHaveCount(12);
    await page.click('[data-act="delpal"]');
    await expect(page.locator('[data-act="mypal"]')).toHaveCount(0);
  });

  test('Paletten: nach der Anmeldung im Konto (Emulator)', async ({ page, request }) => {
    test.skip(!process.env.FRAKTALOSKOP_EMULATOR, 'nur mit laufenden Firebase-Emulatoren');
    const email = `p${Date.now()}@example.com`;
    await request.post('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake', { data: { email, password: 'geheim123', returnSecureToken: true } });
    await page.goto(URL + '?emulator');
    await page.click('[data-tab="color"]');
    await page.fill('#pal-name', 'Vor dem Login');
    await page.click('[data-act="savepal"]');
    await page.evaluate(([e]) => (window as any).firebase.auth().signInWithEmailAndPassword(e, 'geheim123'), [email]);
    await expect(page.locator('#btn-save')).toBeVisible();
    await expect(page.locator('[data-act="mypal"]')).toHaveCount(1);
    // liegt jetzt im Konto: in einem frischen Browser nach Anmeldung sichtbar
    const ctx2 = await page.context().browser()!.newContext();
    const p2 = await ctx2.newPage();
    await p2.goto(URL + '?emulator');
    await p2.evaluate(([e]) => (window as any).firebase.auth().signInWithEmailAndPassword(e, 'geheim123'), [email]);
    await p2.click('[data-tab="color"]');
    await expect(p2.locator('[data-act="mypal"]')).toContainText('Vor dem Login');
    await ctx2.close();
  });

  test('Eintrag im More-Menü der Startseite', async ({ page }) => {
    await page.goto('/index.html');
    await expect(page.locator('a[href="fractaloscope/"]').first()).toHaveText(/Fractaloscope/);
  });
});
