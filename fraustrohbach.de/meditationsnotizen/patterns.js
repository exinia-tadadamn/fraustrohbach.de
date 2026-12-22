/* EXINIA · Tangle-Protokoll — Musterfamilien
   Jede Familie erzeugt Zeichenschritte (Step-outs) aus Strichen und Flächen.
   Grundlage: die eigenen Muster aus dem Archiv (muster-XX.jpg) plus die
   klassischen Bauprinzipien aus der Tangle-Praxis (Raster/Fragment, String,
   Aura/Echo, Paradox, Fadenkurve, Perlnaht). */
(function (G) {
  'use strict';
  const T = G.TG;
  const { lp, dist, centroid, arc, circle, hatch, inset, Steps } = T;
  const PI = Math.PI, TAU = T.TAU;

  // ---------- gemeinsame Helfer ----------
  function sub(R, fx, fy, fw, fh) { return { x: R.x + R.w * fx, y: R.y + R.h * fy, w: R.w * fw, h: R.h * fh }; }
  function minDim(R) { return Math.min(R.w, R.h); }
  function quad(R) { return T.rectPoly(R); }
  function cellsOf(R, cols, rows) {
    const out = [], cw = R.w / cols, ch = R.h / rows;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) out.push({ i, j, x: R.x + i * cw, y: R.y + j * ch, w: cw, h: ch });
    return out;
  }
  // Blüte: Blätter als Polygone
  function daisy(c, r, n, rot, hub) {
    const petals = [];
    const rc = r * (hub || 0.17);
    const w = Math.min(r * Math.sin(PI / n) * 1.05, r * 0.3);
    for (let k = 0; k < n; k++) petals.push(T.leaf(c, rot + k * TAU / n, rc * 1.08, r, w));
    return { petals, center: circle(c, rc, 20), rc };
  }
  function smin(a, b, k) { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; }
  function bandSteps(n) { return n; }

  // =========================================================
  // 1 · Sanduhr-Raster  (muster-01)
  // =========================================================
  const sanduhr = {
    id: 'sanduhr', name: 'Sanduhr-Raster', archiv: ['muster-01.jpg'],
    dna: 'Rasterbasiert (Fragment im Gitter). Schachbrett aus zwei Fragmenten: Sanduhr (zwei gefüllte Dreiecke über die Diagonalen) und schraffiertes Quadrat. Die Sanduhren kippen zeilenweise zwischen liegend und stehend. Ein einzelnes Feld bricht die Ordnung: senkrechte statt waagrechte Schraffur, und ein ausgespartes Dreieck als bewusste Störung.',
    extras: { loops: 'Echo-Dreiecke in den hellen Flächen, Ring-Quadrate statt Schraffur', fractal: 'Einzelne Sanduhr-Felder enthalten das ganze Raster noch einmal in klein', illusion: 'Schraffur-Abstand wölbt sich zur Mitte (Linsen-Effekt) und wechselt die Richtung' },
    gen(R, o) {
      const S = Steps(), r = o.r;
      const cols = 3 + Math.round(o.cx * 0.6);
      const cw = R.w / cols, rows = Math.max(2, Math.round(R.h / cw)), ch = R.h / rows;
      const B = { grid: [], diag: [], fill: [], hatch: [], loops: [] };
      const C = [R.x + R.w / 2, R.y + R.h / 2], Dm = Math.hypot(R.w, R.h) / 2;
      const special = { i: Math.floor(cols / 2), j: Math.floor(rows / 2) };
      const filled = [];
      function cell(c, depth, rowParity, isSpecial) {
        const tl = [c.x, c.y], tr = [c.x + c.w, c.y], br = [c.x + c.w, c.y + c.h], bl = [c.x, c.y + c.h], m = [c.x + c.w / 2, c.y + c.h / 2];
        if (c.kind === 'hour') {
          if (o.fractal && depth < 2 && c.w > 60 && r.chance(depth === 0 ? 0.28 : 0.2)) {
            // Fraktal: Feld in 2x2 Unterfelder mit gleichem Gesetz
            B.grid.push({ pts: [[c.x + c.w / 2, c.y], [c.x + c.w / 2, c.y + c.h]], w: 0.9 }, { pts: [[c.x, c.y + c.h / 2], [c.x + c.w, c.y + c.h / 2]], w: 0.9 });
            for (let jj = 0; jj < 2; jj++) for (let ii = 0; ii < 2; ii++) {
              cell({ x: c.x + ii * c.w / 2, y: c.y + jj * c.h / 2, w: c.w / 2, h: c.h / 2, kind: (ii + jj) % 2 ? 'hatch' : 'hour', gi: c.gi * 2 + ii, gj: c.gj * 2 + jj }, depth + 1, (rowParity + jj) % 2, false);
            }
            return;
          }
          B.diag.push({ pts: [tl, br] }, { pts: [tr, bl] });
          const tris = rowParity === 0 ? [[tl, m, bl], [tr, m, br]] : [[tl, tr, m], [bl, br, m]];
          const paper = rowParity === 0 ? [[tl, tr, m], [bl, br, m]] : [[tl, m, bl], [tr, m, br]];
          tris.forEach(t => { B.fill.push(t); filled.push(t); });
          if (o.loops) paper.forEach(t => {
            let q = t; for (let k = 0; k < 3; k++) { q = inset(q, Math.min(c.w, c.h) * 0.06); if (!q) break; B.loops.push({ pts: q.concat([q[0]]), w: 0.8 }); }
          });
        } else {
          const poly = [tl, tr, br, bl];
          if (o.loops && (c.gi + c.gj) % 4 === 1) {
            let q = poly, k = 0;
            while ((q = inset(q, Math.min(c.w, c.h) * 0.09)) && k++ < 6) B.loops.push({ pts: q.concat([q[0]]), w: 0.9 });
            return;
          }
          let gap = Math.min(c.w, c.h) / (6 + o.cx * 0.9);
          let ang = isSpecial ? PI / 2 : 0;
          if (o.illusion) {
            const d = dist(m, C) / Dm;
            gap *= 0.55 + 1.1 * d;
            if (((c.gi >> 0) + (c.gj >> 0)) % 4 === 3) ang = PI / 2;
          }
          for (const s of hatch(poly, ang, gap, gap / 2)) B.hatch.push({ pts: s, w: 0.85 });
        }
      }
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        cell({ x: R.x + i * cw, y: R.y + j * ch, w: cw, h: ch, kind: (i + j) % 2 === 0 ? 'hour' : 'hatch', gi: i, gj: j }, 0, j % 2, i === special.i && j === special.j && (i + j) % 2 === 1);
      }
      S.step('Raster ziehen', 'Mit Lineal (oder bewusst frei) ein gleichmäßiges Gitter ziehen. Jedes Feld ist später entweder Sanduhr oder Schraffur, im Schachbrett-Wechsel.');
      S.loop(quad(R), { w: 1.4 });
      for (let i = 1; i < cols; i++) S.line([[R.x + i * cw, R.y], [R.x + i * cw, R.y + R.h]], { w: 1.2 });
      for (let j = 1; j < rows; j++) S.line([[R.x, R.y + j * ch], [R.x + R.w, R.y + j * ch]], { w: 1.2 });
      B.grid.forEach(g => S.line(g.pts, { w: g.w }));
      S.step('Diagonalen', 'In jedes Sanduhr-Feld beide Diagonalen. Sie kreuzen sich in der Feldmitte.');
      B.diag.forEach(g => S.line(g.pts, { w: 1 }));
      S.step('Sanduhren füllen', 'Zeile für Zeile abwechselnd: einmal die seitlichen Dreiecke füllen (liegende Sanduhr), in der nächsten Zeile oben und unten (stehende Sanduhr).');
      B.fill.forEach(t => S.fill(t, 'ink'));
      S.step('Schraffieren', o.illusion ? 'Die übrigen Felder schraffieren. Zur Mitte hin die Linien enger setzen, außen weiter: so wölbt sich die Fläche optisch.' : 'Die übrigen Felder mit waagrechten, gleichmäßigen Linien schraffieren. Ein Feld in der Mitte bekommt senkrechte Linien als ruhige Abweichung.');
      B.hatch.forEach(h => S.line(h.pts, { w: h.w }));
      if (B.loops.length) { S.step('Schleifen ineinander', 'In die hellen Dreiecke und einzelne Felder Echo-Linien setzen: jede Linie folgt der vorigen nach innen.'); B.loops.forEach(h => S.line(h.pts, { w: h.w })); }
      if (filled.length && o.cx >= 2) {
        S.step('Störung setzen', 'Ein einziges gefülltes Dreieck bekommt ein ausgespartes kleines Dreieck. Die bewusste Unregelmäßigkeit hält das Auge im Raster.');
        const t = filled[Math.floor(r() * filled.length)];
        const c = centroid(t);
        const small = t.map(p => lp(c, p, 0.42)).map(p => lp(p, t[0], 0.08));
        S.fill(small, 'paper'); S.loop(small, { w: 1.2 });
      }
      return S.steps;
    }
  };

  // =========================================================
  // 2 · Paradox-Feld (muster-02, -06, -08, -18)
  // =========================================================
  function triangulate(R, cols, rows, jit, r) {
    const P = [];
    for (let j = 0; j <= rows; j++) {
      P.push([]);
      for (let i = 0; i <= cols; i++) {
        let x = R.x + R.w * i / cols, y = R.y + R.h * j / rows;
        if (i > 0 && i < cols) x += (r() - 0.5) * jit * R.w / cols;
        if (j > 0 && j < rows) y += (r() - 0.5) * jit * R.h / rows;
        P[j].push([x, y]);
      }
    }
    const tris = [];
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const a = P[j][i], b = P[j][i + 1], c = P[j + 1][i + 1], d = P[j + 1][i];
      const flip = jit > 0 ? r() < 0.5 : (i + j) % 2 === 0;
      if (flip) { tris.push({ p: [a, b, c], i, j, t: 0 }); tris.push({ p: [a, c, d], i, j, t: 1 }); }
      else { tris.push({ p: [a, b, d], i, j, t: 0 }); tris.push({ p: [b, c, d], i, j, t: 1 }); }
    }
    return tris;
  }
  const paradoxFam = {
    id: 'paradox', name: 'Paradox-Wirbel', archiv: ['muster-08.jpg', 'muster-06.jpg', 'muster-02.jpg', 'muster-18.jpg'],
    dna: 'Paradox-Prinzip: in einem Dreieck oder Quadrat setzt jede neue gerade Linie ein Stück weiter auf der nächsten Kante an. Aus lauter Geraden entstehen Spiralen und gebogene Kanten. Bei dir als Rasterfeld (Petrol-Quadrate), als freie Dreieckszerlegung (Grün), mit Streifenbändern (Petrol diagonal) und als gespiegelte Komposition (Pflaume).',
    extras: { loops: 'Wirbel im Wirbel: auf halber Tiefe dreht die Spirale um', fractal: 'Sierpinski-Teilung: Dreiecke zerfallen in vier kleinere Wirbel', illusion: 'Drehrichtung im Schachbrett-Wechsel: die Geraden werden zu Kurven, die über Feldgrenzen fließen' },
    gen(R, o) {
      const S = Steps(), r = o.r;
      let tris;
      if (o.cx <= 4) {
        const n = 1 + o.cx; const rows = Math.max(1, Math.round(n * R.h / R.w));
        tris = triangulate(R, n, rows, 0, r);
      } else {
        const n = Math.round(2 + o.cx * 0.45); const rows = Math.max(2, Math.round(n * R.h / R.w));
        tris = triangulate(R, n, rows, 0.75, r);
      }
      // Fraktal: Sierpinski-Teilung
      if (o.fractal) {
        const out = [];
        const split = (t, d) => {
          if (d < 2 && r.chance(d === 0 ? 0.45 : 0.3) && Math.abs(T.area(t.p)) > 1800) {
            const [a, b, c] = t.p, ab = lp(a, b, 0.5), bc = lp(b, c, 0.5), ca = lp(c, a, 0.5);
            split({ p: [a, ab, ca], i: t.i * 2, j: t.j * 2, t: t.t }, d + 1);
            split({ p: [ab, b, bc], i: t.i * 2 + 1, j: t.j * 2, t: t.t }, d + 1);
            split({ p: [ca, bc, c], i: t.i * 2, j: t.j * 2 + 1, t: t.t }, d + 1);
            out.push({ p: [ab, bc, ca], i: t.i * 2 + 1, j: t.j * 2 + 1, t: 1 - t.t, core: true });
          } else out.push(t);
        };
        tris.forEach(t => split(t, 0));
        tris = out;
      }
      // Streifenbänder (wie im Petrol-Buch)
      const bands = [];
      if (o.cx >= 3 && !o.illusion) {
        const nb = o.cx >= 7 ? 2 : 1;
        for (let b = 0; b < nb; b++) bands.push({ off: r.range(-0.35, 0.35) * (R.w + R.h) / 2, w: minDim(R) * r.range(0.1, 0.16) });
      }
      const C = [R.x + R.w / 2, R.y + R.h / 2];
      const inBand = (p) => bands.some(b => Math.abs(((p[0] - C[0]) - (p[1] - C[1])) / Math.SQRT2 - b.off) < b.w);
      S.step('Felder aufteilen', o.cx <= 4 ? 'Quadratraster ziehen, jedes Quadrat über eine Diagonale in zwei Dreiecke teilen.' : 'Frei verteilte Punkte zu Dreiecken verbinden: das ist der String, in den die Wirbel kommen.');
      tris.forEach(t => S.loop(t.p, { w: 1.3 }));
      const k = 7 + o.cx * 2, f = 0.17 - o.cx * 0.006;
      const sorted = tris.slice().sort((a, b) => centroid(a.p)[1] - centroid(b.p)[1]);
      const zones = Math.min(4, 1 + Math.floor(o.cx / 3));
      const stripes = [];
      for (let z = 0; z < zones; z++) {
        S.step(zones > 1 ? 'Wirbel · Zone ' + (z + 1) + '/' + zones : 'Wirbel zeichnen', z === 0 ? ('In jedem Dreieck an einer Ecke beginnen und eine Gerade zur nächsten Kante ziehen, die etwa ' + Math.round(f * 100) + ' % vor deren Ende ansetzt. Immer in dieselbe Richtung weitergehen, bis die Mitte zu eng wird.' + (o.illusion ? ' Nachbarfelder drehen gegenläufig: so entstehen die fließenden Kurven.' : '')) : 'Weiter Feld für Feld. Nicht nachdenken, nur der Kante folgen.');
        sorted.slice(Math.floor(z * sorted.length / zones), Math.floor((z + 1) * sorted.length / zones)).forEach(t => {
          const c = centroid(t.p);
          if (bands.length && inBand(c)) { stripes.push(t); return; }
          if (t.core) { S.fill(t.p, 'ink'); return; }
          let ccw = o.illusion ? (t.i + t.j + t.t) % 2 === 0 : r() < 0.5;
          let p = ccw ? t.p.slice() : t.p.slice().reverse();
          // Startecke variieren
          const rot0 = o.illusion ? 0 : r.int(0, 2);
          p = p.slice(rot0).concat(p.slice(0, rot0));
          let polys = T.paradox(p, f, k, 10);
          if (o.loops && polys.length > 6) {
            const half = Math.floor(polys.length * 0.5);
            const inner = polys[half - 1].slice().reverse();
            polys = polys.slice(0, half).concat(T.paradox(inner, f * 1.2, k, 6));
          }
          polys.forEach(q => S.loop(q, { w: 0.85 }));
        });
      }
      if (stripes.length) {
        S.step('Streifenbänder', 'Ein diagonales Band bleibt frei von Wirbeln und wird mit kräftigen, parallelen Balken gefüllt: Ruhe zwischen den Spiralen.');
        const sg = minDim(R) / (26 + o.cx * 1.5);
        stripes.forEach(t => hatch(t.p, -PI / 4, sg).forEach(s => S.line(s, { w: sg * 0.5, abs: true })));
      }
      return S.steps;
    }
  };

  // =========================================================
  // 3 · Fächerblüten (muster-03)
  // =========================================================
  function rayHit(o, a, poly) {
    const far = [o[0] + Math.cos(a) * 1e4, o[1] + Math.sin(a) * 1e4];
    let best = 1e9;
    for (let i = 0; i < poly.length; i++) {
      const x = T.segX(o, far, poly[i], poly[(i + 1) % poly.length]);
      if (x) { const d = dist(o, x); if (d > 1 && d < best) best = d; }
    }
    return best < 1e9 ? best : 0;
  }
  function fan(v, tri, opts) {
    // Fächer aus Ecke v eines Dreiecks
    const others = tri.filter(p => p !== v);
    let a0 = Math.atan2(others[0][1] - v[1], others[0][0] - v[0]);
    let a1 = Math.atan2(others[1][1] - v[1], others[1][0] - v[0]);
    let span = a1 - a0; while (span > PI) span -= TAU; while (span < -PI) span += TAU;
    const pad = Math.abs(span) * 0.06;
    const dir = Math.sign(span);
    const n = Math.max(3, Math.round(Math.abs(span) / opts.step));
    const st = (Math.abs(span) - 2 * pad) / n;
    const petals = [], veins = [];
    let maxL = 1e9;
    for (let k = 0; k < n; k++) {
      const a = a0 + dir * (pad + st * (k + 0.5));
      const L = rayHit(v, a, tri) * (opts.reach || 0.9);
      maxL = Math.min(maxL, L);
      const hub = opts.hub;
      if (L < hub * 2.2) continue;
      const w = Math.min(L * Math.sin(st / 2) * 0.95, L * 0.32);
      petals.push(T.leaf(v, a, hub * 1.15, L, w));
      if (opts.loops) veins.push(T.leaf(v, a, hub * 1.15 + (L - hub) * 0.25, L - (L - hub) * 0.12, w * 0.5));
    }
    const arcs = [];
    for (let k = 1; k <= 3; k++) arcs.push(arc(v[0], v[1], opts.hub * k / 3, opts.hub * k / 3, a0 + dir * pad * 0.5, a0 + dir * (Math.abs(span) - pad * 0.5), 16));
    return { petals, veins, arcs };
  }
  const faecher = {
    id: 'faecher', name: 'Fächerblüten', archiv: ['muster-03.jpg'],
    dna: 'String-basiert: die Fläche wird in große Dreiecke zerlegt, in jedes wächst aus einer Ecke ein Fächer aus Tropfenblättern mit gestuften Bögen an der Nabe. Positiv-negativ: helle Blätter, dunkler Grund. Die Fächer zeigen in alle Richtungen, dadurch dreht sich das Bild.',
    extras: { loops: 'Jedes Blatt bekommt ein inneres Echo-Blatt', fractal: 'Kleine Fächer wachsen in den Restecken der großen', illusion: 'Figur-Grund-Kippen: jedes zweite Dreieck ist invertiert' },
    gen(R, o) {
      const S = Steps(), r = o.r;
      const n = 1 + Math.round(o.cx * 0.35); const rows = Math.max(1, Math.round(n * R.h / R.w));
      const tris = triangulate(R, n, rows, 0.85, r);
      const step = 0.42 - o.cx * 0.022;
      const data = tris.map((t, idx) => {
        // Ecke mit größtem Winkel bevorzugen
        const ang = t.p.map((v, i) => {
          const a = t.p[(i + 1) % 3], b = t.p[(i + 2) % 3];
          const u = [a[0] - v[0], a[1] - v[1]], w = [b[0] - v[0], b[1] - v[1]];
          return Math.acos(Math.max(-1, Math.min(1, (u[0] * w[0] + u[1] * w[1]) / (Math.hypot(...u) * Math.hypot(...w)))));
        });
        let vi = ang.indexOf(Math.max(...ang)); if (r() < 0.35) vi = r.int(0, 2);
        const v = t.p[vi];
        const size = Math.sqrt(Math.abs(T.area(t.p)));
        const F = fan(v, t.p, { step, hub: size * 0.12, loops: o.loops });
        const extra = [];
        if (o.fractal) t.p.forEach((w, i) => { if (i !== vi) extra.push(fan(w, t.p, { step: step * 0.85, hub: size * 0.05, reach: 0.32 })); });
        const inv = o.illusion && (idx % 2 === 1);
        return { t, F, extra, inv };
      });
      S.step('Dreiecke als String', 'Die Fläche mit wenigen geraden Linien in große, unregelmäßige Dreiecke teilen. Dünn und hell, sie verschwinden später im Grund.');
      tris.forEach(t => S.loop(t.p, { w: 0.7 }));
      S.step('Naben setzen', 'In jedem Dreieck eine Ecke wählen und dort zwei, drei kleine Bögen ineinander zeichnen: die Nabe des Fächers.');
      data.forEach(d => d.F.arcs.forEach(a => S.line(a, { w: 0.9 })));
      S.step('Fächerblätter', 'Von der Nabe aus lange Tropfenblätter bis kurz vor die gegenüberliegende Kante. Schmal an der Nabe, rund am Ende, alle Blätter eines Fächers gleich breit.');
      data.forEach(d => d.F.petals.forEach(p => S.loop(p, { w: 1 })));
      if (o.fractal) { S.step('Fächer im Fächer', 'In die freien Ecken kleine Fächer nach demselben Gesetz.'); data.forEach(d => d.extra.forEach(F => { F.arcs.forEach(a => S.line(a, { w: 0.7 })); F.petals.forEach(p => S.loop(p, { w: 0.8 })); })); }
      if (o.loops) { S.step('Echo-Blätter', 'In jedes Blatt eine zweite, kleinere Blattform: Schleife in der Schleife.'); data.forEach(d => d.F.veins.forEach(p => S.loop(p, { w: 0.7 }))); }
      S.step('Grund füllen', o.illusion ? 'Den Grund um die Blätter dunkel füllen, in jedem zweiten Dreieck umgekehrt: dort werden die Blätter dunkel und der Grund bleibt hell. Das Auge kippt zwischen Figur und Grund.' : 'Alles um die Blätter herum satt füllen. Die Bögen der Nabe als helle Linien stehen lassen.');
      data.forEach(d => {
        const all = d.F.petals.concat(...d.extra.map(F => F.petals));
        const veins = d.F.veins;
        if (d.inv) {
          all.forEach(p => S.fill(p, 'ink'));
          veins.forEach(p => S.fill(p, 'paper'));
          d.F.arcs.concat(...d.extra.map(F => F.arcs)).forEach(a => S.line(a, { w: 1.6 }));
        } else {
          S.fill(d.t.p, 'ink');
          all.forEach(p => S.fill(p, 'paper'));
          all.forEach(p => S.loop(p, { w: 0.9 }));
          veins.forEach(p => S.loop(p, { w: 0.8 }));
          d.F.arcs.concat(...d.extra.map(F => F.arcs)).forEach(a => S.line(a, { w: 1.8, c: 'paper' }));
        }
      });
      return S.steps;
    }
  };

  // =========================================================
  // 4 · Blütenwiese (muster-13, -11, -17)
  // =========================================================
  const wiese = {
    id: 'wiese', name: 'Blütenwiese', archiv: ['muster-13.jpg', 'muster-11.jpg'],
    dna: 'Freie Kreispackung: zuerst eine große Mittelblüte (oft über den Buchfalz), dann mittlere, dann kleine Blüten in die Lücken, auch angeschnitten am Rand. Weiße Blätter auf dunklem Grund, nur Blütenmitten und einzelne Blätter in Mint- und Lindgrün.',
    extras: { loops: 'Ringe in den Blütenmitten und Echo-Linien in den Blättern', fractal: 'Blüte in der Blüte: die Mitte der großen Blüten ist selbst wieder eine Blüte', illusion: null },
    gen(R, o) {
      const S = Steps(), r = o.r;
      const md = minDim(R);
      const flowers = [];
      const big = { c: [R.x + R.w * r.range(0.42, 0.58), R.y + R.h * r.range(0.42, 0.58)], r: md * 0.36, n: 14 };
      flowers.push(big);
      const maxN = 6 + o.cx * 7;
      const rmax = md * 0.24, rmin = md * Math.max(0.035, 0.1 - o.cx * 0.0075);
      for (let tries = 0; tries < 2500 && flowers.length < maxN; tries++) {
        const t = tries / 2500;
        const rad = rmax - (rmax - rmin) * Math.pow(t, 0.55) * r.range(0.85, 1);
        const c = [r.range(R.x - rad * 0.4, R.x + R.w + rad * 0.4), r.range(R.y - rad * 0.4, R.y + R.h + rad * 0.4)];
        if (flowers.every(f => dist(f.c, c) > f.r + rad + md * 0.012)) flowers.push({ c, r: rad, n: r.int(7, 12) });
      }
      flowers.forEach(f => {
        f.rot = r() * TAU;
        f.d = daisy(f.c, f.r, f.n, f.rot, o.fractal && f.r > md * 0.1 ? 0.3 : 0.15);
        if (o.fractal && f.r > md * 0.1) f.inner = daisy(f.c, f.d.rc * 0.92, 8, f.rot + 0.3, 0.25);
        f.acc = r.chance(0.35) ? r.pick([[0, 1], [0], [1, 2]]).map(k => (k + r.int(0, f.n)) % f.n) : [];
      });
      const groups = [flowers.slice(0, 1), flowers.filter((f, i) => i > 0 && f.r > md * 0.13), flowers.filter((f, i) => i > 0 && f.r <= md * 0.13)];
      const names = [['Mittelblüte', 'Mit einem Kreis für die Mitte beginnen, dann die Blätter rundherum: schmal ansetzen, breit und rund enden. Gegenüberliegende Blätter zuerst, dann die Lücken.'], ['Begleitblüten', 'Mittlere Blüten um die große legen, ruhig angeschnitten am Rand.'], ['Füllblüten', 'Kleine Blüten in die verbleibenden Lücken, bis kaum noch Grund übrig ist.']];
      groups.forEach((g, gi) => {
        if (!g.length) return;
        S.step(names[gi][0], names[gi][1]);
        g.forEach(f => {
          S.loop(f.d.center, { w: 1 });
          f.d.petals.forEach(p => S.loop(p, { w: 1.05 }));
          if (f.inner) { S.loop(f.inner.center, { w: 0.8 }); f.inner.petals.forEach(p => S.loop(p, { w: 0.8 })); }
        });
      });
      S.step('Grund schwärzen', 'Den ganzen Grund zwischen den Blüten satt füllen. Die Blätter bleiben papierweiß, eine feine Lücke trennt Blatt und Grund.');
      S.fill(quad({ x: R.x - 20, y: R.y - 20, w: R.w + 40, h: R.h + 40 }), 'ink');
      flowers.forEach(f => {
        f.d.petals.forEach(p => S.fill(p, 'paper', { edge: 'ink', ew: 1 }));
        S.fill(f.d.center, 'paper', { edge: 'ink', ew: 1 });
        if (f.inner) { f.inner.petals.forEach(p => S.fill(p, 'paper', { edge: 'ink', ew: 0.8 })); S.loop(f.inner.center, { w: 0.8 }); }
      });
      S.step('Akzente', 'Blütenmitten in Mint ausmalen, einzelne Blätter zart in Lindgrün. Die großen Mitten bekommen einen dunklen Kern.' + (o.loops ? ' Dazu Ringe in die Mitten und eine Echo-Linie in jedes Blatt.' : ''));
      flowers.forEach(f => {
        f.acc.forEach(k => S.fill(f.d.petals[k], 'accent2', { edge: 'ink', ew: 1 }));
        S.fill(f.d.center, 'accent', { edge: 'ink', ew: 1 });
        if (f.r > md * 0.2) S.fill(circle(f.c, f.d.rc * 0.42, 16), 'ink');
        if (o.loops) {
          for (let k = 1; k <= 2; k++) S.loop(circle(f.c, f.d.rc * (1 - k * 0.3), 16), { w: 0.7 });
          f.d.petals.forEach((p, i) => S.loop(T.leaf(f.c, f.rot + i * TAU / f.n, f.d.rc * 1.6, f.r * 0.86, Math.min(f.r * Math.sin(PI / f.n) * 0.5, f.r * 0.14)), { w: 0.7 }));
        }
      });
      return S.steps;
    }
  };

  // =========================================================
  // 5 · Echo-Inseln (muster-14, -20)
  // =========================================================
  const SHAPES = {
    stern5: (a) => 0.58 + 0.42 * Math.pow((Math.cos(5 * a) + 1) / 2, 1.6),
    stern6: (a) => 0.6 + 0.4 * Math.pow((Math.cos(6 * a) + 1) / 2, 1.6),
    sieben: (a) => { const n = 7, s = TAU / n, t = ((a % s) + s) % s - s / 2; return Math.cos(PI / n) / Math.cos(t); },
    drei: (a) => { const n = 3, s = TAU / n, t = ((a % s) + s) % s - s / 2; return 0.62 * Math.cos(PI / n) / Math.cos(t) * 1.6 / (1 + 0.15 * Math.cos(t * 6)); },
    kreis: () => 1,
    raute: (a) => { const n = 4, s = TAU / n, t = ((a % s) + s) % s - s / 2; return 0.8 * Math.cos(PI / n) / Math.cos(t); }
  };
  const echo = {
    id: 'echo', name: 'Echo-Inseln', archiv: ['muster-14.jpg'],
    dna: 'Aura/Echo: Kernformen (Stern, Siebeneck, Dreieck) werden immer wieder umfahren. Die Echos laufen nach außen, treffen auf die Echos der Nachbarform und verschmelzen zu Wellen. Jede zweite Bahn gefüllt: Op-Art aus einer einzigen Regel.',
    extras: { loops: 'Im Inneren verwandelt sich die Form: der Stern wird zum Kreis, Schleife in Schleife', fractal: 'Koch-artige Ränder und kleine Tochter-Inseln um jede Form', illusion: 'Bahnbreiten schwingen: das Feld beginnt zu flimmern und zu pulsieren' },
    gen(R, o) {
      const S = Steps(), r = o.r;
      const md = minDim(R);
      const nSeeds = 2 + Math.round(o.cx / 3);
      const seeds = [];
      const kinds = Object.keys(SHAPES).filter(k => k !== 'kreis');
      for (let t = 0; t < 600 && seeds.length < nSeeds; t++) {
        const rad = md * r.range(0.09, 0.17) * (1.25 - nSeeds * 0.04);
        const c = [r.range(R.x + rad * 1.2, R.x + R.w - rad * 1.2), r.range(R.y + rad * 1.2, R.y + R.h - rad * 1.2)];
        if (seeds.every(s => dist(s.c, c) > (s.R + rad) * 1.9)) seeds.push({ c, R: rad, kind: r.pick(kinds), a0: r() * TAU });
      }
      if (o.fractal) seeds.slice().forEach(s => {
        for (let k = 0; k < 3; k++) {
          const a = s.a0 + k * TAU / 3 + 0.4, d = s.R * 2.1;
          const c = [s.c[0] + Math.cos(a) * d, s.c[1] + Math.sin(a) * d];
          if (c[0] > R.x && c[0] < R.x + R.w && c[1] > R.y && c[1] < R.y + R.h) seeds.push({ c, R: s.R * 0.34, kind: s.kind, a0: s.a0 + 0.5, child: true });
        }
      });
      const gap = md / (12 + o.cx * 2.4);
      const prof = (s, a) => {
        let p = SHAPES[s.kind](a - s.a0);
        if (o.fractal && !s.child) p *= 1 + 0.07 * Math.cos(15 * (a - s.a0)) + 0.03 * Math.cos(45 * (a - s.a0));
        return p;
      };
      const h = (x, y) => {
        let v = 1e9;
        for (const s of seeds) {
          const dx = x - s.c[0], dy = y - s.c[1], d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
          let p = prof(s, a);
          let hv;
          if (d < s.R * p) {
            if (o.loops) { const t = Math.min(1, d / (s.R * p)); p = 1 + (p - 1) * Math.pow(t, 1.4); }
            hv = (d / p - s.R);
          } else hv = d - s.R * p;
          v = smin(v, hv, gap * 1.6);
        }
        return v;
      };
      const L = (v) => o.illusion ? v / gap + 0.42 * Math.sin(v / (gap * 2.1)) : v / gap;
      const field = (x, y) => L(h(x, y));
      const minL = Math.floor(Math.min(...seeds.map(s => -s.R / gap))) + 1;
      const maxL = Math.ceil(Math.hypot(R.w, R.h) / gap * 0.8);
      const lv = []; for (let k = minL; k <= maxL; k++) lv.push(k);
      const RR = { x: R.x - 4, y: R.y - 4, w: R.w + 8, h: R.h + 8 };
      const lines = T.contours(field, RR, Math.max(3, md / 260), lv);
      S.step('Kernformen', 'Ein paar einfache Formen frei verteilen: Stern, Vieleck, abgerundetes Dreieck. Sie sind die Kerne, alles andere ist Echo.');
      lines.filter(l => l.level === 0).forEach(l => S.line(l.pts, { w: 1.2 }));
      S.step('Echos nach innen', o.loops ? 'Innen die Form wiederholen und dabei langsam runder werden lassen, bis nur noch ein kleiner Kern bleibt.' : 'In jede Form kleinere Versionen ihrer selbst zeichnen, gleicher Abstand, bis zur Mitte.');
      lines.filter(l => l.level < 0).forEach(l => S.line(l.pts, { w: 1 }));
      const outer = lines.filter(l => l.level > 0);
      const mid = Math.ceil(maxL / 3);
      S.step('Echos nach außen', 'Um jede Form herum die Kontur im gleichen Abstand wiederholen. Wo sich zwei Echos treffen, laufen sie in eine gemeinsame Welle zusammen.');
      outer.filter(l => l.level <= mid).forEach(l => S.line(l.pts, { w: 1 }));
      S.step('Wellen bis zum Rand', 'Weiter nach außen, bis das ganze Feld aus Bahnen besteht. Ecken dürfen weicher werden.');
      outer.filter(l => l.level > mid).forEach(l => S.line(l.pts, { w: 1 }));
      S.step('Jede zweite Bahn füllen', o.illusion ? 'Jede zweite Bahn füllen. Weil die Bahnen unterschiedlich breit sind, scheint das Feld zu atmen.' : 'Jede zweite Bahn satt füllen, von innen nach außen. Die hellen Bahnen bleiben stehen wie Lichtlinien.');
      S.field((x, y) => {
        const v = field(x, y); const k = Math.floor(v), fr = v - k;
        if ((k % 2 + 2) % 2 !== 1) return 0;
        return Math.min(1, Math.min(fr, 1 - fr) * gap * 1.6);
      }, RR, { c: 'ink' });
      return S.steps;
    }
  };

  // =========================================================
  // 6 · Bogen-Kolonnen (muster-07)
  // =========================================================
  function capsuleSDF(c) { // c: {x,y,w,h} senkrecht
    const r = c.w / 2;
    return (p) => {
      const cx = c.x + r, y0 = c.y + r, y1 = c.y + c.h - r;
      const yy = Math.max(y0, Math.min(y1, p[1]));
      return Math.hypot(p[0] - cx, p[1] - yy) - r;
    };
  }
  function capsulePts(c) {
    const r = c.w / 2;
    return arc(c.x + r, c.y + r, r, r, PI, TAU, 14).concat(arc(c.x + r, c.y + c.h - r, r, r, 0, PI, 14));
  }
  function spiral(c, r0, turns, dir) {
    const pts = [], n = Math.ceil(turns * 40);
    for (let i = 0; i <= n; i++) { const t = i / n, a = dir * t * turns * TAU, rr = r0 * t; pts.push([c[0] + Math.cos(a) * rr, c[1] + Math.sin(a) * rr]); }
    return pts;
  }
  const boegen = {
    id: 'boegen', name: 'Bogen-Kolonnen', archiv: ['muster-07.jpg'],
    dna: 'Gefüllte Schlaufen: senkrechte Schlaufen hängen von oben und stehen von unten, gefüllt mit gestapelten Bögen wie Schuppen. Spiralen sitzen in den Ecken, ein leeres Band in der Mitte gibt Atem. Die Wiederholung kleiner Bögen ergibt eine stoffartige Textur.',
    extras: { loops: 'Schlaufe in der Schlaufe: jede Kolonne hat eine innere Kolonne', fractal: 'Spiralen auch an den Schlaufenenden, Schuppen in zwei Maßstäben', illusion: 'Schuppenreihen wechseln die Richtung: das Feld wogt' },
    gen(R, o) {
      const S = Steps(), r = o.r;
      const md = minDim(R), m = md * 0.04;
      const F = { x: R.x + m, y: R.y + m, w: R.w - 2 * m, h: R.h - 2 * m };
      const bar = { x: F.x + F.w * 0.02, y: F.y + F.h * 0.46, w: F.w * 0.84, h: F.h * 0.085 };
      const barSDF = (p) => { const rr = bar.h / 2; const xx = Math.max(bar.x + rr, Math.min(bar.x + bar.w - rr, p[0])); return Math.hypot(p[0] - xx, p[1] - (bar.y + rr)) - rr; };
      const rs = md * 0.13;
      const spirals = [[F.x + rs * 1.05, F.y + rs * 1.05], [F.x + F.w - rs * 1.05, F.y + rs * 1.05], [F.x + rs * 1.05, F.y + F.h - rs * 1.05], [F.x + F.w - rs * 1.05, F.y + F.h - rs * 1.05]].map((c, i) => ({ c, r: rs, dir: i % 2 ? -1 : 1 }));
      const n = 3 + Math.round(o.cx * 0.45);
      const x0 = F.x + rs * 2.2, x1 = F.x + F.w - rs * 2.2;
      const slot = (x1 - x0) / n, cw = slot * 0.74;
      const caps = [];
      for (let half = 0; half < 2; half++) for (let i = 0; i < n; i++) {
        const avail = half === 0 ? bar.y - F.y : F.y + F.h - (bar.y + bar.h);
        const hh = avail * r.range(0.55, 0.88);
        const c = half === 0 ? { x: x0 + i * slot + (slot - cw) / 2, y: F.y - cw * 0.5, w: cw, h: hh + cw * 0.5 } : { x: x0 + i * slot + (slot - cw) / 2, y: F.y + F.h - hh, w: cw, h: hh + cw * 0.5 };
        c.top = half === 0; caps.push(c);
      }
      if (o.fractal) caps.forEach(c => { const end = c.top ? [c.x + c.w / 2, c.y + c.h + c.w * 0.35] : [c.x + c.w / 2, c.y - c.w * 0.35]; if (barSDF(end) > c.w * 0.3) spirals.push({ c: end, r: c.w * 0.3, dir: c.top ? 1 : -1, small: true }); });
      const sdfs = caps.map(capsuleSDF);
      S.step('Rahmen & Atemband', 'Einen Rahmen ziehen und quer durch die Mitte ein langes, abgerundetes Band frei lassen. Es bleibt bis zum Schluss leer.');
      S.loop(quad(F), { w: 1.6 });
      const barPts = arc(bar.x + bar.h / 2, bar.y + bar.h / 2, bar.h / 2, bar.h / 2, PI / 2, PI * 1.5, 12).concat(arc(bar.x + bar.w - bar.h / 2, bar.y + bar.h / 2, bar.h / 2, bar.h / 2, -PI / 2, PI / 2, 12));
      S.loop(barPts, { w: 1.4 });
      S.step('Spiralen in die Ecken', 'In jede Ecke eine Spirale, dann Kreisbögen darum herum, bis sie an Rahmen und Band stoßen.');
      spirals.forEach(s => {
        S.line(spiral(s.c, s.r * 0.55, s.small ? 2.2 : 3 + o.cx * 0.15, s.dir), { w: 1 });
        if (!s.small) for (let k = 1; k <= 3; k++) S.loop(circle(s.c, s.r * (0.55 + k * 0.15), 40), { w: 0.9 });
      });
      S.step('Schlaufen', 'Von oben hängende und von unten stehende Schlaufen in unterschiedlicher Länge. Gleiche Breite, gleicher Abstand.');
      caps.forEach(c => S.loop(capsulePts(c), { w: 1.3 }));
      if (o.loops) caps.forEach(c => { const i = { x: c.x + c.w * 0.22, y: c.y + c.w * 0.22, w: c.w * 0.56, h: c.h - c.w * 0.44 }; S.loop(capsulePts(i), { w: 1 }); c.inner = i; });
      S.step('Bögen in die Schlaufen', 'Innen kleine Bögen stapeln, einer über dem anderen wie Dachziegel. Jeder Bogen spannt die ganze Breite.');
      caps.forEach(c => {
        const g = c.w * (0.36 - o.cx * 0.012);
        const rr = c.w / 2;
        for (let y = c.y + rr * 0.4; y < c.y + c.h - rr * 0.3; y += g) {
          const pts = arc(c.x + rr, y + rr * 0.55, rr * 0.98, rr * 0.55, PI, TAU, 14);
          const sd = capsuleSDF(c);
          T.splitBy(pts, p => sd(p) < -0.5 && (!c.inner || capsuleSDF(c.inner)(p) > 0.5) && p[1] > F.y && p[1] < F.y + F.h, 2).forEach(s => S.line(s, { w: 0.8 }));
        }
      });
      S.step('Schuppen dazwischen', o.illusion ? 'Den Rest mit kleinen Bögen in Reihen füllen, Reihe für Reihe abwechselnd nach oben und unten geöffnet: das Feld beginnt zu wogen.' : 'Den Rest mit kleinen Bögen in versetzten Reihen füllen. Sie stoppen an jeder Linie und laufen dahinter weiter.');
      const sw = md / (14 + o.cx * 1.6);
      const keep = (p) => p[0] > F.x + 1 && p[0] < F.x + F.w - 1 && p[1] > F.y + 1 && p[1] < F.y + F.h - 1 && barSDF(p) > 2 && sdfs.every(f => f(p) > 2) && spirals.every(s => dist(p, s.c) > s.r * (s.small ? 1.05 : 1.02) + 2);
      let row = 0;
      for (let y = F.y + sw * 0.4; y < F.y + F.h + sw; y += sw * 0.48, row++) {
        const up = o.illusion ? (Math.floor(row / 2) % 2 === 0) : true;
        const off = (row % 2) * sw / 2;
        for (let x = F.x - sw + off; x < F.x + F.w + sw; x += sw) {
          const pts = up ? arc(x + sw / 2, y, sw / 2, sw * 0.5, PI, TAU, 10) : arc(x + sw / 2, y - sw * 0.5, sw / 2, sw * 0.5, 0, PI, 10);
          T.splitBy(pts, keep, 2).forEach(s => S.line(s, { w: 0.75 }));
        }
        if (o.fractal && row % 3 === 1) {
          for (let x = F.x - sw + off; x < F.x + F.w + sw; x += sw / 2) {
            T.splitBy(arc(x + sw / 4, y + sw * 0.24, sw / 4, sw * 0.2, PI, TAU, 6), keep, 2).forEach(s => S.line(s, { w: 0.55 }));
          }
        }
      }
      S.step('Rahmen füllen', 'Zum Schluss den Rand außerhalb des Rahmens satt füllen: das Bild bekommt eine dunkle Fassung.');
      S.fill([[R.x, R.y], [R.x + R.w, R.y], [R.x + R.w, R.y + R.h], [R.x, R.y + R.h], [R.x, R.y], [F.x, F.y], [F.x, F.y + F.h], [F.x + F.w, F.y + F.h], [F.x + F.w, F.y], [F.x, F.y]], 'ink');
      return S.steps;
    }
  };

  // =========================================================
  // 7 · Strahlen-Schach (muster-09)
  // =========================================================
  function checker(S, R, F, o, r, label) {
    // Strahlen aus F, Querlinien oder Ringe, Felder im Wechsel
    const corners = quad(R);
    const angs = corners.map(p => Math.atan2(p[1] - F[1], p[0] - F[0]));
    const ca = Math.atan2(R.y + R.h / 2 - F[1], R.x + R.w / 2 - F[0]);
    const rel = angs.map(a => { let d = a - ca; while (d > PI) d -= TAU; while (d < -PI) d += TAU; return d; });
    const aMin = ca + Math.min(...rel) - 0.01, aMax = ca + Math.max(...rel) + 0.01;
    const nr = 8 + o.cx * 2;
    const rays = []; for (let i = 0; i <= nr; i++) rays.push(aMin + (aMax - aMin) * i / nr);
    const maxD = Math.max(...corners.map(p => dist(p, F)));
    const ring = o.loops || o.illusion;
    const u = [Math.cos(ca + 0.55), Math.sin(ca + 0.55)];
    const proj = corners.map(p => (p[0] - F[0]) * u[0] + (p[1] - F[1]) * u[1]);
    const t0 = ring ? minDim(R) * 0.04 : Math.max(minDim(R) * 0.04, Math.min(...proj));
    const t1 = ring ? maxD : Math.max(...proj);
    const q = 1.13 + 0.25 / (1 + o.cx * 0.4);
    const ts = []; for (let t = t0; t < t1 * 1.05; t = t * q + minDim(R) * 0.004) ts.push(t);
    ts.push(t1 * 1.05);
    const wav = o.illusion ? (a) => 1 + 0.16 * Math.sin(a * 7 + 1) : () => 1;
    const cellPoly = (a0, a1, r0, r1) => {
      let P;
      if (ring) {
        P = []; const n = 6;
        for (let k = 0; k <= n; k++) { const a = a0 + (a1 - a0) * k / n; P.push([F[0] + Math.cos(a) * r0 * wav(a), F[1] + Math.sin(a) * r0 * wav(a)]); }
        for (let k = n; k >= 0; k--) { const a = a0 + (a1 - a0) * k / n; P.push([F[0] + Math.cos(a) * r1 * wav(a), F[1] + Math.sin(a) * r1 * wav(a)]); }
      } else {
        const far = maxD * 4;
        P = [F, [F[0] + Math.cos(a0) * far, F[1] + Math.sin(a0) * far], [F[0] + Math.cos(a1) * far, F[1] + Math.sin(a1) * far]];
        P = T.clipHalf(P, u[0], u[1], -(u[0] * F[0] + u[1] * F[1]) - r0);
        P = T.clipHalf(P, -u[0], -u[1], (u[0] * F[0] + u[1] * F[1]) + r1);
      }
      return P.length ? T.clipConvex(P, corners) : [];
    };
    S.step(label + 'Fluchtpunkt & Strahlen', 'Einen Punkt am Rand festlegen und von dort Strahlen über die ganze Fläche ziehen. Mit Lineal, gleichmäßig aufgefächert.');
    rays.forEach(a => { const s = T.clipSeg(F, [F[0] + Math.cos(a) * maxD * 1.2, F[1] + Math.sin(a) * maxD * 1.2], corners); if (s) S.line(s, { w: 1 }); });
    S.step(label + (ring ? 'Ringe um den Punkt' : 'Querlinien'), ring ? ('Kreise um den Fluchtpunkt, die Abstände wachsen nach außen.' + (o.illusion ? ' Die Ringe leicht wellen: der Tunnel beginnt zu schwingen.' : '')) : 'Parallele Querlinien schräg über die Strahlen, die Abstände werden nach außen immer größer. So entsteht Tiefe.');
    ts.forEach(t => {
      if (ring) {
        const pts = []; for (let k = 0; k <= 200; k++) { const a = aMin + (aMax - aMin) * k / 200; pts.push([F[0] + Math.cos(a) * t * wav(a), F[1] + Math.sin(a) * t * wav(a)]); }
        T.splitBy(pts, p => p[0] >= R.x && p[0] <= R.x + R.w && p[1] >= R.y && p[1] <= R.y + R.h, 4).forEach(s => S.line(s, { w: 1 }));
      } else {
        const c = [F[0] + u[0] * t, F[1] + u[1] * t], v = [-u[1], u[0]];
        const s = T.clipSeg([c[0] - v[0] * maxD * 2, c[1] - v[1] * maxD * 2], [c[0] + v[0] * maxD * 2, c[1] + v[1] * maxD * 2], corners);
        if (s) S.line(s, { w: 1 });
      }
    });
    S.step(label + 'Felder im Wechsel füllen', 'Wie ein Schachbrett jedes zweite Feld satt füllen. Ab hier arbeitet die Täuschung: die Fläche kippt in die Tiefe.' + (o.fractal ? ' Einzelne helle Felder bekommen ein eigenes, kleines Schachbrett.' : ''));
    for (let i = 0; i < rays.length - 1; i++) for (let j = 0; j < ts.length - 1; j++) {
      const fillCell = (a0, a1, r0, r1, par, d) => {
        if (o.fractal && d < 2 && !par && r.chance(d ? 0.25 : 0.18) && (r1 - r0) > minDim(R) * 0.05) {
          const am = (a0 + a1) / 2, rm = (r0 + r1) / 2;
          fillCell(a0, am, r0, rm, false, d + 1); fillCell(am, a1, r0, rm, true, d + 1);
          fillCell(a0, am, rm, r1, true, d + 1); fillCell(am, a1, rm, r1, false, d + 1);
          return;
        }
        if (par) { const P = cellPoly(a0, a1, r0, r1); if (P.length > 2) S.fill(P, 'ink'); }
      };
      fillCell(rays[i], rays[i + 1], ts[j], ts[j + 1], (i + j) % 2 === 1, 0);
    }
  }
  const strahlen = {
    id: 'strahlen', name: 'Strahlen-Schach', archiv: ['muster-09.jpg'],
    dna: 'Geometrische Täuschung: Strahlen aus einem Fluchtpunkt, gekreuzt von Linien mit wachsendem Abstand, im Schachbrett gefüllt. Auf der Doppelseite links ein Strahlenkranz aus der Falzecke, rechts ein Perspektiv-Schachbrett, das in die Tiefe kippt.',
    extras: { loops: 'Ringe statt Querlinien: ein Tunnel aus Schleifen', fractal: 'Helle Felder teilen sich in kleine Schachbretter', illusion: 'Gewellte Ringe: der Tunnel scheint sich zu drehen' },
    gen(R, o) {
      const S = Steps(), r = o.r;
      if (R.w > R.h * 1.5) {
        const L = sub(R, 0, 0, 0.5, 1), Rr = sub(R, 0.5, 0, 0.5, 1);
        checker(S, L, [L.x + L.w * 0.98, L.y + L.h * 0.85], Object.assign({}, o, { cx: Math.max(1, o.cx - 3) }), r, 'Links · ');
        checker(S, Rr, [Rr.x + 2, Rr.y + Rr.h * 0.12], o, r, 'Rechts · ');
      } else {
        const F = r.pick([[R.x + 2, R.y + R.h * r.range(0.2, 0.8)], [R.x + R.w * r.range(0.2, 0.8), R.y + R.h - 2], [R.x + R.w * 0.5, R.y + R.h * 0.5]]);
        checker(S, R, F, o, r, '');
      }
      return S.steps;
    }
  };

  // =========================================================
  // 8 · Kästchen-Kaskade (muster-10)
  // =========================================================
  const kaskade = {
    id: 'kaskade', name: 'Kästchen-Kaskade', archiv: ['muster-10.jpg'],
    dna: 'Rautengitter mit konzentrischen Quadraten: jede Raute ist ein Stapel ineinander liegender Quadrate, die Bänder wechseln zwischen Farbe und Papier. An den Nähten laufen gestrichelte Perllinien. Strenges Raster, aber durch die schräge Lage voller Bewegung.',
    extras: { loops: 'Lichtlinie in jedem dunklen Band: doppelt so viele Schleifen', fractal: 'Einzelne Rauten zerfallen in vier kleinere Kaskaden', illusion: 'Jedes innere Quadrat dreht sich ein Stück: die Raute wird zum Strudel' },
    gen(R, o) {
      const S = Steps(), r = o.r;
      const a = minDim(R) / (1.6 + o.cx * 0.42);
      const ds = [];
      const C = [R.x + R.w / 2, R.y + R.h / 2];
      for (let j = -2; j * a < R.h + 2 * a; j++) for (let i = -2; i * a < R.w + 2 * a; i++) {
        if ((i + j) % 2) continue;
        const c = [R.x + R.w / 2 + (i - Math.round(R.w / a / 2)) * a + ((Math.round(R.w / a / 2)) % 2 ? 0 : 0), R.y + j * a];
        if (c[0] < R.x - a || c[0] > R.x + R.w + a || c[1] < R.y - a || c[1] > R.y + R.h + a) continue;
        ds.push({ c, a, d: 0 });
      }
      let all = [];
      const split = (D) => {
        if (o.fractal && D.d < 2 && r.chance(D.d ? 0.2 : 0.3)) {
          const h = D.a / 2;
          [[h, 0], [-h, 0], [0, h], [0, -h]].forEach(v => split({ c: [D.c[0] + v[0], D.c[1] + v[1]], a: h, d: D.d + 1 }));
        } else all.push(D);
      };
      ds.forEach(split);
      const rings = 3 + Math.floor(o.cx / 2);
      const diamond = (c, s, tw) => [0, 1, 2, 3].map(k => [c[0] + Math.cos(k * PI / 2 + tw) * s, c[1] + Math.sin(k * PI / 2 + tw) * s]);
      S.step('Rautengitter', 'Ein schräges Gitter aus Rauten (auf die Spitze gestellte Quadrate) über die ganze Fläche.');
      all.forEach(D => S.loop(diamond(D.c, D.a, 0), { w: 1.1 }));
      S.step('Quadrate ineinander', 'In jede Raute kleinere Rauten setzen, immer gleicher Abstand bis zur Mitte.' + (o.illusion ? ' Jede neue Raute ein kleines Stück weiterdrehen.' : ''));
      const tw = o.illusion ? 0.09 : 0;
      all.forEach(D => {
        const n = Math.max(2, Math.round(rings * D.a / a));
        D.n = n;
        for (let k = 1; k < n; k++) S.loop(diamond(D.c, D.a * (1 - k / n), tw * k * ((Math.round(D.c[0] / a) + Math.round(D.c[1] / a)) % 2 ? 1 : -1)), { w: 1 });
      });
      S.step('Bänder füllen', 'Von außen nach innen jedes zweite Band füllen.' + (o.loops ? ' In die Mitte jedes dunklen Bandes eine feine Papierlinie stehen lassen.' : ''));
      all.forEach(D => {
        const sg = (Math.round(D.c[0] / a) + Math.round(D.c[1] / a)) % 2 ? 1 : -1;
        for (let k = 0; k < D.n; k++) {
          const P = diamond(D.c, D.a * (1 - k / D.n), tw * k * sg);
          S.fill(P, k % 2 === 0 ? 'ink' : 'paper');
          if (o.loops && k % 2 === 0) S.loop(diamond(D.c, D.a * (1 - (k + 0.5) / D.n), tw * (k + 0.5) * sg), { w: 0.9, c: 'paper' });
        }
        if (D.n % 2 === 1) S.fill(diamond(D.c, D.a / D.n * 0.5, 0), 'ink');
      });
      S.step('Perlnähte', 'Entlang der Rautengrenzen eine gestrichelte Linie: kurze Striche mit gleichmäßigen Lücken, wie eine Naht.');
      all.forEach(D => S.loop(diamond(D.c, D.a, 0), { w: 2.6, c: 'paper', dash: [5, 6] }));
      return S.steps;
    }
  };

  // =========================================================
  // 9 · Splitterglas (muster-12)
  // =========================================================
  const splitter = {
    id: 'splitter', name: 'Splitterglas', archiv: ['muster-12.jpg'],
    dna: 'Breite Farbbänder bilden ein Gerüst aus schiefen Senkrechten und Diagonalen, dazwischen bleiben weiße Dreiecke stehen. Wirkt wie Bleiglas oder Holzschnitt: die Linie ist hier eine Fläche.',
    extras: { loops: 'In jedem Splitter ein zweites, kleineres Dreieck', fractal: 'Splitter zerspringen in vier kleinere', illusion: null },
    gen(R, o) {
      const S = Steps(), r = o.r;
      const cols = 2 + Math.round(o.cx * 0.45);
      const bw = minDim(R) * Math.max(0.016, 0.034 - o.cx * 0.0016);
      const bx = [];
      for (let i = 0; i <= cols; i++) {
        const base = R.x + R.w * i / cols;
        const edge = i === 0 || i === cols;
        bx.push([[base + (edge ? 0 : r.range(-0.15, 0.15) * R.w / cols), R.y], [base + (edge ? 0 : r.range(-0.15, 0.15) * R.w / cols), R.y + R.h]]);
      }
      const tris = [];
      for (let i = 0; i < cols; i++) {
        const Lf = bx[i], Rt = bx[i + 1];
        const nseg = 2 + Math.round(o.cx * 0.45);
        const ls = [0], rs = [0];
        for (let k = 1; k < nseg; k++) { ls.push((k + r.range(-0.3, 0.3)) / nseg); rs.push((k + r.range(-0.3, 0.3)) / nseg); }
        ls.push(1); rs.push(1);
        const Lp = ls.map(t => lp(Lf[0], Lf[1], t)), Rp = rs.map(t => lp(Rt[0], Rt[1], t));
        // Streifen triangulieren, abwechselnd links/rechts
        let li = 0, ri = 0;
        while (li < Lp.length - 1 || ri < Rp.length - 1) {
          const advL = ri >= Rp.length - 1 || (li < Lp.length - 1 && (li <= ri ? r() < 0.8 : r() < 0.2));
          if (advL) { tris.push([Lp[li], Rp[ri], Lp[li + 1]]); li++; } else { tris.push([Lp[li], Rp[ri], Rp[ri + 1]]); ri++; }
        }
      }
      let pieces = [];
      const split = (t, d) => {
        if (o.fractal && d < 2 && r.chance(d ? 0.2 : 0.3) && Math.abs(T.area(t)) > 2500) {
          const [a, b, c] = t, ab = lp(a, b, 0.5), bc = lp(b, c, 0.5), ca = lp(c, a, 0.5);
          [[a, ab, ca], [ab, b, bc], [ca, bc, c], [ab, bc, ca]].forEach(q => split(q, d + 1));
        } else pieces.push({ t, d });
      };
      tris.forEach(t => split(t, 0));
      S.step('Leitlinien', 'Schiefe Senkrechte über die Fläche, dann in jedem Streifen Zickzack-Diagonalen von Kante zu Kante. Bleistift reicht, es sind Mittellinien der späteren Bänder.');
      pieces.forEach(p => S.loop(p.t, { w: 0.6, c: 'pencil' }));
      S.step('Splitter aussparen', 'Um jede Mittellinie im halben Bandabstand die weißen Dreiecke vorzeichnen. Ecken leicht spitz lassen.');
      const inner = pieces.map(p => ({ q: inset(p.t, bw * (p.d ? 0.7 : 1) / 2 + 2), p }));
      inner.forEach(x => x.q && S.loop(x.q, { w: 1 }));
      if (o.loops) inner.forEach(x => { if (!x.q) return; x.e = inset(x.q, bw * 1.1); if (x.e) S.loop(x.e, { w: 0.9 }); });
      S.step('Bänder füllen', 'Alles außer den Splittern satt füllen. Mit dem Marker in Bandrichtung arbeiten, Streifen dürfen sichtbar bleiben.');
      S.fill(quad(R), 'ink');
      inner.forEach(x => { if (x.q) { S.fill(x.q, 'paper', { edge: 'ink', ew: 0.8 }); if (x.e) { S.fill(x.e, 'ink'); const e2 = inset(x.e, bw * 0.5); if (e2) S.fill(e2, 'paper'); } } });
      return S.steps;
    }
  };

  // =========================================================
  // 10 · Fadenstern (muster-16)
  // =========================================================
  const faden = {
    id: 'faden', name: 'Fadenstern', archiv: ['muster-16.jpg'],
    dna: 'Fadengrafik mit Spiegelachse: Knotenpunkte auf der Mittelachse, von denen Geraden zu gleichmäßig verteilten Randpunkten laufen. Aus den Überschneidungen tauchen Rauten, Sterne und ein Gesicht auf. Ein paar gefüllte Rauten und schraffierte Keile setzen die Akzente.',
    extras: { loops: 'Ineinander gedrehte Quadrate in der Mitte, wie ein Faden-Mandala', fractal: 'Kleine Fadensterne in den vier Vierteln', illusion: 'Fadenkurven: aus geraden Linien entstehen Parabeln in den Ecken' },
    gen(R, o) {
      const S = Steps(), r = o.r;
      const ax = R.x + R.w / 2;
      const m = 5 + Math.round(o.cx * 0.8);
      const ys = []; for (let k = 0; k <= m; k++) ys.push(R.y + R.h * k / m);
      const hubsY = [0, 0.28, 0.47, 0.72, 0.86, 1].slice(0, 3 + Math.round(o.cx / 3)).map(t => R.y + R.h * t);
      if (hubsY.length < 6) hubsY.push(R.y + R.h);
      const mirror = (p) => [2 * ax - p[0], p[1]];
      S.step('Achse & Randpunkte', 'Senkrechte Mittelachse ziehen. Auf linkem und rechtem Rand gleichmäßige Punkte markieren und mit waagrechten Linien verbinden.');
      S.line([[ax, R.y], [ax, R.y + R.h]], { w: 1 });
      ys.forEach(y => S.line([[R.x, y], [R.x + R.w, y]], { w: 1.2 }));
      const allLines = [];
      hubsY.forEach((hy, hi) => {
        const H = [ax, hy];
        S.step('Knoten ' + (hi + 1) + ' · Strahlen gespiegelt', hi === 0 ? 'Vom Knoten auf der Achse Geraden zu den Randpunkten ziehen. Jede Linie sofort auf der anderen Seite spiegeln: so bleibt die Figur symmetrisch.' : 'Nächster Knoten, wieder zu einer Auswahl von Randpunkten. Lieber weniger Linien und dafür genau.');
        const targets = ys.filter((y, k) => (k + hi) % (o.cx > 6 ? 1 : 2) === 0 && Math.abs(y - hy) > R.h * 0.06);
        targets.forEach(y => { const p = [R.x, y]; S.line([H, p], { w: 1.25 }); S.line([H, mirror(p)], { w: 1.25 }); allLines.push([H, p]); });
        if (hi > 0 && hi < hubsY.length - 1) {
          const wing = [R.x + R.w * 0.2, hy];
          [hubsY[hi - 1], hubsY[hi + 1]].forEach(y2 => { S.line([wing, [ax, y2]], { w: 1.25 }); S.line([mirror(wing), [ax, y2]], { w: 1.25 }); });
        }
        // Unterkante
        if (hi === hubsY.length - 1 || hi === 0) for (let k = 1; k < 4; k++) { const p = [R.x + R.w * k / 8, hi === 0 ? R.y + R.h : R.y]; S.line([H, p], { w: 1.2 }); S.line([H, mirror(p)], { w: 1.2 }); }
      });
      if (o.fractal) {
        S.step('Kleine Sterne in den Vierteln', 'In jedem Viertel denselben Aufbau in klein: kurze Achse, drei Knoten, Strahlen zum Viertelrand.');
        [[0.25, 0.25], [0.25, 0.75]].forEach(([fx, fy]) => {
          const c = [R.x + R.w * fx, R.y + R.h * fy], s = minDim(R) * 0.16;
          for (let k = 0; k < 10; k++) { const a = k * TAU / 10; const p = [c[0] + Math.cos(a) * s, c[1] + Math.sin(a) * s]; [[c[0], c[1] - s * 0.6], [c[0], c[1] + s * 0.6]].forEach(h => { S.line([h, p], { w: 0.7 }); S.line([mirror(h), mirror(p)], { w: 0.7 }); }); }
        });
      }
      if (o.loops) {
        S.step('Faden-Mandala', 'In der Mitte ein Quadrat auf die Spitze stellen und immer wieder ein etwas kleineres, leicht gedrehtes hineinsetzen. Jede Ecke liegt auf der Kante des vorigen.');
        const c = [ax, R.y + R.h * 0.55], s = minDim(R) * 0.2;
        T.paradox([[c[0], c[1] - s], [c[0] + s, c[1]], [c[0], c[1] + s], [c[0] - s, c[1]]], 0.12, 10 + o.cx).forEach(q => S.loop(q, { w: 0.75 }));
      }
      if (o.illusion) {
        S.step('Fadenkurven', 'In den Ecken zwei Kanten in gleich viele Abschnitte teilen und Punkt 1 mit dem letzten verbinden, Punkt 2 mit dem vorletzten und so weiter. Die Geraden umhüllen eine Kurve, die nirgends gezeichnet ist.');
        const n = 10 + o.cx;
        const env = (A, B, C) => { for (let k = 0; k <= n; k++) S.line([lp(A, B, k / n), lp(B, C, k / n)], { w: 0.7 }); };
        const cs = minDim(R) * 0.38;
        env([R.x, R.y + cs], [R.x, R.y], [R.x + cs, R.y]); env(mirror([R.x, R.y + cs]), mirror([R.x, R.y]), mirror([R.x + cs, R.y]));
        env([R.x, R.y + R.h - cs], [R.x, R.y + R.h], [R.x + cs, R.y + R.h]); env(mirror([R.x, R.y + R.h - cs]), mirror([R.x, R.y + R.h]), mirror([R.x + cs, R.y + R.h]));
      }
      S.step('Akzente', 'Zwei Rauten als Augen füllen und kleine Keile neben den Knoten schraffieren. Sparsam: zwei, drei Stellen reichen.');
      const eyeC = [R.x + R.w * 0.36, R.y + R.h * 0.18], ew = R.w * 0.045, eh = R.h * 0.045;
      const eye = [[eyeC[0], eyeC[1] - eh], [eyeC[0] + ew, eyeC[1] + eh * 0.2], [eyeC[0] + ew * 0.2, eyeC[1] + eh * 1.3], [eyeC[0] - ew * 0.6, eyeC[1] + eh * 0.1]];
      S.fill(eye, 'ink'); S.fill(eye.map(mirror), 'ink');
      const wedge = [[eyeC[0] - ew * 0.4, eyeC[1] - eh * 1.9], [eyeC[0] + ew * 0.6, eyeC[1] - eh * 1.9], [eyeC[0] - ew * 0.9, eyeC[1] - eh * 0.9]];
      hatch(wedge, PI / 2.3, 3.2).forEach(s => { S.line(s, { w: 0.8 }); S.line(s.map(mirror), { w: 0.8 }); });
      const hw = [[ax, R.y + R.h * 0.43], [ax - R.w * 0.05, R.y + R.h * 0.39], [ax, R.y + R.h * 0.5]];
      hatch(hw, -PI / 4, 3.4).forEach(s => { S.line(s, { w: 0.8 }); S.line(s.map(mirror), { w: 0.8 }); });
      return S.steps;
    }
  };

  // =========================================================
  // 11 · Ogee-Garten (muster-17)
  // =========================================================
  const ogee = {
    id: 'ogee', name: 'Ogee-Garten', archiv: ['muster-17.jpg'],
    dna: 'Zwiebel-Gitter (Ogee): S-Kurven laufen senkrecht und berühren sich fast, dazwischen entstehen Zwiebelfelder. Die Kurven sind doppelt gezogene Bänder. In den Feldern sitzen Blüten, im Wechsel dunkel auf hell und hell auf dunkel.',
    extras: { loops: 'Lichtlinie im Band und Echo-Blätter in den Blüten', fractal: 'Kleine Blüten in den Engstellen und Blüten in den Blütenmitten', illusion: null },
    gen(R, o) {
      const S = Steps(), r = o.r;
      const n = 2 + Math.round(o.cx / 3.2);
      const Wc = R.w / n, A = Wc * 0.4, P = Wc * 2.2, b = Wc * 0.045, y0 = R.y + r.range(0, P);
      const curve = (k) => (y) => R.x + k * Wc + A * Math.sin(TAU * (y - y0) / P) * (k % 2 ? -1 : 1);
      const yy = []; for (let y = R.y - 10; y <= R.y + R.h + 10; y += 4) yy.push(y);
      S.step('S-Kurven', 'Senkrechte Wellenlinien in gleichem Abstand. Jede zweite ist gespiegelt, so dass sich die Kurven abwechselnd fast berühren und weit auseinander gehen.');
      for (let k = 0; k <= n; k++) { const f = curve(k); S.line(yy.map(y => [f(y), y]), { w: 1 }); }
      S.step('Bänder doppeln', 'Jede Kurve links und rechts im gleichen Abstand begleiten: aus der Linie wird ein Band.');
      for (let k = 0; k <= n; k++) { const f = curve(k); S.line(yy.map(y => [f(y) - b, y]), { w: 1 }); S.line(yy.map(y => [f(y) + b, y]), { w: 1 }); }
      // Zellen
      const cells = [];
      for (let k = 0; k < n; k++) {
        const ph = (k % 2 ? 0.75 : 0.25) * P;
        for (let ys = y0 + ph - P * Math.ceil((y0 + ph - R.y) / P + 1); ys < R.y + R.h + P; ys += P) {
          const yc = ys + P / 2;
          if (yc < R.y - P * 0.3 || yc > R.y + R.h + P * 0.3) continue;
          cells.push({ k, ys, ye: ys + P, c: [R.x + (k + 0.5) * Wc, yc], type: (cells.length + k) % 2 });
        }
      }
      const cellPoly = (C, off) => {
        const L = curve(C.k), Rr = curve(C.k + 1), pts = [];
        for (let y = C.ys; y <= C.ye; y += 4) { const x = L(y) + off; if (x < Rr(y) - off) pts.push([x, y]); }
        for (let y = C.ye; y >= C.ys; y -= 4) { const x = Rr(y) - off; if (x > L(y) + off) pts.push([x, y]); }
        return pts;
      };
      S.step('Blüten', 'In jedes Zwiebelfeld eine Blüte mit sieben bis neun Blättern und kleiner Mitte.' + (o.fractal ? ' In die Engstellen kleine Blüten, in große Mitten noch eine Blüte.' : ''));
      const fr = (Wc + 2 * A) / 2 * 0.62;
      cells.forEach(C => {
        C.d = daisy(C.c, fr * (C.type ? 0.85 : 1), r.int(7, 9), r() * TAU, 0.14);
        C.d.petals.forEach(p => S.loop(p, { w: 1 })); S.loop(C.d.center, { w: 1 });
      });
      const small = [];
      if (o.fractal) cells.forEach(C => {
        const pinch = [R.x + (C.k + 0.5) * Wc, C.ye];
        if (pinch[1] < R.y + R.h + 20) { const d = daisy([pinch[0] - Wc * 0.42, pinch[1]], Wc * 0.13, 6, r() * TAU, 0.2); small.push(d); d.petals.forEach(p => S.loop(p, { w: 0.8 })); }
      });
      S.step('Füllen', 'Bänder satt füllen, mit einer feinen Papierlinie in der Mitte.' + ' Dann im Wechsel: im einen Feld die Blüte dunkel ausmalen, im nächsten die Ecken des Feldes dunkel und die Blüte hell lassen.');
      for (let k = 0; k <= n; k++) {
        const f = curve(k);
        S.fill(yy.map(y => [f(y) - b, y]).concat(yy.slice().reverse().map(y => [f(y) + b, y])), 'ink');
        if (o.loops || o.cx >= 4) S.line(yy.map(y => [f(y), y]), { w: 1, c: 'paper' });
      }
      cells.forEach(C => {
        if (C.type) {
          const outer = cellPoly(C, b + 2);
          if (outer.length > 3) {
            S.fill(outer, 'ink');
            const inner = outer.map(p => [C.c[0] + (p[0] - C.c[0]) * 0.86, C.c[1] + (p[1] - C.c[1]) * 0.74]);
            S.fill(inner, 'paper', { edge: 'ink', ew: 1 });
          }
          C.d.petals.forEach(p => S.fill(p, 'paper', { edge: 'ink', ew: 1 }));
          S.fill(C.d.center, 'ink');
        } else {
          C.d.petals.forEach(p => S.fill(p, 'ink'));
          S.fill(C.d.center, 'paper', { edge: 'ink', ew: 1.4 });
          if (o.loops) C.d.petals.forEach(p => { const c = centroid(p); S.loop(p.map(q => lp(c, q, 0.45)), { w: 0.8, c: 'paper' }); });
        }
      });
      small.forEach(d => d.petals.forEach(p => S.fill(p, 'ink')));
      return S.steps;
    }
  };

  // =========================================================
  // 12 · Fächer-Rauten (muster-19)
  // =========================================================
  const rauten = {
    id: 'rauten', name: 'Fächer-Rauten', archiv: ['muster-19.jpg'],
    dna: 'Rasterbasiert, aber von Hand gewellt: waagrechte Zeilen und Zickzack-Diagonalen ergeben Dreiecke, in jedem fächern Linien von der Spitze zur Grundlinie. Oben und unten treffen sich die Fächer zu Rauten, die wie kleine Pyramiden aufstehen. Einzelne Keile werden dunkel.',
    extras: { loops: 'Jedes zweite Dreieck bekommt Echo-Dreiecke statt eines Fächers', fractal: 'Dreiecke teilen sich in vier kleine Fächerfelder', illusion: 'Linienabstand folgt einer Lichtwelle: die Pyramiden bekommen Licht und Schatten' },
    gen(R, o) {
      const S = Steps(), r = o.r;
      const rows = 3 + Math.round(o.cx * 0.8);
      const h = R.h / rows, wv = h * 1.25;
      const nz = T.noise2(r.int(1, 9999));
      const rowY = (j, x) => R.y + j * h + (j > 0 && j < rows ? nz(x / 180, j * 3.1) * h * 0.1 : 0);
      const cols = Math.ceil(R.w / wv) + 2;
      const V = [];
      for (let j = 0; j <= rows; j++) { V.push([]); for (let i = -1; i <= cols; i++) { const x = R.x + (i + (j % 2) * 0.5) * wv; V[j].push([x, rowY(j, x)]); } }
      const tris = [];
      for (let j = 0; j < rows; j++) for (let i = 0; i < V[j].length - 1; i++) {
        const top = V[j], bot = V[j + 1];
        if (j % 2 === 0) { tris.push({ apex: top[i], base: [bot[i - 1] || bot[i], bot[i]], j }); tris.push({ apex: bot[i], base: [top[i], top[i + 1]], j }); }
        else { tris.push({ apex: top[i], base: [bot[i], bot[i + 1]], j }); tris.push({ apex: bot[i + 1], base: [top[i], top[i + 1]], j }); }
      }
      const good = tris.filter(t => t.base[0] !== t.base[1] && dist(t.base[0], t.base[1]) > 1);
      let pieces = [];
      good.forEach(t => {
        if (o.fractal && r.chance(0.18)) {
          const a = t.apex, b = t.base[0], c = t.base[1], ab = lp(a, b, 0.5), ac = lp(a, c, 0.5), bc = lp(b, c, 0.5);
          pieces.push({ apex: a, base: [ab, ac], j: t.j, s: 0.5 }, { apex: ab, base: [b, bc], j: t.j, s: 0.5 }, { apex: ac, base: [bc, c], j: t.j, s: 0.5 }, { apex: bc, base: [ab, ac], j: t.j, s: 0.5 });
        } else pieces.push(Object.assign({ s: 1 }, t));
      });
      S.step('Wellenzeilen', 'Waagrechte Linien in gleichem Abstand, ruhig ein wenig wellig. Sie tragen das ganze Muster.');
      for (let j = 1; j < rows; j++) { const pts = []; for (let x = R.x; x <= R.x + R.w; x += 8) pts.push([x, rowY(j, x)]); S.line(pts, { w: 1 }); }
      S.step('Zickzack', 'Punkte auf den Zeilen versetzt markieren und im Zickzack verbinden: lauter Dreiecke, Spitze nach oben und nach unten.');
      good.forEach(t => { S.line([t.base[0], t.apex, t.base[1]], { w: 1 }); });
      const m = 5 + o.cx;
      const lightAt = (p) => 0.5 + 0.5 * Math.sin((p[0] - R.x) / R.w * TAU * 1.2 + (p[1] - R.y) / R.h * TAU * 0.8);
      const half = Math.ceil(pieces.length / 2);
      const sorted = pieces.slice().sort((a, b) => a.apex[1] - b.apex[1]);
      const fanP = (t) => {
        const c = centroid([t.apex, ...t.base]);
        if (o.loops && t.s === 1 && (Math.round(c[0] / wv) + t.j) % 3 === 0) {
          let q = [t.apex, t.base[0], t.base[1]], k = 0;
          while ((q = inset(q, h * 0.1)) && k++ < 5) S.loop(q, { w: 0.8 });
          return;
        }
        let mm = Math.max(2, Math.round(m * t.s));
        if (o.illusion) mm = Math.max(2, Math.round(m * t.s * (0.35 + 1.1 * lightAt(c))));
        for (let k = 1; k < mm; k++) S.line([t.apex, lp(t.base[0], t.base[1], k / mm)], { w: 0.75 });
      };
      S.step('Fächer · obere Hälfte', 'In jedem Dreieck von der Spitze aus Linien zur Grundlinie ziehen, gleichmäßig aufgeteilt.' + (o.illusion ? ' Je nach Lichtwelle mehr oder weniger Linien: dichte Fächer liegen im Schatten.' : ''));
      sorted.slice(0, half).forEach(fanP);
      S.step('Fächer · untere Hälfte', 'Weiter Zeile für Zeile. Wo sich zwei Fächer an der Grundlinie treffen, entsteht die Raute.');
      sorted.slice(half).forEach(fanP);
      S.step('Schattenkeile', 'Ein paar einzelne Keile direkt an den Spitzen dunkel füllen, eher gehäuft in einer Ecke.');
      const corner = [R.x + R.w * r.range(0.1, 0.4), R.y + R.h * r.range(0.1, 0.4)];
      pieces.forEach(t => {
        const d = dist(t.apex, corner) / minDim(R);
        if (r.chance(Math.max(0.02, 0.32 - d * 0.6))) {
          const mm = Math.max(2, Math.round(m * t.s)), k = r.int(0, mm - 1);
          const b0 = lp(t.base[0], t.base[1], k / mm), b1 = lp(t.base[0], t.base[1], (k + 1) / mm);
          S.fill([t.apex, lp(t.apex, b0, 0.55), lp(t.apex, b1, 0.55)], 'ink');
        }
      });
      return S.steps;
    }
  };

  // =========================================================
  // 13 · Wellen-Echo mit Blütenpfad (muster-20)
  // =========================================================
  const wellen = {
    id: 'wellen', name: 'Wellen-Echo & Blütenpfad', archiv: ['muster-20.jpg'],
    dna: 'Verzogenes Raster: die Gitterlinien schwingen, jede Zelle ist mit Echo-Vierecken gefüllt, die zu einer Seite drängen. Quer hindurch läuft ein dunkler Pfad aus Zellen mit Blüten, als einzige Figur im Feld.',
    extras: { loops: 'Mehr Echos, leicht gedreht: Schleifen-Strudel in jeder Zelle', fractal: 'Einzelne Zellen teilen sich in vier Echo-Zellen', illusion: 'Schachbrett-Füllung der Echo-Ringe: Op-Art-Flimmern' },
    gen(R, o) {
      const S = Steps(), r = o.r;
      const cols = 3 + Math.round(o.cx * 0.45);
      const cw = R.w / cols, rows = Math.max(3, Math.round(R.h / cw)), ch = R.h / rows;
      const nz = T.noise2(r.int(1, 9999)), nz2 = T.noise2(r.int(1, 9999));
      const W = (u, v) => [R.x + u * cw + nz(u * 0.45, v * 0.45) * cw * 0.42 + (v * 0.0), R.y + v * ch + nz2(u * 0.45 + 9, v * 0.45) * ch * 0.38];
      const edge = (a, b, n) => { const out = []; for (let k = 0; k <= n; k++) out.push(W(T.lerp(a[0], b[0], k / n), T.lerp(a[1], b[1], k / n))); return out; };
      const quadPts = (c, s, center, tw) => {
        const cr = [[c[0], c[1]], [c[0] + s, c[1]], [c[0] + s, c[1] + s], [c[0], c[1] + s]];
        const q = cr.map(p => lp(center, p, 1)).map(p => tw ? T.rot(p, center, tw) : p);
        return q;
      };
      // Zellen inkl. Fraktal
      const cells = [];
      for (let j = -1; j <= rows; j++) for (let i = -1; i <= cols; i++) {
        const c = { u: i, v: j, s: 1, d: 0 };
        if (o.fractal && i >= 0 && j >= 0 && i < cols && j < rows && r.chance(0.18)) {
          for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) cells.push({ u: i + a * 0.5, v: j + b * 0.5, s: 0.5, d: 1 });
        } else cells.push(c);
      }
      // Blütenpfad
      const path = new Set(); let pc = r.int(0, Math.max(0, Math.floor(cols / 2) - 1));
      for (let j = 0; j < rows; j++) { path.add(pc + ',' + j); pc = Math.max(0, Math.min(cols - 1, pc + r.pick([-1, 0, 1, 1]))); }
      const m = 3 + Math.round(o.cx * 0.4) + (o.loops ? 3 : 0);
      S.step('Verzogenes Raster', 'Ein Gitter frei aus der Hand: Linien schwingen, Zellen werden schief und bauchig. Nichts ist gerade, aber alles hängt zusammen.');
      for (let i = -1; i <= cols + 1; i++) S.line(edge([i, -1.5], [i, rows + 1.5], 48), { w: 1.1 });
      for (let j = -1; j <= rows + 1; j++) S.line(edge([-1.5, j], [cols + 1.5, j], 48), { w: 1.1 });
      cells.filter(c => c.d).forEach(c => { S.line(edge([c.u, c.v], [c.u + c.s, c.v], 8), { w: 0.9 }); S.line(edge([c.u, c.v], [c.u, c.v + c.s], 8), { w: 0.9 }); });
      const ringsOf = (c) => {
        const center = [c.u + c.s * (0.5 + r.range(-0.22, 0.22)), c.v + c.s * (0.5 + r.range(-0.22, 0.22))];
        const out = [];
        const mm = Math.max(2, Math.round(m * (c.s === 1 ? 1 : 0.7)));
        for (let k = 1; k <= mm; k++) {
          const t = 1 - k / (mm + 0.7);
          const tw = o.loops ? k * 0.07 : 0;
          const q = quadPts([c.u, c.v], c.s, center, 0).map(p => lp(center, p, t)).map(p => tw ? T.rot(p, center, tw) : p);
          const pts = [];
          for (let e = 0; e < 4; e++) pts.push(...edge(q[e], q[(e + 1) % 4], 6).slice(0, -1));
          out.push(pts);
        }
        return out;
      };
      const nonPath = cells.filter(c => !(c.d === 0 && path.has(c.u + ',' + c.v)));
      const hh = Math.ceil(nonPath.length / 2);
      const rings = new Map();
      nonPath.forEach(c => rings.set(c, ringsOf(c)));
      S.step('Echos · erste Hälfte', 'In jede Zelle Vierecke ineinander, die sich zu einem Punkt neben der Mitte zusammenziehen. Die Linien folgen den gebogenen Zellwänden.');
      nonPath.slice(0, hh).forEach(c => rings.get(c).forEach(p => S.loop(p, { w: 0.85 })));
      S.step('Echos · zweite Hälfte', 'Weiter, bis jede Zelle gefüllt ist. Die Pfad-Zellen bleiben frei.');
      nonPath.slice(hh).forEach(c => rings.get(c).forEach(p => S.loop(p, { w: 0.85 })));
      if (o.illusion) {
        S.step('Ringe im Wechsel füllen', 'In jeder zweiten Zelle jeden zweiten Ring füllen, in den Nachbarzellen versetzt. Das Feld fängt an zu flimmern.');
        nonPath.forEach(c => {
          const rs = rings.get(c), par = (Math.floor(c.u) + Math.floor(c.v)) % 2;
          rs.forEach((p, k) => { if (k % 2 === par) { S.fill(p, 'ink'); if (rs[k + 1]) S.fill(rs[k + 1], 'paper', { edge: 'ink', ew: 0.85 }); } });
        });
      }
      S.step('Blütenpfad', 'Die Pfad-Zellen dunkel füllen, innen ein helles Feld aussparen und darin eine Blüte: abwechselnd dunkle Blüte auf hell und helle Blüte auf dunkel.');
      let idx = 0;
      cells.filter(c => c.d === 0 && path.has(c.u + ',' + c.v)).forEach(c => {
        const outer = []; const q = [[c.u, c.v], [c.u + 1, c.v], [c.u + 1, c.v + 1], [c.u, c.v + 1]];
        for (let e = 0; e < 4; e++) outer.push(...edge(q[e], q[(e + 1) % 4], 8).slice(0, -1));
        const center = W(c.u + 0.5, c.v + 0.5);
        const inner = outer.map(p => lp(center, p, 0.8));
        S.fill(outer, 'ink'); S.fill(inner, 'paper', { edge: 'ink', ew: 1 });
        const rad = Math.min(cw, ch) * 0.3;
        const d = daisy(center, rad, idx % 2 ? 8 : 6, r() * TAU, 0.16);
        if (idx % 2) { S.fill(inner, 'ink'); d.petals.forEach(p => S.fill(p, 'paper', { edge: 'ink', ew: 0.9 })); S.fill(d.center, 'ink'); }
        else { d.petals.forEach(p => S.fill(p, 'ink')); S.fill(d.center, 'paper', { edge: 'ink', ew: 1 }); }
        idx++;
      });
      return S.steps;
    }
  };

  // =========================================================
  // 14 · Kachel-Komposition (Zentangle-Methode mit Strings)
  // =========================================================
  const FAMS = [sanduhr, paradoxFam, faecher, wiese, echo, boegen, strahlen, kaskade, splitter, faden, ogee, rauten, wellen];
  const komposition = {
    id: 'komposition', name: 'Kachel-Komposition', archiv: ['muster-02.jpg', 'muster-18.jpg'],
    dna: 'Die klassische Methode: ein Bleistift-String teilt die Kachel in Felder, jedes Feld bekommt ein eigenes Muster. Bei dir passiert das oft innerhalb einer Seite (Streifenband neben Paradox, Blütenpfad durch Echo-Raster). Hier mischt der Generator deine Musterfamilien.',
    extras: { loops: 'gilt für alle Felder', fractal: 'gilt für alle Felder', illusion: 'gilt für alle Felder' },
    gen(R, o) { return komponiere(R, o, FAMS.filter(f => f.id !== 'komposition')); }
  };
  // Felder per String teilen und mit Mustern aus dem Pool füllen (auch für eigene Misch-Familien)
  function komponiere(R, o, pool) {
      const S = Steps(), r = o.r;
      const nLines = 2 + Math.round(o.cx / 4);
      let regions = [quad(R)];
      const A0 = R.w * R.h;
      for (let k = 0, tries = 0; k < nLines && tries < 60; tries++) {
        const p = [R.x + R.w * r.range(0.2, 0.8), R.y + R.h * r.range(0.2, 0.8)], a = r() * PI;
        const nx = -Math.sin(a), ny = Math.cos(a), c = -(nx * p[0] + ny * p[1]);
        const next = [];
        let ok = true;
        for (const g of regions) {
          const A = T.clipHalf(g, nx, ny, c), B = T.clipHalf(g, -nx, -ny, -c);
          const aa = Math.abs(T.area(A)), ab = Math.abs(T.area(B));
          if (A.length > 2 && B.length > 2 && aa > 1 && ab > 1) { if (aa < A0 * 0.07 || ab < A0 * 0.07) { ok = false; break; } next.push(A, B); }
          else next.push(g);
        }
        if (ok && next.length > regions.length) { regions = next; k++; regions.line = regions.line || []; }
      }
      S.step('String mit Bleistift', 'Mit Bleistift ein paar Linien quer über die Kachel ziehen. Sie teilen die Fläche in Felder, die nacheinander gefüllt werden. Der String verschwindet später fast ganz.');
      regions.forEach(g => S.loop(g, { w: 0.9, c: 'pencil', dash: [6, 5] }));
      const used = [];
      regions.sort((a, b) => Math.abs(T.area(b)) - Math.abs(T.area(a)));
      regions.forEach((g, gi) => {
        let fam = r.pick(pool); let guard = 0;
        while (used.includes(fam.id) && used.length < pool.length && guard++ < 20) fam = r.pick(pool);
        used.push(fam.id);
        let minx = 1e9, miny = 1e9, maxx = -1e9, maxy = -1e9;
        g.forEach(p => { minx = Math.min(minx, p[0]); maxx = Math.max(maxx, p[0]); miny = Math.min(miny, p[1]); maxy = Math.max(maxy, p[1]); });
        const BR = { x: minx, y: miny, w: maxx - minx, h: maxy - miny };
        const sub = fam.gen(BR, Object.assign({}, o, { r: r.fork(), cx: Math.max(1, o.cx - 1) }));
        sub.forEach(s => s.ops.forEach(op => { if (!op.clip) op.clip = g; }));
        S.merge(sub, 'Feld ' + (gi + 1) + ' · ' + fam.name);
      });
      S.step('Felder umranden', 'Zum Schluss die Feldgrenzen mit Tusche nachziehen. Wer mag, setzt eine schmale Aura (Begleitlinie) daneben.');
      regions.forEach(g => S.loop(g, { w: 1.8 }));
      return S.steps;
  }
  G.komponiere = komponiere;

  G.FAMILIES = [sanduhr, paradoxFam, faecher, wiese, echo, boegen, strahlen, kaskade, splitter, faden, ogee, rauten, wellen, komposition];
})(window);
