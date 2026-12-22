/* EXINIA · Tangle-Protokoll — Engine
   Geometrie, Zufall, Rauschen, Schritt-Builder und der Tusche-Renderer. */
(function (G) {
  'use strict';
  const TAU = Math.PI * 2;

  // ---------- Zufall ----------
  function rng(seed) {
    let a = (seed >>> 0) || 1;
    const r = function () {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    r.range = (lo, hi) => lo + (hi - lo) * r();
    r.int = (lo, hi) => Math.floor(lo + (hi - lo + 1) * r());
    r.pick = (arr) => arr[Math.floor(r() * arr.length)];
    r.chance = (p) => r() < p;
    r.fork = () => rng(Math.floor(r() * 4294967296));
    return r;
  }

  // ---------- Wertrauschen (glatt) ----------
  function noise2(seed) {
    const perm = new Uint8Array(512);
    const r = rng(seed * 7 + 3);
    const p = Array.from({ length: 256 }, (_, i) => i);
    for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
    for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
    const val = (x, y) => perm[(perm[x & 255] + y) & 511] / 255 * 2 - 1;
    const s = (t) => t * t * (3 - 2 * t);
    return function (x, y) {
      const xi = Math.floor(x), yi = Math.floor(y);
      const xf = x - xi, yf = y - yi;
      const a = val(xi, yi), b = val(xi + 1, yi), c = val(xi, yi + 1), d = val(xi + 1, yi + 1);
      const u = s(xf), v = s(yf);
      return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
    };
  }

  // ---------- Geometrie ----------
  const lerp = (a, b, t) => a + (b - a) * t;
  const lp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const dist = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
  const add = (p, q) => [p[0] + q[0], p[1] + q[1]];
  const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
  const mul = (p, s) => [p[0] * s, p[1] * s];
  const rot = (p, c, a) => {
    const s = Math.sin(a), co = Math.cos(a), x = p[0] - c[0], y = p[1] - c[1];
    return [c[0] + x * co - y * s, c[1] + x * s + y * co];
  };
  function centroid(pts) {
    let x = 0, y = 0; for (const p of pts) { x += p[0]; y += p[1]; }
    return [x / pts.length, y / pts.length];
  }
  function area(pts) {
    let a = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; }
    return a / 2;
  }
  function rectPoly(R) { return [[R.x, R.y], [R.x + R.w, R.y], [R.x + R.w, R.y + R.h], [R.x, R.y + R.h]]; }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    n = n || Math.max(8, Math.ceil(Math.abs(a1 - a0) / (Math.PI / 24)));
    const out = [];
    for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); out.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); }
    return out;
  }
  function circle(c, r, n) { const a = arc(c[0], c[1], r, r, 0, TAU, n || Math.max(24, Math.ceil(r / 2))); a.pop(); return a; }
  function regular(c, r, n, a0) {
    const out = []; for (let i = 0; i < n; i++) { const a = (a0 || 0) + i * TAU / n; out.push([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]); }
    return out;
  }
  // Halbebene a*x+b*y+c >= 0 behalten
  function clipHalf(poly, a, b, c) {
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const P = poly[i], Q = poly[(i + 1) % poly.length];
      const fp = a * P[0] + b * P[1] + c, fq = a * Q[0] + b * Q[1] + c;
      if (fp >= 0) out.push(P);
      if ((fp >= 0) !== (fq >= 0)) { const t = fp / (fp - fq); out.push(lp(P, Q, t)); }
    }
    return out;
  }
  // Polygon an konvexem Polygon (CCW oder CW, egal) beschneiden
  function clipConvex(poly, conv) {
    const s = Math.sign(area(conv)) || 1;
    let out = poly;
    for (let i = 0; i < conv.length && out.length; i++) {
      const P = conv[i], Q = conv[(i + 1) % conv.length];
      // innen links bzw. rechts je nach Orientierung
      const a = -(Q[1] - P[1]) * s, b = (Q[0] - P[0]) * s;
      out = clipHalf(out, a, b, -(a * P[0] + b * P[1]));
    }
    return out;
  }
  // Strecke an konvexem Polygon beschneiden -> [p,q] oder null
  function clipSeg(p, q, conv) {
    const s = Math.sign(area(conv)) || 1;
    let t0 = 0, t1 = 1;
    const d = sub(q, p);
    for (let i = 0; i < conv.length; i++) {
      const P = conv[i], Q = conv[(i + 1) % conv.length];
      const a = -(Q[1] - P[1]) * s, b = (Q[0] - P[0]) * s, c = -(a * P[0] + b * P[1]);
      const fp = a * p[0] + b * p[1] + c, fd = a * d[0] + b * d[1];
      if (Math.abs(fd) < 1e-12) { if (fp < 0) return null; continue; }
      const t = -fp / fd;
      if (fd > 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t);
      if (t0 > t1) return null;
    }
    return [lp(p, q, t0), lp(p, q, t1)];
  }
  // Schraffur in konvexem Polygon
  function hatch(poly, angle, gap, offset) {
    const c = centroid(poly);
    let R = 0; for (const p of poly) R = Math.max(R, dist(p, c));
    const dx = Math.cos(angle), dy = Math.sin(angle), nx = -dy, ny = dx;
    const lines = [];
    const o = ((offset || 0) % gap + gap) % gap;
    for (let s = -R + o; s <= R; s += gap) {
      const p = [c[0] + nx * s - dx * R, c[1] + ny * s - dy * R];
      const q = [c[0] + nx * s + dx * R, c[1] + ny * s + dy * R];
      const seg = clipSeg(p, q, poly);
      if (seg && dist(seg[0], seg[1]) > 1) lines.push(seg);
    }
    return lines;
  }
  // Konvexes Polygon nach innen versetzen
  function inset(poly, d) {
    const n = poly.length, s = Math.sign(area(poly)) || 1;
    const L = [];
    for (let i = 0; i < n; i++) {
      const P = poly[i], Q = poly[(i + 1) % n];
      const len = dist(P, Q) || 1;
      const nx = -(Q[1] - P[1]) / len * s, ny = (Q[0] - P[0]) / len * s;
      L.push([[P[0] + nx * d, P[1] + ny * d], [Q[0] + nx * d, Q[1] + ny * d]]);
    }
    const out = [];
    for (let i = 0; i < n; i++) {
      const A = L[(i + n - 1) % n], B = L[i];
      const x = lineX(A[0], A[1], B[0], B[1]);
      out.push(x || B[0]);
    }
    if (Math.sign(area(out)) !== s || Math.abs(area(out)) < 4) return null;
    // Degenerierung prüfen: alle Punkte müssen im Original liegen
    for (const p of out) if (!inConvex(p, poly)) return null;
    return out;
  }
  function lineX(p1, p2, p3, p4) {
    const d = (p1[0] - p2[0]) * (p3[1] - p4[1]) - (p1[1] - p2[1]) * (p3[0] - p4[0]);
    if (Math.abs(d) < 1e-9) return null;
    const t = ((p1[0] - p3[0]) * (p3[1] - p4[1]) - (p1[1] - p3[1]) * (p3[0] - p4[0])) / d;
    return [p1[0] + t * (p2[0] - p1[0]), p1[1] + t * (p2[1] - p1[1])];
  }
  function segX(p1, p2, p3, p4) {
    const d = (p1[0] - p2[0]) * (p3[1] - p4[1]) - (p1[1] - p2[1]) * (p3[0] - p4[0]);
    if (Math.abs(d) < 1e-9) return null;
    const t = ((p1[0] - p3[0]) * (p3[1] - p4[1]) - (p1[1] - p3[1]) * (p3[0] - p4[0])) / d;
    const u = -((p1[0] - p2[0]) * (p1[1] - p3[1]) - (p1[1] - p2[1]) * (p1[0] - p3[0])) / d;
    if (t < 0 || t > 1 || u < 0 || u > 1) return null;
    return [p1[0] + t * (p2[0] - p1[0]), p1[1] + t * (p2[1] - p1[1])];
  }
  function inConvex(p, poly) {
    const s = Math.sign(area(poly)) || 1;
    for (let i = 0; i < poly.length; i++) {
      const P = poly[i], Q = poly[(i + 1) % poly.length];
      if (((Q[0] - P[0]) * (p[1] - P[1]) - (Q[1] - P[1]) * (p[0] - P[0])) * s < -0.5) return false;
    }
    return true;
  }
  function inPoly(p, poly) {
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const a = poly[i], b = poly[j];
      if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // Polylinie feiner abtasten
  function resample(pts, step) {
    if (pts.length < 2) return pts.slice();
    const out = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i - 1], q = pts[i], L = dist(p, q), n = Math.max(1, Math.ceil(L / step));
      for (let k = 1; k <= n; k++) out.push(lp(p, q, k / n));
    }
    return out;
  }
  // Polylinie dort aufteilen, wo keep(p) falsch ist
  function splitBy(pts, keep, step) {
    const fine = resample(pts, step || 3), out = []; let cur = [];
    for (const p of fine) {
      if (keep(p)) cur.push(p); else { if (cur.length > 1) out.push(cur); cur = []; }
    }
    if (cur.length > 1) out.push(cur);
    return out;
  }
  function polyLen(pts) { let L = 0; for (let i = 1; i < pts.length; i++) L += dist(pts[i - 1], pts[i]); return L; }
  // Paradox: Folge ineinander gedrehter Polygone
  function paradox(poly, f, n, minArea) {
    const out = []; let q = poly;
    for (let k = 0; k < n; k++) {
      const m = q.length, nq = [];
      for (let i = 0; i < m; i++) nq.push(lp(q[i], q[(i + 1) % m], f));
      if (Math.abs(area(nq)) < (minArea || 6)) break;
      out.push(nq); q = nq;
    }
    return out;
  }
  // Glattes Blatt: elliptische Form (Gänseblümchen)
  function leaf(c, a, r0, r1, w) {
    const pts = [], n = 28, L = r1 - r0;
    const ux = Math.cos(a), uy = Math.sin(a), vx = -uy, vy = ux;
    for (let i = 0; i <= n; i++) {
      const t = i / n * TAU;
      // Tropfen: schmal an der Basis, rund am Ende
      const u = (1 - Math.cos(t)) / 2;            // 0..1..0
      const s = Math.sin(t) * w * Math.pow(u, 0.55);
      pts.push([c[0] + ux * (r0 + L * u) + vx * s, c[1] + uy * (r0 + L * u) + vy * s]);
    }
    pts.pop();
    return pts;
  }

  // ---------- Marching Squares ----------
  function contours(field, R, cell, levels) {
    const nx = Math.ceil(R.w / cell) + 1, ny = Math.ceil(R.h / cell) + 1;
    const V = new Float32Array(nx * ny);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) V[j * nx + i] = field(R.x + i * cell, R.y + j * cell);
    const res = [];
    for (const lv of levels) {
      const segs = [];
      for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
        const a = V[j * nx + i] - lv, b = V[j * nx + i + 1] - lv, c = V[(j + 1) * nx + i + 1] - lv, d = V[(j + 1) * nx + i] - lv;
        const idx = (a > 0 ? 8 : 0) | (b > 0 ? 4 : 0) | (c > 0 ? 2 : 0) | (d > 0 ? 1 : 0);
        if (idx === 0 || idx === 15) continue;
        const x0 = R.x + i * cell, y0 = R.y + j * cell;
        const E = {
          t: [x0 + cell * a / (a - b), y0, 'h' + i + ',' + j],
          r: [x0 + cell, y0 + cell * b / (b - c), 'v' + (i + 1) + ',' + j],
          b: [x0 + cell * d / (d - c), y0 + cell, 'h' + i + ',' + (j + 1)],
          l: [x0, y0 + cell * a / (a - d), 'v' + i + ',' + j]
        };
        const T = {
          1: [['l', 'b']], 2: [['b', 'r']], 3: [['l', 'r']], 4: [['t', 'r']], 5: [['l', 't'], ['b', 'r']],
          6: [['t', 'b']], 7: [['l', 't']], 8: [['l', 't']], 9: [['t', 'b']], 10: [['l', 'b'], ['t', 'r']],
          11: [['t', 'r']], 12: [['l', 'r']], 13: [['b', 'r']], 14: [['l', 'b']]
        }[idx];
        for (const [u, v] of T) segs.push([E[u], E[v]]);
      }
      // Segmente zu Polylinien verbinden
      const ends = new Map();
      const used = new Uint8Array(segs.length);
      segs.forEach((s, k) => {
        for (const e of [0, 1]) { const key = s[e][2]; if (!ends.has(key)) ends.set(key, []); ends.get(key).push(k); }
      });
      for (let k = 0; k < segs.length; k++) {
        if (used[k]) continue;
        used[k] = 1;
        let line = [segs[k][0], segs[k][1]];
        for (const dir of [1, 0]) {
          let guard = 0;
          while (guard++ < 100000) {
            const tip = dir ? line[line.length - 1] : line[0];
            const cand = (ends.get(tip[2]) || []).find(m => !used[m]);
            if (cand === undefined) break;
            used[cand] = 1;
            const s = segs[cand];
            const nxt = s[0][2] === tip[2] ? s[1] : s[0];
            if (dir) line.push(nxt); else line.unshift(nxt);
          }
        }
        const closed = line.length > 2 && line[0][2] === line[line.length - 1][2];
        res.push({ level: lv, pts: line.map(p => [p[0], p[1]]), closed });
      }
    }
    return res;
  }

  // ---------- Schritt-Builder ----------
  // Ops: L = Linie, F = Fläche, P = Pinsel-/Tuschefeld (Raster), N = Breitfeder, S = Stempel
  function Steps() {
    const steps = [];
    let cur = null;
    const api = {
      steps,
      step(t, d) { cur = { t, d, ops: [] }; steps.push(cur); return api; },
      line(pts, o) { if (pts && pts.length > 1) cur.ops.push(Object.assign({ k: 'L', pts }, o)); return api; },
      loop(pts, o) { if (pts && pts.length > 2) cur.ops.push(Object.assign({ k: 'L', pts: pts.concat([pts[0]]) }, o)); return api; },
      fill(pts, c, o) { if (pts && pts.length > 2) cur.ops.push(Object.assign({ k: 'F', pts, c: c || 'ink' }, o)); return api; },
      field(fn, R, o) { cur.ops.push(Object.assign({ k: 'P', fn, R }, o)); return api; },
      op(o) { cur.ops.push(o); return api; },
      merge(other, prefix) {
        for (const s of other) { steps.push({ t: (prefix ? prefix + ' · ' : '') + s.t, d: s.d, ops: s.ops }); }
        cur = steps[steps.length - 1];
        return api;
      },
      // Ops der zuletzt erzeugten Schritte an eine Region binden (Clip)
      clipAll(poly) { for (const s of steps) for (const o of s.ops) if (!o.clip) o.clip = poly; return api; }
    };
    return api;
  }

  // ---------- Renderer ----------
  const PALETTES = {
    tusche: { name: 'Tusche · Schwarz', ink: '#151515', paper: '#fbfaf5', accent: '#d8d4c6', accent2: '#ecebe4' },
    petrol: { name: 'Petrol', ink: '#13879a', paper: '#fbfefe', accent: '#a9dcdc', accent2: '#e3f4f2' },
    tanne: { name: 'Tannengrün', ink: '#0b4a2d', paper: '#fbfdf8', accent: '#a5dcc2', accent2: '#eef3bd' },
    pflaume: { name: 'Pflaume', ink: '#5a1a3e', paper: '#fdfbfb', accent: '#dcb6c9', accent2: '#f3e4ea' },
    void: { name: 'Void · Signal', ink: '#06b6d4', paper: '#020617', accent: '#2e7d32', accent2: '#0a321e', glow: true }
  };

  function Renderer(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.fcache = new WeakMap();
  }
  Renderer.prototype.setup = function (W, H, scale, style) {
    this.W = W; this.H = H; this.s = scale; this.style = style;
    const c = this.canvas;
    c.width = Math.round(W * scale); c.height = Math.round(H * scale);
    this.noise = noise2(style.seed || 1);
    this.noise2 = noise2((style.seed || 1) + 17);
    this.fcache = new WeakMap();
  };
  Renderer.prototype.disp = function (p) {
    const a = this.style.wobble || 0;
    if (!a) return p;
    const n = this.noise, m = this.noise2;
    const f1 = 1 / 140, f2 = 1 / 23;
    const dx = n(p[0] * f1, p[1] * f1) * a * 2.2 + m(p[0] * f2 + 40, p[1] * f2) * a * 0.55;
    const dy = n(p[0] * f1 + 91, p[1] * f1 + 13) * a * 2.2 + m(p[0] * f2, p[1] * f2 + 70) * a * 0.55;
    return [p[0] + dx, p[1] + dy];
  };
  Renderer.prototype.color = function (c) {
    const P = this.style.pal;
    if (c === 'ink') return P.ink;
    if (c === 'paper') return P.paper;
    if (c === 'accent') return P.accent;
    if (c === 'accent2') return P.accent2;
    if (c === 'pencil') return this.style.pal.glow ? 'rgba(148,163,184,.55)' : 'rgba(110,110,120,.55)';
    return c;
  };
  Renderer.prototype.background = function () {
    const ctx = this.ctx, P = this.style.pal, s = this.s;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = P.paper; ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    // Papierkorn
    if (!P.glow && this.style.texture) {
      const r = rng(99);
      ctx.globalAlpha = 0.035;
      for (let i = 0; i < 2600; i++) {
        ctx.fillStyle = r() < 0.5 ? '#000' : '#fff';
        ctx.fillRect(r() * this.canvas.width, r() * this.canvas.height, 1.2 * s, 1.2 * s);
      }
      ctx.globalAlpha = 1;
    }
    if (P.glow) {
      const g = ctx.createRadialGradient(this.canvas.width / 2, this.canvas.height / 2, 0, this.canvas.width / 2, this.canvas.height / 2, this.canvas.width * 0.7);
      g.addColorStop(0, 'rgba(6,182,212,0.08)'); g.addColorStop(1, 'rgba(6,182,212,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
    ctx.setTransform(s, 0, 0, s, 0, 0);
  };
  Renderer.prototype.path = function (pts, closed, t) {
    // t: Anteil 0..1 der Länge, die gezeichnet wird
    const ctx = this.ctx;
    const fine = resample(pts, 5);
    let lim = fine.length;
    if (t !== undefined && t < 1) {
      const total = polyLen(fine); let acc = 0, k = 1;
      for (; k < fine.length; k++) { const d = dist(fine[k - 1], fine[k]); if (acc + d > total * t) break; acc += d; }
      lim = Math.max(1, k);
    }
    ctx.beginPath();
    for (let i = 0; i < lim; i++) {
      const p = this.disp(fine[i]);
      if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]);
    }
    if (closed && lim === fine.length) ctx.closePath();
  };
  Renderer.prototype.applyClip = function (poly) {
    this.path(poly, true);
    this.ctx.clip();
  };
  Renderer.prototype.drawOp = function (o, t, hi) {
    const ctx = this.ctx, st = this.style;
    if (t <= 0) return;
    const clip = o.clip || null;
    ctx.save();
    if (clip) this.applyClip(clip);
    const inkCol = hi && o.c !== 'paper' ? st.hiColor : null;
    if (o.k === 'L') {
      if (st.outline && o.c === 'paper') { ctx.restore(); return; }
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = inkCol || this.color(o.c || 'ink');
      ctx.lineWidth = o.abs ? o.w : (o.w || 1) * st.pen * (st.outline ? 0.8 : 1);
      if (o.dash) ctx.setLineDash(o.dash);
      if (st.pal.glow && (o.c || 'ink') === 'ink') { ctx.shadowColor = 'rgba(6,182,212,.55)'; ctx.shadowBlur = 6; }
      this.path(o.pts, false, t);
      ctx.stroke();
    } else if (o.k === 'F') {
      if (st.outline) {
        // Vorlage: Flächen nur als Kontur, Tuscheflächen leicht punktiert markiert
        if (o.c === 'paper') {
          ctx.globalAlpha = Math.min(1, t * 1.15); ctx.fillStyle = this.color('paper');
          this.path(o.pts, true); ctx.fill();
          if (o.edge) { ctx.strokeStyle = inkCol || this.color('ink'); ctx.lineWidth = st.pen * 0.7; ctx.lineJoin = 'round'; ctx.stroke(); }
          ctx.restore(); return;
        }
        ctx.globalAlpha = t * 0.12; ctx.fillStyle = inkCol || this.color('ink');
        this.path(o.pts, true); ctx.fill();
        ctx.globalAlpha = t;
        ctx.strokeStyle = inkCol || this.color('ink'); ctx.lineWidth = st.pen * 0.6; ctx.lineJoin = 'round';
        ctx.stroke();
      } else {
        ctx.globalAlpha = Math.min(1, t * 1.15);
        ctx.fillStyle = (o.c === 'paper') ? this.color('paper') : (inkCol || this.color(o.c));
        this.path(o.pts, true); ctx.fill();
        if (o.c === 'ink' && st.texture && !st.pal.glow) this.marker(o.pts);
        if (o.edge) { ctx.strokeStyle = this.color(o.edge); ctx.lineWidth = st.pen * (o.ew || 1); ctx.lineJoin = 'round'; this.path(o.pts, true); ctx.stroke(); }
      }
    } else if (o.k === 'P') {
      const img = this.fieldImage(o);
      ctx.globalAlpha = st.outline ? Math.min(1, t) * 0.12 : Math.min(1, t * 1.1);
      if (hi && !st.outline) {
        // eingefärbt
        const tmp = this.tint(img, st.hiColor);
        ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(tmp, 0, 0);
      } else {
        ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(img, 0, 0);
      }
    } else if (o.k === 'N' || o.k === 'S') {
      G.Schrift.drawOp(this, o, t, inkCol);
    }
    ctx.restore();
  };
  Renderer.prototype.tint = function (img, col) {
    const key = 'tint' + col;
    if (img[key]) return img[key];
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const x = c.getContext('2d'); x.drawImage(img, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height);
    img[key] = c; return c;
  };
  Renderer.prototype.marker = function (pts) {
    // Filzstift-Struktur: feine, hellere Striche
    const ctx = this.ctx;
    let minx = 1e9, miny = 1e9, maxx = -1e9, maxy = -1e9;
    for (const p of pts) { minx = Math.min(minx, p[0]); maxx = Math.max(maxx, p[0]); miny = Math.min(miny, p[1]); maxy = Math.max(maxy, p[1]); }
    const A = (maxx - minx) * (maxy - miny);
    if (A < 30) return;
    ctx.save(); ctx.clip();
    const r = rng(Math.floor(minx * 13 + miny * 7));
    ctx.strokeStyle = 'rgba(255,255,255,0.07)'; ctx.lineWidth = 0.8;
    const n = Math.min(80, A / 260);
    const ang = r.range(-0.6, 0.6) + (r() < 0.5 ? 0 : Math.PI / 2);
    for (let i = 0; i < n; i++) {
      const x = r.range(minx, maxx), y = r.range(miny, maxy), L = r.range(8, 40);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(ang) * L, y + Math.sin(ang) * L); ctx.stroke();
    }
    ctx.restore();
  };
  Renderer.prototype.fieldImage = function (o) {
    const hit = this.fcache.get(o); if (hit) return hit;
    const s = this.s, c = document.createElement('canvas');
    c.width = this.canvas.width; c.height = this.canvas.height;
    const x = c.getContext('2d');
    const id = x.createImageData(c.width, c.height);
    const col = hexRgb(this.color(o.c || 'ink'));
    const R = o.R;
    const x0 = Math.max(0, Math.floor(R.x * s)), x1 = Math.min(c.width, Math.ceil((R.x + R.w) * s));
    const y0 = Math.max(0, Math.floor(R.y * s)), y1 = Math.min(c.height, Math.ceil((R.y + R.h) * s));
    const a = this.style.wobble || 0;
    const step = s > 1.5 ? 1 : 1;
    for (let py = y0; py < y1; py += step) {
      for (let px = x0; px < x1; px += step) {
        let X = (px + 0.5) / s, Y = (py + 0.5) / s;
        if (a) { const d = this.disp([X, Y]); X -= d[0] - X; Y -= d[1] - Y; }
        const v = o.fn(X, Y);
        if (v > 0) {
          const k = (py * c.width + px) * 4;
          id.data[k] = col[0]; id.data[k + 1] = col[1]; id.data[k + 2] = col[2]; id.data[k + 3] = Math.min(255, Math.round(255 * Math.min(1, v)));
        }
      }
    }
    x.putImageData(id, 0, 0);
    this.fcache.set(o, c);
    return c;
  };
  Renderer.prototype.key = function () { return this.W + 'x' + this.H + '@' + this.s + ':' + this.style.wobble + ':' + this.style.pal.ink + this.style.seed; };

  function hexRgb(h) {
    if (h[0] !== '#') return [0, 0, 0];
    const n = parseInt(h.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function opWeight(o) {
    if (o.k === 'L' || o.k === 'N' || o.k === 'S') return 0.4 + Math.min(4, polyLen(o.pts) / 260);
    if (o.k === 'F') return 0.25;
    return 1.5;
  }

  // Nur einen Schritt (teilweise) über ein bestehendes Bild zeichnen
  Renderer.prototype.renderStep = function (step, t, hi, base, fold) {
    const ctx = this.ctx, s = this.s;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(base, 0, 0);
    ctx.setTransform(s, 0, 0, s, 0, 0);
    ctx.save();
    if (this.style.frameClip) this.applyClip(this.style.frameClip);
    const W = step.ops.map(opWeight); const tot = W.reduce((a, b) => a + b, 0) || 1;
    let acc = 0; const target = t * tot;
    for (let k = 0; k < step.ops.length; k++) {
      if (acc >= target) break;
      this.drawOp(step.ops[k], Math.min(1, (target - acc) / W[k]), hi);
      acc += W[k];
    }
    ctx.restore();
    if (fold) this.fold();
  };
  Renderer.prototype.fold = function () {
    const ctx = this.ctx, x = this.W / 2;
    const g = ctx.createLinearGradient(x - 14, 0, x + 14, 0);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, this.style.pal.glow ? 'rgba(6,182,212,0.16)' : 'rgba(0,0,0,0.10)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(x - 14, 0, 28, this.H);
  };
  // Zeichnet: alle Schritte < upto voll, Schritt upto bis Fortschritt t
  Renderer.prototype.render = function (steps, upto, t, opts) {
    opts = opts || {};
    this.background();
    const ctx = this.ctx;
    ctx.save();
    if (this.style.frameClip) this.applyClip(this.style.frameClip);
    const n = Math.min(steps.length, upto + 1);
    for (let i = 0; i < n; i++) {
      const s = steps[i];
      const isCur = i === upto && opts.highlight;
      const prog = i < upto ? 1 : t;
      if (prog >= 1) { for (const o of s.ops) this.drawOp(o, 1, isCur); continue; }
      // Fortschritt über die Ops verteilen
      const W = s.ops.map(opWeight); const tot = W.reduce((a, b) => a + b, 0) || 1;
      let acc = 0; const target = prog * tot;
      for (let k = 0; k < s.ops.length; k++) {
        const w = W[k];
        if (acc >= target) break;
        const local = Math.min(1, (target - acc) / w);
        this.drawOp(s.ops[k], local, isCur);
        acc += w;
      }
    }
    ctx.restore();
    if (opts.fold) this.fold();
  };

  G.TG = {
    TAU, rng, noise2, lerp, lp, dist, add, sub, mul, rot, centroid, area, rectPoly, arc, circle, regular,
    clipHalf, clipConvex, clipSeg, hatch, inset, lineX, segX, inConvex, inPoly, resample, splitBy, polyLen,
    paradox, leaf, contours, Steps, PALETTES, Renderer
  };
})(window);
