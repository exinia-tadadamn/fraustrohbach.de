/* EXINIA · Tangle-Protokoll — Muster-Genom
   Eigene Zeichen-Algorithmen für neue Familien. Ein Genom legt fest:
   Raster, zwei Motive, Wechsel, Füllung, Nähte, Dichte, Größe, Unruhe, Winkel, Drehung, Störung.
   Aus dem Genom entstehen Schritt-für-Schritt-Anleitungen wie bei den eingebauten Familien.
   fit() sucht das Genom, dessen Zeichnung den Bildmerkmalen der Vorlagen am nächsten kommt. */
(function (G) {
  'use strict';
  const T = G.TG;
  const { lp, dist, centroid, circle, hatch, inset, Steps } = T;
  const PI = Math.PI, TAU = T.TAU;

  const RASTER = {
    quadrat: { name: 'Quadratraster', wort: 'Raster', how: 'ein gleichmäßiges Gitter aus Quadraten' },
    ziegel: { name: 'Mauerverband', wort: 'Mauer', how: 'Reihen aus Ziegeln, jede Reihe um einen halben Ziegel versetzt' },
    dreieck: { name: 'Dreiecksnetz', wort: 'Dreiecke', how: 'ein Netz aus gleichseitigen Dreiecken (waagrechte Linien plus zwei schräge Scharen)' },
    hex: { name: 'Waben', wort: 'Waben', how: 'Sechsecke wie Bienenwaben, dicht an dicht' },
    raute: { name: 'Rautengitter', wort: 'Rauten', how: 'ein schräges Gitter aus auf die Spitze gestellten Quadraten' },
    streifen: { name: 'Bänder', wort: 'Band', how: 'waagrechte Bänder, jedes in unterschiedlich breite Felder geteilt' },
    ring: { name: 'Netz um einen Punkt', wort: 'Netz', how: 'Ringe um einen Punkt, von Strahlen in Felder geteilt (wie ein Spinnennetz mit geraden Kanten)' }
  };
  const MOTIV = {
    echo: { name: 'Echo', how: 'die Feldkante nach innen wiederholen, immer im gleichen Abstand, bis die Mitte erreicht ist' },
    paradox: { name: 'Paradox', how: 'Paradox-Linien: von jeder Kante ein kleines Stück versetzt zur nächsten Kante ziehen, immer im selben Drehsinn, bis eine Spirale entsteht' },
    schraffur: { name: 'Schraffur', how: 'gleichmäßige parallele Linien' },
    bogen: { name: 'Bogen', how: 'Viertelbögen um eine Ecke, einer im anderen' },
    blatt: { name: 'Blüten', how: 'eine Blüte aus spitzen Blättern um einen kleinen Kreis' },
    spirale: { name: 'Spiral', how: 'eine Spirale von der Mitte nach außen' },
    perlen: { name: 'Perlen', how: 'kleine Kreise in Reihen entlang der Feldkante, in der Mitte eine Perle' },
    faden: { name: 'Faden', how: 'Fadenkurven: Punkte auf zwei Kanten zählen und über Kreuz verbinden (1 mit dem letzten, 2 mit dem vorletzten …)' },
    kreuz: { name: 'Sanduhr', how: 'Linien von der Mitte in jede Ecke, dazwischen Dreiecke' },
    welle: { name: 'Wellen', how: 'parallele Wellenlinien' }
  };
  const WECHSEL = { gleich: 'überall dasselbe Motiv', schach: 'zwei Motive im Schachbrett-Wechsel', zeilen: 'zwei Motive Reihe um Reihe', zufall: 'meist Motiv A, hier und da Motiv B' };
  const FUELL = { keine: 'nur Linien', baender: 'jedes zweite Band satt füllen', flaechen: 'einzelne Flächen satt füllen', invers: 'Felder satt füllen, Motiv mit weißem Gelstift darüber' };
  const NAHT = { linie: 'feste Linie', doppel: 'doppelte Linie (Aura)', perlnaht: 'dicke Linie mit Perlnaht', bleistift: 'nur Bleistift, verschwindet' };
  const GENES = {
    raster: Object.keys(RASTER), motivA: Object.keys(MOTIV), motivB: Object.keys(MOTIV),
    wechsel: Object.keys(WECHSEL), fuellung: Object.keys(FUELL), naht: Object.keys(NAHT),
    dichte: [0.6, 1.6], groesse: [0.6, 1.6], unruhe: [0, 0.22], winkel: [0, 180], drehung: [0.06, 0.3], stoerung: 'bool'
  };
  const LABELS = { raster: RASTER, motivA: MOTIV, motivB: MOTIV, wechsel: WECHSEL, fuellung: FUELL, naht: NAHT };

  function random(r) {
    const g = {};
    for (const k in GENES) {
      const d = GENES[k];
      if (d === 'bool') g[k] = r.chance(0.5);
      else if (Array.isArray(d) && typeof d[0] === 'number') g[k] = +r.range(d[0], d[1]).toFixed(3);
      else g[k] = r.pick(d);
    }
    if (g.motivB === g.motivA && g.wechsel !== 'gleich') g.motivB = r.pick(GENES.motivB);
    return g;
  }
  function sanitize(g0) {
    const g = {}, src = g0 && typeof g0 === 'object' ? g0 : {};
    const r = T.rng(7);
    for (const k in GENES) {
      const d = GENES[k], v = src[k];
      if (d === 'bool') g[k] = !!v;
      else if (typeof d[0] === 'number') { const n = +v; g[k] = isFinite(n) ? Math.max(d[0], Math.min(d[1], n)) : +((d[0] + d[1]) / 2).toFixed(3); }
      else g[k] = d.includes(v) ? v : d[0];
    }
    void r;
    return g;
  }
  function mutate(g0, r, strength) {
    const g = Object.assign({}, g0), keys = Object.keys(GENES), s = strength || 1;
    const n = 1 + Math.floor(r() * 2.5 * s);
    for (let i = 0; i < n; i++) {
      const k = r.pick(keys), d = GENES[k];
      if (d === 'bool') g[k] = !g[k];
      else if (typeof d[0] === 'number') { const span = d[1] - d[0]; g[k] = +Math.max(d[0], Math.min(d[1], g[k] + r.range(-0.35, 0.35) * span * s)).toFixed(3); }
      else g[k] = r.pick(d);
    }
    return g;
  }

  // ---------- Raster ----------
  function tiles(R, g, o, r) {
    const cols0 = Math.max(2, Math.round(g.groesse * (1.4 + o.cx * 0.5)));
    const cw = R.w / cols0;
    const out = [];
    const RP = T.rectPoly(R);
    const push = (P, i, j, par, row) => {
      const Q = T.clipConvex(P, RP);
      if (Q.length > 2 && Math.abs(T.area(Q)) > cw * cw * 0.04) out.push({ P: Q, i, j, par, row });
    };
    switch (g.raster) {
      case 'ziegel': {
        const h = cw * 0.55, rows = Math.max(2, Math.round(R.h / h)), hh = R.h / rows;
        for (let j = 0; j < rows; j++) for (let i = -1; i <= cols0; i++) {
          const x0 = R.x + i * cw + (j % 2) * cw / 2;
          const y0 = R.y + j * hh, y1 = y0 + hh;
          push([[x0, y0], [x0 + cw / 2, y0], [x0 + cw, y0], [x0 + cw, y1], [x0 + cw / 2, y1], [x0, y1]], i, j, (i + j) % 2, j);
        }
        break;
      }
      case 'dreieck': {
        const h = cw * 0.866, rows = Math.max(2, Math.round(R.h / h)), hh = R.h / rows;
        const V = (i, j) => [R.x + i * cw + (j % 2) * cw / 2, R.y + j * hh];
        for (let j = 0; j < rows; j++) for (let i = -1; i <= cols0 + 1; i++) {
          const a = V(i, j), b = V(i + 1, j);
          const odd = j % 2;
          const c = odd ? V(i, j + 1) : V(i, j + 1), d = odd ? V(i + 1, j + 1) : V(i - 1, j + 1);
          // Dreiecke mit Spitze nach unten und oben
          if (odd) { push([a, b, d], i * 2, j, 0, j); push([a, d, c], i * 2 + 1, j, 1, j); }
          else { push([a, b, c], i * 2, j, 0, j); push([a, c, d], i * 2 - 1, j, 1, j); }
        }
        break;
      }
      case 'hex': {
        const rad = cw / Math.sqrt(3), dy = rad * 1.5;
        const rows = Math.ceil(R.h / dy) + 2;
        for (let j = -1; j < rows; j++) for (let i = -1; i <= cols0 + 1; i++) {
          const c = [R.x + i * cw + (j % 2 ? cw / 2 : 0), R.y + j * dy];
          push(T.regular(c, rad, 6, PI / 6), i, j, ((i + (j & 1 ? 1 : 0)) % 3 + 3) % 3 === 0 ? 1 : 0, j);
        }
        break;
      }
      case 'raute': {
        const a = cw * 0.75;
        for (let j = -1; j * a <= R.h + a; j++) for (let i = -1; i * a <= R.w + a; i++) {
          if ((i + j) % 2) continue;
          const c = [R.x + i * a, R.y + j * a];
          push([[c[0], c[1] - a], [c[0] + a, c[1]], [c[0], c[1] + a], [c[0] - a, c[1]]], i, j, ((i - j) / 2 % 2 + 2) % 2, j);
        }
        break;
      }
      case 'streifen': {
        const rows = Math.max(2, Math.round(g.groesse * (1 + o.cx * 0.32) * R.h / R.w * 1.2)), hh = R.h / rows;
        for (let j = 0; j < rows; j++) {
          let x = R.x, i = 0;
          while (x < R.x + R.w - 1) {
            let w = hh * r.range(0.7, 1.7);
            if (R.x + R.w - (x + w) < hh * 0.5) w = R.x + R.w - x;
            push(T.rectPoly({ x, y: R.y + j * hh, w, h: hh }), i, j, (i + j) % 2, j);
            x += w; i++;
          }
        }
        break;
      }
      case 'ring': {
        const C = r.pick([[R.x + R.w / 2, R.y + R.h / 2], [R.x, R.y + R.h], [R.x + R.w / 2, R.y + R.h], [R.x, R.y]]);
        const maxD = Math.max(...RP.map(p => dist(p, C)));
        const nr = Math.max(3, Math.round(g.groesse * (2 + o.cx * 0.45)));
        const rads = [0]; for (let k = 1; k <= nr; k++) rads.push(maxD * Math.pow(k / nr, 0.85));
        for (let k = 0; k < nr; k++) {
          const ns = Math.max(8, Math.round(5 * g.groesse + o.cx));
          for (let s = 0; s < ns; s++) {
            const a0 = s * TAU / ns, a1 = (s + 1) * TAU / ns;
            const p = (rr, a) => [C[0] + Math.cos(a) * rr, C[1] + Math.sin(a) * rr];
            const P = k === 0 ? [C, p(rads[1], a0), p(rads[1], a1)] : [p(rads[k], a0), p(rads[k + 1], a0), p(rads[k + 1], a1), p(rads[k], a1)];
            push(P, s, k, (s + k) % 2, k);
          }
        }
        break;
      }
      default: {
        const rows = Math.max(2, Math.round(R.h / cw)), ch = R.h / rows;
        for (let j = 0; j < rows; j++) for (let i = 0; i < cols0; i++) push(T.rectPoly({ x: R.x + i * cw, y: R.y + j * ch, w: cw, h: ch }), i, j, (i + j) % 2, j);
      }
    }
    // Hand-Unruhe und Wölbung: Verschiebung als Funktion des Ortes, damit gemeinsame Ecken gemeinsam bleiben
    const nz = T.noise2(Math.floor(o.r() * 1e6)), nz2 = T.noise2(Math.floor(o.r() * 1e6) + 5);
    const amp = g.unruhe * cw, eps = 0.5;
    const C = [R.x + R.w / 2, R.y + R.h / 2];
    const move = (p) => {
      let x = p[0], y = p[1];
      if (amp > 0) {
        const fx = x / cw * 1.7, fy = y / cw * 1.7;
        if (x > R.x + eps && x < R.x + R.w - eps) x += nz(fx, fy) * amp;
        if (y > R.y + eps && y < R.y + R.h - eps) y += nz2(g.raster === 'streifen' ? 9 : fx + 9, fy) * amp;
      }
      if (o.illusion) {
        // Wölbung: Mitte größer, Rand gestaucht (Rand bleibt Rand)
        const u = (x - C[0]) / (R.w / 2), v = (y - C[1]) / (R.h / 2);
        x = C[0] + Math.sign(u) * Math.pow(Math.min(1, Math.abs(u)), 0.72) * R.w / 2;
        y = C[1] + Math.sign(v) * Math.pow(Math.min(1, Math.abs(v)), 0.72) * R.h / 2;
      }
      return [x, y];
    };
    out.forEach(t => { t.P = t.P.map(move); });
    return { cells: out, cw };
  }

  // ---------- Motive ----------
  // Jedes Motiv füllt B.lines (Tusche bzw. Papier bei invers) und B.fills (Flächen) für ein Feld P.
  function inr(P, c) {
    let m = 1e9;
    for (let i = 0; i < P.length; i++) {
      const a = P[i], b = P[(i + 1) % P.length], L = dist(a, b) || 1;
      m = Math.min(m, Math.abs((b[0] - a[0]) * (a[1] - c[1]) - (a[0] - c[0]) * (b[1] - a[1])) / L);
    }
    return m;
  }
  function motif(kind, P, ctx) {
    const { g, o, r, lines, fills, lc, fill, n, cellIx } = ctx;
    const c = centroid(P), s = Math.sqrt(Math.abs(T.area(P)));
    const w = 0.95;
    const L = (pts, extra) => lines.push(Object.assign({ k: 'L', pts, w, c: lc }, extra));
    const Lc = (pts, extra) => L(pts.concat([pts[0]]), extra);
    const F = (pts, col) => fills.push({ k: 'F', pts, c: col || (fill === 'invers' ? 'paper' : 'ink') });
    switch (kind) {
      case 'echo': {
        const gap = s / (2 * n + 2);
        let q = P, k = 0; const rings = [P];
        while (k++ < n && (q = inset(q, gap))) { rings.push(q); Lc(q); }
        if (fill === 'baender') rings.forEach((q2, i) => F(q2, i % 2 ? 'paper' : 'ink'));
        else if (fill === 'flaechen' && rings.length > 1) F(rings[rings.length - 1]);
        break;
      }
      case 'paradox': {
        const tw = g.drehung * (o.illusion ? 1 + (cellIx % 3) * 0.3 : 1);
        const polys = T.paradox(P, tw, n * 3, s * s * 0.004);
        polys.forEach(q => Lc(q));
        if (fill === 'baender') { polys.forEach((q, i) => { if (i % 6 === 0) F(q, 'ink'); else if (i % 6 === 3) F(q, 'paper'); }); }
        else if (fill === 'flaechen' && polys.length) F(polys[polys.length - 1]);
        break;
      }
      case 'schraffur': {
        const gap = s / (n * 1.7 + 2.5);
        const a = g.winkel * PI / 180 + (ctx.alt ? PI / 2 : 0);
        hatch(P, a, gap, gap / 2).forEach(seg => L(seg, { w: 0.85 }));
        if (fill === 'baender') hatch(P, a + PI / 2, gap * 2, gap).forEach(seg => L(seg, { w: 0.7 }));
        break;
      }
      case 'bogen': {
        const vi = ctx.alt ? Math.floor(P.length / 2) : 0, v = P[vi];
        const a1 = Math.atan2(P[(vi + 1) % P.length][1] - v[1], P[(vi + 1) % P.length][0] - v[0]);
        let a2 = Math.atan2(P[(vi + P.length - 1) % P.length][1] - v[1], P[(vi + P.length - 1) % P.length][0] - v[0]);
        let d = a2 - a1; while (d > PI) d -= TAU; while (d < -PI) d += TAU;
        const maxR = Math.max(...P.map(p => dist(p, v)));
        const rings = [];
        for (let k = n + 1; k >= 1; k--) {
          const rr = maxR * k / (n + 1.3);
          const arcPts = T.arc(v[0], v[1], rr, rr, a1, a1 + d, 28);
          const sector = T.clipConvex([v].concat(arcPts), P);
          if (sector.length > 2) rings.push(sector);
          L(arcPts, { clip: P });
        }
        if (fill === 'baender') rings.forEach((q, i) => F(q, i % 2 ? 'paper' : 'ink'));
        else if (fill === 'flaechen' && rings.length) F(rings[rings.length - 1]);
        break;
      }
      case 'blatt': {
        const rad = inr(P, c) * 0.94;
        if (rad < 4) break;
        const np = 5 + Math.round(g.dichte * 3), rc = rad * 0.22, rot = ctx.alt ? PI / np : -PI / 2;
        const wd = Math.min(rad * Math.sin(PI / np) * 1.05, rad * 0.32);
        for (let k = 0; k < np; k++) {
          const lf = T.leaf(c, rot + k * TAU / np, rc * 1.1, rad, wd);
          Lc(lf);
          if (fill === 'flaechen' || (fill === 'baender' && k % 2 === 0)) F(lf);
          if (n > 3) { const lf2 = T.leaf(c, rot + k * TAU / np, rc * 1.5, rad * 0.72, wd * 0.45); Lc(lf2, { w: 0.7 }); }
        }
        const cc = circle(c, rc, 20); Lc(cc); F(cc, fill === 'invers' ? 'paper' : 'ink');
        break;
      }
      case 'spirale': {
        const maxR = Math.max(...P.map(p => dist(p, c)));
        const turns = 1.5 + n * 0.7, pts = [], dir = ctx.alt ? -1 : 1, a0 = r() * TAU;
        for (let k = 0; k <= turns * 48; k++) { const t = k / (turns * 48), a = a0 + dir * t * turns * TAU, rr = maxR * t; pts.push([c[0] + Math.cos(a) * rr, c[1] + Math.sin(a) * rr]); }
        L(pts, { clip: P });
        if (fill !== 'keine') F(circle(c, maxR / (turns * 2.2), 16), fill === 'invers' ? 'paper' : 'ink');
        break;
      }
      case 'perlen': {
        const gap = s / (2 * n + 2), pr = gap * 0.32;
        let q = P, k = 0;
        while (k++ < n && (q = inset(q, gap)) && pr > 1.2) {
          const ring = T.resample(q.concat([q[0]]), gap * 0.95); ring.pop();
          ring.forEach((p, i) => { if (k % 2 && i % 2) return; const cc = circle(p, pr, 12); Lc(cc, { w: 0.8 }); if (fill !== 'keine' && fill !== 'invers' && (fill === 'flaechen' || k % 2 === 0)) F(cc); });
        }
        const cc = circle(c, Math.max(pr * 1.8, 2), 16); Lc(cc); F(cc, fill === 'invers' ? 'paper' : 'ink');
        break;
      }
      case 'faden': {
        const m = P.length, cnt = Math.max(4, n * 2 + 2);
        for (let i = 0; i < m; i++) {
          if (m > 3 && (i + (ctx.alt ? 1 : 0)) % 2) continue;
          const v = P[i], A1 = P[(i + 1) % m], A2 = P[(i + m - 1) % m];
          for (let k = 1; k < cnt; k++) L([lp(v, A1, k / cnt), lp(v, A2, 1 - k / cnt)], { w: 0.75 });
        }
        if (fill === 'flaechen' || fill === 'baender') { const q = inset(P, s * 0.36); if (q) F(q); }
        break;
      }
      case 'kreuz': {
        P.forEach(p => L([c, p]));
        P.forEach((p, i) => {
          const tri = [c, p, P[(i + 1) % P.length]];
          if (fill !== 'keine' && (i + (ctx.alt ? 1 : 0)) % 2 === 0) F(tri);
          if (n > 2 && (fill === 'keine' || (i + (ctx.alt ? 1 : 0)) % 2)) {
            let q = tri, k = 0; while (k++ < n - 2 && (q = inset(q, s * 0.05))) Lc(q, { w: 0.75 });
          }
        });
        break;
      }
      case 'welle': {
        const gap = s / (n * 1.4 + 2.5), a = g.winkel * PI / 180 + (ctx.alt ? PI / 2 : 0);
        const maxR = Math.max(...P.map(p => dist(p, c)));
        const dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx, amp = gap * 0.42, wl = gap * 2.6;
        for (let off = -maxR; off <= maxR; off += gap) {
          const pts = [];
          for (let t = -maxR; t <= maxR; t += wl / 10) { const w2 = Math.sin(t / wl * TAU) * amp; pts.push([c[0] + dx * t + nx * (off + w2), c[1] + dy * t + ny * (off + w2)]); }
          L(pts, { clip: P, w: 0.85 });
        }
        break;
      }
    }
  }

  // ---------- Generator ----------
  function gen(R, o, g0) {
    const g = sanitize(g0), r = o.r, S = Steps();
    const { cells, cw } = tiles(R, g, o, r);
    const n0 = Math.max(1, Math.round(g.dichte * (1.6 + o.cx * 0.45)));
    const C = [R.x + R.w / 2, R.y + R.h / 2], Dm = Math.hypot(R.w, R.h) / 2;
    const fillMode = g.fuellung;
    const lc = fillMode === 'invers' ? 'paper' : 'ink';
    const B = { a: [], b: [], fA: [], fB: [], loops: [], frac: [], bg: [], stoer: [] };
    const stoerIx = g.stoerung && cells.length > 3 ? Math.floor(r() * cells.length) : -1;
    function useB(t) {
      if (g.wechsel === 'schach') return !!t.par;
      if (g.wechsel === 'zeilen') return t.row % 2 === 1;
      if (g.wechsel === 'zufall') return r() < 0.3;
      return false;
    }
    function cell(P, t, depth, ix) {
      const s = Math.sqrt(Math.abs(T.area(P)));
      const isStoer = depth === 0 && ix === stoerIx;
      if (!isStoer && o.fractal && depth < 2 && s > cw * 0.45 && r.chance(depth ? 0.22 : 0.3)) {
        const c = centroid(P), m = P.length, mids = P.map((p, i) => lp(p, P[(i + 1) % m], 0.5));
        B.frac.push({ k: 'L', pts: mids.map((mp, i) => [mp, c]).flat(), w: 0.9, c: lc });
        for (let i = 0; i < m; i++) {
          const Q = [P[i], mids[i], c, mids[(i + m - 1) % m]];
          B.frac.push({ k: 'L', pts: Q.concat([Q[0]]), w: 0.9, c: lc });
          cell(Q, Object.assign({}, t, { par: (t.par + i) % 2 }), depth + 1, ix * 4 + i);
        }
        return;
      }
      let inner = P;
      if (o.loops) {
        const gap = s * 0.06;
        for (let k = 0; k < 2; k++) { const q = inset(inner, gap); if (!q) break; inner = q; B.loops.push({ k: 'L', pts: q.concat([q[0]]), w: 0.85, c: lc }); }
      }
      const isB = useB(t);
      let kind = isB ? g.motivB : g.motivA, fill = fillMode, alt = isB && g.motivA === g.motivB;
      let n = n0 * (depth ? 0.6 : 1);
      if (o.illusion) n *= 0.55 + 1.1 * (1 - dist(centroid(P), C) / Dm);
      n = Math.max(1, Math.round(n));
      const target = isStoer ? B.stoer : isB ? B.b : B.a;
      const fills = isStoer ? B.stoer : isB ? B.fB : B.fA;
      if (isStoer) { alt = !alt; fill = fill === 'keine' ? 'flaechen' : fill === 'invers' ? 'invers' : 'keine'; }
      motif(kind, inner, { g, o, r, lines: target, fills, lc, fill, n, alt, cellIx: ix });
    }
    cells.forEach((t, ix) => cell(t.P, t, 0, ix));

    const RI = RASTER[g.raster], MA = MOTIV[g.motivA], MB = MOTIV[g.motivB];
    const two = g.wechsel !== 'gleich' && (g.motivB !== g.motivA || g.wechsel !== 'gleich');
    const pencil = g.naht === 'bleistift';
    S.step('Raster', (pencil ? 'Mit Bleistift ' : 'Mit Tusche ') + RI.how + '.' + (g.unruhe > 0.08 ? ' Die Linien dürfen schwanken: frei Hand, nicht mit Lineal.' : ' Ruhig und gleichmäßig, gern mit Lineal.') + (o.illusion ? ' Zur Mitte hin die Felder größer, zum Rand kleiner: die Fläche wölbt sich.' : ''));
    cells.forEach(t => S.loop(t.P, pencil ? { w: 0.8, c: 'pencil', dash: [6, 5] } : { w: 1.2 }));
    if (B.frac.length) { S.step('Felder teilen (Fraktal)', 'Einzelne Felder von den Kantenmitten zur Mitte teilen: jedes Teil bekommt dasselbe Gesetz noch einmal in klein.'); B.frac.forEach(op => S.op(op)); }
    if (fillMode === 'invers') {
      S.step('Felder füllen', 'Alle Felder satt mit Tusche füllen. Trocknen lassen: ab jetzt wird mit weißem Gelstift (oder Deckweiß) gezeichnet.');
      S.fill(T.rectPoly(R), 'ink');
    }
    if (B.loops.length) { S.step('Schleifen ineinander', 'In jedem Feld zwei Begleitlinien nach innen ziehen. Das Motiv sitzt dann im inneren Feld.'); B.loops.forEach(op => S.op(op)); }
    S.step('Motiv · ' + MA.name, (two ? (g.wechsel === 'schach' ? 'In jedes zweite Feld (Schachbrett): ' : g.wechsel === 'zeilen' ? 'In jede zweite Reihe: ' : 'In die meisten Felder: ') : 'In jedes Feld: ') + MA.how + '.' + (o.illusion ? ' Zur Mitte hin dichter, außen lockerer.' : ''));
    B.a.forEach(op => S.op(op));
    if (two && B.b.length) {
      S.step('Motiv · ' + MB.name, (g.motivA === g.motivB ? 'In die übrigen Felder dasselbe Motiv, aber gedreht oder gespiegelt: ' : 'In die übrigen Felder: ') + MB.how + '.');
      B.b.forEach(op => S.op(op));
    }
    if (fillMode !== 'invers' && (B.fA.length || B.fB.length)) {
      S.step('Füllen', fillMode === 'baender' ? 'Von außen nach innen jedes zweite Band satt füllen. Das Papier dazwischen bleibt hell: so entsteht der Rhythmus.' : 'Einzelne Flächen satt füllen: die Mitten, Blätter oder Dreiecke. Nicht alles: das Weiß trägt das Muster mit.');
      B.fA.concat(B.fB).forEach(op => S.op(op));
    } else if (fillMode === 'invers' && (B.fA.length || B.fB.length)) {
      S.step('Lichtflächen', 'Mit Deckweiß einzelne Flächen hell setzen: Mitten und Kerne leuchten aus dem Dunkel.');
      B.fA.concat(B.fB).forEach(op => S.op(op));
    }
    if (g.naht === 'doppel') {
      S.step('Aura', 'Jede Feldkante bekommt eine zweite, feine Linie dicht daneben: eine Aura.');
      cells.forEach(t => { const q = inset(t.P, cw * 0.035); if (q) S.loop(q, { w: 0.8, c: lc }); });
    } else if (g.naht === 'perlnaht') {
      S.step('Perlnaht', 'Die Feldkanten kräftig nachziehen und danach mit weißem Stift kurze Lücken setzen: eine Perlnaht.');
      cells.forEach(t => S.loop(t.P, { w: 3, c: fillMode === 'invers' ? 'paper' : 'ink' }));
      cells.forEach(t => S.loop(t.P, { w: 1.3, c: fillMode === 'invers' ? 'ink' : 'paper', dash: [4, 6] }));
    } else if (g.naht === 'linie' && fillMode === 'invers') {
      S.step('Kanten', 'Die Feldkanten mit weißem Stift nachziehen.');
      cells.forEach(t => S.loop(t.P, { w: 1.1, c: 'paper' }));
    }
    if (B.stoer.length) {
      S.step('Störung setzen', 'Ein einziges Feld bricht die Regel: anders gefüllt oder anders gedreht. Die bewusste Abweichung hält das Auge fest.');
      const st = cells[stoerIx];
      S.fill(st.P, fillMode === 'invers' ? 'ink' : 'paper');
      B.stoer.forEach(op => S.op(op));
      S.loop(st.P, { w: 1.3, c: lc });
    }
    return S.steps;
  }

  // ---------- Beschreibung ----------
  function describe(g0) {
    const g = sanitize(g0);
    const two = g.wechsel !== 'gleich';
    return 'Eigener Algorithmus, aus deinen Vorlagen erzeugt. ' + RASTER[g.raster].name + (g.unruhe > 0.08 ? ', frei Hand und leicht schwankend' : ', ruhig und gleichmäßig') + '. ' +
      (two ? (g.motivA === g.motivB ? 'Motiv ' + MOTIV[g.motivA].name + ', im Wechsel gedreht' : 'Motive ' + MOTIV[g.motivA].name + ' und ' + MOTIV[g.motivB].name + ', ' + WECHSEL[g.wechsel]) : 'In jedem Feld ' + MOTIV[g.motivA].name) + '. ' +
      'Füllung: ' + FUELL[g.fuellung] + '. Kanten: ' + NAHT[g.naht] + '.' + (g.stoerung ? ' Ein Feld bricht bewusst die Ordnung.' : '');
  }
  function nameOf(g0) {
    const g = sanitize(g0);
    return MOTIV[g.motivA].name + (g.wechsel !== 'gleich' && g.motivB !== g.motivA ? '-' + MOTIV[g.motivB].name : '') + '-' + RASTER[g.raster].wort;
  }
  const EXTRAS = { loops: 'Zwei Begleitlinien in jedem Feld, das Motiv sitzt innen', fractal: 'Einzelne Felder teilen sich und tragen das Gesetz noch einmal in klein', illusion: 'Wölbung: Mitte groß und dicht, Rand gestaucht und locker' };

  // ---------- Anpassen an Vorlagen ----------
  // Vorwissen: welche Gene zu den Familien aus dem Archiv passen (Startpunkte für die Suche)
  const PRIOR = {
    sanduhr: { raster: 'quadrat', motivA: 'kreuz', motivB: 'schraffur', wechsel: 'schach', fuellung: 'flaechen' },
    paradox: { motivA: 'paradox', raster: 'dreieck' },
    faecher: { motivA: 'faden', motivB: 'bogen', raster: 'streifen' },
    wiese: { motivA: 'blatt', fuellung: 'invers' },
    echo: { motivA: 'echo', fuellung: 'baender' },
    boegen: { motivA: 'bogen', raster: 'streifen', fuellung: 'baender' },
    strahlen: { raster: 'ring', motivA: 'schraffur', fuellung: 'flaechen' },
    kaskade: { raster: 'raute', motivA: 'echo', fuellung: 'baender', naht: 'perlnaht' },
    splitter: { raster: 'dreieck', motivA: 'kreuz', fuellung: 'flaechen', unruhe: 0.2 },
    faden: { motivA: 'faden', raster: 'raute' },
    ogee: { motivA: 'welle', motivB: 'echo', raster: 'hex' },
    rauten: { raster: 'raute', motivA: 'schraffur', wechsel: 'schach' },
    wellen: { motivA: 'welle', raster: 'streifen' }
  };
  const sleep = () => new Promise(res => setTimeout(res, 0));
  let fitCanvas = null;
  function renderSmall(g, aspect, cx, seed) {
    const W = aspect >= 1 ? 1000 : Math.round(1000 * aspect), H = aspect >= 1 ? Math.round(1000 / aspect) : 1000;
    const R = { x: 0, y: 0, w: W, h: H };
    const steps = gen(R, { cx, r: T.rng(seed), loops: false, fractal: false, illusion: false }, g);
    if (!fitCanvas) fitCanvas = document.createElement('canvas');
    const rd = new T.Renderer(fitCanvas);
    rd.setup(W, H, 340 / Math.max(W, H), { pal: T.PALETTES.tusche, pen: 1.5, wobble: 1.1, texture: false, outline: false, seed: 3, frameClip: T.rectPoly(R) });
    rd.render(steps, steps.length - 1, 1);
    return fitCanvas;
  }
  // targets: Merkmalsvektoren der Vorlagen · Rückgabe { genome, d, sim }
  async function fit(targets, opts) {
    opts = opts || {};
    const AT = G.TangleApp && G.TangleApp.analyseTools;
    if (!AT || !targets || !targets.length) return null;
    const ref = await AT.references();
    const keys = Object.keys(targets[0]);
    const tv = {}; keys.forEach(k => { tv[k] = targets.reduce((a, t) => a + (+t[k] || 0), 0) / targets.length; });
    const aspect = Math.max(0.4, Math.min(2.5, Math.exp(tv.aspect || 0)));
    const cx = Math.max(2, Math.min(8, opts.cx || 5));
    const r = T.rng(opts.seed || (Date.now() % 1e9));
    const budget = opts.budget || 140;
    let evals = 0;
    const score = (g) => {
      const c = renderSmall(g, aspect, cx, 11);
      const f = AT.features(c, { sx: 0, sy: 0, sw: c.width, sh: c.height });
      evals++;
      // dunkles Papier nur, wenn die Vorlage selbst dunkles Papier hat
      return AT.dist(f.v, tv, ref.stats) + (f.dark !== !!opts.dark ? 2 : 0);
    };
    let pop = [];
    const n0 = Math.round(budget * 0.45);
    const hints = (opts.hints || []).filter(h => PRIOR[h]);
    for (let i = 0; i < n0; i++) {
      let g = random(r);
      if (hints.length && i % 2 === 0) g = Object.assign(g, PRIOR[hints[(i / 2) % hints.length]]);
      pop.push({ g, d: score(g) });
      if (i % 3 === 2) { if (opts.onProgress) opts.onProgress(evals / budget); await sleep(); }
    }
    pop.sort((a, b) => a.d - b.d);
    while (evals < budget) {
      const elite = pop.slice(0, 6), kids = [];
      for (const e of elite) {
        for (let k = 0; k < 3 && evals < budget; k++) {
          const strength = evals < budget * 0.75 ? 1 : 0.5;
          const g = mutate(e.g, r, strength); kids.push({ g, d: score(g) });
        }
        if (opts.onProgress) opts.onProgress(evals / budget);
        await sleep();
      }
      pop = elite.concat(kids).concat(pop.slice(6, 12)).sort((a, b) => a.d - b.d);
    }
    const best = pop[0];
    return { genome: sanitize(best.g), d: best.d, sim: AT.sim(best.d) };
  }

  // Kleine Vorschau eines Genoms (für den Familien-Editor)
  function preview(canvas, g, opts) {
    opts = opts || {};
    const W = 1000, H = Math.round(1000 / (opts.aspect || 1));
    const R = { x: 30, y: 30, w: W - 60, h: H - 60 };
    const steps = gen(R, { cx: opts.cx || 5, r: T.rng(opts.seed || 5), loops: !!opts.loops, fractal: !!opts.fractal, illusion: !!opts.illusion }, g);
    const rd = new T.Renderer(canvas);
    rd.setup(W, H, (opts.px || 260) / W, { pal: T.PALETTES[opts.ink] || T.PALETTES.tusche, pen: 1.5, wobble: 1.1, texture: false, outline: false, seed: 3, frameClip: T.rectPoly(R) });
    rd.render(steps, steps.length - 1, 1);
  }

  G.TangleGenom = { GENES, LABELS, random, sanitize, mutate, gen, describe, nameOf, EXTRAS, fit, preview };
})(window);
