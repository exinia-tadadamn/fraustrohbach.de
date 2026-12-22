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
      DOR = [0, 2, 3, 5, 7, 9, 10], AEO = [0, 2, 3, 5, 7, 8, 10], PHR = [0, 1, 3, 5, 7, 8, 10], LDO = [0, 2, 4, 6, 7, 9, 10];
/* pad: [dunkel, hell] · degs: Stufen, aus denen Akkordfolgen entstehen · tex: Hintergrundtextur
   voc: Klangfarbe der Melodie · bell: FM-Glocke · lead: Häufigkeit langer Synth-Rufe
   shots: Laser-Salven je Minute · jump: Wahrscheinlichkeit eines Zeitsprungs am Abschnittsende
   whirl: Zeitstrudel (endlos steigender Ton) · eng: Maschinenraum · m: Grundpegel je Ebene */
const M = { pad: 1, bass: 1, mel: .8, bell: .6, pulse: 1, air: .8, ship: .8, sig: .7, laser: .8, time: .8 };
/* Variationen der Zeitmaschine. Zusätzlich:
   clk: Uhr [Mitte, langsames Schwanken, zweites Schwanken] in Sekunden · poly: weitere Uhrwerke [Abstand s, Tonhöhe Hz]
   wdir: Strudel 1 steigt, -1 fällt, 0 beides zugleich · wspd: Tempo · wlow: Lage · hop: Art des Sprungs
   suck: rückwärts eingesogene Klänge je Minute · loop: Motiv und Akkorde kehren wieder · stut: Stottern der Zeit */
const Z = { ...M, time: 1.2, ship: .6, bell: .3 };
const SCENES = {
  rueck:     { root: 37, scale: AEO, degs: [0, 5, 3, 6, 2], pad: ['hollow', 'saw'],   voc: ['ooh', 'saw'],    bell: [1.41, 2],   tex: 'clock',  cut: 1350, lead: .35, bpm: 56, energy: .35, gain: 1, shots: .3, jump: 1, hop: 'rueck', whirl: 1, wdir: -1, suck: 5, eng: .4, clk: [.7, .34, .2], m: Z },
  schleife:  { root: 40, scale: DOR, degs: [0, 3, 1, 6],    pad: ['hollow', 'saw'],   voc: ['hollow', 'saw'], bell: [1.41, 2],   tex: 'clock',  cut: 1500, lead: .3,  bpm: 66, energy: .5,  gain: 1, shots: .3, jump: 1, whirl: .8, wspd: 1.4, loop: 1, stut: .5, eng: .4, clk: [.45, 0, 0], m: { ...Z, mel: 1 } },
  uhrwerk:   { root: 38, scale: LDO, degs: [0, 1, 4, 6, 2], pad: ['organ', 'hollow'], voc: ['ooh', 'saw'],    bell: [1.41, 2],   tex: 'clock',  cut: 1400, lead: .25, bpm: 60, energy: .5,  gain: 1, shots: .2, jump: 1, whirl: .6, eng: .5, clk: [.5, .04, 0], poly: [[.75, 1500], [1.25, 950], [2, 620]], m: { ...Z, time: 1.4 } },
  strudel:   { root: 36, scale: LDO, degs: [0, 1, 4, 2],    pad: ['hollow', 'ooh'],   voc: ['ooh', 'aah'],    bell: [1.41, 2],   tex: 'hull',   cut: 1300, lead: .3,  bpm: 54, energy: .25, gain: .8, shots: 0, jump: .7, whirl: 2.2, wspd: .7, suck: 3, eng: .5, m: { ...Z, pulse: .7, air: 1 } },
  riss:      { root: 35, scale: PHR, degs: [0, 1, 5, 3],    pad: ['hollow', 'saw'],   voc: ['warm', 'saw'],   bell: [1.41, 2.4], tex: 'hull',   cut: 1150, lead: .5,  bpm: 62, energy: .55, gain: .95, shots: 1, jump: 1, hop: 'riss', whirl: 1, wspd: 1.6, stut: .6, suck: 3, eng: .8, clk: [.4, .24, .1], m: { ...Z, mel: .7 } },
  paradox:   { root: 38, scale: LDO, degs: [0, 1, 6, 4, 2], pad: ['hollow', 'saw'],   voc: ['ooh', 'saw'],    bell: [1.41, 2],   tex: 'clock',  cut: 1500, lead: .4,  bpm: 58, energy: .4,  gain: 1, shots: .3, jump: 1, hop: 'rueck', whirl: .9, wdir: 0, suck: 4, eng: .4, clk: [.66, .3, .16], poly: [[.71, 1300]], m: Z },
  morgen:    { root: 41, scale: LYD, degs: [0, 1, 4, 5, 2], pad: ['ooh', 'saw'],      voc: ['ooh', 'aah'],    bell: [2, 1.4],    tex: 'clock',  cut: 2100, lead: .5,  bpm: 68, energy: .5,  gain: .9, shots: .5, jump: 1, whirl: .9, wspd: 1.2, wlow: 1.5, eng: .4, clk: [.44, .12, .06], m: Z },
  urzeit:    { root: 33, scale: AEO, degs: [0, 5, 3, 4],    pad: ['hollow', 'ooh'],   voc: ['ooh', 'hollow'], bell: [1.41, 2],   tex: 'hull',   cut: 900,  lead: .4,  bpm: 46, energy: .2,  gain: 1, shots: 0, jump: 1, hop: 'rueck', whirl: 1, wdir: -1, wspd: .5, wlow: .6, suck: 2, eng: .6, clk: [1.4, .5, .2], m: { ...Z, bass: 1.2 } },
  sturm:     { root: 38, scale: DOR, degs: [0, 6, 3, 5, 2], pad: ['hollow', 'saw'],   voc: ['hollow', 'saw'], bell: [1.41, 2],   tex: 'hull',   cut: 1500, lead: .5,  bpm: 74, energy: .75, gain: .7, shots: 2, jump: 1, hop: 'riss', whirl: 1.4, wspd: 2.6, suck: 5, stut: .25, eng: .9, clk: [.34, .16, .08], m: { ...Z, air: 1.3 } },
  stillstand:{ root: 37, scale: LYD, degs: [0, 1, 4],       pad: ['warm', 'ooh'],     voc: ['ooh', 'aah'],    bell: [1.41, 1],   tex: 'breath', cut: 950,  lead: .15, bpm: 44, energy: .08, gain: 1.05, shots: 0, jump: .8, hop: 'sanft', whirl: .7, wspd: .3, suck: 1.5, eng: .4, clk: [2.6, 1.4, .5], m: { ...Z, time: .7, air: 1 } },
  ankunft:   { root: 41, scale: ION, degs: [0, 3, 4, 5, 1], pad: ['warm', 'saw'],     voc: ['ooh', 'aah'],    bell: [2, 1],      tex: 'clock',  cut: 1500, lead: .4,  bpm: 60, energy: .3,  gain: 1, shots: 0, jump: 1, hop: 'sanft', whirl: .7, wspd: .7, suck: 1.5, eng: .3, clk: [1, .1, 0], m: Z },
  // Frühere Welten: nicht mehr zur Auswahl, aber gemerkte Stücke im Logbuch spielen weiter
  bruecke:   { root: 36, scale: LYD, degs: [0, 1, 4, 5, 2], pad: ['warm', 'saw'],     voc: ['warm', 'saw'],   bell: [2, 1.2],    tex: 'hum',    cut: 1300, lead: .3,  bpm: 56, energy: .3,  gain: .95, shots: 1.2, jump: .2, hop: 'warp', whirl: 0,  eng: 1,   m: { ...M, ship: 1.2, sig: 1, mel: .7 } },
  zeit:      { root: 38, scale: LDO, degs: [0, 1, 4, 6, 2], pad: ['hollow', 'saw'],   voc: ['ooh', 'saw'],    bell: [1.41, 2],   tex: 'clock',  cut: 1500, lead: .35, bpm: 60, energy: .4,  gain: .95, shots: .5,  jump: 1,  whirl: 1,  eng: .4,  m: { ...M, time: 1.2, ship: .6 } },
  warp:      { root: 40, scale: DOR, degs: [0, 3, 6, 2, 4], pad: ['warm', 'saw'],     voc: ['hollow', 'saw'], bell: [3.01, 2],   tex: 'hum',    cut: 1500, lead: .3,  bpm: 72, energy: .65, gain: .85, shots: 1,   jump: .8, hop: 'warp', whirl: .35, eng: 1.3, m: { ...M, ship: 1.1, bell: .3 } },
  gefecht:   { root: 38, scale: PHR, degs: [0, 1, 5, 3],    pad: ['hollow', 'saw'],   voc: ['warm', 'saw'],   bell: [1.41, 2.4], tex: 'hull',   cut: 1200, lead: .6,  bpm: 70, energy: .75, gain: .85, shots: 9,   jump: .1, whirl: 0,  eng: .8,  m: { ...M, laser: 1.2, bell: .2, mel: .6 } },
  orbit:     { root: 38, scale: LYD, degs: [0, 1, 4, 5, 2], pad: ['warm', 'saw'],     voc: ['ooh', 'aah'],    bell: [2, 1.6],    tex: 'hum',    cut: 1500, lead: .25, bpm: 58, energy: .25, gain: 1, shots: .7,  jump: .15, whirl: 0, eng: .3,  m: { ...M } },
  pulsar:    { root: 40, scale: DOR, degs: [0, 3, 6, 2, 4], pad: ['hollow', 'saw'],   voc: ['hollow', 'saw'], bell: [3.01, 2],   tex: 'tick',   cut: 1300, lead: .15, bpm: 76, energy: .8,  gain: .9, shots: 1.5, jump: .1, whirl: 0,  eng: .3,  m: { ...M, pad: .8, bell: .4, pulse: 1.1 } },
  neon:      { root: 36, scale: AEO, degs: [0, 5, 2, 6, 3], pad: ['warm', 'saw'],     voc: ['warm', 'saw'],   bell: [1, 2.2],    tex: 'rain',   cut: 1700, lead: .85, bpm: 64, energy: .5,  gain: .95, shots: 1,   jump: .1, whirl: 0,  eng: .3,  m: { ...M, bell: .4, air: 1, mel: .6 } },
  moos:      { root: 41, scale: ION, degs: [0, 3, 5, 4, 1], pad: ['warm', 'organ'],   voc: ['warm', 'organ'], bell: [4, .9],     tex: 'drops',  cut: 1100, lead: .05, bpm: 66, energy: .45, gain: 1.1, shots: .3,  jump: 0,  whirl: 0,  eng: .1,  m: { ...M, pad: .8, bell: 1, sig: .35, laser: .5, ship: .5 } },
  resonator: { root: 45, scale: MIX, degs: [0, 6, 3, 4],    pad: ['ooh', 'aah'],      voc: ['ooh', 'aah'],    bell: [1.003, .5], tex: 'beat',   cut: 2600, lead: .1,  bpm: 78, energy: .3,  gain: 1, shots: .3,  jump: .1, whirl: .15, eng: .1, m: { ...M, pad: 1.1, bass: .8, bell: .4, sig: .2, ship: .5 } },
  archiv:    { root: 43, scale: DOR, degs: [0, 3, 1, 5, 6], pad: ['organ', 'hollow'], voc: ['organ', 'saw'],  bell: [1, 1.1],    tex: 'crackle', cut: 1200, lead: .1, bpm: 70, energy: .55, gain: 1.05, shots: .4, jump: .3, whirl: 0,  eng: .3,  m: { ...M, pad: .8, sig: 1.2 } },
  void:      { root: 33, scale: PHR, degs: [0, 1, 5, 6],    pad: ['hollow', 'ooh'],   voc: ['ooh', 'hollow'], bell: [1.41, 2.4], tex: 'hull',   cut: 750,  lead: .2,  bpm: 46, energy: .1,  gain: 1, shots: .4,  jump: .15, whirl: .2, eng: .6, m: { ...M, bass: 1.2, bell: .4, mel: .6, air: 1.2 } },
  kryo:      { root: 37, scale: ION, degs: [0, 3, 5],       pad: ['warm', 'ooh'],     voc: ['warm', 'ooh'],   bell: [2, .5],     tex: 'breath', cut: 800,  lead: 0,   bpm: 44, energy: .05, gain: 1.05, shots: 0, jump: 0,  whirl: 0,  eng: .5,  m: { ...M, bell: .5, sig: .1, laser: .3, time: .4, ship: .5 } }
};
// Balance der Ebenen zueinander: Die Tiefe trägt, verdeckt aber nichts
const BAL = { pad: 1.25, bass: .5, mel: 3.4, bell: .75, pulse: 1.55, air: 2.3, ship: 3.2, sig: 3, laser: 2.6, time: 1.6 };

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
    const { L, R, rL, rR, dL, dR } = e, v = e.lv.bell * this.v, { d, di, c, f, m, l: pl, rr: pr } = this; let { k, ix, a, p, q } = this;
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
class Lead { // auch Melodiestimme: langer, blecherner Synth-Ruf mit Gleiten und spätem Vibrato
  constructor(e, midi, from, life, vel, pan, rel) {
    this.rel = rel || 3;
    this.f0 = hz(from); this.f1 = hz(midi); this.a = table(e.S.voc[0], this.f1); this.b = table(e.S.voc[1], this.f1); this.p = 0; this.p2 = TS / 2; this.t = 0; this.life = life; this.v = vel; this.env = 0; this.mx = 0; this.pan = pan;
  }
  render(e, n) {
    const T = this.t / e.sr, L = this.life; if (T > L + this.rel) return false;
    const up = step(T, 0, L * .45), dn = 1 - step(T, L * .6, L + this.rel), tgt = this.v * e.lv.mel * up * dn, mt = clamp(up * dn * (.35 + .6 * e.bright), 0, 1);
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
      const env = this.shape === 'ping' ? Math.min(1, x * 60) * Math.exp(-6 * x) * (1 - x) : this.shape === 'rev' ? x * x * x * Math.min(1, (1 - x) * 40) : Math.sin(Math.PI * x) ** (this.shape === 'blip' ? .5 : 2);
      const y = lv * env * Math.sin(this.p) * (this.ring ? Math.sin(this.q) : 1), l = y * this.l, r = y * this.r;
      e.L[s] += l * .5; e.R[s] += r * .5; e.rL[s] += l * .8; e.rR[s] += r * .8; e.dL[s] += l * .35; e.dR[s] += r * .35;
    }
    return this.t < this.n;
  }
}

class Zap { // Laser: Ton stürzt (oder steigt) exponentiell von f0 nach f1; dist 0 nah … 1 fern
  constructor(e, f0, f1, k, dec, vel, pan, dist, fm, wait, bus) { Object.assign(this, { f0, f1, k, dec, v: vel, dist, fm, bus: bus || 'laser' }); this.w = wait | 0; this.t = 0; this.p = 0; this.y = 0; this.l = Math.cos((pan + 1) * Math.PI / 4); this.r = Math.sin((pan + 1) * Math.PI / 4); }
  render(e, n) {
    let s = 0; if (this.w > 0) { s = Math.min(n, this.w); this.w -= s; }
    const { L, R, rL, rR, dL, dR, sr } = e, lv = e.lv[this.bus] * this.v, dry = 1 - .75 * this.dist, wet = .25 + .6 * this.dist, c = 1 - Math.exp(-TAU * (7000 - 5400 * this.dist) / sr);
    for (; s < n; s++) {
      const T = this.t++ / sr; this.p += TAU * (this.f1 + (this.f0 - this.f1) * Math.exp(-this.k * T)) / sr;
      const x = Math.tanh(1.8 * sin(this.p + this.fm * sin(this.p * 1.503))) * Math.min(1, T * 500) * Math.exp(-this.dec * T) * lv; this.y += (x - this.y) * c;
      const l = this.y * this.l, r = this.y * this.r; L[s] += l * dry; R[s] += r * dry; rL[s] += l * wet; rR[s] += r * wet; dL[s] += l * .4; dR[s] += r * .4;
    }
    return this.t / sr * this.dec < 7;
  }
}
class Whoosh { // gefiltertes Rauschen, das wandert: Schleusen, Warp, Explosionen
  constructor(e, f0, f1, dur, peak, vel, pan0, pan1, wait, bus, send) { Object.assign(this, { f0, f1, peak, v: vel, pan0, pan1, bus, send }); this.w = wait | 0; this.n = dur * e.sr; this.t = 0; this.z = [0, 0]; this.g = 0; }
  render(e, n) {
    let s = 0; if (this.w > 0) { s = Math.min(n, this.w); this.w -= s; if (s === n) return true; }
    const x = Math.min(1, this.t / this.n), f = 2 * Math.sin(Math.PI * Math.min(.15, this.f0 * Math.pow(this.f1 / this.f0, x) / e.sr)), env = x < this.peak ? (x / this.peak) ** 2 : ((1 - x) / (1 - this.peak)) ** 2;
    const g1 = env * this.v * e.lv[this.bus], dg = (g1 - this.g) / (n - s), pan = this.pan0 + (this.pan1 - this.pan0) * x, pl = Math.cos((pan + 1) * Math.PI / 4), pr = Math.sin((pan + 1) * Math.PI / 4); let [a, b] = this.z; const { L, R, rL, rR } = e, q = this.send;
    this.t += n - s;
    for (; s < n; s++) { a += f * b; b += f * (e.noise() - a - .6 * b); this.g += dg; const y = b * this.g, l = y * pl, r = y * pr; L[s] += l; R[s] += r; rL[s] += l * q; rR[s] += r * q; }
    this.z[0] = a; this.z[1] = b; return this.t < this.n;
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
const DEFAULTS = { scene: 'zeit', seed: 'EXINIA', energy: .4, bright: .45, room: .65, bpm: 60, mix: Object.fromEntries(Object.keys(BAL).map(k => [k, .8])) };
const FXLEN = { laser: 3, salve: 4, strahl: 5, boom: 7, warp: 10, sprung: 11, rueck: 11, riss: 11, sanft: 11, strudel: 9, uhren: 8, sog: 6, schleuse: 5, funk: 4, scan: 6, alarm: 6 };
class Engine {
  constructor(sr, settings, fx) { // fx: spielt nur diesen einen Effekt
    this.sr = sr; this.only = fx; for (const k of ['L', 'R', 'padL', 'padR', 'rL', 'rR', 'dL', 'dR']) this[k] = new Float32Array(BLK);
    this.space = new Space(sr); this.dl = new Float32Array(sr * 3); this.dr = new Float32Array(sr * 3); this.dp = 0; this.dt = 0; this.dfl = this.dfr = 0;
    this.f = new Float64Array(4); this.n = new Float64Array(12); this.wh = new Array(12).fill(0); this.wp = 0; this.throb = 0; this.hp = new Float64Array(4);
    this.voices = []; this.time = 0; this.next = 0; this.events = []; this.lv = Object.fromEntries(Object.keys(BAL).map(k => [k, 0])); this.arr = {}; this.gain = 0;
    this.ns = 0x1234567; this.wander = .5; this.wt = .5; this.set(settings || {}); this.bright = this.o.bright;
    if (fx) { this.begin(); this.voices = []; this.stepLen = Math.round(sr * 60 / this.o.bpm / 4); this.deg = 0; this.lv = { ...BAL, ship: 1.9, laser: 2.2 }; this.fx(fx, 0); }
  }
  noise() { let x = this.ns; x ^= x << 13; x ^= x >>> 17; x ^= x << 5; this.ns = x; return x / 2147483648; }
  set(o) {
    const p = this.o || DEFAULTS; this.o = { ...p, ...o, mix: { ...p.mix, ...(o.mix || {}) } };
    if (!SCENES[this.o.scene]) this.o.scene = 'zeit';
    const id = this.o.scene + '|' + this.o.seed; if (id !== this.id) { this.id = id; this.fresh = true; }
  }
  begin() { // neues Signal: Zufallsströme je Ebene, damit Regler einander nicht verstellen
    this.S = SCENES[this.o.scene]; const h = hash(this.o.seed); this.r = {};
    for (const k of ['har', 'mel', 'arp', 'sig', 'tex', 'tim', 'sec', 'ship', 'laser', 'time', 'bell']) this.r[k] = rng(h ^ hash(k)); // Szene steckt in Skala und Klangfarbe
    for (const v of this.voices) if (v.stop) v.stop(2.2, this.sr);
    this.key = this.S.root + Math.floor(this.r.har() * 5) - 2; this.sect = -1; this.cho = 0; this.st = 0; this.barsLeft = 0; this.voic = null; this.fresh = false; this.next = this.time;
    this.sigAt = this.time + this.r.sig.range(5, 12) * this.sr; this.leadAt = 1; this.shipAt = this.time + this.r.ship.range(3, 9) * this.sr; this.shotAt = this.time + this.r.laser.range(6, 16) * this.sr; this.clockAt = this.time; this.last = 0; this.polyAt = (this.S.poly || []).map(() => this.time); this.suckAt = this.time + 9 * this.sr;
    this.section();
  }
  section() {
    const r = this.r.sec, e = this.o.energy, first = ++this.sect === 0;
    if (!first && this.sect % (this.S.loop ? 3 : this.S.jump > .4 ? 1 : 3) === 0) { let k = this.key + this.r.har.pick([5, -5, 3, -3, 2, -2]); while (k > this.S.root + 5) k -= 12; while (k < this.S.root - 6) k += 12; this.key = k; }
    const D = this.S.degs, h = this.r.har, pr = [first ? 0 : h.pick(D)];
    while (pr.length < 4) { const d = h.pick(D); if (d !== pr[pr.length - 1]) pr.push(d); }
    if (pr[3] === pr[0]) pr[3] = D[(D.indexOf(pr[0]) + 1) % D.length];
    const again = this.S.loop && this.sect % 3 && this.prog; if (!again) this.prog = pr; const a = r(), b = r(), c = r(), d = r(), f = r();
    this.arr = { pad: .8 + .2 * a, bass: first || b > .12 ? 1 : .35, mel: first || c < .78 ? 1 : .25, arp: first || d < .7 + .3 * e ? 1 : .15, beat: first || f < .72 + .28 * e ? 1 : 0 };
    // Motiv: wenige Töne über 16 Achtel, kehrt innerhalb des Abschnitts wieder
    const m = this.r.mel, cnt = 2 + Math.floor(m() * 3), keep = again && this.motif; this.motif = []; let deg = m.pick([0, 2, 4]), pos = Math.floor(m() * 3);
    for (let i = 0; i < cnt && pos < 16; i++) { this.motif.push({ pos, deg, v: m.range(.6, 1) }); pos += m.pick([2, 3, 4, 4, 6]); deg += m.pick([-2, -1, 1, 1, 2, 3]); if (deg > 9) deg -= 5; if (deg < -2) deg += 4; } if (keep) this.motif = keep;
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
    if (this.cho === 7) { const kind = this.S.hop || 'sprung', lead = kind === 'warp' ? 3.4 : 4.5, wait = bars * 16 * this.stepLen / this.sr - lead, t = this.r.time(); if (t < this.S.jump && wait > 0) this.fx(kind, wait * this.sr); } // Sprung schlägt genau zum neuen Abschnitt ein
    this.cho++;
  }
  ev(k, p, v, wait) { this.events.push({ t: this.time + (wait | 0), k, p, v }); }
  onStep() {
    if (this.fresh) this.begin();
    const e = this.o.energy; this.stepLen = Math.round(this.sr * 60 / this.o.bpm / 4);
    const st = this.st, bar = Math.floor(st / 16), s16 = st % 16;
    if (s16 === 0) { if (this.barsLeft <= 0) { if (this.cho >= 8) { this.cho = 0; this.section(); } this.chord(); } this.barsLeft--; }
    // Melodie: Motiv über zwei Takte, mal ausgelassen, mal variiert
    const m = this.r.mel, s32 = st % 32;
    if (s32 === 0) { this.play = m() < .4 + .4 * e; this.sh = m() < .3 ? m.pick([-2, 2, 4]) : 0; const b = this.r.bell, on = b() < .3, at = Math.floor(b() * 10) * 1.5 * this.stepLen, d = b.pick([0, 2, 4, 6]), pan = b.range(-.7, .7); // Glocken: selten, einzeln
      if (on) { let n = this.note(this.deg + d) + 36; while (n > 86) n -= 12; this.voices.push(new Bell(this, n, .11, pan, 2.6, at)); this.ev('bell', n, 1, at); } }
    if (st % 2 === 0) for (let i = 0; i < this.motif.length; i++) { const q = this.motif[i]; if (q.pos !== s32 / 2) continue;
      const x = m(), pan = m.range(-.6, .6);
      if (this.play && x < .7 + .25 * e) { let n = this.note(this.deg + q.deg + this.sh) + 24; while (n < 57) n += 12; while (n > 79) n -= 12;
        const gap = ((this.motif[i + 1]?.pos ?? 16) - q.pos) * 2 * this.stepLen / this.sr; this.voices.push(new Lead(this, n, this.last && Math.abs(this.last - n) < 13 ? this.last : n - 5, gap * .8, .06 * q.v * this.arr.mel, pan, 1.2 + 1.2 * (1 - e))); this.last = n; this.ev('mel', n, q.v); }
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
    if (this.S.stut && s16 === 12 && this.r.ship() < this.S.stut) { const n = this.voic[4] + 12, k = 4 + Math.floor(this.r.ship() * 5), pan = this.r.ship.range(-.7, .7); // die Zeit hakt: ein Ton stottert
      for (let i = 0; i < k; i++) this.voices.push(new Zap(this, hz(n) * 1.03, hz(n), 40, 16, .075 * (1 - i / k * .7), pan * (1 - 2 * i / k), .45, .4, i * this.stepLen / 2, 'time')); this.ev('arp', n, 1); }
    // Laser als Schlagwerk: ferne Schüsse im Raster
    if (bg > .02 && this.S.shots > 5 && (s16 === 6 || s16 === 14) && this.r.laser() < .6) this.shot(0, .035, this.r.laser.range(-.9, .9), .7);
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
  shot(wait, vel, pan, dist) { const r = this.r.laser, f = hz(this.note(this.deg + r.pick([0, 2, 4])) + 48); this.voices.push(new Zap(this, f * r.range(1.6, 2.6), f * .12, r.range(11, 20), r.range(8, 13), vel, pan, dist, r.range(.2, 1.1), wait)); this.ev('laser', f, 1 - dist, wait); }
  fx(kind, w) { // alle Effekte: automatisch aus der Musik oder von Hand ausgelöst
    const r = this.r.time, sr = this.sr, V = this.voices, root = hz(this.key + 12), hand = this.only ? 1 : .55, z = x => w + x * sr;
    if (kind === 'laser') this.shot(w, .2, r.range(-.5, .5), .15);
    else if (kind === 'salve') { const p = r.range(-.8, .8), n = 5 + Math.floor(r() * 4); for (let i = 0; i < n; i++) this.shot(z(i * .13), .16, clamp(p + (i - n / 2) * .12 * (p > 0 ? -1 : 1), -1, 1), .25); }
    else if (kind === 'strahl') { for (const d of [1, 1.007, 1.5]) V.push(new Sig(this, root * 8 * d, root * 7.6 * d, 1.8, .1 * hand, r.range(-.4, .4), 38, w, 'laser', 'blip')); V.push(new Whoosh(this, 2600, 1500, 1.9, .1, .12 * hand, -.3, .3, w, 'laser', .6)); this.ev('laser', 900, 1, w); }
    else if (kind === 'boom') { V.push(new Whoosh(this, 420, 45, 4.5, .015, 1 * hand, -.2, .2, w, 'laser', .5)); V.push(new Zap(this, 120, 30, 9, 2.2, .3 * hand, 0, .3, .3, w)); this.ev('kick', 0, 1, w); }
    else if (kind === 'warp') { const hand = this.only ? 1 : .32; // Aufladen, dann Sog
      for (const d of [1, 1.5, 2.01, 3]) V.push(new Sig(this, root * d, root * d * 5, 3.4, .12 * hand / d, r.range(-.7, .7), 0, w, 'ship', 'rev'));
      V.push(new Whoosh(this, 200, 5200, 3.5, .97, .35 * hand, -.8, .8, w, 'ship', .5)); V.push(new Whoosh(this, 5000, 90, 5, .02, .6 * hand, .8, -.6, z(3.4), 'ship', .7)); V.push(new Zap(this, 170, 32, 6, 2, .32 * hand, 0, .2, .2, z(3.4), 'ship')); this.ev('jump', 0, 3.4, w);
    } else if (kind === 'sprung') { // Zeitsprung: Uhren beschleunigen, alles wird rückwärts eingesogen, Einschlag bei 4,5 s
      for (let i = 0, t = 0, g = .5; t < 4.35 && i < 60; i++, t += g, g = Math.max(.045, g * .86)) V.push(new Tick(this, .32 * hand * (.4 + t / 7), .012, i & 1 ? .5 : -.5, i & 1 ? 2600 : 3400, 'time', z(t), .4));
      for (const d of [.5, 1, 1.498, 2.52]) V.push(new Sig(this, root * d, root * d * 8, 4.5, .13 * hand / Math.max(1, d), r.range(-.8, .8), d === 2.52 ? 27 : 0, w, 'time', 'rev'));
      V.push(new Whoosh(this, 160, 6500, 4.5, .98, .3 * hand, .9, -.9, w, 'time', .6)); V.push(new Whoosh(this, 900, 60, 5, .01, .7 * hand, 0, 0, z(4.5), 'time', .8)); V.push(new Zap(this, 210, 30, 7, 1.8, .34 * hand, 0, .2, .3, z(4.5), 'time'));
      for (const d of [8, 6, 4]) V.push(new Sig(this, root * d, root * d * .25, 4.5, .05 * hand, r.range(-.8, .8), 11, z(4.5), 'time', 'ping')); this.ev('jump', 0, 4.5, w);
    } else if (kind === 'rueck') { // Rücksprung: erst der Einschlag, rückwärts; die Uhren laufen aus, alles fällt
      V.push(new Whoosh(this, 60, 1400, 2.2, .97, .5 * hand, 0, 0, w, 'time', .7));
      for (let i = 0, t = 2.2, g = .05; t < 9; i++, t += g, g *= 1.16) V.push(new Tick(this, .3 * hand * (1.1 - t / 10), .012, i & 1 ? .5 : -.5, i & 1 ? 2500 : 3300, 'time', z(t), .5));
      for (const d of [.5, 1, 1.498, 2.52]) V.push(new Sig(this, root * d * 8, root * d, 4.5, .1 * hand / Math.max(1, d), r.range(-.8, .8), d === 2.52 ? 27 : 0, w, 'time', 'rev'));
      V.push(new Whoosh(this, 6500, 200, 4.5, .96, .3 * hand, -.9, .9, w, 'time', .6)); V.push(new Zap(this, 34, 150, .5, 1.1, .26 * hand, 0, .3, .2, z(4.5), 'time')); V.push(new Whoosh(this, 300, 2400, 4, .02, .3 * hand, .6, -.6, z(4.5), 'time', .8)); this.ev('jump', 0, 4.5, w);
    } else if (kind === 'riss') { // Zeitriss: drei Anläufe, jeder kürzer abgerissen, dann bricht es durch
      for (let j = 0; j < 3; j++) { const t0 = j * 1.5; for (const d of [1, 1.414, 2.1]) V.push(new Sig(this, root * d * (1 + j * .5), root * d * (3 + j * 2.5), 1.42, .11 * hand / d, (j - 1) * .7, d > 2 ? 41 : 0, z(t0), 'time', 'rev'));
        V.push(new Whoosh(this, 220, 3000 + j * 1800, 1.45, .98, .3 * hand, j - 1, 1 - j, z(t0), 'time', .5)); for (let i = 0; i < 7; i++) V.push(new Zap(this, root * 16, root * 9, 30, 28, .06 * hand, i & 1 ? .7 : -.7, .4, .8, z(t0 + .95 + i * .07), 'time')); }
      V.push(new Whoosh(this, 1600, 45, 6, .008, .9 * hand, 0, 0, z(4.5), 'time', .8)); V.push(new Zap(this, 260, 27, 6, 1.5, .36 * hand, 0, .15, .8, z(4.5), 'time')); this.ev('jump', 0, 4.5, w);
    } else if (kind === 'sanft') { // Landung: ein Akkord wird leise eingesogen und öffnet sich
      for (const d of [1, 1.5, 2, 2.52, 3]) { V.push(new Sig(this, root * d * .5, root * d, 4.5, .07 * hand, r.range(-.8, .8), 0, w, 'time', 'rev')); V.push(new Sig(this, root * d * 2, root * d * 2, 6, .045 * hand, r.range(-.8, .8), 0, z(4.5 + d * .06), 'time', 'ping')); }
      V.push(new Whoosh(this, 250, 2600, 4.5, .97, .16 * hand, -.7, .7, w, 'time', .8)); V.push(new Zap(this, 90, 40, 6, 1.8, .16 * hand, 0, .4, 0, z(4.5), 'time')); this.ev('jump', 0, 4.5, w);
    } else if (kind === 'strudel') { for (let i = 0; i < 9; i++) V.push(new Sig(this, root * (1 + i * .1), root * 12, 4, .05 * hand, Math.sin(i * 1.3) * .9, i % 3 ? 0 : 6, z(i * .5), 'time', 'arc')); V.push(new Whoosh(this, 200, 3800, 7.5, .6, .22 * hand, -1, 1, w, 'time', .7)); this.ev('jump', 0, 6, w); }
    else if (kind === 'uhren') { for (const [g, f, p] of [[.5, 3000, -.6], [.37, 2300, .6], [.61, 1500, 0], [.83, 950, .3]]) for (let t = r() * .3; t < 6; t += g) V.push(new Tick(this, .3 * hand * Math.min(1, (6 - t) / 3), .013, p, f, 'time', z(t), .5)); for (let i = 0; i < 6; i++) this.ev('sig', 66 + i * 5, 1, z(i)); }
    else if (kind === 'sog') { for (const d of [2, 3, 4]) V.push(new Sig(this, root * d * .97, root * d, 3, .08 * hand, r.range(-.9, .9), 0, w, 'time', 'rev')); V.push(new Whoosh(this, 400, 4200, 3, .985, .22 * hand, r.range(-.9, .9), 0, w, 'time', .6)); this.ev('pad', 60, 3, w); }
    else if (kind === 'schleuse') { V.push(new Whoosh(this, 5200, 2400, 1.5, .06, .16 * hand, -.3, .3, w, 'ship', .4)); V.push(new Sig(this, 95, 180, .9, .09 * hand, 0, 47, z(.35), 'ship', 'arc')); V.push(new Zap(this, 150, 55, 30, 12, .3 * hand, .2, .3, .5, z(1.4), 'ship')); V.push(new Whoosh(this, 3000, 6000, .7, .2, .08 * hand, .3, .3, z(1.45), 'ship', .4)); this.ev('sig', 70, 1, w); }
    else if (kind === 'funk') { let t = 0; V.push(new Tick(this, .2 * hand, .05, 0, 2200, 'sig', w, .2)); for (let i = 0; i < 16; i++) { const d = r.range(.05, .16), f = r.range(350, 900); V.push(new Sig(this, f, f * r.range(.7, 1.4), d, .06 * hand, .2, r.range(60, 160), z(.12 + t), 'sig', 'blip')); t += d * r.range(.8, 1.5); } V.push(new Tick(this, .25 * hand, .07, 0, 1800, 'sig', z(.2 + t), .3)); this.ev('sig', 84, 1, w); }
    else if (kind === 'scan') { for (let i = 0; i < 3; i++) { V.push(new Sig(this, root * 8, root * 16, .9, .06 * hand, i & 1 ? .6 : -.6, 33, z(i * 1.1), 'ship', 'arc')); V.push(new Sig(this, root * 16, root * 15.8, 1.4, .05 * hand, i & 1 ? .6 : -.6, 0, z(i * 1.1 + .85), 'ship', 'ping')); this.ev('sig', 80 + i * 4, 1, z(i * 1.1)); } }
    else if (kind === 'alarm') for (let i = 0; i < 4; i++) { V.push(new Sig(this, root * 4, root * 6, .55, .1 * hand, 0, 0, z(i * .85), 'ship', 'blip')); V.push(new Sig(this, root * 4.03, root * 6.05, .55, .07 * hand, .3, 0, z(i * .85), 'ship', 'blip')); this.ev('kick', 0, .7, z(i * .85)); }
  }
  aboard() { // Leben an Bord: Konsole, Türen, Scanner, Rumpf; dazu Laser und Uhren
    const S = this.S, sr = this.sr, V = this.voices;
    if (this.time >= this.shipAt) { const r = this.r.ship, k = r(), pan = r.range(-.8, .8);
      if (k < .5) { const n = 2 + Math.floor(r() * 3), f = hz(this.note(this.deg + r.pick([0, 2, 4])) + 36), up = r.pick([1, 1.25, 1.5, .75]); for (let i = 0; i < n; i++) V.push(new Sig(this, f * (i === n - 1 ? up : 1), f * (i === n - 1 ? up : 1), .09, .035, pan, 0, i * .14 * sr, 'ship', 'blip')); this.ev('sig', 72, .5); }
      else if (k < .64) this.fx('schleuse', 0); else if (k < .76) this.fx('scan', 0); else if (k < .86) this.fx('funk', 0);
      else { const f = r.range(55, 120); V.push(new Sig(this, f, f * r.range(.6, 1.4), r.range(2, 5), .1, pan, f * 1.41, 0, 'ship', 'arc')); }
      this.shipAt = this.time + r.range(6, 20) / (.5 + Math.min(1.5, S.eng)) * sr; }
    if (this.time >= this.shotAt) { const r = this.r.laser, n = 1 + Math.floor(r() * (S.shots > 5 ? 6 : 4)), pan = r.range(-.9, .9), dir = r() < .5 ? -.12 : .12, dist = S.shots > 5 ? r.range(.25, .8) : r.range(.5, .95), gap = r.pick([1, 1, 2]) * this.stepLen;
      if (S.shots) { for (let i = 0; i < n; i++) this.shot(i * gap, .15, clamp(pan + dir * i, -1, 1), dist); const b = r(); if (S.shots > 5 && b < .4) this.fx('boom', (n * gap + .3 * sr) | 0); }
      this.shotAt = this.time + 60 / Math.max(.2, S.shots) * r.range(.5, 1.5) * sr; }
    if (S.suck && this.time >= this.suckAt) { this.fx('sog', 0); this.suckAt = this.time + 60 / S.suck * this.r.time.range(.6, 1.4) * sr; }
    if (S.poly) S.poly.forEach(([g, f], i) => { if (this.time >= this.polyAt[i]) { V.push(new Tick(this, .1, .016, (i & 1 ? -1 : 1) * (.8 - i * .2), f, 'time', 0, .45)); this.polyAt[i] += g * sr; } });
    if ((S.clk || S.tex === 'clock') && this.time >= this.clockAt) { const C = S.clk || [.62, .3, .16], T = this.time / sr, a = this.tock = !this.tock; V.push(new Tick(this, .09, .01, a ? .35 : -.35, a ? 2500 : 3300, 'time', 0, .5)); this.clockAt = this.time + (C[0] + C[1] * Math.sin(T * .11) + C[2] * Math.sin(T * .043)) * sr; } // die Uhr geht mal vor, mal nach
  }
  machine(n) { // Maschinenraum und Zeitstrudel (Shepard-Ton: steigt endlos, kommt nie an)
    const { S, L, R, rL, rR, sr } = this, g = this.lv.ship * S.eng, w = this.lv.time * S.whirl;
    if (g > .001) { const z = this.n, f = TAU * hz(this.key - (this.key > 38 ? 12 : 0)) / sr, rate = TAU * (.35 + 1.3 * this.o.energy) / sr, c = TAU * 160 / sr; let p = this.tp || 0, q = this.throb;
      for (let s = 0; s < n; s++) { p += f; q += rate; const am = .62 + .38 * sin(q); z[6] += (this.noise() - z[6]) * c; z[7] += (z[6] - z[7]) * c; const x = g * am * (.2 * z[7] + .016 * sin(p * 2) + .012 * sin(p * 3.01) + .008 * sin(p * 4.98)); L[s] += x; R[s] += x; rL[s] += x * .1; rR[s] += x * .1; }
      this.tp = p % (TAU * 1000); this.throb = q % TAU; }
    if (w > .001) { const o = this.wp += n / sr / 26 * (.6 + this.o.energy) * (S.wspd || 1), d = S.wdir ?? 1; if (d >= 0) this.strand(n, o, w, 1, 0); if (d <= 0) this.strand(n, o, w, -1, 6); }
  }
  strand(n, o, w, dir, at) {
    const { S, L, R, rL, rR, sr, wh } = this;
    for (let i = 0; i < 6; i++) { let x = (i / 6 + o / 6) % 1; if (dir < 0) x = 1 - x; const inc = TAU * 70 * (S.wlow || 1) * Math.pow(2, x * 6) / sr, a = w * .035 * Math.sin(Math.PI * x) ** 2 / (1 + x), pl = .5 + .5 * Math.sin(o * 5 + i * 2.1 + at), pr = 1 - pl; let p = wh[at + i];
      for (let s = 0; s < n; s++) { p += inc; const y = a * sin(p + .5 * sin(p * .5)); L[s] += y * pl * .5; R[s] += y * pr * .5; rL[s] += y * pl; rR[s] += y * pr; } wh[at + i] = p % (TAU * 2); }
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
    const c = 1 - Math.exp(-n / (sr * .6)), lv = this.lv; if (!this.only) for (const k in lv) { const u = o.mix[k]; lv[k] += (u * u * 1.5625 * BAL[k] * S.m[k] * (k === 'bass' ? this.arr.bass : 1) - lv[k]) * c; } // Regler 80 % = 1
    const pad0 = this.pl || 0, pad1 = lv.pad * this.arr.pad; this.pl = pad0 + (pad1 - pad0) * c;
    this.bright += (o.bright - this.bright) * c; if (!this.only) { this.signals(); this.aboard(); this.texture(n); this.machine(n); }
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
    const L = new Float32Array(n), R = new Float32Array(n); let i = 0;
    while (i < n) { if (!this.only && (this.fresh || this.time >= this.next)) { if (this.fresh) this.next = this.time; this.onStep(); } const k = this.only ? Math.min(BLK, n - i) : Math.min(BLK, n - i, this.next - this.time); this.block(L, R, i, k); i += k; this.time += k; }
    const events = this.events.sort((a, b) => a.t - b.t); this.events = []; return { L, R, events };
  }
}
Pad.prototype.stop = Bass.prototype.stop;
root.Klang = { Engine, SCENES, DEFAULTS, FXLEN };
})(typeof self !== 'undefined' ? self : globalThis);
