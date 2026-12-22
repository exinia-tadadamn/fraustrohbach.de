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
  test('Karteikarte wird erst nach Anhören und Übersetzung abgehakt – ohne Mikrofon', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(() => {
      localStorage.setItem('drakenjager.save.v1', JSON.stringify({ v: 1, seenIntro: true, cardDir: 'nl', settings: { autoplay: false } }));
      (window as any).__srUsed = false;
      class FakeSR { start() { (window as any).__srUsed = true; } stop() {} }
      (window as any).SpeechRecognition = FakeSR; (window as any).webkitSpeechRecognition = FakeSR;
    });
    await page.goto('/drakenjager/#/karten');
    await page.locator('#start').click();
    await expect(page.locator('.front .fc-word')).toHaveText('de man');
    await page.locator('#tr').fill('Mann');
    await page.locator('#tf button').click();
    await expect(page.locator('#flip')).not.toHaveClass(/won/);
    await expect(page.locator('#mic')).toHaveCount(0);
    await page.locator('#play').click();
    await expect(page.locator('#flip')).toHaveClass(/won/);
    expect(await page.evaluate(() => (window as any).__srUsed)).toBe(false);
    await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('drakenjager.save.v1')!).cards?.['de man']?.box)).toBe(1);
    expect(errors).toEqual([]);
  });
  test('Lese-Lupe zeigt immer eine Übersetzung; Verben lassen sich konjugieren', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(() => localStorage.setItem('drakenjager.save.v1', JSON.stringify({ v: 1, seenIntro: true, cardDir: 'nl', settings: { autoplay: false } })));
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

  test('Shop: Gekauftes bleibt, Waffe/Rüstung kaufbar, bei 0 HP bleibt der Fortschritt', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(() => {
      if (sessionStorage.getItem('seeded')) return; sessionStorage.setItem('seeded', '1');
      localStorage.setItem('drakenjager.save.v1', JSON.stringify({ v: 1, seenIntro: true, lvl: 3, xp: 40, points: 1000, hp: 5, armor: 0,
        inv: { hint: 0, boost: 0, owned: ['outfit:space', 'hat:crown'], eq: { fur: 'orange', outfit: 'space', hat: 'crown' } } }));
    });
    await page.goto('/drakenjager/#/shop/armor');
    await page.locator('[data-buy="helm|titan"]').click();
    await page.goto('/drakenjager/#/shop/weapon');
    await page.locator('[data-buy="weapon|saberBlue"]').click();
    await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('drakenjager.save.v1') || '{}').inv?.eq?.weapon)).toBe('saberBlue');
    const inv = await page.evaluate(() => JSON.parse(localStorage.getItem('drakenjager.save.v1') || '{}').inv);
    expect(inv.owned).toEqual(expect.arrayContaining(['outfit:space', 'hat:crown', 'helm:titan', 'weapon:saberBlue']));
    expect(inv.eq.hat).toBeNull();
    expect(inv.eq.weapon).toBe('saberBlue');
    // Falsche Antworten bis 0 HP (Titanhelm fängt zuerst 10 ab)
    await page.goto('/drakenjager/#/quest/a0-1');
    // nur falsche Optionen anklicken (richtige würden heilen)
    const right: string[] = await page.evaluate(async () => (await import('./js/content.js')).LESSON['a0-1'].quest.text.flatMap((p: string) => [...p.matchAll(/\{\{(.+?)\}\}/g)].map(m => m[1].split('|')[0])));
    for (let n = 0; n < 20 && !(await page.locator('.modal h2', { hasText: 'Notlandung' }).count()); n++) {
      const opts = page.locator('.qgap .qopt:not([disabled])');
      const all = await opts.evaluateAll(els => els.map(e => (e as HTMLElement).dataset.o));
      const k = all.findIndex(o => !right.includes(o!));
      await opts.nth(k).click();
    }
    await expect(page.locator('.modal h2', { hasText: 'Notlandung' })).toBeVisible();
    await expect(page.locator('.modal')).toContainText('Fortschritt bleibt erhalten');
    await page.locator('.modal [data-close]').click();
    await expect(page).toHaveURL(/quest\/a0-1/);
    await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('drakenjager.save.v1') || '{}').hp)).toBeGreaterThan(0);
    const s = await page.evaluate(() => JSON.parse(localStorage.getItem('drakenjager.save.v1') || '{}'));
    expect(s.lvl).toBe(3);
    expect(s.hp).toBeGreaterThan(0);
    expect(s.inv.owned).toContain('weapon:saberBlue');
    expect(errors).toEqual([]);
  });

  test('Karteikarte Deutsch → Niederländisch und Konjugationsregeln mit Tipp', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(() => {
      localStorage.setItem('drakenjager.save.v1', JSON.stringify({ v: 1, seenIntro: true, cardDir: 'de', cardDeck: 'L:a1-1', settings: { autoplay: false, free: true }, bosses: { 'A1.0': true } }));
      (window as any).SpeechRecognition = undefined; (window as any).webkitSpeechRecognition = undefined;
    });
    await page.goto('/drakenjager/#/karten');
    await page.locator('#start').click();
    await expect(page.locator('.face.front .eyebrow')).toContainText('Deutsch');
    await expect(page.locator('#speak-ui')).toBeHidden();
    const nl = await page.evaluate(() => document.querySelector('.face.back .fc-word')!.textContent!);
    await page.locator('#tr').fill(nl);
    await page.locator('#tf button').click();
    await expect(page.locator('#tfb')).toContainText('Richtig');
    await expect(page.locator('#flip')).toHaveClass(/flipped/);
    await expect(page.locator('#speak-ui')).toBeVisible();
    await page.goto('/drakenjager/#/karten/verben');
    await expect(page.locator('.conj-rules')).toContainText('Konjugationsregeln');
    await page.locator('#konj').click();
    await expect(page.locator('.konj-rule')).toBeVisible();
    await page.locator('#tipb').click();
    await expect(page.locator('#ktip li').first()).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('Jetpack-Flug: richtiges Tor gibt Punkte, Ergebnis wird gespeichert', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(() => localStorage.setItem('drakenjager.save.v1', JSON.stringify({ v: 1, seenIntro: true, settings: { autoplay: false } })));
    await page.goto('/drakenjager/#/karten/jetpack');
    await page.locator('#jp-go').click();
    await page.locator('#jp').click();
    await page.evaluate(() => { const g = (window as any).__jetpack; (window as any).__bot = setInterval(() => { if (!g.wall) return; const idx = g.wall.q.opts.indexOf(g.wall.q.right); const ty = g.TOP + (idx + 0.5) * (g.H - g.TOP) / 3; g.thrust = g.y > ty; }, 20); });
    await expect.poll(() => page.evaluate(() => (window as any).__jetpack.okN), { timeout: 20000 }).toBeGreaterThanOrEqual(2);
    await page.locator('#jp-quit').click();
    await expect(page.locator('#jp-again')).toBeVisible();
    await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('drakenjager.save.v1') || '{}').jetpack?.best || 0)).toBeGreaterThan(0);
    expect(errors).toEqual([]);
  });

  test('Kit: Satz-Schmiede und Gesprächs-Simulator zählen für die Tagesmission', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(() => { if (!localStorage.getItem('drakenjager.save.v1')) localStorage.setItem('drakenjager.save.v1', JSON.stringify({ v: 1, seenIntro: true, settings: { autoplay: false, buddy: false } })); });
    const esc = (t: string) => new RegExp('^' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$');
    await page.goto('/drakenjager/#/kit/schmiede');
    await page.locator('#fstart').click();
    const de = await page.locator('.de-big').textContent();
    const nl = await page.evaluate(async de => { const { PHRASES } = await import('./js/content.js'); return PHRASES.flatMap((c: any) => c.items).find((i: any) => i[1] === de)[0]; }, de);
    const toks: string[] = await page.evaluate(async nl => (await import('./js/kitspiel.js')).tokens(nl), nl);
    for (const t of toks) await page.locator('#tiles .tile:not(.used)').filter({ hasText: esc(t) }).first().click();
    await page.locator('#fcheck').click();
    await expect(page.locator('.fb.ok')).toBeVisible();
    await page.goto('/drakenjager/#/kit/gespraech');
    await page.locator('.talk-pick[data-id="aankomst"]').click();
    const u = await page.evaluate(async () => (await import('./js/data/gespraeche.js')).default[0].turns[0]);
    await page.locator('#step1 .opt', { hasText: u.aDe }).click();
    const t2: string[] = await page.evaluate(async nl => (await import('./js/kitspiel.js')).tokens(nl), u.a);
    for (const t of t2) await page.locator('#tiles .tile:not(.used)').filter({ hasText: esc(t) }).first().click();
    await page.locator('#tcheck').click();
    await expect(page.locator('#tfb .fb.ok')).toBeVisible();
    await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('drakenjager.save.v1') || '{}').kitDay?.n || 0)).toBe(2);
    expect(errors).toEqual([]);
  });

  test('Grammatik-Werkstatt ist sofort offen, ohne Drachen', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(() => { if (!localStorage.getItem('drakenjager.save.v1')) localStorage.setItem('drakenjager.save.v1', JSON.stringify({ v: 1, seenIntro: true, settings: { autoplay: false, buddy: false } })); });
    await page.goto('/drakenjager/#/karte/A1.0');
    await page.locator('.extra-line [data-go="#/karte/GW"]').click();
    await expect(page.locator('h1')).toHaveText('Grammatik-Werkstatt');
    await expect(page.locator('.planet.open')).toHaveCount(7);
    await expect(page.locator('[data-boss]')).toHaveCount(0);
    await page.locator('.planet.open').first().click();
    await expect(page).toHaveURL(/#\/lektion\/gw-1$/);
    await page.goto('/drakenjager/#/atlas');
    await expect(page.locator('.atlas-lv', { hasText: 'Grammatik-Werkstatt' })).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('Medien: Abhaken zählt für die Tagesmission, eigene Sätze landen in der Schmiede', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(() => { if (!localStorage.getItem('drakenjager.save.v1')) localStorage.setItem('drakenjager.save.v1', JSON.stringify({ v: 1, seenIntro: true, settings: { autoplay: false, buddy: false } })); });
    await page.goto('/drakenjager/#/kit/medien');
    await expect(page.locator('a[target="_blank"]').first()).toHaveAttribute('rel', /noopener/);
    await page.locator('[data-heard="nos-mt"]').click();
    await expect(page.locator('[data-heard="nos-mt"]')).toBeDisabled();
    await page.locator('.kit-tabs a', { hasText: 'Meine Sätze' }).click();
    await expect(page).toHaveURL(/#\/kit\/meine$/);
    await page.fill('#mine-nl', 'Dat is echt gezellig.');
    await page.fill('#mine-de', 'Das ist echt gemütlich.');
    await page.click('#mine-add');
    await expect(page.locator('.mine-row')).toHaveCount(1);
    await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('drakenjager.save.v1') || '{}').kitDay?.n || 0)).toBe(3);
    await page.goto('/drakenjager/#/kit/schmiede');
    await page.selectOption('#fcat', 'mine');
    await page.click('#fstart');
    await expect(page.locator('.de-big')).toHaveText('Das ist echt gemütlich.');
    expect(errors).toEqual([]);
  });
});
