/* EXINIA · Tangle-Protokoll — Oberfläche */
(function () {
  'use strict';
  const T = window.TG, FAMS = window.FAMILIES, Schrift = window.Schrift;
  const $ = (id) => document.getElementById(id);
  const FORMATS = { karte: [1000, 1400], kachel: [1000, 1000], buch: [1400, 720] };
  const ICONS = {
    first: '<svg viewBox="0 0 16 16"><path d="M3 2h2v12H3zM14 2v12L6 8z"/></svg>',
    prev: '<svg viewBox="0 0 16 16"><path d="M12 2v12L4 8z"/></svg>',
    play: '<svg viewBox="0 0 16 16"><path d="M4 2v12l10-6z"/></svg>',
    pause: '<svg viewBox="0 0 16 16"><path d="M3 2h4v12H3zM9 2h4v12H9z"/></svg>',
    next: '<svg viewBox="0 0 16 16"><path d="M4 2v12l8-6z"/><path d="M12 2h2v12h-2z"/></svg>',
    last: '<svg viewBox="0 0 16 16"><path d="M2 2v12l8-6z"/><path d="M11 2h2v12h-2zM13.5 2h1v12h-1z"/></svg>'
  };

  const S = {
    fam: 'sanduhr', format: 'karte', ink: 'tusche', cx: 4, loops: true, fractal: false, illusion: false,
    calli: false, calliText: 'Meditationsnotizen', calliStyle: 'stempel', calliPos: 'band',
    pen: 1.5, wobble: 1.1, texture: true, outline: false, seed: 4821, showSteps: false, hilite: true, speed: 1
  };
  const NUM = ['cx', 'pen', 'wobble', 'seed', 'speed'], BOOL = ['loops', 'fractal', 'illusion', 'calli', 'texture', 'outline', 'showSteps', 'hilite'];

  // ---------- Zustand <-> URL ----------
  function readHash() {
    const h = new URLSearchParams(location.hash.slice(1));
    for (const [k, v] of h) {
      if (!(k in S)) continue;
      if (NUM.includes(k)) { const n = parseFloat(v); if (isFinite(n)) S[k] = n; }
      else if (BOOL.includes(k)) S[k] = v === '1';
      else S[k] = v;
    }
    if (!FAMS.some(f => f.id === S.fam)) { pendingFam = /^u-[\w-]+$/.test(S.fam) ? S.fam : null; S.fam = 'sanduhr'; }
    if (!FORMATS[S.format]) S.format = 'karte';
    if (!T.PALETTES[S.ink]) S.ink = 'tusche';
    S.cx = Math.max(1, Math.min(10, Math.round(S.cx)));
  }
  let pendingFam = null; // eigene Familie aus dem Link, die erst nach dem Laden der Familien existiert
  let hashTimer;
  function writeHash() {
    clearTimeout(hashTimer);
    hashTimer = setTimeout(() => {
      const p = new URLSearchParams();
      for (const k of Object.keys(S)) p.set(k, BOOL.includes(k) ? (S[k] ? '1' : '0') : S[k]);
      try { history.replaceState(null, '', '#' + p.toString()); } catch (e) { /* eingebettet */ }
    }, 250);
  }

  // ---------- Erzeugen ----------
  let gen = null; // { steps, W, H, R, style, fam }
  function fam() { return FAMS.find(f => f.id === S.fam); }
  function extrasAllowed(key) { return S.cx >= 5 && !!fam().extras[key]; }
  function generate() {
    const F = fam(), [W, H] = FORMATS[S.format];
    const m = Math.min(W, H) * (S.format === 'buch' ? 0.035 : 0.05);
    const R = { x: m, y: m, w: W - 2 * m, h: H - 2 * m };
    const idx = F.user ? 100 + [...F.id].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 900, 7) : FAMS.indexOf(F);
    const o = {
      cx: S.cx, r: T.rng(S.seed * 1013 + idx * 7919 + 1),
      loops: S.loops && extrasAllowed('loops'), fractal: S.fractal && extrasAllowed('fractal'), illusion: S.illusion && extrasAllowed('illusion')
    };
    let steps;
    try { steps = F.gen(R, o); }
    catch (e) { console.error(e); steps = [{ t: 'Fehler', d: String(e), ops: [] }]; }
    steps = steps.filter(s => s.ops.length);
    if (S.calli) steps = steps.concat(Schrift.steps(R, { text: S.calliText, style: S.calliStyle, pos: S.calliPos, seed: S.seed }));
    const pal = T.PALETTES[S.ink];
    const hiColor = (S.ink === 'petrol' || S.ink === 'void') ? '#f9a825' : '#06b6d4';
    const style = { pal, pen: S.pen, wobble: S.wobble, texture: S.texture, outline: S.outline, seed: S.seed, frameClip: T.rectPoly(R), hiColor };
    gen = { steps, W, H, R, style, F, idx };
    player.cur = S.showSteps ? 0 : steps.length - 1;
    player.t = S.showSteps ? 0 : 1;
    player.base = null; player.baseFor = -1;
    if (layout() !== false) draw();
    updateReadouts();
    renderStepouts();
    writeHash();
  }

  // ---------- Zeichnen ----------
  const cv = $('cv');
  const main = new T.Renderer(cv);
  let off = null;
  function layout() {
    const frame = $('frame');
    if (frame.clientWidth < 80) return false;
    const availW = frame.clientWidth - 56;
    const availH = Math.max(320, window.innerHeight * 0.78);
    const ar = gen.W / gen.H;
    let w = availW, h = w / ar;
    if (h > availH) { h = availH; w = h * ar; }
    cv.style.width = Math.round(w) + 'px'; cv.style.height = Math.round(h) + 'px';
    const dpr = Math.min(2.5, window.devicePixelRatio || 1);
    main.setup(gen.W, gen.H, (w * dpr) / gen.W, gen.style);
    player.base = null; player.baseFor = -1;
  }
  function baseCanvas() {
    if (player.base && player.baseFor === player.cur) return player.base;
    if (!off) off = new T.Renderer(document.createElement('canvas'));
    off.setup(gen.W, gen.H, main.s, gen.style);
    off.fcache = main.fcache;
    off.render(gen.steps, player.cur - 1, 1, {});
    player.base = off.canvas; player.baseFor = player.cur;
    return off.canvas;
  }
  function draw() {
    const fold = S.format === 'buch';
    if (!S.showSteps) { main.render(gen.steps, gen.steps.length - 1, 1, { fold }); return; }
    const step = gen.steps[player.cur];
    if (!step) { main.render([], -1, 1, { fold }); return; }
    main.renderStep(step, player.t, S.hilite && player.t < 1.0001 && S.hilite, baseCanvas(), fold);
    updateStepText();
  }

  // ---------- Schritt-Player ----------
  const player = { cur: 0, t: 0, playing: false, raf: 0, last: 0, wait: 0, base: null, baseFor: -1 };
  function stepDuration(s) {
    let w = 0; for (const o of s.ops) w += o.k === 'F' ? 0.25 : o.k === 'P' ? 2 : 0.4 + Math.min(4, T.polyLen(o.pts) / 260);
    return Math.min(9, 1.2 + w / 22) / S.speed;
  }
  function tick(now) {
    if (!player.playing) return;
    const dt = Math.min(0.1, (now - player.last) / 1000); player.last = now;
    const step = gen.steps[player.cur];
    if (player.t < 1) {
      player.t = Math.min(1, player.t + dt / stepDuration(step));
      draw();
    } else {
      player.wait += dt;
      if (player.wait > 0.9 / S.speed) {
        player.wait = 0;
        if (player.cur < gen.steps.length - 1) { player.cur++; player.t = 0; draw(); markStepout(); }
        else { setPlaying(false); draw(); }
      }
    }
    player.raf = requestAnimationFrame(tick);
  }
  function setPlaying(on) {
    player.playing = on;
    $('play').innerHTML = on ? ICONS.pause : ICONS.play;
    $('play').setAttribute('aria-label', on ? 'Pause' : 'Abspielen');
    cancelAnimationFrame(player.raf);
    if (on) {
      if (player.t >= 1 && player.cur >= gen.steps.length - 1) { player.cur = 0; player.t = 0; }
      player.last = performance.now(); player.wait = 0; player.raf = requestAnimationFrame(tick);
    }
  }
  function goStep(k, animate) {
    k = Math.max(0, Math.min(gen.steps.length - 1, k));
    player.cur = k; player.t = animate ? 0 : 1;
    draw(); markStepout();
    if (animate) setPlaying(true);
  }
  function updateStepText() {
    const n = gen.steps.length, s = gen.steps[player.cur];
    $('stepNo').textContent = 'SCHRITT ' + String(player.cur + 1).padStart(2, '0') + ' / ' + String(n).padStart(2, '0');
    $('stepTitle').textContent = s ? s.t : '';
    $('stepDesc').textContent = s ? s.d : '';
  }
  function markStepout() {
    document.querySelectorAll('.stepout').forEach((b, i) => {
      if (i === player.cur) {
        b.setAttribute('aria-current', 'step');
        const box = b.parentElement, l = b.offsetLeft - box.offsetLeft;
        if (l < box.scrollLeft || l + b.offsetWidth > box.scrollLeft + box.clientWidth) box.scrollTo({ left: l - 20, behavior: 'smooth' });
      }
      else b.removeAttribute('aria-current');
    });
  }

  // Step-outs: kumulativ, Schritt für Schritt
  let soToken = 0;
  function renderStepouts(cb) {
    const box = $('stepouts');
    const token = ++soToken;
    box.innerHTML = '';
    if (!S.showSteps && !cb) return;
    const thumbs = [];
    const hPx = 96 * Math.min(2, window.devicePixelRatio || 1);
    const sc = cb ? cb.scale : hPx / gen.H;
    const sr = new T.Renderer(document.createElement('canvas'));
    sr.setup(gen.W, gen.H, sc, gen.style);
    sr.background();
    gen.steps.forEach((s, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'stepout'; b.title = s.t;
      const c = document.createElement('canvas'); c.width = sr.canvas.width; c.height = sr.canvas.height;
      const lab = document.createElement('span'); lab.textContent = String(i + 1).padStart(2, '0');
      b.append(c, lab);
      b.addEventListener('click', () => { setPlaying(false); goStep(i, true); });
      if (!cb) box.appendChild(b);
      thumbs.push(c);
    });
    let i = 0;
    const one = () => {
      if (token !== soToken) return;
      const s = gen.steps[i];
      const ctx = sr.ctx;
      ctx.setTransform(sc, 0, 0, sc, 0, 0);
      ctx.save(); sr.applyClip(gen.style.frameClip);
      for (const o of s.ops) sr.drawOp(o, 1, false);
      ctx.restore();
      const x = thumbs[i].getContext('2d'); x.drawImage(sr.canvas, 0, 0);
      if (S.format === 'buch') { const r2 = new T.Renderer(thumbs[i]); r2.W = gen.W; r2.H = gen.H; r2.style = gen.style; r2.ctx.setTransform(sc, 0, 0, sc, 0, 0); r2.fold(); }
      i++;
      if (i < gen.steps.length) setTimeout(one, 0);
      else if (cb) cb.done(thumbs);
    };
    if (gen.steps.length) setTimeout(one, 0);
    markStepout();
  }

  // ---------- Steuerung ----------
  function seg(id, key, after) {
    const el = $(id);
    const sync = () => el.querySelectorAll('button').forEach(b => b.setAttribute('aria-checked', String(b.dataset.v === S[key])));
    el.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; S[key] = b.dataset.v; sync(); (after || generate)(); });
    sync();
    return sync;
  }
  function syncExtras() {
    const F = fam();
    $('extrasLock').textContent = S.cx >= 5 ? 'aktiv' : 'ab Stufe 5';
    ['loops', 'fractal', 'illusion'].forEach(k => {
      const ok = extrasAllowed(k);
      const inp = $(k); inp.disabled = !ok; inp.checked = S[k];
      inp.closest('.check').classList.toggle('disabled', !ok);
      $(k + 'Hint').textContent = F.extras[k] ? F.extras[k] : 'bei diesem Muster nicht vorgesehen';
    });
  }
  function updateReadouts() {
    $('cxOut').textContent = String(S.cx).padStart(2, '0') + ' / 10';
    $('penOut').textContent = S.pen.toFixed(1);
    $('wobbleOut').textContent = S.wobble.toFixed(1);
    $('roTL').textContent = 'REC // SEQ ' + String(S.seed).padStart(6, '0') + ' · STUFE ' + String(S.cx).padStart(2, '0');
    $('roBR').textContent = 'LENS Z-' + String(gen.idx + 1).padStart(2, '0') + ' · ' + gen.steps.length + ' SCHRITTE';
    const dna = (fam().dna || '').trim();
    $('famHint').textContent = dna ? dna.split('. ')[0].replace(/\.?$/, '.') : (fam().user ? 'Eigene Familie.' : '');
  }
  function syncSteps() {
    $('player').hidden = !S.showSteps;
    $('hiWrap').style.display = S.showSteps ? '' : 'none';
  }

  function init() {
    readHash();
    // Musterliste
    buildFamSelect();
    $('fam').addEventListener('change', () => {
      const F = FAMS.find(f => f.id === $('fam').value);
      if (F && F.preset) { loadFam(F.id, presetOf(F), true); return; }
      S.fam = $('fam').value; syncExtras(); generate();
    });
    seg('format', 'format');
    seg('calliStyle', 'calliStyle');
    seg('calliPos', 'calliPos');
    // Tinten
    const inkBox = $('ink');
    const syncInk = () => inkBox.querySelectorAll('.swatch').forEach(b => b.setAttribute('aria-checked', String(b.dataset.v === S.ink)));
    Object.entries(T.PALETTES).forEach(([k, p]) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'swatch'; b.dataset.v = k; b.title = p.name; b.setAttribute('role', 'radio'); b.setAttribute('aria-label', p.name);
      b.style.background = p.paper; const sp = document.createElement('span'); sp.style.background = p.ink; b.appendChild(sp);
      b.addEventListener('click', () => { S.ink = k; syncInk(); generate(); });
      inkBox.appendChild(b);
    });
    syncInk();
    // Regler
    $('cx').value = S.cx;
    $('cx').addEventListener('input', () => { S.cx = +$('cx').value; syncExtras(); updateReadouts(); debounceGen(); });
    ['pen', 'wobble'].forEach(k => { $(k).value = S[k]; $(k).addEventListener('input', () => { S[k] = +$(k).value; updateReadouts(); debounceGen(); }); });
    $('speed').value = S.speed; $('speed').addEventListener('input', () => { S.speed = +$('speed').value; writeHash(); });
    ['loops', 'fractal', 'illusion', 'texture', 'outline'].forEach(k => { $(k).checked = S[k]; $(k).addEventListener('change', () => { S[k] = $(k).checked; generate(); }); });
    $('calli').checked = S.calli; $('calliBox').hidden = !S.calli;
    $('calli').addEventListener('change', () => { S.calli = $('calli').checked; $('calliBox').hidden = !S.calli; generate(); });
    $('calliText').value = S.calliText;
    $('calliText').addEventListener('input', () => { S.calliText = $('calliText').value; debounceGen(); });
    $('seed').value = S.seed;
    $('seed').addEventListener('change', () => { const n = parseInt($('seed').value, 10); if (isFinite(n)) { S.seed = Math.abs(n) % 1000000; generate(); } });
    $('newBtn').addEventListener('click', newSeq);
    document.querySelectorAll('[data-surprise]').forEach(b => b.addEventListener('click', surprise));
    $('showSteps').checked = S.showSteps;
    $('showSteps').addEventListener('change', () => { S.showSteps = $('showSteps').checked; setPlaying(false); syncSteps(); generate(); if (S.showSteps) setPlaying(true); });
    $('hilite').checked = S.hilite;
    $('hilite').addEventListener('change', () => { S.hilite = $('hilite').checked; draw(); writeHash(); });
    // Player
    for (const k of ['first', 'prev', 'next', 'last']) $(k).innerHTML = ICONS[k];
    $('play').innerHTML = ICONS.play;
    $('play').addEventListener('click', () => setPlaying(!player.playing));
    $('first').addEventListener('click', () => { setPlaying(false); goStep(0, false); player.t = 0; draw(); });
    $('prev').addEventListener('click', () => { setPlaying(false); goStep(player.t < 1 ? player.cur : player.cur - 1, true); });
    $('next').addEventListener('click', () => { setPlaying(false); goStep(player.cur + 1, true); });
    $('last').addEventListener('click', () => { setPlaying(false); goStep(gen.steps.length - 1, false); });
    // Export
    $('pngBtn').addEventListener('click', exportPNG);
    $('printBtn').addEventListener('click', printSheet);
    // Thema
    $('themeBtn').addEventListener('click', () => {
      const d = document.body.dataset.theme === 'dark';
      document.body.dataset.theme = d ? 'light' : 'dark';
      $('themeBtn').textContent = d ? 'Void' : 'Daylight';
    });
    // Tastatur
    document.addEventListener('keydown', (e) => {
      if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) && e.target.type !== 'checkbox' && e.target.type !== 'range') return;
      if (e.key === 'n' || e.key === 'N') newSeq();
      if ((e.key === 'z' || e.key === 'Z') && !e.ctrlKey && !e.metaKey) surprise();
      if ((e.key === 'g' || e.key === 'G') && !e.ctrlKey && !e.metaKey && window.TangleApp.saveToGallery) window.TangleApp.saveToGallery();
      if (!S.showSteps) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); setPlaying(false); goStep(player.cur + 1, true); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); setPlaying(false); goStep(player.cur - 1, true); }
      if (e.key === ' ' && e.target === document.body) { e.preventDefault(); setPlaying(!player.playing); }
    });
    let rt; const relayout = () => { clearTimeout(rt); rt = setTimeout(() => { if (layout() !== false) draw(); }, 150); };
    window.addEventListener('resize', relayout); window.addEventListener('afterprint', relayout);
    // Nav-Markierung
    const links = document.querySelectorAll('.topbar nav a');
    const io = new IntersectionObserver((ents) => ents.forEach(en => { if (en.isIntersecting) links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id)); }), { rootMargin: '-40% 0px -55% 0px' });
    ['generator', 'galerie', 'archiv', 'analyse'].forEach(id => { if ($(id)) io.observe($(id)); });

    $('ovClose').addEventListener('click', () => { $('overlay').hidden = true; });
    $('overlay').addEventListener('click', (e) => { if (e.target === $('overlay')) $('overlay').hidden = true; });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') $('overlay').hidden = true; });
    buildArchiv(); buildDNA();
    syncExtras(); syncSteps();
    generate();
    if (S.showSteps) setPlaying(true);
  }
  let dg; function debounceGen() { clearTimeout(dg); dg = setTimeout(generate, 120); }
  function newSeq() { S.seed = Math.floor(Math.random() * 999999) + 1; $('seed').value = S.seed; generate(); if (S.showSteps) setPlaying(true); }

  function syncControls() {
    $('fam').value = S.fam;
    $('calli').checked = S.calli; $('calliBox').hidden = !S.calli;
    $('calliText').value = S.calliText;
    ['loops', 'fractal', 'illusion', 'texture', 'outline'].forEach(k => $(k).checked = S[k]);
    $('cx').value = S.cx; $('pen').value = S.pen; $('wobble').value = S.wobble; $('seed').value = S.seed;
    document.querySelectorAll('#calliStyle button').forEach(b => b.setAttribute('aria-checked', String(b.dataset.v === S.calliStyle)));
    document.querySelectorAll('#calliPos button').forEach(b => b.setAttribute('aria-checked', String(b.dataset.v === S.calliPos)));
    document.querySelectorAll('#ink .swatch').forEach(b => b.setAttribute('aria-checked', String(b.dataset.v === S.ink)));
    document.querySelectorAll('#format button').forEach(b => b.setAttribute('aria-checked', String(b.dataset.v === S.format)));
    syncExtras();
  }
  function loadFam(id, extra, noScroll) {
    if (!FAMS.some(f => f.id === id)) id = S.fam;
    S.fam = id; Object.assign(S, extra || {});
    if (!FORMATS[S.format]) S.format = 'karte';
    if (!T.PALETTES[S.ink]) S.ink = 'tusche';
    S.cx = Math.max(1, Math.min(10, Math.round(S.cx)));
    syncControls(); generate();
    if (S.showSteps) setPlaying(true);
    if (!noScroll) document.getElementById('generator').scrollIntoView({ behavior: 'smooth' });
  }

  // ---------- Überrasch mich ----------
  const ZUFALL_TEXTE = ['Meditationsnotizen', 'Stille', 'Atem', 'Schleife', 'Jetzt', 'Fokus', 'Musterfrequenz', 'Langsam', 'Hier', 'Linie um Linie'];
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const chance = (p) => Math.random() < p;
  const shuffleState = { busy: false, timer: 0, fade: 0 };
  function surprisePreset() {
    // Gelegentlich aus einer eigenen hochgeladenen Vorlage schöpfen
    const own = (window.TangleApp.ownTemplates || (() => []))();
    if (own.length && chance(0.2)) {
      const v = pick(own);
      return { fam: v.fam, extra: { ink: v.ink, format: v.format, cx: v.cx, calli: false, loops: chance(0.6), fractal: chance(0.4), illusion: chance(0.4) }, from: v.title };
    }
    let id; do { id = pick(FAMS).id; } while (id === S.fam && FAMS.length > 1);
    const F = FAMS.find(f => f.id === id);
    const cx = pick([2, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 9]);
    const ex = { loops: false, fractal: false, illusion: false };
    if (cx >= 5) {
      const ok = ['loops', 'fractal', 'illusion'].filter(k => F.extras[k]);
      ok.forEach(k => { ex[k] = chance(0.5); });
      if (cx >= 6 && ok.length && !ok.some(k => ex[k])) ex[pick(ok)] = true;
    }
    const inks = ['tusche', 'tusche', 'petrol', 'petrol', 'tanne', 'tanne', 'pflaume', 'void'];
    const calli = chance(0.25);
    return {
      fam: id, extra: Object.assign(ex, {
        cx, ink: pick(inks), format: pick(['karte', 'karte', 'kachel', 'buch']),
        pen: Math.round((1 + Math.random() * 1.2) * 10) / 10, wobble: Math.round((0.6 + Math.random() * 1.2) * 10) / 10,
        calli, calliText: calli ? pick(ZUFALL_TEXTE) : S.calliText, calliStyle: pick(['feder', 'stempel', 'stempel', 'linie']), calliPos: pick(['band', 'kopf', 'fuss', 'seite']),
        seed: Math.floor(Math.random() * 999999) + 1
      })
    };
  }
  function surprise() {
    if (shuffleState.busy) return;
    shuffleState.busy = true;
    setPlaying(false);
    const P = surprisePreset();
    if (!P.extra.seed) P.extra.seed = Math.floor(Math.random() * 999999) + 1;
    const frame = $('frame'), ro = $('roTR'), btns = document.querySelectorAll('[data-surprise]');
    btns.forEach(b => b.classList.add('rolling'));
    frame.classList.add('shuffling');
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let n = 0; const total = reduce ? 0 : 9;
    clearTimeout(shuffleState.fade); ro.hidden = false; ro.classList.remove('fade');
    const roll = () => {
      if (n < total) {
        ro.textContent = 'ZUFALL // ' + pick(FAMS).name.toUpperCase() + ' · ' + String(Math.floor(Math.random() * 999999)).padStart(6, '0');
        n++; shuffleState.timer = setTimeout(roll, 55 + n * 9); return;
      }
      loadFam(P.fam, P.extra, true);
      frame.classList.remove('shuffling');
      btns.forEach(b => b.classList.remove('rolling'));
      const bits = [gen.F.name.toUpperCase(), 'STUFE ' + String(S.cx).padStart(2, '0'), T.PALETTES[S.ink].name.split(' ')[0].toUpperCase()];
      if (S.loops && extrasAllowed('loops')) bits.push('SCHLEIFEN');
      if (S.fractal && extrasAllowed('fractal')) bits.push('FRAKTAL');
      if (S.illusion && extrasAllowed('illusion')) bits.push('TÄUSCHUNG');
      if (S.calli) bits.push('SCHRIFT');
      ro.textContent = (P.from ? 'ZUFALL // AUS „' + P.from.toUpperCase() + '“ · ' : 'ZUFALL // ') + bits.join(' · ');
      shuffleState.fade = setTimeout(() => ro.classList.add('fade'), 4200);
      shuffleState.busy = false;
    };
    roll();
  }

  // ---------- Archiv & Analyse ----------
  const ARCHIV = [
    ['01', 'sanduhr', 'Sanduhr-Raster', 'Tusche auf Papier. Schachbrett aus Sanduhren und Schraffur, eine Störung oben rechts.', { ink: 'tusche', format: 'karte' }],
    ['02', 'paradox', 'Paradox & Streifen', 'Petrol, Doppelseite. Diagonale Streifenbänder zwischen Paradox-Wirbeln.', { ink: 'petrol', format: 'buch', cx: 6 }],
    ['03', 'faecher', 'Fächerblüten', 'Petrol, Doppelseite. Fächer aus allen Ecken, Grund satt gefüllt.', { ink: 'petrol', format: 'buch' }],
    ['06', 'paradox', 'Paradox frei', 'Tannengrün. Frei zerlegte Dreiecke, jedes ein Wirbel.', { ink: 'tanne', format: 'buch', cx: 7 }],
    ['07', 'boegen', 'Bogen-Kolonnen', 'Tannengrün. Schlaufen voller Bögen, Spiralen in den Ecken, leeres Band.', { ink: 'tanne', format: 'buch' }],
    ['08', 'paradox', 'Paradox-Raster', 'Petrol. Quadratraster, jedes Quadrat in zwei Wirbel geteilt.', { ink: 'petrol', format: 'buch', cx: 4 }],
    ['09', 'strahlen', 'Strahlen-Schach', 'Tannengrün. Strahlenkranz links, Perspektiv-Schachbrett rechts.', { ink: 'tanne', format: 'buch' }],
    ['10', 'kaskade', 'Kästchen-Kaskade', 'Petrol. Rautengitter aus ineinander gesetzten Quadraten mit Perlnähten.', { ink: 'petrol', format: 'buch' }],
    ['11', 'wiese', 'Blütenwiese hoch', 'Tannengrün, hochkant über den Falz. Dichte Blüten um eine Figur.', { ink: 'tanne', format: 'karte', cx: 8 }],
    ['12', 'splitter', 'Splitterglas', 'Petrol. Breite Bänder, weiße Dreiecke dazwischen.', { ink: 'petrol', format: 'buch' }],
    ['13', 'wiese', 'Blütenwiese', 'Tannengrün. Große Mittelblüte auf dem Falz, Akzente in Mint und Lindgrün.', { ink: 'tanne', format: 'buch', cx: 3 }],
    ['14', 'echo', 'Echo-Inseln', 'Tannengrün. Stern, Siebeneck, Dreieck und ihre Echos.', { ink: 'tanne', format: 'buch', cx: 4 }],
    ['15', 'calli', 'Meditationsnotizen', 'Stempelschrift, fünfmal wiederholt, mit Jahreszahl im Seitenstreifen.', { calli: true, calliStyle: 'stempel', calliPos: 'band', calliText: 'Meditationsnotizen', ink: 'tanne', format: 'buch' }],
    ['16', 'faden', 'Fadenstern', 'Tusche. Gespiegelte Fadengrafik mit zwei Rauten-Augen.', { ink: 'tusche', format: 'karte' }],
    ['17', 'ogee', 'Ogee-Garten', 'Petrol. Zwiebelgitter mit Blüten im Wechsel hell und dunkel.', { ink: 'petrol', format: 'karte' }],
    ['18', 'paradox', 'Paradox gespiegelt', 'Pflaume. Wirbel in symmetrischer Komposition um einen Fächer.', { ink: 'pflaume', format: 'karte', cx: 7, illusion: true }],
    ['19', 'rauten', 'Fächer-Rauten', 'Tannengrün. Wellenzeilen, Fächer von Spitze zu Grundlinie.', { ink: 'tanne', format: 'karte' }],
    ['20', 'wellen', 'Wellen-Echo & Blütenpfad', 'Tusche. Verzogenes Echo-Raster mit dunklem Blütenpfad.', { ink: 'tusche', format: 'karte' }]
  ];
  function buildArchiv() {
    const g = $('archivGrid'); g.innerHTML = '';
    const TA = window.TangleApp || {};
    ARCHIV.forEach(([n, id, title, txt, extra]) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'arch';
      b.innerHTML = '<div class="thumb"><img loading="lazy" alt=""><span class="readout-ov tl">REC // ' + n + '</span><span class="readout-ov br">LENS A-' + n + '</span></div><h3></h3><p></p><span class="go">' + (id === 'calli' ? 'Kalligraphie laden' : 'Generator laden') + ' →</span>';
      b.querySelector('img').src = TA.archivSrc ? TA.archivSrc(n) : 'archiv/muster-' + n + '.jpg';
      b.querySelector('img').alt = title;
      b.querySelector('h3').textContent = title; b.querySelector('p').textContent = txt;
      b.addEventListener('click', () => {
        if (id === 'calli') loadFam(S.fam, Object.assign({ cx: S.cx }, extra));
        else loadFam(id, Object.assign({ calli: false }, extra));
      });
      if (!TA.editArchiv) { g.appendChild(b); return; }
      const wrap = document.createElement('div'); wrap.className = 'arch-own';
      const acts = document.createElement('div'); acts.className = 'own-acts';
      const ed = document.createElement('button'); ed.type = 'button'; ed.className = 'ghost'; ed.textContent = 'Bearbeiten';
      ed.addEventListener('click', () => TA.editArchiv(n));
      acts.appendChild(ed);
      if (TA.archivEdited && TA.archivEdited(n)) { const m = document.createElement('span'); m.className = 'readout own-mark'; m.textContent = 'BEARBEITET'; acts.appendChild(m); }
      wrap.append(b, acts); g.appendChild(wrap);
    });
  }
  function famLabel(f) {
    const i = FAMS.indexOf(f), own = FAMS.filter(x => x.user);
    return f.user ? 'E' + String(own.indexOf(f) + 1).padStart(2, '0') : String(i + 1).padStart(2, '0');
  }
  function buildFamSelect() {
    const sel = $('fam'); sel.innerHTML = '';
    const g1 = document.createElement('optgroup'); g1.label = 'Familien aus deinem Archiv';
    const g2 = document.createElement('optgroup'); g2.label = 'Eigene Familien';
    FAMS.forEach(f => { const o = document.createElement('option'); o.value = f.id; o.textContent = famLabel(f) + ' · ' + f.name; (f.user ? g2 : g1).appendChild(o); });
    sel.appendChild(g1); if (g2.children.length) sel.appendChild(g2);
    sel.value = S.fam;
  }
  function presetOf(F) {
    const p = F.preset || {}, o = {};
    if (T.PALETTES[p.ink]) o.ink = p.ink;
    if (FORMATS[p.format]) o.format = p.format;
    if (isFinite(+p.cx) && +p.cx > 0) o.cx = +p.cx;
    ['loops', 'fractal', 'illusion'].forEach(k => { if (typeof p[k] === 'boolean') o[k] = p[k]; });
    return o;
  }
  function buildDNA() {
    const g = $('dnaGrid'); g.innerHTML = '';
    const ownT = (window.TangleApp.ownTemplates || (() => []))();
    FAMS.forEach((f) => {
      const d = document.createElement('article'); d.className = 'dna' + (f.user ? ' own' : '');
      const ex = (k) => (f.extras && f.extras[k]) || '—';
      const mine = ownT.filter(v => v.fam === f.id).length;
      const src = (f.archiv || []).map(a => a.replace('muster-', '#').replace('.jpg', '')).join(' ');
      d.innerHTML = '<span class="readout"></span><h3></h3><p></p><dl><dt>Schleifen</dt><dd></dd><dt>Fraktal</dt><dd></dd><dt>Täuschung</dt><dd></dd></dl><div class="dna-btns"><button class="btn secondary" type="button" data-load>Generator laden</button><button class="btn secondary" type="button" data-edit>Bearbeiten</button></div>';
      d.querySelector('.readout').textContent = 'FAM-' + famLabel(f) + (src ? ' · ' + src : '') + (mine ? ' · ' + mine + ' EIGENE' : '') + (f.algo === 'genom' ? ' · EIGENER ALGORITHMUS' : f.algo === 'basis' || f.user ? ' · ' + (f.mix && f.mix.length > 1 ? 'MISCHUNG' : 'BASIS ' + ((FAMS.find(x => x.id === f.base) || {}).name || '').toUpperCase()) : '');
      d.querySelector('h3').textContent = f.name; d.querySelector('p').textContent = f.dna || 'Noch keine Beschreibung.';
      const dd = d.querySelectorAll('dd'); dd[0].textContent = ex('loops'); dd[1].textContent = ex('fractal'); dd[2].textContent = ex('illusion');
      d.querySelector('[data-load]').addEventListener('click', () => loadFam(f.id, f.preset ? presetOf(f) : null));
      const eb = d.querySelector('[data-edit]');
      if (window.TangleApp.editFamily) eb.addEventListener('click', () => window.TangleApp.editFamily(f.id)); else eb.remove();
      g.appendChild(d);
    });
  }
  // Nach Änderungen an Familien: Auswahl, Karten und ggf. das aktuelle Muster auffrischen
  function refreshFamilies(opts) {
    if (pendingFam && FAMS.some(f => f.id === pendingFam)) { const id = pendingFam; pendingFam = null; buildFamSelect(); buildDNA(); loadFam(id, null, true); return; }
    if (!FAMS.some(f => f.id === S.fam)) { S.fam = 'sanduhr'; buildFamSelect(); buildDNA(); syncExtras(); generate(); return; }
    buildFamSelect(); buildDNA(); syncExtras();
    if (opts && opts.regen && (fam().user || (opts.changed && opts.changed.includes(S.fam)))) generate(); else if (gen) updateReadouts();
  }

  // ---------- Export ----------
  function fullImage(scale) {
    const r = new T.Renderer(document.createElement('canvas'));
    r.setup(gen.W, gen.H, scale, gen.style);
    r.render(gen.steps, gen.steps.length - 1, 1, { fold: S.format === 'buch' });
    return r.canvas;
  }
  const framed = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();
  let dlCap; // Artefakt-Download-Fähigkeit (null außerhalb von claude.ai)
  if (window.claude && typeof window.claude.use === 'function') {
    window.claude.use('downloads').then(d => { dlCap = d; }).catch(() => { dlCap = null; });
  }
  function showOverlay(title, node, hint) {
    const ov = $('overlay');
    $('ovTitle').textContent = title; $('ovHint').textContent = hint || '';
    const body = $('ovBody'); body.innerHTML = ''; body.appendChild(node);
    ov.hidden = false; $('ovClose').focus();
  }
  function exportPNG() {
    const c = fullImage(3);
    const name = 'exinia-' + S.fam + '-' + S.seed + '-s' + S.cx + '.png';
    c.toBlob(async (b) => {
      if (dlCap) {
        try { await dlCap.save({ filename: name, data: b }); return; } catch (e) { /* Ablehnung: Bild zeigen */ }
      }
      if (framed) {
        const img = document.createElement('img'); img.src = URL.createObjectURL(b); img.alt = gen.F.name; img.className = 'ov-img';
        showOverlay(gen.F.name + ' · PNG', img, 'Bild mit Rechtsklick (oder lange drücken) speichern.');
        return;
      }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(b);
      a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    }, 'image/png');
  }
  function printSheet() {
    const sheet = $('printSheet');
    sheet.innerHTML = '';
    const h = document.createElement('h1'); h.textContent = 'EXINIA. · ' + gen.F.name;
    const meta = document.createElement('div'); meta.className = 'meta';
    meta.textContent = 'SEQ ' + S.seed + ' · STUFE ' + S.cx + ' · ' + gen.steps.length + ' SCHRITTE' + (S.loops && extrasAllowed('loops') ? ' · SCHLEIFEN' : '') + (S.fractal && extrasAllowed('fractal') ? ' · FRAKTAL' : '') + (S.illusion && extrasAllowed('illusion') ? ' · TÄUSCHUNG' : '');
    const img = document.createElement('img'); img.className = 'main'; img.src = fullImage(1.6).toDataURL('image/png');
    const grid = document.createElement('div'); grid.className = 'grid';
    sheet.append(h, meta, img, grid);
    renderStepouts({
      scale: 0.32, done(thumbs) {
        thumbs.forEach((c, i) => {
          const cell = document.createElement('div'); cell.className = 'cell';
          const im = document.createElement('img'); im.src = c.toDataURL('image/png');
          const b = document.createElement('b'); b.textContent = String(i + 1).padStart(2, '0') + ' · ' + gen.steps[i].t;
          const p = document.createElement('p'); p.textContent = gen.steps[i].d;
          cell.append(im, b, p); grid.appendChild(cell);
        });
        renderStepouts();
        if (framed) {
          const clone = sheet.cloneNode(true); clone.removeAttribute('id'); clone.className = 'print-sheet ov-sheet'; clone.removeAttribute('aria-hidden');
          showOverlay('Anleitung · ' + gen.F.name, clone, 'Drucken ist in dieser Ansicht gesperrt: die Seite im eigenen Browserfenster öffnen oder die Bilder einzeln speichern.');
        } else setTimeout(() => window.print(), 300);
      }
    });
  }

  window.TangleApp = Object.assign(window.TangleApp || {}, {
    getState: () => Object.assign({}, S), current: () => gen, extrasAllowed, fullImage, generate, refreshFamilies, presetOf, famLabel, buildArchiv,
    loadFam, surprise, showOverlay, ARCHIV, FAMS, FORMATS, S, ownTemplates: (window.TangleApp && window.TangleApp.ownTemplates) || (() => []) });
  init();
})();
