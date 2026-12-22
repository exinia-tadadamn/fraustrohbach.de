/* Klangdrift – Klangerzeugung.
   Reines Rechnen ohne Web-Audio: derselbe Code spielt live (im Worker) und exportiert.
   Gleicher Signal-Code + gleiche Einstellungen = gleiches Stück. */
(function (root) {
'use strict';
const TAU = Math.PI * 2, BLK = 128;
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const step = (x, a, b) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const hz = m => 440 * Math.pow(2, (m - 69) / 12);

function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
function rng(seed) { // mulberry32
  let a = seed >>> 0;
  const r = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  r.pick = arr => arr[Math.floor(r() * arr.length)];
  r.range = (lo, hi) => lo + (hi - lo) * r();
  return r;
}

/* ---------- Szenen ---------- */
const LYD = [0, 2, 4, 6, 7, 9, 11], ION = [0, 2, 4, 5, 7, 9, 11], MIX = [0, 2, 4, 5, 7, 9, 10],
      DOR = [0, 2, 3, 5, 7, 9, 10], AEO = [0, 2, 3, 5, 7, 8, 10], PHR = [0, 1, 3, 5, 7, 8, 10];
/* pad: [dunkel, hell] · degs: Stufen, aus denen Akkordfolgen entstehen · tex: Hintergrundtextur
   m: Grundpegel je Ebene · lead: Häufigkeit der langen Synth-Rufe · gain: Lautheitsausgleich */
const SCENES = {
  orbit:     { root: 38, scale: LYD, degs: [0, 1, 4, 5, 2], pad: ['warm', 'saw'],     bell: [2, 1.6],   tex: 'hum',    cut: 1500, lead: .25, bpm: 58, energy: .25, gain: 1, m: { pad: 1, bass: .9, mel: .9, pulse: .8, air: .8, sig: .7 } },
  pulsar:    { root: 40, scale: DOR, degs: [0, 3, 6, 2, 4], pad: ['hollow', 'saw'],   bell: [3.01, 2],  tex: 'tick',   cut: 1300, lead: .15, bpm: 76, energy: .8,  gain: 1, m: { pad: .8, bass: 1, mel: .7, pulse: 1.1, air: .6, sig: .8 } },
  neon:      { root: 36, scale: AEO, degs: [0, 5, 2, 6, 3], pad: ['warm', 'saw'],     bell: [1, 2.2],   tex: 'rain',   cut: 1700, lead: .85, bpm: 64, energy: .5,  gain: 1, m: { pad: 1, bass: 1, mel: .6, pulse: .8, air: 1, sig: .4 } },
  moos:      { root: 41, scale: ION, degs: [0, 3, 5, 4, 1], pad: ['warm', 'organ'],   bell: [4, .9],    tex: 'drops',  cut: 1100, lead: .05, bpm: 66, energy: .45, gain: 1, m: { pad: .8, bass: .7, mel: 1.2, pulse: .8, air: .8, sig: .35 } },
  resonator: { root: 45, scale: MIX, degs: [0, 6, 3, 4],    pad: ['ooh', 'aah'],      bell: [1.003, .5], tex: 'beat',  cut: 2600, lead: .1,  bpm: 78, energy: .3,  gain: 1, m: { pad: 1.1, bass: .8, mel: .6, pulse: .6, air: .5, sig: .2 } },
  archiv:    { root: 43, scale: DOR, degs: [0, 3, 1, 5, 6], pad: ['organ', 'hollow'], bell: [1, 1.1],   tex: 'crackle', cut: 1200, lead: .1, bpm: 70, energy: .55, gain: 1, m: { pad: .75, bass: .8, mel: 1, pulse: .9, air: .7, sig: 1.2 } },
  void:      { root: 33, scale: PHR, degs: [0, 1, 5, 6],    pad: ['hollow', 'ooh'],   bell: [1.41, 2.4], tex: 'hull',  cut: 750,  lead: .2,  bpm: 46, energy: .1,  gain: 1, m: { pad: .9, bass: 1.2, mel: .6, pulse: .6, air: 1.3, sig: .8 } },
  kryo:      { root: 37, scale: ION, degs: [0, 3, 5],       pad: ['warm', 'ooh'],     bell: [2, .5],    tex: 'breath', cut: 800,  lead: 0,   bpm: 44, energy: .05, gain: 1, m: { pad: 1, bass: .9, mel: .55, pulse: .4, air: 1.1, sig: .12 } }
};

// Balance der Ebenen zueinander: Die Tiefe trägt, verdeckt aber nichts
const BAL = { pad: 1.25, bass: .5, mel: 2, pulse: 1.55, air: 2.4, sig: 2.6 };

/* ---------- Wellentabellen ---------- */
const TS = 2048, tables = new Map();
const FORM = { ooh: [[330, 90, 1], [800, 110, .35], [2300, 200, .05]], aah: [[700, 130, 1], [1120, 140, .6], [2500, 220, .16], [3400, 300, .06]] };
function amp(kind, k, f) {
  switch (kind) {
    case 'saw': return 1 / k;
    case 'warm': return 1 / Math.pow(k, 2.1);
    case 'hollow': return (k & 1 ? 1 : .18) / Math.pow(k, 1.5);
    case 'organ': return ({ 1: 1, 2: .55, 3: .3, 4: .28, 6: .12, 8: .1 })[k] || 0;
    default: { let a = 0; for (const [F, bw, g] of FORM[kind]) { const d = (k * f - F) / bw; a += g * Math.exp(-.5 * d * d); } return a + .12 / (k * k); }
  }
}
function table(kind, f) {
  const n = Math.max(1, Math.min(48, Math.floor(9000 / f)));
  const key = FORM[kind] ? kind + Math.round(12 * Math.log2(f)) : kind + n;
  let t = tables.get(key); if (t) return t;
  t = new Float32Array(TS + 1); const r = rng(77); let e = 0;
  for (let k = 1; k <= n; k++) {
    const ph = r() * TAU, a = amp(kind, k, f); if (a < 1e-4) continue;
    e += a * a / 2;
    for (let i = 0; i <= TS; i++) t[i] += a * Math.sin(TAU * k * i / TS + ph);
  }
  const g = .35 / Math.sqrt(e); for (let i = 0; i <= TS; i++) t[i] *= g;
  tables.set(key, t); return t;
}

/* ---------- Stimmen: render(e, n) liefert false, wenn verklungen ---------- */
class Pad {
  constructor(e, midi, life, atk, rel, vel) {
    const f = hz(midi), r = e.r.tim; this.a = table(e.S.pad[0], f); this.b = table(e.S.pad[1], f);
    this.p = [r() * TS, r() * TS, r() * TS]; const d = .0011 + r() * .0016;
    this.i = [f * (1 - d), f, f * (1 + d)].map(x => x * TS / e.sr);
    this.t = 0; this.atk = atk * e.sr; this.end = life * e.sr; this.rel = rel * e.sr; this.g = vel; this.env = 0;
    this.lf = r.range(.03, .09); this.lp = r() * TAU;
  }
  render(e, n) {
    const up = Math.min(1, this.t / this.atk), dn = this.t > this.end ? 1 - (this.t - this.end) / this.rel : 1;
    if (dn <= 0) return false;
    const target = this.g * Math.sin(up * Math.PI / 2) ** 2 * dn * dn;
    const mix = clamp(.12 + .5 * e.bright + .28 * Math.sin(this.lp += TAU * this.lf * n / e.sr), 0, 1);
    const { a, b, p, i: inc } = this, L = e.padL, R = e.padR; let g = this.env; const dg = (target - g) / n;
    let [p0, p1, p2] = p; const [i0, i1, i2] = inc;
    for (let s = 0; s < n; s++) {
      let k = p0 | 0, x = p0 - k, u = a[k] + (a[k + 1] - a[k]) * x, v = b[k] + (b[k + 1] - b[k]) * x; const o0 = u + (v - u) * mix;
      k = p1 | 0; x = p1 - k; u = a[k] + (a[k + 1] - a[k]) * x; v = b[k] + (b[k + 1] - b[k]) * x; const o1 = u + (v - u) * mix;
      k = p2 | 0; x = p2 - k; u = a[k] + (a[k + 1] - a[k]) * x; v = b[k] + (b[k + 1] - b[k]) * x; const o2 = u + (v - u) * mix;
      if ((p0 += i0) >= TS) p0 -= TS; if ((p1 += i1) >= TS) p1 -= TS; if ((p2 += i2) >= TS) p2 -= TS;
      g += dg; L[s] += g * (o0 + .6 * o1 + .2 * o2); R[s] += g * (o2 + .6 * o1 + .2 * o0);
    }
    p[0] = p0; p[1] = p1; p[2] = p2; this.env = g; this.t += n; return true;
  }
}
class Bass {
  constructor(e, midi, life, atk, rel, vel) { this.f = hz(midi) * TAU / e.sr; this.p = 0; this.t = 0; this.atk = atk * e.sr; this.end = life * e.sr; this.rel = rel * e.sr; this.g = vel; this.env = 0; }
  stop(sec, sr) { if (this.t < this.end) this.end = this.t; this.rel = Math.min(this.rel, sec * sr); }
  render(e, n) {
    const up = Math.min(1, this.t / this.atk), dn = this.t > this.end ? 1 - (this.t - this.end) / this.rel : 1;
    if (dn <= 0) return false;
    const m = this.g * e.lv.bass * up * up * (3 - 2 * up) * dn * dn; let g = this.env, p = this.p; const dg = (m - g) / n, h = .2 + .25 * e.bright;
    for (let s = 0; s < n; s++) { g += dg; p += this.f; const x = g * (Math.sin(p) + h * Math.sin(2 * p) + h * .5 * Math.sin(3 * p + .4)); e.L[s] += x; e.R[s] += x; }
    this.p = p % TAU; this.env = g; this.t += n; return true;
  }
}
const SIN = new Float32Array(4097).map((_, i) => Math.sin(TAU * i / 4096)), SU = 4096 / TAU;
const sin = p => { p = p * SU + 65536; const k = p | 0, i = k & 4095; return SIN[i] + (SIN[i + 1] - SIN[i]) * (p - k); }; // schneller als Math.sin, für kurze Stimmen
class Bell { // FM-Glocke
  constructor(e, midi, vel, pan, len, wait) {
    const [ratio, idx] = e.S.bell; this.f = hz(midi) * TAU / e.sr; this.m = this.f * ratio; this.p = 0; this.q = 0; this.ix = idx * (.5 + .8 * e.bright) * Math.min(1, 900 / hz(midi));
    this.a = 0; this.v = vel; this.w = wait | 0; this.d = Math.exp(-1 / (len * e.sr)); this.di = Math.exp(-1 / (len * .4 * e.sr)); this.k = 1; this.c = 1 - Math.exp(-1 / (.006 * e.sr));
    this.l = Math.cos((pan + 1) * Math.PI / 4); this.rr = Math.sin((pan + 1) * Math.PI / 4);
  }
  render(e, n) {
    let s = 0; if (this.w > 0) { s = Math.min(n, this.w); this.w -= s; }
    const { L, R, rL, rR, dL, dR } = e, v = e.lv.mel * this.v, { d, di, c, f, m, l: pl, rr: pr } = this; let { k, ix, a, p, q } = this;
    for (; s < n; s++) {
      k *= d; ix *= di; a += (k - a) * c; p += f; q += m;
      const x = v * a * (sin(p + ix * sin(q)) + .3 * sin(p * .5)), l = x * pl, r = x * pr;
      L[s] += l * .55; R[s] += r * .55; rL[s] += l * .7; rR[s] += r * .7; dL[s] += l * .5; dR[s] += r * .5;
    }
    this.k = k; this.ix = ix; this.a = a; this.p = p; this.q = q;
    return k > 1.5e-3;
  }
}
class Pluck { // Arpeggio und Bass-Puls: Helligkeit fällt mit der Hüllkurve
  constructor(e, midi, vel, pan, len, wait, send) {
    const f = hz(midi); this.a = table('warm', f); this.b = table('saw', f); this.p = 0; this.i = f * TS / e.sr; this.i2 = this.i * 1.004; this.p2 = TS / 3;
    this.v = vel; this.w = wait | 0; this.k = 1; this.x = clamp(.25 + .6 * e.bright, 0, 1); this.d = Math.exp(-1 / (len * e.sr)); this.dx = Math.exp(-1 / (len * .45 * e.sr)); this.e = 0; this.c = 1 - Math.exp(-1 / (.004 * e.sr)); this.send = send;
    this.l = Math.cos((pan + 1) * Math.PI / 4); this.r = Math.sin((pan + 1) * Math.PI / 4);
  }
  render(e, n) {
    let s = 0; if (this.w > 0) { s = Math.min(n, this.w); this.w -= s; }
    const { L, R, rL, rR, dL, dR } = e, { a, b, send, d, dx, c, i, i2, l: gl, r: gr } = this, v = e.lv.pulse * this.v; let { k: env, x: br, e: am, p, p2 } = this;
    for (; s < n; s++) {
      env *= d; br *= dx; am += (env - am) * c;
      let k = p | 0, y = p - k, u = a[k] + (a[k + 1] - a[k]) * y, o = u + (b[k] + (b[k + 1] - b[k]) * y - u) * br;
      k = p2 | 0; y = p2 - k; u = a[k] + (a[k + 1] - a[k]) * y; o += u + (b[k] + (b[k + 1] - b[k]) * y - u) * br;
      if ((p += i) >= TS) p -= TS; if ((p2 += i2) >= TS) p2 -= TS;
      o *= v * am; const l = o * gl, r = o * gr, ls = l * send, rs = r * send;
      L[s] += l; R[s] += r; rL[s] += ls; rR[s] += rs; dL[s] += ls; dR[s] += rs;
    }
    this.k = env; this.x = br; this.e = am; this.p = p; this.p2 = p2;
    return env > 2e-3;
  }
}
class Lead { // langer, blecherner Synth-Ruf mit Gleiten und spätem Vibrato
  constructor(e, midi, from, life, vel, pan) {
    this.f0 = hz(from); this.f1 = hz(midi); this.a = table('warm', this.f1); this.b = table('saw', this.f1); this.p = 0; this.p2 = TS / 2; this.t = 0; this.life = life; this.v = vel; this.env = 0; this.mx = 0; this.pan = pan;
  }
  render(e, n) {
    const T = this.t / e.sr, L = this.life; if (T > L + 3) return false;
    const up = step(T, 0, L * .45), dn = 1 - step(T, L * .6, L + 3), tgt = this.v * e.lv.mel * up * dn, mt = clamp(up * dn * (.35 + .6 * e.bright), 0, 1);
    const vib = 1 + .0045 * step(T, L * .3, L * .7) * Math.sin(TAU * 4.6 * T), f = this.f0 * Math.pow(this.f1 / this.f0, step(T, .05, .5)) * vib * TS / e.sr;
    let g = this.env, m = this.mx; const dg = (tgt - g) / n, dm = (mt - m) / n, { a, b } = this;
    const pl = .5 - .3 * this.pan, pr = .5 + .3 * this.pan;
    for (let s = 0; s < n; s++) {
      g += dg; m += dm;
      let k = this.p | 0, y = this.p - k, u = a[k] + (a[k + 1] - a[k]) * y; const o = u + (b[k] + (b[k + 1] - b[k]) * y - u) * m;
      k = this.p2 | 0; y = this.p2 - k; u = a[k] + (a[k + 1] - a[k]) * y; const q = u + (b[k] + (b[k + 1] - b[k]) * y - u) * m;
      if ((this.p += f * .9975) >= TS) this.p -= TS; if ((this.p2 += f * 1.0025) >= TS) this.p2 -= TS;
      const l = g * (o + .4 * q) * pl, r = g * (q + .4 * o) * pr; e.L[s] += l * .6; e.R[s] += r * .6; e.rL[s] += l; e.rR[s] += r; e.dL[s] += l * .3; e.dR[s] += r * .3;
    }
    this.env = g; this.mx = m; this.t += n; return true;
  }
}
class Kick {
  constructor(e, vel, wait) { this.v = vel; this.w = wait | 0; this.t = 0; this.p = 0; }
  render(e, n) {
    let s = 0; if (this.w > 0) { s = Math.min(n, this.w); this.w -= s; }
    for (; s < n; s++) { const T = this.t++ / e.sr; this.p += TAU * (44 + 62 * Math.exp(-T * 32)) / e.sr; const x = this.v * e.lv.pulse * Math.min(1, T * 350) * Math.exp(-T * 7.5) * Math.sin(this.p); e.L[s] += x; e.R[s] += x; e.rL[s] += x * .06; e.rR[s] += x * .06; }
    return this.t < e.sr;
  }
}
class Tick { // gefiltertes Rauschkorn: Hi-Hat, Regen, Knistern
  constructor(e, vel, dec, pan, freq, bus, wait, send) { this.v = vel; this.d = Math.exp(-1 / (dec * e.sr)); this.k = 1; this.l = Math.cos((pan + 1) * Math.PI / 4); this.r = Math.sin((pan + 1) * Math.PI / 4); this.f = 2 * Math.sin(Math.PI * Math.min(freq / e.sr, .16)); this.lo = this.bp = 0; this.bus = bus; this.w = wait | 0; this.send = send; }
  render(e, n) {
    let s = 0; if (this.w > 0) { s = Math.min(n, this.w); this.w -= s; }
    const lv = e.lv[this.bus] * this.v;
    for (; s < n; s++) { this.k *= this.d; this.lo += this.f * this.bp; this.bp += this.f * (e.noise() - this.lo - .5 * this.bp); const x = this.bp * this.k * lv, l = x * this.l, r = x * this.r; e.L[s] += l; e.R[s] += r; e.rL[s] += l * this.send; e.rR[s] += r * this.send; }
    return this.k > 1e-3;
  }
}
class Sig { // Funk: Sinus mit Gleiten, optional Ringmodulation
  constructor(e, f0, f1, dur, vel, pan, ring, wait, bus, shape) { Object.assign(this, { f0, f1, v: vel, ring, bus, shape }); this.w = wait | 0; this.n = dur * e.sr; this.t = 0; this.p = 0; this.q = 0; this.l = Math.cos((pan + 1) * Math.PI / 4); this.r = Math.sin((pan + 1) * Math.PI / 4); }
  render(e, n) {
    let s = 0; if (this.w > 0) { s = Math.min(n, this.w); this.w -= s; }
    const lv = e.lv[this.bus] * this.v, K = Math.log(this.f1 / this.f0);
    for (; s < n && this.t < this.n; s++) {
      const x = this.t++ / this.n; this.p += TAU * this.f0 * Math.exp(K * x) / e.sr; this.q += TAU * this.ring / e.sr;
      const env = this.shape === 'ping' ? Math.min(1, x * 60) * Math.exp(-6 * x) * (1 - x) : Math.sin(Math.PI * x) ** (this.shape === 'blip' ? .5 : 2);
      const y = lv * env * Math.sin(this.p) * (this.ring ? Math.sin(this.q) : 1), l = y * this.l, r = y * this.r;
      e.L[s] += l * .5; e.R[s] += r * .5; e.rL[s] += l * .8; e.rR[s] += r * .8; e.dL[s] += l * .35; e.dR[s] += r * .35;
    }
    return this.t < this.n;
  }
}

/* ---------- Hallraum: 8 verkoppelte Verzögerungen ---------- */
class Space {
  constructor(sr) {
    this.sr = sr; this.len = [.0531, .0617, .0713, .0797, .0899, .0973, .1093, .1217].map(s => Math.round(s * sr));
    this.buf = this.len.map(l => new Float32Array(l + 64)); this.pos = new Int32Array(8); this.lp = new Float64Array(8); this.g = new Float64Array(8); this.o = new Float64Array(8);
    this.ap = [.0047, .0036, .0127, .0093, .0051, .0039, .0119, .0101].map(s => ({ b: new Float32Array(Math.round(s * sr)), i: 0 }));
    this.ph = 0; this.hl = this.hr = 0;
  }
  dif(j, x) { for (let k = j; k < j + 4; k++) { const a = this.ap[k], d = a.b[a.i], y = d - .62 * x; a.b[a.i] = x + .62 * y; if (++a.i >= a.b.length) a.i = 0; x = y; } return x; }
  run(e, n, t60, damp, wet) {
    const { buf, len, pos, lp, g, o } = this; for (let i = 0; i < 8; i++) g[i] = Math.pow(10, -3 * len[i] / (this.sr * t60));
    this.ph += TAU * .11 * n / this.sr; const m0 = 14 + 12 * Math.sin(this.ph), m1 = 14 + 12 * Math.sin(this.ph * 1.31 + 2), hp = TAU * 110 / this.sr;
    if (this.m0 === undefined) { this.m0 = m0; this.m1 = m1; } const d0 = (m0 - this.m0) / n, d1 = (m1 - this.m1) / n;
    for (let s = 0; s < n; s++) {
      const il = this.dif(0, e.rL[s]), ir = this.dif(4, e.rR[s]); this.m0 += d0; this.m1 += d1; let sum = 0;
      for (let i = 0; i < 8; i++) {
        const b = buf[i], N = b.length; let x;
        if (i < 2) { let q = pos[i] - len[i] + (i ? this.m1 : this.m0); if (q < 0) q += N; const k = q | 0, f = q - k; x = b[k] + (b[k + 1 >= N ? 0 : k + 1] - b[k]) * f; }
        else { let q = pos[i] - len[i]; if (q < 0) q += N; x = b[q]; }
        lp[i] += (x - lp[i]) * damp; o[i] = lp[i] * g[i]; sum += o[i];
      }
      sum *= .25;
      for (let i = 0; i < 8; i++) { buf[i][pos[i]] = o[i] - sum + (i & 1 ? ir : il) * .35; if (++pos[i] >= buf[i].length) pos[i] = 0; }
      const l = o[0] - o[2] + o[4] - o[6], r = o[1] - o[3] + o[5] - o[7]; this.hl += (l - this.hl) * hp; this.hr += (r - this.hr) * hp;
      e.L[s] += (l - this.hl) * wet; e.R[s] += (r - this.hr) * wet;
    }
  }
}

/* ---------- Maschine ---------- */
const DEFAULTS = { scene: 'orbit', seed: 'EXINIA', energy: .25, bright: .45, room: .65, bpm: 58, mix: { pad: .8, bass: .8, mel: .8, pulse: .8, air: .8, sig: .8 } };
class Engine {
  constructor(sr, settings) {
    this.sr = sr; for (const k of ['L', 'R', 'padL', 'padR', 'rL', 'rR', 'dL', 'dR']) this[k] = new Float32Array(BLK);
    this.space = new Space(sr); this.dl = new Float32Array(sr * 3); this.dr = new Float32Array(sr * 3); this.dp = 0; this.dt = 0; this.dfl = this.dfr = 0;
    this.f = new Float64Array(4); this.n = new Float64Array(12); this.hp = new Float64Array(4);
    this.voices = []; this.time = 0; this.next = 0; this.events = []; this.lv = { pad: 0, bass: 0, mel: 0, pulse: 0, air: 0, sig: 0 }; this.arr = {}; this.gain = 0;
    this.ns = 0x1234567; this.wander = .5; this.wt = .5; this.set(settings || {}); this.bright = this.o.bright;
  }
  noise() { let x = this.ns; x ^= x << 13; x ^= x >>> 17; x ^= x << 5; this.ns = x; return x / 2147483648; }
  set(o) {
    const p = this.o || DEFAULTS; this.o = { ...p, ...o, mix: { ...p.mix, ...(o.mix || {}) } };
    if (!SCENES[this.o.scene]) this.o.scene = 'orbit';
    const id = this.o.scene + '|' + this.o.seed; if (id !== this.id) { this.id = id; this.fresh = true; }
  }
  begin() { // neues Signal: Zufallsströme je Ebene, damit Regler einander nicht verstellen
    this.S = SCENES[this.o.scene]; const h = hash(this.o.seed); this.r = {};
    for (const k of ['har', 'mel', 'arp', 'sig', 'tex', 'tim', 'sec']) this.r[k] = rng(h ^ hash(k)); // Szene steckt in Skala und Klangfarbe
    for (const v of this.voices) if (v.stop) v.stop(2.2, this.sr);
    this.key = this.S.root + Math.floor(this.r.har() * 5) - 2; this.sect = -1; this.cho = 0; this.st = 0; this.barsLeft = 0; this.voic = null; this.fresh = false; this.next = this.time;
    this.sigAt = this.time + this.r.sig.range(5, 12) * this.sr; this.leadAt = 1;
    this.section();
  }
  section() {
    const r = this.r.sec, e = this.o.energy, first = ++this.sect === 0;
    if (!first && this.sect % 3 === 0) { let k = this.key + this.r.har.pick([5, -5, 3, -3, 2, -2]); while (k > this.S.root + 5) k -= 12; while (k < this.S.root - 6) k += 12; this.key = k; }
    const D = this.S.degs, h = this.r.har, pr = [first ? 0 : h.pick(D)];
    while (pr.length < 4) { const d = h.pick(D); if (d !== pr[pr.length - 1]) pr.push(d); }
    if (pr[3] === pr[0]) pr[3] = D[(D.indexOf(pr[0]) + 1) % D.length];
    this.prog = pr; const a = r(), b = r(), c = r(), d = r(), f = r();
    this.arr = { pad: .8 + .2 * a, bass: first || b > .12 ? 1 : .35, mel: first || c < .78 ? 1 : .25, arp: first || d < .7 + .3 * e ? 1 : .15, beat: first || f < .72 + .28 * e ? 1 : 0 };
    // Motiv: wenige Töne über 16 Achtel, kehrt innerhalb des Abschnitts wieder
    const m = this.r.mel, cnt = 3 + Math.floor(m() * 3); this.motif = []; let deg = m.pick([0, 2, 4]), pos = Math.floor(m() * 3);
    for (let i = 0; i < cnt && pos < 16; i++) { this.motif.push({ pos, deg, v: m.range(.6, 1) }); pos += m.pick([1, 2, 2, 3, 4]); deg += m.pick([-2, -1, 1, 1, 2, 3]); if (deg > 9) deg -= 5; if (deg < -2) deg += 4; }
    const p = this.r.arp; this.pat = Array.from({ length: 16 }, () => ({ on: p(), n: Math.floor(p() * 5), o: p() < .22 ? 12 : 0, v: p.range(.55, 1) })); this.up = p() < .5;
  }
  note(deg) { const s = this.S.scale, n = s.length, o = Math.floor(deg / n); return this.key + s[deg - o * n] + 12 * o; }
  chord() {
    const deg = this.prog[this.cho % 4], e = this.o.energy, h = this.r.har, bars = e < .3 ? 4 : 2, len = bars * 16 * this.stepLen / this.sr; this.barsLeft = bars; this.deg = deg;
    const ext = h(), tones = [0, 2, 4, ext < .6 ? 6 : 1, ext > .4 ? 8 : 5].map(d => deg + d), pcs = tones.map(d => ((this.note(d) % 12) + 12) % 12);
    // Stimmführung: jede Stimme geht zum nächstgelegenen freien Akkordton
    const free = pcs.slice(), old = this.voic || [this.key + 12, this.key + 19, this.key + 24, this.key + 28, this.key + 33], lo = this.S.root + 9, hi = lo + 29;
    this.voic = old.map(p => { let best = p, bd = 99, bi = 0; free.forEach((c, i) => { let q = p + ((c - p) % 12 + 12) % 12; for (const z of [q, q - 12]) if (z >= lo && z <= hi && Math.abs(z - p) < bd) { bd = Math.abs(z - p); best = z; bi = i; } }); free.splice(bi, 1); return best; }).sort((a, b) => a - b);
    const atk = clamp(len * .3, 1.5, 6), rel = clamp(len * .55, 3, 9);
    this.voic.forEach((m, i) => { this.voices.push(new Pad(this, m, len, atk * (.8 + .1 * i), rel, .062 * (i > 3 ? .7 : 1))); });
    this.ev('pad', this.voic[2], len);
    let b = this.note(deg); while (b > this.S.root + 5) b -= 12; while (b < 28) b += 12; this.bassN = b;
    this.voices.push(new Bass(this, b, len, Math.min(2.5, atk), 3, .15));
    if (this.leadAt-- <= 0) { if (h() < this.S.lead) { const t = this.voic[3 + Math.floor(h() * 2)] + (this.S.root < 40 ? 12 : 0); this.voices.push(new Lead(this, t, t - h.pick([2, 5, 7, 12]), len * .6, .075, h.range(-1, 1))); this.ev('lead', t, len * .6); } else h(); this.leadAt = e > .5 ? 1 : 0; }
    this.cho++;
  }
  ev(k, p, v) { this.events.push({ t: this.time, k, p, v }); }
  onStep() {
    if (this.fresh) this.begin();
    const e = this.o.energy; this.stepLen = Math.round(this.sr * 60 / this.o.bpm / 4);
    const st = this.st, bar = Math.floor(st / 16), s16 = st % 16;
    if (s16 === 0) { if (this.barsLeft <= 0) { if (this.cho >= 8) { this.cho = 0; this.section(); } this.chord(); } this.barsLeft--; }
    // Melodie: Motiv über zwei Takte, mal ausgelassen, mal variiert
    const m = this.r.mel, s32 = st % 32;
    if (s32 === 0) { this.play = m() < .5 + .45 * e; this.sh = m() < .3 ? m.pick([-2, 2, 4]) : 0; }
    if (st % 2 === 0) for (const q of this.motif) if (q.pos === s32 / 2) {
      const x = m(), hum = m() * .03 * this.sr, pan = m.range(-.7, .7), oct = m() < .16 ? 12 : 0;
      if (this.play && x < .72 + .25 * e) { let n = this.note(this.deg + q.deg + this.sh) + 24; while (n < 60) n += 12; while (n > 88) n -= 12; this.voices.push(new Bell(this, n + oct, .1 * q.v * this.arr.mel, pan, 1.1 + 1.6 * (1 - e), hum)); this.ev('mel', n + oct, q.v); }
    }
    // Puls
    const p = this.pat[s16], ag = step(e, .12, .5) * this.arr.arp, dens = .15 + .75 * e;
    if (ag > .02 && (st % 2 === 0 || e > .55) && p.on < dens) {
      const idx = this.up ? (st >> 1) % 5 : p.n, n = this.voic[idx] + 12 + p.o;
      this.voices.push(new Pluck(this, n, .085 * ag * p.v * (s16 % 4 ? .8 : 1), Math.sin(st * .39) * .6, .16 + .3 * (1 - e) + .15 * this.o.room, 0, .45)); this.ev('arp', n, p.v * ag);
    }
    const bg = step(e, .4, .75) * this.arr.beat;
    if (bg > .02) {
      if (s16 === 0 || s16 === 8 || (s16 === 11 && e > .75 && bar % 2)) { this.voices.push(new Kick(this, .29 * bg * (s16 ? .8 : 1), 0)); this.ev('kick', 0, bg); }
      if (s16 % 4 === 2) this.voices.push(new Tick(this, .2 * bg * step(e, .55, .9), .035, .3, 7000, 'pulse', 0, .25));
      if (s16 === 4 || s16 === 12) this.voices.push(new Tick(this, .28 * bg * step(e, .6, .95), .09, -.2, 2200, 'pulse', 0, .6));
      if ([0, 3, 6, 10].includes(s16) && e > .5) this.voices.push(new Pluck(this, this.bassN + 12, .13 * bg * (s16 ? .75 : 1), 0, .22, 0, .05));
    }
    if (this.S.tex === 'beat' && (s16 === 0 || s16 === 3)) this.voices.push(new Kick(this, .12 * (s16 ? .6 : 1) * (1 - bg), 0)); // Herzschlag
    if (this.S.tex === 'tick' && st % 4 === 0) this.voices.push(new Sig(this, 1900, 1700, .03, .03, st % 8 ? .5 : -.5, 0, 0, 'sig', 'ping'));
    this.st++; this.next += this.stepLen;
  }
  signals() {
    const r = this.r.sig, sr = this.sr; if (this.time < this.sigAt) return; const k = r(), pan = r.range(-.8, .8), top = this.note(this.deg + r.pick([0, 2, 4])) + 48;
    if (k < .42) { const n = 4 + Math.floor(r() * 7), d = r.range(.05, .1); for (let i = 0; i < n; i++) { const f = hz(top + r.pick([0, 0, 5, 7, 12])); if (r() < .8) this.voices.push(new Sig(this, f, f, d * .8, .03, pan, 0, i * d * sr, 'sig', 'blip')); } }
    else if (k < .72) { const f = hz(top); for (let i = 0; i < 3; i++) this.voices.push(new Sig(this, f, f * .985, 1.6, .055 / (1 + i * 1.6), pan * (i & 1 ? -1 : 1), 0, i * 1.3 * sr, 'sig', 'ping')); }
    else if (k < .9) { const f = hz(top - 24), up = r() < .5; this.voices.push(new Sig(this, up ? f : f * 2, up ? f * 2 : f, r.range(3, 6), .035, pan, r.range(18, 70), 0, 'sig', 'arc')); }
    else { let w = 0; for (let i = 0; i < 9; i++) { this.voices.push(new Tick(this, .1, r.range(.02, .09), pan, r.range(900, 2400), 'sig', w * sr, .5)); w += r.range(.05, .22); } }
    this.ev('sig', top, 1); this.sigAt = this.time + r.range(7, 24) * (1.3 - .6 * this.o.energy) * sr;
  }
  texture(n) { // Grundrauschen plus Eigenheit der Szene
    const { S, f: _, n: z, sr } = this, r = this.r.tex, dt = n / sr, a = this.lv.air, T = this.time / sr, P = q => r() < q * dt;
    if (P(.15)) this.wt = r(); this.wander += (this.wt - this.wander) * Math.min(1, dt * .25);
    const br = S.tex === 'breath' ? .25 + .75 * Math.sin(Math.PI * ((T / 9) % 1)) ** 2 : S.tex === 'hull' ? .5 + .8 * this.wander : .75 + .25 * Math.sin(T * .13);
    const fc = 2 * Math.sin(Math.PI * (260 + 900 * this.wander * (.5 + this.bright)) / sr), g = a * .05 * br, rum = a * (S.tex === 'hull' ? .9 : .4), rc = TAU * 70 / sr, w = TAU * hz(this.key + (this.key < 36 ? 12 : 0)) / sr, hum = a * (S.tex === 'hum' ? .012 : S.tex === 'hull' ? .01 : .003);
    if (this.tg === undefined) this.tg = g; const dg = (g - this.tg) / n; let hp = this.hph || 0;
    for (let s = 0; s < n; s++) {
      const x = this.noise(), y = this.noise(); this.tg += dg;
      z[0] += fc * z[1]; z[1] += fc * (x - z[0] - .7 * z[1]); z[2] += fc * z[3]; z[3] += fc * (y - z[2] - .7 * z[3]);
      z[4] += (x - z[4]) * rc; z[5] += (z[4] - z[5]) * rc; hp += w;
      const c = rum * z[5] + hum * (Math.sin(hp * 2) + .4 * Math.sin(hp * 3.004) + .25 * Math.sin(hp * 5.01)), l = z[1] * this.tg + c, q = z[3] * this.tg + c;
      this.L[s] += l; this.R[s] += q; this.rL[s] += l * .15; this.rR[s] += q * .15;
    }
    this.hph = hp % (TAU * 1000);
    if (S.tex === 'rain') { for (let i = 0; i < 3; i++) if (P(16)) this.voices.push(new Tick(this, r.range(.008, .04), r.range(.003, .012), r.range(-1, 1), r.range(2500, 7000), 'air', 0, .2)); if (P(.03)) this.voices.push(new Sig(this, 70, 52, 5, .05, r.range(-.6, .6), 0, 0, 'air', 'arc')); }
    else if (S.tex === 'crackle') { if (P(9)) this.voices.push(new Tick(this, r.range(.01, .06), .002, r.range(-.8, .8), r.range(1500, 6000), 'air', 0, .1)); }
    else if (S.tex === 'drops') { if (P(.9)) { const f = r.range(500, 1500); this.voices.push(new Sig(this, f, f * r.range(1.5, 2.2), .07, r.range(.02, .07), r.range(-.9, .9), 0, 0, 'air', 'ping')); } if (P(4)) this.voices.push(new Tick(this, r.range(.01, .05), .004, r.range(-1, 1), r.range(2000, 5000), 'air', 0, .2)); }
    else if (S.tex === 'hull' && P(.05)) { const f = r.range(60, 140); this.voices.push(new Sig(this, f, f * r.range(.7, 1.3), r.range(3, 7), .07, r.range(-.7, .7), f * 1.41, 0, 'air', 'arc')); }
  }
  block(outL, outR, at, n) {
    const { L, R, padL, padR, rL, rR, dL, dR, sr, o, S } = this;
    for (const b of [L, R, padL, padR, rL, rR, dL, dR]) b.fill(0, 0, n);
    const c = 1 - Math.exp(-n / (sr * .6)), lv = this.lv; for (const k in lv) { const u = o.mix[k]; lv[k] += (u * u * 1.5625 * BAL[k] * S.m[k] * (k === 'bass' ? this.arr.bass : 1) - lv[k]) * c; } // Regler 80 % = 1
    const pad0 = this.pl || 0, pad1 = lv.pad * this.arr.pad; this.pl = pad0 + (pad1 - pad0) * c;
    this.bright += (o.bright - this.bright) * c; this.signals(); this.texture(n);
    const v = this.voices; let j = 0; for (let i = 0; i < v.length; i++) if (v[i].render(this, n)) v[j++] = v[i]; v.length = j;
    // Flächenfilter
    const T = this.time / sr, cut = 1.35 * S.cut * Math.pow(2, (this.bright - .45) * 4 + .55 * Math.sin(T * .19) + .35 * Math.sin(T * .071 + 1)), f = 2 * Math.sin(Math.PI * Math.min(cut / sr, .15)), F = this.f, pg = this.pl;
    // Echo, an den Takt gekoppelt
    const want = Math.min(sr * 2.9, this.stepLen * 3); this.dt += this.dt ? (want - this.dt) * c * .3 : want; const N = this.dl.length, D = this.dt, fb = .3 + .28 * o.room;
    for (let s = 0; s < n; s++) {
      F[0] += f * F[1]; F[1] += f * (padL[s] - F[0] - 1.1 * F[1]); F[2] += f * F[3]; F[3] += f * (padR[s] - F[2] - 1.1 * F[3]);
      const l = F[0] * pg, r = F[2] * pg; L[s] += l * .8; R[s] += r * .8; rL[s] += l * .55; rR[s] += r * .55;
      let q = this.dp - D; if (q < 0) q += N; const k = q | 0, x = q - k, k1 = k + 1 >= N ? 0 : k + 1, a = this.dl[k] + (this.dl[k1] - this.dl[k]) * x, b = this.dr[k] + (this.dr[k1] - this.dr[k]) * x;
      this.dfl += (a - this.dfl) * .35; this.dfr += (b - this.dfr) * .35; this.dl[this.dp] = dL[s] + this.dfr * fb; this.dr[this.dp] = dR[s] + this.dfl * fb; if (++this.dp >= N) this.dp = 0;
      L[s] += this.dfl * .6; R[s] += this.dfr * .6; rL[s] += this.dfl * .35; rR[s] += this.dfr * .35;
    }
    this.space.run(this, n, 1.5 + 11 * o.room * o.room, .22 + .4 * this.bright, .25 + 1.05 * o.room);
    const h = this.hp, hc = TAU * 24 / sr; this.gn = (this.gn ?? S.gain) + (S.gain - (this.gn ?? S.gain)) * c; const G = this.gn;
    for (let s = 0; s < n; s++) {
      h[0] += (L[s] - h[0]) * hc; h[1] += (R[s] - h[1]) * hc; const a = (L[s] - h[0]) * G, b = (R[s] - h[1]) * G;
      outL[at + s] = .92 * Math.tanh(a * 1.087); outR[at + s] = .92 * Math.tanh(b * 1.087);
    }
  }
  render(n) {
    const L = new Float32Array(n), R = new Float32Array(n); this.events = []; let i = 0;
    while (i < n) { if (this.fresh || this.time >= this.next) { if (this.fresh) this.next = this.time; this.onStep(); } const k = Math.min(BLK, n - i, this.next - this.time); this.block(L, R, i, k); i += k; this.time += k; }
    return { L, R, events: this.events };
  }
}
Pad.prototype.stop = Bass.prototype.stop;
root.Klang = { Engine, SCENES, DEFAULTS };
})(typeof self !== 'undefined' ? self : globalThis);
