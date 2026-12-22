/* EXINIA · Tangle-Protokoll — Bildeditor für Vorlagen: drehen (90° und fein) und zuschneiden */
(function () {
  'use strict';
  const dw = (s) => s.naturalWidth || s.width, dh = (s) => s.naturalHeight || s.height;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const WORK = 1800; // Arbeitsauflösung der gedrehten Quelle

  // Quelle drehen: rot in 90°-Schritten plus feine Neigung in Grad; weißer Grund in den Ecken
  function rotated(src, rot, fine, maxSide) {
    const w0 = dw(src), h0 = dh(src), s = Math.min(1, (maxSide || WORK) / Math.max(w0, h0));
    const w = w0 * s, h = h0 * s, a = ((rot || 0) + (fine || 0)) * Math.PI / 180;
    const cw = Math.abs(w * Math.cos(a)) + Math.abs(h * Math.sin(a)), ch = Math.abs(w * Math.sin(a)) + Math.abs(h * Math.cos(a));
    const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(cw)); c.height = Math.max(1, Math.round(ch));
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
    x.translate(c.width / 2, c.height / 2); x.rotate(a); x.imageSmoothingQuality = 'high';
    x.drawImage(src, -w / 2, -h / 2, w, h);
    return c;
  }
  function dims(src, rot, fine, maxSide) {
    const w0 = dw(src), h0 = dh(src), s = Math.min(1, maxSide / Math.max(w0, h0)), a = (rot + fine) * Math.PI / 180;
    return { w: Math.abs(w0 * s * Math.cos(a)) + Math.abs(h0 * s * Math.sin(a)), h: Math.abs(w0 * s * Math.sin(a)) + Math.abs(h0 * s * Math.cos(a)) };
  }
  // Ergebnis: Ausschnitt (normiert 0..1) aus der gedrehten Quelle
  function render(src, p, maxSide) {
    const r = rotated(src, p.rot, p.fine, WORK), cr = p.crop || { x: 0, y: 0, w: 1, h: 1 };
    const sx = cr.x * r.width, sy = cr.y * r.height, sw = Math.max(1, cr.w * r.width), sh = Math.max(1, cr.h * r.height);
    const k = Math.min(1, (maxSide || WORK) / Math.max(sw, sh));
    const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(sw * k)); c.height = Math.max(1, Math.round(sh * k));
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
    x.drawImage(r, sx, sy, sw, sh, 0, 0, c.width, c.height);
    return c;
  }
  // Ausschnitt beim 90°-Drehen mitdrehen
  function turnCrop(c, dir) {
    return dir > 0 ? { x: 1 - (c.y + c.h), y: c.x, w: c.h, h: c.w } : { x: c.y, y: 1 - (c.x + c.w), w: c.h, h: c.w };
  }

  /* create(src, {rot, fine, crop}, {auto(canvas) -> {sx,sy,sw,sh}, onChange(params)})
     liefert { el, get(), render(maxSide), setAuto() } */
  function create(src, init, opts) {
    opts = opts || {};
    const p = { rot: ((init && init.rot) || 0) % 360, fine: (init && init.fine) || 0, crop: Object.assign({ x: 0, y: 0, w: 1, h: 1 }, (init && init.crop) || {}) };
    const el = document.createElement('div'); el.className = 'ed';
    el.innerHTML =
      '<div class="ed-stage"><canvas class="ed-cv" aria-label="Vorlage: Rahmen ziehen zum Zuschneiden, Ecken und Kanten zum Anpassen"></canvas></div>' +
      '<div class="ed-bar">' +
      '<button type="button" class="icon" data-r="-90" title="90° nach links drehen" aria-label="90 Grad nach links drehen"><svg viewBox="0 0 16 16"><path d="M3 6a5.5 5.5 0 1 1 1.2 6.3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M1 2v5h5z"/></svg></button>' +
      '<button type="button" class="icon" data-r="90" title="90° nach rechts drehen" aria-label="90 Grad nach rechts drehen"><svg viewBox="0 0 16 16"><path d="M13 6a5.5 5.5 0 1 0-1.2 6.3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M15 2v5h-5z"/></svg></button>' +
      '<label class="ed-fine"><span class="readout">NEIGUNG <b></b></span><input type="range" min="-20" max="20" step="0.5" aria-label="Feine Neigung in Grad"></label>' +
      '<button type="button" class="btn secondary" data-auto>Auto-Zuschnitt</button>' +
      '<button type="button" class="btn secondary" data-full>Ganzes Bild</button>' +
      '</div><span class="readout ed-info"></span>';
    const cv = el.querySelector('canvas'), ctx = cv.getContext('2d');
    const fine = el.querySelector('input[type="range"]');
    let view = null; // gedrehte Quelle in Anzeigegröße
    function rebuild() {
      view = rotated(src, p.rot, p.fine, 1000);
      cv.width = view.width; cv.height = view.height;
      draw();
    }
    function draw() {
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.drawImage(view, 0, 0);
      const c = p.crop, X = c.x * cv.width, Y = c.y * cv.height, W = c.w * cv.width, H = c.h * cv.height;
      ctx.save();
      ctx.fillStyle = 'rgba(2,6,23,.62)';
      ctx.beginPath(); ctx.rect(0, 0, cv.width, cv.height); ctx.rect(X, Y, W, H); ctx.fill('evenodd');
      const u = Math.max(cv.width, cv.height) / 500;
      ctx.strokeStyle = '#06b6d4'; ctx.lineWidth = 2 * u; ctx.strokeRect(X, Y, W, H);
      ctx.lineWidth = 0.8 * u; ctx.globalAlpha = 0.5; ctx.beginPath();
      for (let i = 1; i < 3; i++) { ctx.moveTo(X + W * i / 3, Y); ctx.lineTo(X + W * i / 3, Y + H); ctx.moveTo(X, Y + H * i / 3); ctx.lineTo(X + W, Y + H * i / 3); }
      ctx.stroke(); ctx.globalAlpha = 1; ctx.fillStyle = '#06b6d4';
      const hs = 9 * u;
      [[X, Y], [X + W, Y], [X, Y + H], [X + W, Y + H], [X + W / 2, Y], [X + W / 2, Y + H], [X, Y + H / 2], [X + W, Y + H / 2]].forEach(([a, b]) => ctx.fillRect(a - hs / 2, b - hs / 2, hs, hs));
      ctx.restore();
      fine.value = p.fine; el.querySelector('.ed-fine b').textContent = (p.fine > 0 ? '+' : '') + p.fine.toFixed(1) + '°';
      const r = dims(src, p.rot, p.fine, WORK);
      el.querySelector('.ed-info').textContent = 'DREHUNG ' + p.rot + '° · AUSSCHNITT ' + Math.round(p.crop.w * r.w) + ' × ' + Math.round(p.crop.h * r.h) + ' PX';
    }
    let chT;
    const changed = () => { clearTimeout(chT); chT = setTimeout(() => opts.onChange && opts.onChange(api.get()), 220); };
    function setAuto() {
      if (!opts.auto) return;
      const r = rotated(src, p.rot, p.fine, 900);
      const a = opts.auto(r);
      if (a) p.crop = { x: a.sx / r.width, y: a.sy / r.height, w: a.sw / r.width, h: a.sh / r.height };
    }
    // Zeigen und Ziehen
    let drag = null;
    function at(e) { const b = cv.getBoundingClientRect(); return { x: clamp((e.clientX - b.left) / b.width, 0, 1), y: clamp((e.clientY - b.top) / b.height, 0, 1), hx: 16 / b.width, hy: 16 / b.height }; }
    function hit(m) {
      const c = p.crop, L = Math.abs(m.x - c.x) < m.hx, R = Math.abs(m.x - (c.x + c.w)) < m.hx, Tt = Math.abs(m.y - c.y) < m.hy, B = Math.abs(m.y - (c.y + c.h)) < m.hy;
      const inX = m.x > c.x - m.hx && m.x < c.x + c.w + m.hx, inY = m.y > c.y - m.hy && m.y < c.y + c.h + m.hy;
      let k = '';
      if (inY && Tt) k += 'n'; else if (inY && B) k += 's';
      if (inX && L) k += 'w'; else if (inX && R) k += 'e';
      if (k) return k;
      if (m.x > c.x && m.x < c.x + c.w && m.y > c.y && m.y < c.y + c.h) return 'move';
      return 'new';
    }
    const CURSOR = { n: 'ns-resize', s: 'ns-resize', e: 'ew-resize', w: 'ew-resize', ne: 'nesw-resize', sw: 'nesw-resize', nw: 'nwse-resize', se: 'nwse-resize', move: 'move', new: 'crosshair' };
    cv.addEventListener('pointermove', (e) => {
      if (!drag) { cv.style.cursor = CURSOR[hit(at(e))]; return; }
      const m = at(e), c0 = drag.c0, dx = m.x - drag.m0.x, dy = m.y - drag.m0.y, MIN = 0.04;
      let { x, y, w, h } = c0;
      if (drag.k === 'move') { x = clamp(c0.x + dx, 0, 1 - c0.w); y = clamp(c0.y + dy, 0, 1 - c0.h); }
      else if (drag.k === 'new') { x = Math.min(drag.m0.x, m.x); y = Math.min(drag.m0.y, m.y); w = Math.abs(m.x - drag.m0.x); h = Math.abs(m.y - drag.m0.y); }
      else {
        if (drag.k.includes('w')) { const nx = clamp(c0.x + dx, 0, c0.x + c0.w - MIN); w = c0.w + (c0.x - nx); x = nx; }
        if (drag.k.includes('e')) w = clamp(c0.w + dx, MIN, 1 - c0.x);
        if (drag.k.includes('n')) { const ny = clamp(c0.y + dy, 0, c0.y + c0.h - MIN); h = c0.h + (c0.y - ny); y = ny; }
        if (drag.k.includes('s')) h = clamp(c0.h + dy, MIN, 1 - c0.y);
      }
      p.crop = { x, y, w, h }; draw();
    });
    cv.addEventListener('pointerdown', (e) => { e.preventDefault(); cv.setPointerCapture(e.pointerId); const m = at(e); drag = { k: hit(m), m0: m, c0: Object.assign({}, p.crop) }; });
    const end = () => {
      if (!drag) return;
      if (p.crop.w < 0.04 || p.crop.h < 0.04) p.crop = drag.c0; // Klick ohne Ziehen: alten Rahmen behalten
      drag = null; draw(); changed();
    };
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    el.querySelectorAll('[data-r]').forEach(b => b.addEventListener('click', () => {
      const d = +b.dataset.r; p.rot = (p.rot + d + 360) % 360; p.crop = turnCrop(p.crop, d); rebuild(); changed();
    }));
    let fT;
    fine.addEventListener('input', () => { p.fine = +fine.value; clearTimeout(fT); fT = setTimeout(() => { rebuild(); changed(); }, 60); });
    el.querySelector('[data-auto]').addEventListener('click', () => { setAuto(); draw(); changed(); });
    el.querySelector('[data-full]').addEventListener('click', () => { p.crop = { x: 0, y: 0, w: 1, h: 1 }; draw(); changed(); });
    if (!opts.auto) el.querySelector('[data-auto]').remove();
    const api = {
      el,
      get: () => ({ rot: p.rot, fine: p.fine, crop: Object.assign({}, p.crop) }),
      render: (maxSide) => render(src, p, maxSide),
      setAuto: () => { setAuto(); draw(); }
    };
    rebuild();
    return api;
  }
  window.TangleEditor = { create, render, rotated };
})();
