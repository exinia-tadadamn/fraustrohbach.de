/* EXINIA · Tangle-Protokoll — eigene Vorlagen: Upload, Analyse, Archiv */
(function () {
  'use strict';
  const A = window.TangleApp, T = window.TG;
  if (!A) return;
  const $ = (id) => document.getElementById(id);
  const LS_KEY = 'exinia-tangle-vorlagen-v1';
  const INK_HUE = { petrol: 188, tanne: 152, pflaume: 326 };
  const FORMAT_NAME = { karte: 'Karte', kachel: 'Kachel', buch: 'Doppelseite' };

  const dw = (s) => s.naturalWidth || s.width, dh = (s) => s.naturalHeight || s.height;

  // ---------- Merkmale einer Seite ----------
  // Grauwert -> Tinte/Papier (Otsu), Kanten (Sobel), Richtungen, Ordnung, Symmetrie, Tintenfarbe.
  // Scans zeigen oft das kleine Buch auf grauem Scannerbett: den Bereich mit Strichen finden.
  // Scans zeigen oft das kleine Buch auf grauem Scannerbett, manchmal mehrere Muster auf einer Seite:
  // Blöcke mit vielen Kanten suchen, leicht verbinden und jede größere zusammenhängende Fläche als Muster nehmen.
  function regions(src) {
    const W0 = dw(src), H0 = dh(src), L = 640, sc = L / Math.max(W0, H0);
    const w = Math.max(16, Math.round(W0 * sc)), h = Math.max(16, Math.round(H0 * sc));
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
    x.drawImage(src, 0, 0, w, h);
    const d = x.getImageData(0, 0, w, h).data, g = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) g[i] = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2];
    // Kantenkarte und Integralbild (schnelles Zählen in Rechtecken)
    const W1 = w + 1, I = new Uint32Array(W1 * (h + 1));
    for (let y = 0; y < h; y++) {
      let row = 0;
      for (let xx = 0; xx < w; xx++) {
        let e = 0;
        if (y > 0 && y < h - 1 && xx > 0 && xx < w - 1) {
          const i = y * w + xx, gx = g[i + 1] - g[i - 1], gy = g[i + w] - g[i - w];
          e = gx * gx + gy * gy > 900 ? 1 : 0;
        }
        row += e; I[(y + 1) * W1 + xx + 1] = I[y * W1 + xx + 1] + row;
      }
    }
    const rect = (x0, y0, x1, y1) => I[y1 * W1 + x1] - I[y0 * W1 + x1] - I[y1 * W1 + x0] + I[y0 * W1 + x0];
    // Rekursiver XY-Schnitt: an leeren Papierstreifen zwischen den Mustern trennen
    const maxSide = Math.max(w, h), G = Math.max(4, Math.round(maxSide * 0.012)), out = [];
    function gap(on, a0, a1) { // breitester leerer Streifen im Inneren
      let best = null, run = 0, start = 0;
      for (let i = a0; i < a1; i++) {
        if (!on(i)) { if (!run) start = i; run++; }
        else { if (run >= G && start > a0 && (!best || run > best[1])) best = [start, run]; run = 0; }
      }
      return best;
    }
    function cutBox(x0, y0, x1, y1, depth) {
      const tolR = Math.max(2, (x1 - x0) * 0.004), tolC = Math.max(2, (y1 - y0) * 0.004);
      const rowOn = (y) => rect(x0, y, x1, y + 1) > tolR, colOn = (xx) => rect(xx, y0, xx + 1, y1) > tolC;
      while (y0 < y1 && !rowOn(y0)) y0++;
      while (y1 > y0 && !rowOn(y1 - 1)) y1--;
      while (x0 < x1 && !colOn(x0)) x0++;
      while (x1 > x0 && !colOn(x1 - 1)) x1--;
      if (x1 - x0 < 4 || y1 - y0 < 4) return;
      const gy = depth < 14 ? gap(rowOn, y0, y1) : null;
      const gx = depth < 14 ? gap(colOn, x0, x1) : null;
      if (gy && (!gx || gy[1] >= gx[1])) { cutBox(x0, y0, x1, gy[0], depth + 1); cutBox(x0, gy[0] + gy[1], x1, y1, depth + 1); return; }
      if (gx) { cutBox(x0, y0, gx[0], y1, depth + 1); cutBox(gx[0] + gx[1], y0, x1, y1, depth + 1); return; }
      out.push({ n: rect(x0, y0, x1, y1), b: [x0, y0, x1, y1] });
    }
    cutBox(0, 0, w, h, 0);
    if (!out.length) return [];
    const best = Math.max(...out.map(c => c.n));
    // Bewahren: genug Striche, keine bloße Linie (Buch- oder Scannerkante), nicht zu leer
    let keep = out.filter(c => {
      const cw = c.b[2] - c.b[0], ch = c.b[3] - c.b[1];
      return c.n >= best * 0.12 && Math.min(cw, ch) >= maxSide * 0.08 && c.n / (cw * ch) >= 0.03;
    }).map(c => c.b);
    if (!keep.length) keep = [out.sort((a, b) => b.n - a.n)[0].b];
    // Leserichtung: Zeilen von oben nach unten, darin von links nach rechts
    keep.sort((a, b) => {
      const ov = Math.min(a[3], b[3]) - Math.max(a[1], b[1]);
      if (ov > 0.5 * Math.min(a[3] - a[1], b[3] - b[1])) return a[0] - b[0];
      return a[1] - b[1];
    });
    return keep.map(bx => {
      let x0 = bx[0], y0 = bx[1], x1 = bx[2], y1 = bx[3];
      const px = (x1 - x0) * 0.02, py = (y1 - y0) * 0.02;
      x0 = Math.max(0, x0 - px); x1 = Math.min(w, x1 + px); y0 = Math.max(0, y0 - py); y1 = Math.min(h, y1 + py);
      if ((x1 - x0) * (y1 - y0) > 0.9 * w * h) return { sx: 0, sy: 0, sw: W0, sh: H0, cropped: false };
      return { sx: Math.round(x0 / sc), sy: Math.round(y0 / sc), sw: Math.round((x1 - x0) / sc), sh: Math.round((y1 - y0) / sc), cropped: true };
    });
  }
  function autocrop(src) {
    const full = { sx: 0, sy: 0, sw: dw(src), sh: dh(src), cropped: false };
    const r = regions(src);
    if (!r.length) return full;
    // Einzelnes Muster: alle Teile umfassen
    const x0 = Math.min(...r.map(c => c.sx)), y0 = Math.min(...r.map(c => c.sy));
    const x1 = Math.max(...r.map(c => c.sx + c.sw)), y1 = Math.max(...r.map(c => c.sy + c.sh));
    if ((x1 - x0) * (y1 - y0) > 0.9 * full.sw * full.sh) return full;
    return { sx: x0, sy: y0, sw: x1 - x0, sh: y1 - y0, cropped: true };
  }
  function features(src, cr0) {
    // Innenbereich messen: Ränder, Buchkanten und Scannerreste fallen weg
    const cr = { sx: cr0.sx + cr0.sw * 0.06, sy: cr0.sy + cr0.sh * 0.06, sw: cr0.sw * 0.88, sh: cr0.sh * 0.88 };
    const w0 = cr.sw, h0 = cr.sh;
    const L = 168, sc = L / Math.max(w0, h0);
    const w = Math.max(16, Math.round(w0 * sc)), h = Math.max(16, Math.round(h0 * sc));
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
    x.drawImage(src, cr.sx, cr.sy, cr.sw, cr.sh, 0, 0, w, h);
    const d = x.getImageData(0, 0, w, h).data, n = w * h;
    const g = new Float32Array(n), hist = new Array(256).fill(0);
    for (let i = 0; i < n; i++) { const v = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2]; g[i] = v; hist[v | 0]++; }
    // Otsu
    let sum = 0; for (let i = 0; i < 256; i++) sum += i * hist[i];
    let sB = 0, wB = 0, best = 0, t = 128;
    for (let i = 0; i < 256; i++) {
      wB += hist[i]; if (!wB) continue; const wF = n - wB; if (!wF) break;
      sB += i * hist[i]; const mB = sB / wB, mF = (sum - sB) / wF, v = wB * wF * (mB - mF) * (mB - mF);
      if (v > best) { best = v; t = i; }
    }
    let ink = new Uint8Array(n), cov = 0;
    for (let i = 0; i < n; i++) { if (g[i] < t) { ink[i] = 1; cov++; } }
    cov /= n;
    // Dunkles Papier (Void) nur, wenn selbst die hellsten Stellen dunkel sind
    let acc = 0, p80 = 255; for (let i = 255; i >= 0; i--) { acc += hist[i]; if (acc >= n * 0.2) { p80 = i; break; } }
    const dark = p80 < 90;
    if (dark) { cov = 1 - cov; for (let i = 0; i < n; i++) ink[i] ^= 1; }
    // Kontrast
    let mi = 0, ni = 0, mp = 0, np = 0;
    for (let i = 0; i < n; i++) { if (ink[i]) { mi += g[i]; ni++; } else { mp += g[i]; np++; } }
    const contrast = Math.max(20, Math.abs(mp / Math.max(1, np) - mi / Math.max(1, ni)));
    // Weichzeichnen 3x3
    const b = new Float32Array(n);
    for (let y = 0; y < h; y++) for (let xx = 0; xx < w; xx++) {
      let s = 0, k = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const yy = y + dy, x2 = xx + dx; if (yy < 0 || yy >= h || x2 < 0 || x2 >= w) continue; s += g[yy * w + x2]; k++;
      }
      b[y * w + xx] = s / k;
    }
    // Sobel
    const bs = 8, bw = Math.ceil(w / bs), bh = Math.ceil(h / bs);
    const bc = new Float32Array(bw * bh), bsn = new Float32Array(bw * bh), bm = new Float32Array(bw * bh);
    let edges = 0, hv = 0, dg = 0, msum = 0, ccos = 0, csin = 0;
    const mt = contrast * 0.9;
    for (let y = 1; y < h - 1; y++) for (let xx = 1; xx < w - 1; xx++) {
      const i = y * w + xx;
      const gx = b[i - w + 1] + 2 * b[i + 1] + b[i + w + 1] - b[i - w - 1] - 2 * b[i - 1] - b[i + w - 1];
      const gy = b[i + w - 1] + 2 * b[i + w] + b[i + w + 1] - b[i - w - 1] - 2 * b[i - w] - b[i - w + 1];
      const m = Math.hypot(gx, gy);
      if (m < mt) continue;
      edges++;
      const th = Math.atan2(gy, gx), c2 = Math.cos(2 * th), s2 = Math.sin(2 * th);
      // Achsen (0°/90°) gegen Diagonalen (45°/135°): cos(4θ)
      const c4 = Math.cos(4 * th);
      if (c4 > 0) hv += m * c4; else dg -= m * c4;
      msum += m; ccos += m * c2; csin += m * s2;
      const k = ((y / bs) | 0) * bw + ((xx / bs) | 0); bc[k] += m * c2; bsn[k] += m * s2; bm[k] += m;
    }
    let coh = 0, cw = 0;
    for (let k = 0; k < bc.length; k++) if (bm[k] > 0) { coh += Math.hypot(bc[k], bsn[k]); cw += bm[k]; }
    coh = cw ? coh / cw : 0;
    const edge = edges / n;
    // Symmetrie (Überdeckung des Tintenbildes mit seinem Spiegelbild)
    let lr = 0, tb = 0, inter1 = 0, inter2 = 0, tot = 0;
    for (let y = 0; y < h; y++) for (let xx = 0; xx < w; xx++) {
      const i = y * w + xx; if (!ink[i]) continue; tot++;
      if (ink[y * w + (w - 1 - xx)]) inter1++;
      if (ink[(h - 1 - y) * w + xx]) inter2++;
    }
    lr = tot ? inter1 / tot : 0; tb = tot ? inter2 / tot : 0;
    // Tintenfarbe (nur die dunkelsten Tintenpixel)
    let r = 0, gg = 0, bb = 0, k2 = 0;
    for (let i = 0; i < n; i++) {
      if (!ink[i]) continue;
      if (!dark && g[i] > t * 0.85) continue;
      r += d[i * 4]; gg += d[i * 4 + 1]; bb += d[i * 4 + 2]; k2++;
    }
    const rgb = k2 ? [r / k2, gg / k2, bb / k2] : [20, 20, 20];
    return {
      v: { cov, edge, coh, axis: (hv + dg) ? hv / (hv + dg) : 0.5, lr, tb, stroke: cov / Math.max(0.004, edge), aspect: Math.log(w0 / h0) },
      rgb, dark, aspect: w0 / h0
    };
  }
  const WEIGHTS = { cov: 1.2, edge: 1, coh: 1.2, axis: 1, lr: 0.6, tb: 0.6, stroke: 0.8, aspect: 0.35 };

  function guessInk(f) {
    if (f.dark) return 'void';
    const [r, g, b] = f.rgb, mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    if (mx - mn < 16) return 'tusche';
    let hue;
    if (mx === r) hue = 60 * (((g - b) / (mx - mn)) % 6);
    else if (mx === g) hue = 60 * ((b - r) / (mx - mn) + 2);
    else hue = 60 * ((r - g) / (mx - mn) + 4);
    if (hue < 0) hue += 360;
    let bestK = 'tusche', bestD = 1e9;
    for (const [k, hh] of Object.entries(INK_HUE)) { const dd = Math.min(Math.abs(hue - hh), 360 - Math.abs(hue - hh)); if (dd < bestD) { bestD = dd; bestK = k; } }
    return bestD < 50 ? bestK : 'tusche';
  }
  const guessFormat = (ar) => ar > 1.3 ? 'buch' : ar > 0.84 ? 'kachel' : 'karte';

  // ---------- Archiv als Referenz ----------
  let refPromise = null;
  function loadImage(url) {
    return new Promise((res, rej) => { const im = new Image(); im.decoding = 'async'; im.onload = () => res(im); im.onerror = rej; im.src = url; });
  }
  function references() {
    if (refPromise) return refPromise;
    refPromise = Promise.all(A.ARCHIV.map(([nr, id, title, , extra]) =>
      loadImage('archiv/muster-' + nr + '.jpg')
        .then(im => {
          // bearbeitete Archivseiten: mit Zuschnitt und Drehung vergleichen
          const p = archParams(nr);
          if (p) { const c = TE.render(im, p, 900); return { nr, id, title, extra, f: features(c, full(c)) }; }
          return { nr, id, title, extra, f: features(im, autocrop(im)) };
        })
        .catch(() => null)
    )).then(list => {
      list = list.filter(Boolean);
      const keys = Object.keys(WEIGHTS), stats = {};
      keys.forEach(k => {
        const vs = list.map(r => r.f.v[k]), m = vs.reduce((a, b) => a + b, 0) / Math.max(1, vs.length);
        const sd = Math.sqrt(vs.reduce((a, b) => a + (b - m) * (b - m), 0) / Math.max(1, vs.length)) || 1;
        stats[k] = { m, sd };
      });
      return { list, stats };
    });
    return refPromise;
  }
  function dist(a, b, stats) {
    let s = 0;
    for (const k in WEIGHTS) { const z = (a[k] - b[k]) / stats[k].sd; s += WEIGHTS[k] * z * z; }
    return Math.sqrt(s);
  }
  async function analyse(img, cr) {
    const f = features(img, cr);
    const ref = await references();
    const ranked = ref.list.map(r => ({ r, d: dist(f.v, r.f.v, ref.stats) })).sort((a, b) => a.d - b.d);
    // Vorschlag: Familie der nächsten Seite (die Schriftseite zählt nur für das Kalligraphie-Häkchen)
    const top = ranked.find(x => x.r.id !== 'calli');
    const fam = top ? [top.r.id] : null;
    const edges = ref.list.map(r => r.f.v.edge).sort((a, b) => a - b);
    const pct = edges.filter(e => e <= f.v.edge).length / Math.max(1, edges.length);
    return {
      f, ranked: ranked.slice(0, 3),
      fam: fam ? fam[0] : A.S.fam,
      calli: ranked.length > 1 && ranked[0].r.id === 'calli' && ranked[0].d < 0.7 * ranked[1].d,
      ink: guessInk(f), format: guessFormat(f.aspect),
      cx: Math.max(2, Math.min(9, Math.round(2 + pct * 7)))
    };
  }
  const sim = (d) => Math.round(100 * Math.exp(-d / 4));
  A.analyseTools = { references, dist, features, sim, autocrop };

  // ---------- Speicher ----------
  // artefakt: Bild in assets, Eintrag in db (geräteübergreifend) · browser: localStorage · sitzung: nur im Speicher
  const store = { db: null, assets: null, ready: false, dbItems: [], localItems: [], sessionItems: [], lsOk: false };
  let readyResolve; const ready = new Promise(r => { readyResolve = r; });
  try { localStorage.setItem(LS_KEY + '-t', '1'); localStorage.removeItem(LS_KEY + '-t'); store.lsOk = true; } catch (e) { store.lsOk = false; }
  if (store.lsOk) {
    try { const a = JSON.parse(localStorage.getItem(LS_KEY) || '[]'); if (Array.isArray(a)) store.localItems = a.filter(v => v && typeof v === 'object').map(v => Object.assign(v, { where: 'browser' })); } catch (e) { /* kaputt: ignorieren */ }
  }
  function persistLocal() {
    if (!store.lsOk) return false;
    try { localStorage.setItem(LS_KEY, JSON.stringify(store.localItems.map(v => { const c = Object.assign({}, v); delete c.where; return c; }))); return true; }
    catch (e) { return false; }
  }
  function mode() { return store.db && store.assets ? 'artefakt' : store.lsOk ? 'browser' : 'sitzung'; }
  function updateStoreOut() {
    const m = mode();
    $('storeOut').textContent = !store.ready ? 'SPEICHER // VERBINDE …' : m === 'artefakt' ? 'SPEICHER // WEBSITE · ALLE GERÄTE' : m === 'browser' ? 'SPEICHER // NUR DIESER BROWSER' : 'SPEICHER // NUR DIESE SITZUNG';
  }
  function allItems() {
    return store.dbItems.concat(store.localItems, store.sessionItems).sort((a, b) => (a.created || 0) - (b.created || 0));
  }
  A.ownTemplates = () => allItems().filter(v => A.FAMS.some(f => f.id === v.fam));

  function connect() {
    const C = window.claude;
    if (!C || typeof C.use !== 'function') { store.ready = true; readyResolve(); updateStoreOut(); render(); return; }
    const give = setTimeout(() => { if (!store.ready) { store.ready = true; readyResolve(); updateStoreOut(); } }, 10000);
    Promise.all([C.use('db').catch(() => null), C.use('assets').catch(() => null)]).then(([db, assets]) => {
      store.db = db; store.assets = assets;
      if (db) {
        let first = true;
        const t = setTimeout(() => { if (first) { $('upMsg').textContent = 'Gespeicherte Vorlagen antworten nicht. Neue Uploads gehen trotzdem.'; } }, 10000);
        const apply = (snap) => {
          first = false; clearTimeout(t);
          const docs = (snap && snap.docs) || [];
          store.dbItems = docs.map(s => { const v = Object.assign({}, typeof s.data === 'function' ? s.data() : s); v.id = s.id || v.id; v.where = 'artefakt'; return v; }).filter(v => v.id);
          render();
        };
        const fail = (err) => { clearTimeout(t); console.warn(err); $('upMsg').textContent = 'Gespeicherte Vorlagen konnten nicht geladen werden.'; };
        try {
          const col = db.collection('vorlagen');
          if (typeof col.onSnapshot === 'function') col.onSnapshot(apply, fail);
          else col.get().then(apply, fail);
        } catch (e) { console.warn(e); }
      }
      clearTimeout(give); store.ready = true; readyResolve(); updateStoreOut(); render();
    });
  }

  // ---------- Bilder ----------
  function decode(file) {
    return new Promise((res, rej) => {
      const url = URL.createObjectURL(file);
      const im = new Image();
      im.onload = () => res({ im, url });
      im.onerror = () => { URL.revokeObjectURL(url); rej(new Error('nicht lesbar')); };
      im.src = url;
    });
  }
  function scaled(im, maxSide, cr) {
    cr = cr || { sx: 0, sy: 0, sw: dw(im), sh: dh(im) };
    const s = Math.min(1, maxSide / Math.max(cr.sw, cr.sh));
    const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(cr.sw * s)); c.height = Math.max(1, Math.round(cr.sh * s));
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, cr.sx, cr.sy, cr.sw, cr.sh, 0, 0, c.width, c.height);
    return c;
  }
  const toBlob = (c, q) => new Promise(r => c.toBlob(r, 'image/jpeg', q));
  function srcOf(v) {
    if (v.assetId && /^[\w.-]+$/.test(v.assetId)) return window.exBlob(v.assetId);
    if (typeof v.src === 'string' && (v.src.startsWith('data:image/') || v.src.startsWith('blob:'))) return v.src;
    return '';
  }

  // ---------- Hochladen ----------
  const queue = []; let busy = false;
  const isPdf = (f) => f.type === 'application/pdf' || /\.pdf$/i.test(f.name);
  const isImg = (f) => /^image\//.test(f.type) || /\.(jpe?g|png|webp|gif)$/i.test(f.name);
  function enqueue(files) {
    const ok = [...files].filter(f => isImg(f) || isPdf(f));
    if (!ok.length) { $('upMsg').textContent = 'Das ist weder Bild noch PDF. Bitte JPG, PNG, WebP oder PDF wählen.'; return; }
    queue.push(...ok.map(f => ({ file: f }))); next();
  }
  // pdf.js (Mozilla, Apache-2.0) nur laden, wenn wirklich ein PDF kommt. Der Leser läuft im Hauptfaden:
  // das Worker-Skript wird als normales Skript geladen und von pdf.js direkt benutzt.
  const PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
  const PDF_SRI = { 'pdf.min.js': 'sha384-/1qUCSGwTur9vjf/z9lmu/eCUYbpOTgSjmpbMQZ1/CtX2v/WcAIKqRv+U1DUCG6e', 'pdf.worker.min.js': 'sha384-SnzOobpRMLXZ52iJvZm/C0fYw0OQemTXzTjIsdsfMcrCtCEe9qgzxTd3RSklO5x2' };
  function script(name) {
    return new Promise((res, rej) => {
      const sc = document.createElement('script'); sc.src = PDFJS + name; sc.integrity = PDF_SRI[name]; sc.crossOrigin = 'anonymous';
      sc.onload = res; sc.onerror = () => rej(new Error('PDF-Leser lässt sich nicht laden'));
      document.head.appendChild(sc);
    });
  }
  let pdfLibP = null;
  function pdfLib() {
    if (pdfLibP) return pdfLibP;
    pdfLibP = (async () => {
      if (!window.pdfjsLib) await script('pdf.min.js');
      if (!window.pdfjsWorker) await script('pdf.worker.min.js');
      if (!window.pdfjsLib) throw new Error('PDF-Leser fehlt');
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.js';
      return window.pdfjsLib;
    })();
    pdfLibP.catch(() => { pdfLibP = null; });
    return pdfLibP;
  }
  const MAX_PAGES = 40, PIECE_SIDE = 1600;
  // Eine Quelle (Bild oder PDF-Seite) in Muster zerlegen; jedes Stück wird ein eigenes kleines Bild
  function cut(src, label) {
    let rs = [];
    try { rs = regions(src); } catch (e) { console.warn(e); }
    if (!rs.length) rs = [{ sx: 0, sy: 0, sw: dw(src), sh: dh(src), cropped: false }];
    return rs.map((cr, i) => {
      const c = scaled(src, PIECE_SIDE, cr);
      return { src: c, crop: { sx: 0, sy: 0, sw: c.width, sh: c.height, cropped: false }, label: label + (rs.length > 1 ? ' · ' + (i + 1) + '/' + rs.length : '') };
    });
  }
  async function pdfPieces(file) {
    const lib = await pdfLib();
    const data = new Uint8Array(await file.arrayBuffer());
    const doc = await lib.getDocument({ data, isEvalSupported: false, disableFontFace: true, enableXfa: false }).promise;
    const n = Math.min(doc.numPages, MAX_PAGES), pieces = [];
    for (let i = 1; i <= n; i++) {
      $('upMsg').textContent = '„' + file.name + '“: Seite ' + i + ' von ' + n + ' wird gelesen …';
      const page = await doc.getPage(i);
      const vp0 = page.getViewport({ scale: 1 });
      const vp = page.getViewport({ scale: Math.min(4, 2200 / Math.max(vp0.width, vp0.height)) });
      const c = document.createElement('canvas'); c.width = Math.round(vp.width); c.height = Math.round(vp.height);
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
      await page.render({ canvasContext: x, viewport: vp }).promise;
      pieces.push(...cut(c, 'S. ' + i));
      c.width = c.height = 0; page.cleanup();
    }
    const more = doc.numPages > n ? doc.numPages - n : 0;
    doc.destroy();
    return { pieces, more };
  }
  async function next() {
    if (busy || !queue.length) return;
    busy = true;
    const job = queue.shift();
    if (job.piece) { // einzeln prüfen aus einer Sammlung
      $('upMsg').textContent = 'Analysiere ' + job.piece.name + ' …';
      const ana = await safeAnalyse(job.piece.src, job.piece.crop);
      $('upMsg').textContent = '';
      openForm({ name: job.piece.name }, { im: job.piece.src, url: null }, job.piece.crop, ana);
      return;
    }
    const file = job.file;
    $('upMsg').textContent = 'Analysiere „' + file.name + '“ …';
    if (isPdf(file)) {
      let res;
      try { res = await pdfPieces(file); }
      catch (e) { console.warn(e); $('upMsg').textContent = '„' + file.name + '“ lässt sich nicht lesen (' + ((e && e.message) || 'Fehler') + ').'; busy = false; next(); return; }
      const pieces = res.pieces.map(p => Object.assign(p, { name: file.name.replace(/\.pdf$/i, '') + ' · ' + p.label }));
      if (!pieces.length) { $('upMsg').textContent = 'In „' + file.name + '“ wurde kein Muster gefunden.'; busy = false; next(); return; }
      if (pieces.length === 1) {
        const ana = await safeAnalyse(pieces[0].src, pieces[0].crop);
        $('upMsg').textContent = '';
        openForm({ name: pieces[0].name }, { im: pieces[0].src, url: null }, pieces[0].crop, ana);
      } else await openBatch(file, pieces, res.more);
      return;
    }
    let dec;
    try { dec = await decode(file); }
    catch (e) { $('upMsg').textContent = '„' + file.name + '“ lässt sich nicht öffnen (HEIC oder beschädigt?). Bitte als JPG oder PNG speichern.'; busy = false; next(); return; }
    let rs = [];
    try { rs = regions(dec.im); } catch (e) { rs = []; }
    if (rs.length > 1) { // mehrere Muster auf einem Bild
      const base = file.name.replace(/\.[^.]+$/, '');
      const pieces = cut(dec.im, 'Bild').map(p => Object.assign(p, { name: base + ' · ' + p.label.replace(/^Bild · /, '') }));
      URL.revokeObjectURL(dec.url);
      await openBatch(file, pieces, 0);
      return;
    }
    let crop;
    try { crop = autocrop(dec.im); } catch (e) { crop = { sx: 0, sy: 0, sw: dw(dec.im), sh: dh(dec.im), cropped: false }; }
    const ana = await safeAnalyse(dec.im, crop);
    $('upMsg').textContent = '';
    openForm(file, dec, crop, ana);
  }
  // ---------- Ähnlichkeit und Familien ----------
  const SIM_KEY = 'exinia-tangle-schwelle';
  let joinPct = 75;
  try { const v = +localStorage.getItem(SIM_KEY); if (v >= 50 && v <= 99) joinPct = v; } catch (e) { /* ohne Speicher */ }
  const joinD = () => -4 * Math.log(joinPct / 100);
  const full = (s) => ({ sx: 0, sy: 0, sw: dw(s), sh: dh(s), cropped: false });
  const IDENT = () => ({ rot: 0, fine: 0, crop: { x: 0, y: 0, w: 1, h: 1 } });
  const TE = window.TangleEditor;
  const famOf = (id) => A.families ? A.families.get(id) : A.FAMS.find(f => f.id === id);
  const fvCache = new Map();
  async function ownVectors() {
    const out = [];
    for (const v of allItems()) {
      let f = v.fv && typeof v.fv === 'object' ? v.fv : fvCache.get(v.id);
      if (f === undefined) {
        f = null;
        const src = srcOf(v);
        if (src) { try { const im = await loadImage(src); f = features(im, full(im)).v; } catch (e) { f = null; } }
        fvCache.set(v.id, f);
      }
      if (f) out.push({ fv: f, fam: v.fam, label: '„' + String(v.title || '') + '“' });
    }
    return out;
  }
  // Nächstes bekanntes Muster suchen: Archivseiten, eigene Vorlagen und (bei Sammlungen) die Stücke davor
  async function chooseFamily(ana, peers) {
    const cands = [];
    if (ana.f) {
      const ref = await references();
      ref.list.filter(r => r.id !== 'calli').forEach(r => cands.push({ fam: r.id, d: dist(ana.f.v, r.f.v, ref.stats), label: '#' + r.nr + ' ' + r.title }));
      (await ownVectors()).forEach(o => cands.push({ fam: o.fam, d: dist(ana.f.v, o.fv, ref.stats), label: o.label }));
      (peers || []).forEach(o => cands.push({ fam: o.fam, d: dist(ana.f.v, o.fv, ref.stats), label: o.label, peer: true }));
    }
    cands.sort((a, b) => a.d - b.d);
    const best = cands.find(c => c.peer || famOf(c.fam));
    if (best && best.d <= joinD()) return { join: true, fam: best.fam, best };
    return { join: false, base: ana.fam, best };
  }
  function whyText(ch, newName) {
    if (!ch || !ch.best) return 'Kein Vergleich möglich.';
    const F = famOf(ch.fam), pct = sim(ch.best.d) + '%';
    if (ch.join) return 'Sehr ähnlich zu ' + ch.best.label + ' (' + pct + '): kommt in „' + (F ? F.name : (newName || 'dieselbe neue Familie')) + '“.';
    return 'Noch nie so vorgekommen (ähnlichstes: ' + ch.best.label + ', ' + pct + ', Schwelle ' + joinPct + '%): neue Familie mit eigenem, neu erzeugtem Zeichen-Algorithmus.';
  }
  function famSelect(sel, newOnes) {
    sel.innerHTML = '';
    const mk = (label) => { const g = document.createElement('optgroup'); g.label = label; return g; };
    const g1 = mk('Familien aus deinem Archiv'), g2 = mk('Eigene Familien'), g3 = mk('Neu');
    A.FAMS.forEach(f => option(f.user ? g2 : g1, f.id, (A.famLabel ? A.famLabel(f) + ' · ' : '') + f.name));
    (newOnes || []).forEach(n => option(g3, n.key, '＋ ' + n.name));
    if (!newOnes) option(g3, '__new', '＋ Neue Familie …');
    sel.append(g1); if (g2.children.length) sel.append(g2); if (g3.children.length) sel.append(g3);
  }
  const GN = window.TangleGenom;
  function baseSelect(sel) {
    if (GN) option(sel, '__genom', 'Eigener Algorithmus (neu erzeugt)');
    (A.families ? A.families.builtins() : A.FAMS.filter(f => !f.user)).forEach(f => option(sel, f.id, f.name)); }
  // Neue Familie anlegen; bei „__genom“ wird ein eigener Algorithmus an die Bildmerkmale der Vorlagen angepasst
  const DEFAULT_NAME = /^(Neue Familie \d+|Eigene Familie)$/;
  async function makeFamily(name, base, r, fit) {
    const hint = (fit && fit.hint) || 'sanduhr';
    if (base === '__genom' && !(GN && fit && fit.fvs && fit.fvs.length)) base = hint;
    if (!A.families) return base;
    const preset = { ink: r.ink, format: r.format, cx: r.cx };
    if (base !== '__genom') return A.families.create({ name, base, preset });
    const res = await GN.fit(fit.fvs, { cx: r.cx, hints: fit.hints || [hint], onProgress: fit.onProgress });
    if (!res) return A.families.create({ name, base: hint, preset });
    return A.families.create({ name: DEFAULT_NAME.test(name) ? GN.nameOf(res.genome) : name, base: hint, preset, genom: res.genome, fit: { sim: res.sim, n: fit.fvs.length } });
  }
  const hintsOf = (ana) => (ana && ana.ranked ? ana.ranked.map(x => x.r.id).filter(id => id !== 'calli') : []);

  // Sammeldialog: mehrere gefundene Muster auf einmal prüfen und aufnehmen
  async function openBatch(file, pieces, more) {
    const newFams = [], peers = [], ownN = A.FAMS.filter(f => f.user).length;
    const newFam = (hint) => { const nf = { key: 'new:' + (newFams.length + 1), name: 'Neue Familie ' + (ownN + newFams.length + 1), base: GN ? '__genom' : hint, hint }; newFams.push(nf); return nf; };
    for (let i = 0; i < pieces.length; i++) {
      $('upMsg').textContent = 'Vergleiche Muster ' + (i + 1) + ' von ' + pieces.length + ' …';
      const pc = pieces[i];
      pc.ana = await safeAnalyse(pc.src, pc.crop);
      pc.choice = await chooseFamily(pc.ana, peers);
      pc.famSel = pc.choice.join ? pc.choice.fam : newFam(pc.ana.fam).key;
      if (pc.ana.f) peers.push({ fv: pc.ana.f.v, fam: pc.famSel, label: pc.label });
    }
    $('upMsg').textContent = '';
    const box = document.createElement('div'); box.className = 'batch';
    box.innerHTML =
      '<div class="batch-head"><span class="readout"></span><label class="check"><input type="checkbox" id="bAll" checked><span class="box"></span><span><b>Alle auswählen</b></span></label></div>' +
      '<div class="batch-new"><span class="readout">NEUE FAMILIEN</span><div class="batch-new-list"></div><button type="button" class="ghost" data-addfam>＋ Weitere neue Familie</button></div>' +
      '<ol class="batch-list"></ol>' +
      '<div class="up-btns"><button class="btn primary" type="button" data-save></button><button class="btn secondary" type="button" data-single>Einzeln prüfen (mit Zuschnitt)</button></div>' +
      '<p class="hint up-where"></p>';
    const q = (sel) => box.querySelector(sel);
    q('.batch-head .readout').textContent = 'ZERLEGT // ' + pieces.length + ' MUSTER' + (more ? ' · ' + more + ' WEITERE SEITEN ÜBERSPRUNGEN (MAX. ' + MAX_PAGES + ')' : '');
    const startN = allItems().length;
    function drawNew() {
      const L = q('.batch-new-list'); L.innerHTML = '';
      newFams.forEach(nf => {
        const row = document.createElement('div'); row.className = 'batch-nf';
        row.innerHTML = '<input class="input" maxlength="48" aria-label="Name der neuen Familie"><select class="input" aria-label="Zeichen-Algorithmus"></select><span class="hint"></span>';
        const [inp, sel] = [row.querySelector('input'), row.querySelector('select')];
        inp.value = nf.name; baseSelect(sel); sel.value = nf.base;
        inp.addEventListener('input', () => { nf.name = inp.value.trim() || nf.key; rows.forEach(r => r.refreshSel()); });
        sel.addEventListener('change', () => { nf.base = sel.value; });
        row.querySelector('.hint').textContent = rows.filter(r => r.fs.value === nf.key).length + ' Muster';
        L.appendChild(row);
      });
      q('.batch-new').classList.toggle('empty', !newFams.length);
    }
    const rows = pieces.map((pc, i) => {
      const li = document.createElement('li'); li.className = 'batch-row';
      li.innerHTML =
        '<label class="check"><input type="checkbox" checked><span class="box"></span><span class="sr"></span></label>' +
        '<div class="batch-th"><canvas></canvas><button type="button" class="icon" title="90° drehen" aria-label="Muster 90 Grad drehen"><svg viewBox="0 0 16 16"><path d="M13 6a5.5 5.5 0 1 0-1.2 6.3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M15 2v5h-5z"/></svg></button></div>' +
        '<div class="batch-f"><span class="readout batch-src"></span><input class="input" maxlength="40" aria-label="Titel">' +
        '<div class="up-row"><select class="input" aria-label="Musterfamilie"></select><select class="input" aria-label="Tinte"></select></div>' +
        '<span class="hint batch-match"></span></div>';
      const r = (sel) => li.querySelector(sel);
      r('.sr').textContent = 'Muster ' + (i + 1) + ' aufnehmen';
      const cv = r('canvas');
      const thumb = () => { const th = scaled(pc.src, 320, pc.crop); cv.width = th.width; cv.height = th.height; cv.getContext('2d').drawImage(th, 0, 0); };
      thumb();
      r('.batch-src').textContent = pc.label.toUpperCase();
      const base = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
      r('input.input').value = ((/^(img|dsc|pxl|scan|photo|foto|image|whatsapp|\d+$)/i.test(base) || !base) ? 'Neue Seite ' + (startN + i + 1) : base.slice(0, 30) + ' ' + String(i + 1).padStart(2, '0')).slice(0, 40);
      const [fs, is] = li.querySelectorAll('select');
      Object.entries(T.PALETTES).forEach(([k, p]) => option(is, k, p.name));
      is.value = pc.ana.ink;
      const nfName = () => (newFams.find(n => n.key === pc.choice.fam) || {}).name;
      const why = () => { r('.batch-match').textContent = whyText(pc.choice, nfName()) + (pc.ana.calli ? ' Schrift erkannt.' : ''); };
      const refreshSel = () => { const v = fs.value || pc.famSel; famSelect(fs, newFams); fs.value = v; };
      famSelect(fs, newFams); fs.value = pc.famSel; why();
      fs.addEventListener('change', () => drawNew());
      r('.batch-th .icon').addEventListener('click', async () => {
        pc.src = TE.rotated(pc.src, 90, 0, PIECE_SIDE); pc.crop = full(pc.src); thumb();
        pc.ana = await safeAnalyse(pc.src, pc.crop); why();
      });
      const cb = r('input[type="checkbox"]');
      cb.addEventListener('change', () => { li.classList.toggle('off', !cb.checked); count(); });
      q('.batch-list').appendChild(li);
      return { li, cb, pc, fs, refreshSel, read: () => ({ title: r('input.input').value.trim() || 'Neue Seite', note: pc.label, fam: fs.value, ink: is.value, format: pc.ana.format, cx: pc.ana.cx, calli: pc.ana.calli, match: pc.ana.ranked[0] ? '#' + pc.ana.ranked[0].r.nr : '' }) };
    });
    drawNew();
    q('[data-addfam]').addEventListener('click', () => { newFam('sanduhr'); rows.forEach(x => x.refreshSel()); drawNew(); });
    function count() {
      const n = rows.filter(x => x.cb.checked).length;
      q('[data-save]').textContent = n ? (n === 1 ? '1 Muster aufnehmen' : n + ' Muster aufnehmen') : 'Nichts ausgewählt';
      q('[data-save]').disabled = !n; q('[data-single]').disabled = !n;
      q('#bAll').checked = n === rows.length;
    }
    q('#bAll').addEventListener('change', () => { rows.forEach(x => { x.cb.checked = q('#bAll').checked; x.li.classList.toggle('off', !x.cb.checked); }); count(); });
    count();
    const m = mode();
    q('.up-where').textContent = (m === 'artefakt' ? 'Jedes Muster wird einzeln auf der Website gespeichert.' : m === 'browser' ? 'Wird nur in diesem Browser gespeichert.' : 'Wird nur bis zum Neuladen der Seite behalten.') + ' Zusammengefasst wird ab ' + joinPct + '% Ähnlichkeit.';
    let saving = false;
    q('[data-save]').addEventListener('click', async () => {
      if (saving) return; saving = true;
      const sel = rows.filter(x => x.cb.checked), btn = q('[data-save]');
      btn.disabled = true; q('[data-single]').disabled = true;
      let done = 0, failed = 0; const made = new Map();
      for (const x of sel) {
        btn.textContent = 'Speichere ' + (done + failed + 1) + ' / ' + sel.length + ' …';
        try {
          const r = x.read();
          if (r.fam.startsWith('new:')) {
            if (!made.has(r.fam)) {
              const nf = newFams.find(n => n.key === r.fam), mates = sel.filter(y => y.fs.value === r.fam);
              const label = btn.textContent;
              made.set(r.fam, await makeFamily(nf.name, nf.base, r, {
                fvs: mates.map(y => y.pc.ana.f && y.pc.ana.f.v).filter(Boolean), hint: nf.hint, hints: hintsOf(x.pc.ana),
                onProgress: (p) => { btn.textContent = 'Erzeuge Algorithmus für „' + nf.name + '“ … ' + Math.round(p * 100) + '%'; }
              }));
              btn.textContent = label;
            }
            r.fam = made.get(r.fam);
          }
          await saveTemplate(r, x.pc.src, IDENT());
          done++; x.li.classList.add('ok'); x.cb.checked = false; x.cb.disabled = true;
        } catch (e) { console.warn(e); failed++; x.li.classList.add('err'); }
      }
      saving = false;
      if (!failed) { $('overlay').hidden = true; $('upMsg').textContent = done + ' Muster aus „' + file.name + '“ aufgenommen' + (made.size ? ', ' + made.size + (made.size === 1 ? ' neue Familie' : ' neue Familien') : '') + '.'; }
      else { count(); q('.up-where').textContent = done + ' gespeichert, ' + failed + ' fehlgeschlagen. Die roten kannst du noch einmal versuchen.'; }
    });
    q('[data-single]').addEventListener('click', () => {
      const sel = rows.filter(x => x.cb.checked);
      queue.unshift(...sel.map(x => ({ piece: Object.assign(x.pc, { name: x.read().title, crop: full(x.pc.src) }) })));
      $('overlay').hidden = true;
    });
    A.showOverlay('Mehrere Muster · ' + file.name, box, 'Die Seiten wurden in einzelne Muster zerlegt und nach Ähnlichkeit in Familien sortiert. Häkchen weg bei allem, was nicht ins Archiv soll; Titel, Familie, Tinte und Namen der neuen Familien kannst du hier anpassen.');
    const mo = new MutationObserver(() => {
      if (!$('overlay').hidden) return;
      mo.disconnect(); busy = false; next();
    });
    mo.observe($('overlay'), { attributes: true, attributeFilter: ['hidden'] });
  }
  async function safeAnalyse(im, cr) {
    try { return await analyse(im, cr); }
    catch (e) { console.warn(e); return { ranked: [], fam: A.S.fam, ink: 'tusche', format: guessFormat(cr.sw / cr.sh), cx: 4, calli: false, f: null }; }
  }
  function option(sel, val, text) { const o = document.createElement('option'); o.value = val; o.textContent = text; sel.appendChild(o); return o; }

  // Formular für eine Vorlage: neu (aus dem Upload) oder bestehend (bearbeiten)
  function templateForm(o) {
    // o: { title, heading, src, params, ana, values?, existing?, onSave(r, params, editor, imageChanged), onTry(r) }
    let ana = o.ana, famTouched = !!o.values, choice = null;
    const box = document.createElement('div'); box.className = 'up-form';
    box.innerHTML =
      '<div class="up-prev"></div>' +
      '<form class="up-fields" novalidate>' +
      '<div class="up-ana"><span class="readout">ANALYSE // ÄHNLICHSTE SEITEN</span><ol class="up-match"></ol><p class="hint up-feat"></p></div>' +
      '<label class="flabel" for="upTitle">Titel</label><input class="input" id="upTitle" maxlength="40" required>' +
      '<label class="flabel" for="upNote">Notiz</label><input class="input" id="upNote" maxlength="120" placeholder="Was ist das Besondere an dieser Seite?">' +
      '<label class="flabel" for="upFam">Musterfamilie <span class="readout" id="upFamTag">VORSCHLAG</span></label><select class="input" id="upFam"></select>' +
      '<p class="hint up-why" id="upWhy"></p>' +
      '<div class="up-newfam" id="upNewFam" hidden><div class="up-row"><div><label class="flabel small" for="upNewName">Name der neuen Familie</label><input class="input" id="upNewName" maxlength="48"></div>' +
      '<div><label class="flabel small" for="upNewBase">Zeichen-Algorithmus</label><select class="input" id="upNewBase"></select></div></div></div>' +
      '<div class="up-row"><div><label class="flabel" for="upInk">Tinte</label><select class="input" id="upInk"></select></div>' +
      '<div><label class="flabel" for="upFmt">Format</label><select class="input" id="upFmt"></select></div></div>' +
      '<label class="flabel" for="upCx">Komplexität <span class="readout" id="upCxOut"></span></label><input type="range" id="upCx" min="1" max="10" step="1">' +
      '<label class="check"><input type="checkbox" id="upCalli"><span class="box"></span><span><b>Mit Kalligraphie laden</b><small>wenn die Seite vor allem Schrift trägt</small></span></label>' +
      '<div class="up-btns"><button class="btn primary" type="submit"></button><button class="btn secondary" type="button" data-try>Im Generator ansehen</button></div>' +
      '<p class="hint up-where"></p></form>';
    const q = (s) => box.querySelector(s);
    const ed = TE.create(o.src, o.params, {
      auto: (c) => autocrop(c),
      onChange: async () => { const c = ed.render(900); ana = await safeAnalyse(c, full(c)); fillAna(); await suggest(); }
    });
    q('.up-prev').appendChild(ed.el);
    const initialParams = JSON.stringify(ed.get());
    famSelect(q('#upFam')); baseSelect(q('#upNewBase'));
    (o.famExtra || []).forEach(([v, t]) => option(q('#upFam'), v, t));
    Object.entries(T.PALETTES).forEach(([k, p]) => option(q('#upInk'), k, p.name));
    Object.entries(FORMAT_NAME).forEach(([k, t]) => option(q('#upFmt'), k, t));
    const cxOut = () => { q('#upCxOut').textContent = String(q('#upCx').value).padStart(2, '0') + ' / 10'; };
    q('#upCx').addEventListener('input', cxOut);
    const toggleNew = () => { q('#upNewFam').hidden = q('#upFam').value !== '__new'; };
    q('#upFam').addEventListener('change', () => { famTouched = true; toggleNew(); q('#upFamTag').textContent = 'GEWÄHLT'; });
    function fillAna() {
      const ol = q('.up-match'); ol.innerHTML = '';
      if (ana.ranked.length) ana.ranked.forEach(x => {
        const li = document.createElement('li');
        const img = document.createElement('img'); img.src = archSrc(x.r.nr); img.alt = '';
        const sp = document.createElement('span'); sp.textContent = '#' + x.r.nr + ' ' + x.r.title;
        const b = document.createElement('b'); b.textContent = sim(x.d) + '%';
        li.append(img, sp, b); ol.appendChild(li);
      });
      else { const li = document.createElement('li'); li.textContent = 'Kein Vergleich möglich: Familie frei wählen.'; ol.appendChild(li); }
      q('.up-feat').textContent = '';
      if (ana.f) {
        const v = ana.f.v, bits = [];
        bits.push('Tintenanteil ' + Math.round(v.cov * 100) + '%');
        bits.push(v.axis > 0.58 ? 'Linien eher waagrecht/senkrecht' : v.axis < 0.42 ? 'Linien eher diagonal' : 'Linien in allen Richtungen');
        bits.push(v.coh > 0.62 ? 'geordnete, parallele Striche' : v.coh < 0.45 ? 'viele Bögen und Kurven' : 'Mischung aus Geraden und Bögen');
        if (Math.max(v.lr, v.tb) - v.cov > 0.35 * (1 - v.cov)) bits.push('deutlich spiegelsymmetrisch');
        q('.up-feat').textContent = bits.join(' · ') + '.';
      }
      if (!o.values) { q('#upInk').value = ana.ink; q('#upFmt').value = ana.format; q('#upCx').value = ana.cx; cxOut(); q('#upCalli').checked = ana.calli; }
    }
    async function suggest() {
      choice = await chooseFamily(ana, []);
      if (!famTouched) {
        q('#upFam').value = choice.join ? choice.fam : '__new';
        q('#upNewBase').value = GN ? '__genom' : ana.fam; toggleNew();
      }
      q('#upWhy').textContent = whyText(choice);
    }
    const V = o.values;
    q('#upTitle').value = V ? V.title : o.title;
    q('#upNewName').value = ''; q('#upNewName').placeholder = GN ? 'leer = Name aus dem Algorithmus' : 'Neue Familie';
    q('#upNote').value = V ? (V.note || '') : '';
    fillAna();
    if (V) {
      q('#upFam').value = famOf(V.fam) || (o.famExtra || []).some(e => e[0] === V.fam) ? V.fam : '__new'; q('#upNewBase').value = GN ? '__genom' : ana.fam; toggleNew(); q('#upFamTag').textContent = 'AKTUELL';
      q('#upInk').value = T.PALETTES[V.ink] ? V.ink : 'tusche'; q('#upFmt').value = FORMAT_NAME[V.format] ? V.format : 'karte';
      q('#upCx').value = +V.cx || 4; cxOut(); q('#upCalli').checked = !!V.calli;
    }
    suggest();
    q('button[type="submit"]').textContent = o.saveLabel || 'Ins Archiv aufnehmen';
    const m = mode();
    q('.up-where').textContent = o.whereText || (m === 'artefakt' ? 'Wird auf der Website gespeichert und ist auf allen deinen Geräten da.' : m === 'browser' ? 'Wird nur in diesem Browser gespeichert.' : 'Wird nur bis zum Neuladen der Seite behalten.');
    const read = () => ({
      title: q('#upTitle').value.trim() || 'Neue Seite', note: q('#upNote').value.trim(),
      fam: q('#upFam').value, newName: q('#upNewName').value.trim() || (q('#upNewBase').value === '__genom' ? 'Eigene Familie' : q('#upTitle').value.trim() || 'Eigene Familie'), newBase: q('#upNewBase').value,
      ink: q('#upInk').value, format: q('#upFmt').value, cx: +q('#upCx').value, calli: q('#upCalli').checked,
      match: ana.ranked[0] ? '#' + ana.ranked[0].r.nr : ''
    });
    q('[data-try]').addEventListener('click', () => { const r = read(); if (r.fam === '__new') r.fam = r.newBase === '__genom' ? ana.fam : r.newBase; $('overlay').hidden = true; load(r); });
    q('form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = q('button[type="submit"]'), label = btn.textContent; btn.disabled = true; btn.textContent = 'Speichere …';
      try {
        const r = read();
        if (r.fam === '__new') {
          r.fam = await makeFamily(r.newName, r.newBase, r, {
            fvs: ana.f ? [ana.f.v] : [], hint: ana.fam, hints: hintsOf(ana),
            onProgress: (p) => { btn.textContent = 'Erzeuge Algorithmus … ' + Math.round(p * 100) + '%'; }
          });
          btn.textContent = 'Speichere …';
        }
        delete r.newName; delete r.newBase;
        await o.onSave(r, ed.get(), ed, JSON.stringify(ed.get()) !== initialParams);
        $('overlay').hidden = true;
      } catch (err) { console.warn(err); btn.disabled = false; btn.textContent = label; q('.up-where').textContent = 'Speichern fehlgeschlagen: ' + ((err && err.message) || 'unbekannter Fehler') + '.'; }
    });
    A.showOverlay(o.heading, box, 'Rahmen ziehen zum Zuschneiden, Ecken und Kanten anfassen zum Anpassen. Drehen in 90°-Schritten oder fein über die Neigung.');
    setTimeout(() => q('#upTitle').focus(), 30);
    return box;
  }
  function openForm(file, dec, autoCrop, ana0) {
    const W = dw(dec.im), H = dh(dec.im);
    const crop = autoCrop && autoCrop.cropped ? { x: autoCrop.sx / W, y: autoCrop.sy / H, w: autoCrop.sw / W, h: autoCrop.sh / H } : { x: 0, y: 0, w: 1, h: 1 };
    const base = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
    templateForm({
      heading: 'Neue Vorlage · ' + file.name, src: dec.im, params: { rot: 0, fine: 0, crop }, ana: ana0,
      title: (/^(img|dsc|pxl|scan|photo|foto|image|whatsapp|\d+$)/i.test(base) || !base ? 'Neue Seite ' + (allItems().length + 1) : base).slice(0, 40),
      onSave: async (r, params) => { await saveTemplate(r, dec.im, params); load(r); $('upMsg').textContent = '„' + r.title + '“ ist im Archiv.'; }
    });
    const mo = new MutationObserver(() => {
      if (!$('overlay').hidden) return;
      mo.disconnect();
      if (dec.url) URL.revokeObjectURL(dec.url);
      busy = false; next();
    });
    mo.observe($('overlay'), { attributes: true, attributeFilter: ['hidden'] });
  }

  // ---------- Speichern, ändern, entfernen ----------
  const origMem = new Map(); // Originale von Sitzungs-Vorlagen
  const round = (fv) => { const o = {}; for (const k in fv) o[k] = Math.round(fv[k] * 10000) / 10000; return o; };
  async function saveTemplate(r, orig, params) {
    await Promise.race([ready, new Promise(res => setTimeout(res, 8000))]);
    const derived = TE.render(orig, params, 1400);
    const rec = Object.assign({ id: 'v' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), created: Date.now() }, r,
      { rot: params.rot, fine: params.fine, crop: params.crop, fv: round(features(derived, full(derived)).v) });
    const m = mode();
    if (m === 'artefakt') {
      const a = await store.assets.upload(await toBlob(derived, 0.86));
      rec.assetId = a.id;
      try { const o2 = await store.assets.upload(await toBlob(scaled(orig, 2000), 0.88)); rec.origAssetId = o2.id; } catch (e) { console.warn(e); }
      await store.db.doc('vorlagen/' + rec.id).set(rec);
      if (!store.dbItems.some(v => v.id === rec.id)) store.dbItems = store.dbItems.concat([Object.assign({ where: 'artefakt' }, rec)]);
    } else {
      rec.src = scaled(derived, 640).toDataURL('image/jpeg', 0.8);
      if (m === 'browser') {
        rec.origSrc = scaled(orig, 1000).toDataURL('image/jpeg', 0.8);
        store.localItems.push(Object.assign({ where: 'browser' }, rec));
        if (!persistLocal()) {
          delete store.localItems[store.localItems.length - 1].origSrc; origMem.set(rec.id, orig);
          if (!persistLocal()) {
            store.localItems.pop();
            store.sessionItems.push(Object.assign({ where: 'sitzung' }, rec));
            $('upMsg').textContent = 'Browserspeicher voll: diese Vorlage bleibt nur bis zum Neuladen.';
          }
        }
      } else { origMem.set(rec.id, orig); store.sessionItems.push(Object.assign({ where: 'sitzung' }, rec)); }
    }
    render();
    return rec;
  }
  async function updateItem(v) {
    const c = Object.assign({}, v); delete c.where;
    const swap = (arr) => arr.map(x => x.id === v.id ? Object.assign({}, c, { where: x.where }) : x);
    if (v.where === 'artefakt' && store.db && store.db.readOnly) return;
    if (v.where === 'artefakt') { await store.db.doc('vorlagen/' + v.id).set(c); store.dbItems = swap(store.dbItems); }
    else if (v.where === 'browser') {
      store.localItems = swap(store.localItems);
      if (!persistLocal()) {
        const it = store.localItems.find(x => x.id === v.id); if (it && it.origSrc) { delete it.origSrc; }
        if (!persistLocal()) throw new Error('Browserspeicher voll');
      }
    } else store.sessionItems = swap(store.sessionItems);
    fvCache.delete(v.id);
    render();
  }
  async function reassign(from, to) {
    for (const v of allItems().filter(x => x.fam === from)) await updateItem(Object.assign({}, v, { fam: to }));
  }
  async function openEdit(v) {
    let src = origMem.get(v.id) || null, hasOrig = !!src;
    const origUrl = v.origAssetId && /^[\w.-]+$/.test(v.origAssetId) ? window.exBlob(v.origAssetId) : (typeof v.origSrc === 'string' && v.origSrc.startsWith('data:image/') ? v.origSrc : '');
    try {
      if (!src && origUrl) { src = await loadImage(origUrl); hasOrig = true; }
      if (!src) src = await loadImage(srcOf(v));
    } catch (e) { $('upMsg').textContent = 'Das Bild von „' + v.title + '“ lässt sich gerade nicht laden.'; return; }
    const okCrop = (c) => c && ['x', 'y', 'w', 'h'].every(k => isFinite(+c[k])) && c.w > 0 && c.h > 0;
    const params = hasOrig ? { rot: (+v.rot || 0) % 360, fine: +v.fine || 0, crop: okCrop(v.crop) ? v.crop : { x: 0, y: 0, w: 1, h: 1 } } : IDENT();
    const ana = await safeAnalyse(src, full(src));
    templateForm({
      heading: 'Vorlage bearbeiten · ' + v.title, src, params, ana, values: v, saveLabel: 'Änderungen speichern',
      whereText: hasOrig ? 'Zuschnitt und Drehung beziehen sich auf das Original: nichts geht verloren.' : 'Diese Vorlage hat kein gespeichertes Original: Zuschnitt und Drehung wirken auf das bisherige Bild.',
      onSave: async (r, p, ed, changed) => {
        const nv = Object.assign({}, v, r);
        if (changed) {
          const derived = ed.render(1400);
          nv.rot = p.rot; nv.fine = p.fine; nv.crop = p.crop; nv.fv = round(features(derived, full(derived)).v);
          if (v.where === 'artefakt') {
            const a = await store.assets.upload(await toBlob(derived, 0.86));
            const old = v.assetId; nv.assetId = a.id;
            if (!hasOrig) { try { const o2 = await store.assets.upload(await toBlob(scaled(src, 2000), 0.88)); nv.origAssetId = o2.id; } catch (e) { console.warn(e); } }
            await updateItem(nv);
            if (old && old !== v.origAssetId) { try { await store.assets.delete(old); } catch (e) { /* bleibt liegen */ } }
            return;
          }
          nv.src = scaled(derived, 640).toDataURL('image/jpeg', 0.8);
          if (!hasOrig) { if (v.where === 'browser') nv.origSrc = scaled(src, 1000).toDataURL('image/jpeg', 0.8); else origMem.set(v.id, src); }
        }
        await updateItem(nv);
      }
    });
  }
  async function remove(v) {
    if (v.where === 'artefakt') {
      await store.db.doc('vorlagen/' + v.id).delete();
      store.dbItems = store.dbItems.filter(x => x.id !== v.id);
      for (const id of [v.assetId, v.origAssetId]) if (id && store.assets) { try { await store.assets.delete(id); } catch (e) { /* Bild bleibt liegen */ } }
    } else if (v.where === 'browser') {
      store.localItems = store.localItems.filter(x => x.id !== v.id); persistLocal();
    } else {
      store.sessionItems = store.sessionItems.filter(x => x.id !== v.id);
      if (v.src && v.src.startsWith('blob:')) URL.revokeObjectURL(v.src);
    }
    origMem.delete(v.id);
    render();
  }
  function load(v) {
    const extra = { ink: v.ink, format: v.format, cx: +v.cx || 4, calli: !!v.calli };
    if (v.calli && !/^Neue Seite/.test(v.title)) extra.calliText = String(v.title).slice(0, 28);
    A.loadFam(v.fam, extra);
  }

  // ---------- Darstellung: nach Familien gruppiert ----------
  function render() {
    const g = $('eigeneGrid'); g.innerHTML = '';
    const items = allItems();
    $('eigene').classList.toggle('has-items', items.length > 0);
    const order = A.FAMS.map(f => f.id), groups = new Map();
    items.forEach(v => { const k = order.includes(v.fam) ? v.fam : '?'; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(v); });
    const keys = [...groups.keys()].sort((a, b) => {
      const fa = famOf(a), fb = famOf(b);
      if (!!(fa && fa.user) !== !!(fb && fb.user)) return fa && fa.user ? -1 : 1; // eigene Familien zuerst
      return order.indexOf(a) - order.indexOf(b);
    });
    let n = 0;
    keys.forEach(k => {
      const F = famOf(k), list = groups.get(k);
      const sec = document.createElement('section'); sec.className = 'fam-group';
      sec.innerHTML = '<div class="fam-group-head"><div><span class="readout"></span><h4></h4></div><div class="fam-group-btns"><button type="button" class="ghost" data-gen>Im Generator</button><button type="button" class="ghost" data-edit>Familie bearbeiten</button></div></div><div class="archiv-grid"></div>';
      sec.querySelector('.readout').textContent = (F && F.user ? 'EIGENE FAMILIE' : F ? 'FAMILIE AUS DEM ARCHIV' : 'OHNE FAMILIE') + ' // ' + list.length + (list.length === 1 ? ' VORLAGE' : ' VORLAGEN');
      sec.querySelector('h4').textContent = F ? F.name : 'Familie gelöscht';
      if (F) {
        sec.querySelector('[data-gen]').addEventListener('click', () => A.loadFam(F.id, F.user && A.presetOf ? A.presetOf(F) : null));
        if (A.editFamily) sec.querySelector('[data-edit]').addEventListener('click', () => A.editFamily(F.id)); else sec.querySelector('[data-edit]').remove();
      } else sec.querySelector('.fam-group-btns').remove();
      const grid = sec.querySelector('.archiv-grid');
      list.forEach(v => {
        n++;
        const nr = 'E' + String(n).padStart(2, '0');
        const wrap = document.createElement('div'); wrap.className = 'arch-own';
        const b = document.createElement('button'); b.type = 'button'; b.className = 'arch';
        b.innerHTML = '<div class="thumb"><img loading="lazy" alt=""><span class="readout-ov tl"></span><span class="readout-ov br"></span></div><h3></h3><p></p><span class="go">Generator laden →</span>';
        const src = srcOf(v); if (src) b.querySelector('img').src = src;
        b.querySelector('img').alt = String(v.title || '');
        b.querySelector('.tl').textContent = 'EIGEN // ' + nr;
        b.querySelector('.br').textContent = v.where === 'artefakt' ? 'SYNC' : v.where === 'browser' ? 'LOKAL' : 'SITZUNG';
        b.querySelector('h3').textContent = String(v.title || 'Ohne Titel');
        const pal = T.PALETTES[v.ink];
        b.querySelector('p').textContent = (v.note ? String(v.note) + ' · ' : '') + (pal ? pal.name.split(' ')[0] : '') + ' · Stufe ' + (+v.cx || 4) + (v.match ? ' · nah an ' + v.match : '');
        b.addEventListener('click', () => load(v));
        const acts = document.createElement('div'); acts.className = 'own-acts';
        const ed = document.createElement('button'); ed.type = 'button'; ed.className = 'ghost'; ed.textContent = 'Bearbeiten';
        ed.addEventListener('click', () => openEdit(v));
        const del = document.createElement('button'); del.type = 'button'; del.className = 'ghost del'; del.textContent = 'Entfernen';
        let armed = 0;
        del.addEventListener('click', async () => {
          if (!armed) { del.textContent = 'Wirklich entfernen?'; del.classList.add('armed'); armed = setTimeout(() => { armed = 0; del.textContent = 'Entfernen'; del.classList.remove('armed'); }, 3500); return; }
          clearTimeout(armed); del.disabled = true; del.textContent = 'Entferne …';
          try { await remove(v); } catch (e) { console.warn(e); del.disabled = false; del.textContent = 'Fehlgeschlagen'; }
        });
        if (v.where === 'artefakt' && (!store.db || store.db.readOnly)) { ed.hidden = true; del.hidden = true; }
        acts.append(ed, del);
        wrap.append(b, acts); grid.appendChild(wrap);
      });
      g.appendChild(sec);
    });
  }
  // ---------- Archivseiten bearbeiten ----------
  // Das Original im Ordner archiv/ bleibt unangetastet; gespeichert werden Titel, Notiz, Familie, Tinte, Format, Stufe, Zuschnitt und Drehung.
  const ARCH_ORIG = A.ARCHIV.map(a => [a[0], a[1], a[2], a[3], Object.assign({}, a[4])]);
  const FAM_ARCH = new Map(A.FAMS.filter(f => !f.user).map(f => [f.id, (f.archiv || []).slice()]));
  const archImg = new Map();
  const archStore = window.TangleStore('archiv', 'exinia-tangle-archiv-v1', applyArchiv);
  function archOv(nr) { return archStore.all().find(r => r.id === 'a-' + nr); }
  const okCrop = (c) => c && ['x', 'y', 'w', 'h'].every(k => isFinite(+c[k])) && c.w > 0 && c.h > 0;
  function archParams(nr) {
    const r = archOv(nr); if (!r) return null;
    const p = { rot: ((+r.rot || 0) % 360 + 360) % 360, fine: +r.fine || 0, crop: okCrop(r.crop) ? r.crop : { x: 0, y: 0, w: 1, h: 1 } };
    const id = !p.rot && !p.fine && p.crop.x < 1e-4 && p.crop.y < 1e-4 && p.crop.w > 0.9999 && p.crop.h > 0.9999;
    return id ? null : p;
  }
  function archSrc(nr) { const p = archParams(nr), hit = archImg.get(nr); return p && hit && hit.key === JSON.stringify(p) ? hit.url : 'archiv/muster-' + nr + '.jpg'; }
  const validFam = (id) => id === 'calli' || !!famOf(id) || /^u-[\w-]+$/.test(String(id));
  function regroupArchiv() {
    // Archivseiten in den Familien: Original-Zuordnung, außer die Seite wurde umgezogen
    const moved = new Map(A.ARCHIV.map((a, i) => [a[0], a[1] !== ARCH_ORIG[i][1] ? a[1] : null]));
    A.FAMS.forEach(f => {
      const base = (FAM_ARCH.get(f.id) || []).filter(file => { const nr = file.replace(/\D/g, ''); return !moved.get(nr); });
      const extra = [...moved].filter(([, to]) => to === f.id).map(([nr]) => 'muster-' + nr + '.jpg');
      f.archiv = base.concat(extra.filter(x => !base.includes(x)));
    });
  }
  async function applyArchiv() {
    const recs = archStore.all();
    A.ARCHIV.forEach((a, i) => {
      const o = ARCH_ORIG[i], r = recs.find(x => x.id === 'a-' + o[0]);
      a[1] = r && validFam(r.fam) ? r.fam : o[1];
      a[2] = r && r.title ? String(r.title).slice(0, 40) : o[2];
      a[3] = r && typeof r.note === 'string' && r.note.trim() ? r.note.slice(0, 160) : o[3];
      const ex = Object.assign({}, o[4]);
      if (r) {
        if (T.PALETTES[r.ink]) ex.ink = r.ink;
        if (FORMAT_NAME[r.format]) ex.format = r.format;
        if (+r.cx >= 1 && +r.cx <= 10) ex.cx = +r.cx;
        if (typeof r.calli === 'boolean' && a[1] !== 'calli') ex.calli = r.calli; else if (a[1] !== 'calli') delete ex.calli;
      }
      a[4] = ex;
    });
    regroupArchiv();
    refPromise = null; fvCache.clear();
    if (A.buildArchiv) A.buildArchiv();
    A.refreshFamilies();
    // Vorschaubilder der bearbeiteten Seiten erzeugen
    for (const a of A.ARCHIV) {
      const p = archParams(a[0]); if (!p) continue;
      const key = JSON.stringify(p), hit = archImg.get(a[0]);
      if (hit && hit.key === key) continue;
      try {
        const im = await loadImage('archiv/muster-' + a[0] + '.jpg');
        const c = TE.render(im, p, 900);
        archImg.set(a[0], { key, url: c.toDataURL('image/jpeg', 0.85) });
      } catch (e) { console.warn(e); }
    }
    if (A.buildArchiv) A.buildArchiv();
  }
  async function editArchiv(nr) {
    const i = ARCH_ORIG.findIndex(a => a[0] === nr); if (i < 0) return;
    const a = A.ARCHIV[i], rec = archOv(nr);
    let im;
    try { im = await loadImage('archiv/muster-' + nr + '.jpg'); } catch (e) { return; }
    const params = archParams(nr) || IDENT();
    const ana = await safeAnalyse(im, full(im));
    const box = templateForm({
      heading: 'Archivseite bearbeiten · #' + nr, src: im, params, ana, saveLabel: 'Änderungen speichern',
      values: { title: a[2], note: a[3], fam: a[1], ink: a[4].ink || 'tusche', format: a[4].format || 'karte', cx: a[4].cx || 4, calli: !!a[4].calli },
      famExtra: [['calli', 'Schriftseite · nur Kalligraphie']],
      whereText: 'Das Original bleibt unverändert im Archiv; gespeichert werden nur deine Änderungen. ' + (archStore.mode() === 'artefakt' ? 'Auf der Website, auf allen Geräten.' : archStore.mode() === 'browser' ? 'In diesem Browser.' : 'Bis zum Neuladen.'),
      onSave: async (r, p) => {
        await archStore.put(Object.assign(rec ? { where: rec.where } : {}, {
          id: 'a-' + nr, kind: 'archiv', nr, title: r.title, note: r.note, fam: r.fam, ink: r.ink, format: r.format, cx: r.cx, calli: r.calli,
          rot: p.rot, fine: p.fine, crop: p.crop
        }));
        $('upMsg').textContent = 'Archivseite #' + nr + ' „' + r.title + '“ gespeichert.';
      }
    });
    if (rec) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'ghost'; b.textContent = 'Auf Original zurücksetzen';
      let armed = 0;
      b.addEventListener('click', async () => {
        if (!armed) { b.textContent = 'Wirklich? Alle Änderungen an #' + nr + ' gehen verloren'; armed = setTimeout(() => { armed = 0; b.textContent = 'Auf Original zurücksetzen'; }, 4000); return; }
        clearTimeout(armed); b.disabled = true;
        try { await archStore.del(rec); $('overlay').hidden = true; $('upMsg').textContent = 'Archivseite #' + nr + ' ist wieder im Original.'; }
        catch (e) { console.warn(e); b.disabled = false; }
      });
      box.querySelector('.up-fields').appendChild(b);
    }
  }
  A.editArchiv = editArchiv;
  A.archivSrc = archSrc;
  A.archivEdited = (nr) => !!archOv(nr);
  A.archivVectors = async (famId) => (await references()).list.filter(r => r.id === famId).map(r => r.f.v);
  document.addEventListener('tangle:familien', () => { regroupArchiv(); if (A.buildArchiv) A.buildArchiv(); A.refreshFamilies(); });

  A.templateSrc = srcOf;
  A.reassignTemplates = reassign;
  document.addEventListener('tangle:familien', () => render());
  // Schwelle fürs Zusammenfassen
  const simIn = $('simJoin');
  if (simIn) {
    const out = () => { $('simOut').textContent = joinPct + '%'; };
    simIn.value = joinPct; out();
    simIn.addEventListener('input', () => { joinPct = +simIn.value; out(); try { localStorage.setItem(SIM_KEY, String(joinPct)); } catch (e) { /* ohne Speicher */ } });
  }

  // ---------- Verdrahtung ----------
  const drop = $('drop'), inp = $('upFile');
  inp.addEventListener('change', () => { if (inp.files && inp.files.length) enqueue(inp.files); inp.value = ''; });
  ['dragenter', 'dragover'].forEach(ev => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'dragend'].forEach(ev => drop.addEventListener(ev, () => drop.classList.remove('over')));
  drop.addEventListener('drop', (e) => { e.preventDefault(); drop.classList.remove('over'); if (e.dataTransfer && e.dataTransfer.files.length) enqueue(e.dataTransfer.files); });
  updateStoreOut(); render(); connect();
})();
