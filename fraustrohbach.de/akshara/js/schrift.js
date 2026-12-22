// Schreib-Motor: Leinwand mit Rohrfeder, Strich-Vorführung, Nachziehen, Schreiben aus dem Kopf, Zeichen-Erkennung.
// Einzelzeichen werden gegen Strichdaten geprüft, ganze Wörter gegen das gerenderte Schriftbild.
import STR from './data/striche.js';
import { ZEICHEN, ZWILLINGE } from './data/zeichen.js';
import { toDeva, aksharas } from './sanskrit.js';
import { S } from './state.js';

const pts = f => { const o = []; for (let i = 0; i < f.length; i += 2) o.push([f[i], f[i + 1]]); return o; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
function resample(p, step) {
  if (p.length < 2) return p.slice();
  const out = [p[0]]; let acc = 0;
  for (let i = 1; i < p.length; i++) { let a = p[i - 1]; const b = p[i]; let d = dist(a, b); while (acc + d >= step) { const t = (step - acc) / d; a = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; out.push(a); d = dist(a, b); acc = 0; } acc += d; }
  out.push(p[p.length - 1]); return out;
}
const len = p => p.reduce((n, q, i) => i ? n + dist(q, p[i - 1]) : 0, 0);
const bySteps = (p, n) => { const L = len(p); return L < 1 ? Array(n).fill(p[0]) : (() => { const r = resample(p, L / (n - 1) * .9999); while (r.length < n) r.push(p[p.length - 1]); return r.slice(0, n); })(); };
const box = P => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of P) { if (x < a) a = x; if (y < b) b = y; if (x > c) c = x; if (y > d) d = y; } return { x: a, y: b, w: Math.max(1, c - a), h: Math.max(1, d - b) }; };

export const strokesOf = z => (STR[z] || []).map(pts);
export function frame(z) { // quadratischer Ausschnitt um das Zeichen
  const b = box(strokesOf(z).flat()), s = Math.max(b.w, b.h, 230) + 110; return { x: b.x + b.w / 2 - s / 2, y: b.y + b.h / 2 - s / 2, s };
}
const svgStroke = p => p.length < 2 ? `M${p[0]}l.1 0` : 'M' + p.map(q => q.map(Math.round).join(' ')).join('L');
export function signSVG(z, { size = 60, numbers = false, color = 'currentColor', w = 22 } = {}) {
  const f = frame(z), s = strokesOf(z);
  return `<svg viewBox="${f.x} ${f.y} ${f.s} ${f.s}" width="${size}" height="${size}" aria-hidden="true">${s.map(p => `<path d="${svgStroke(p)}" fill="none" stroke="${color}" stroke-width="${p.length < 2 ? w * 1.7 : w}" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}${numbers ? s.map((p, i) => `<g><circle cx="${p[0][0]}" cy="${p[0][1]}" r="19" fill="#a78bfa"/><text x="${p[0][0]}" y="${p[0][1] + 9}" text-anchor="middle" font-size="26" font-weight="700" fill="#020617" font-family="Share Tech Mono,monospace">${i + 1}</text></g>`).join('') : ''}</svg>`;
}

// ---------- Formvergleich ----------
// Punkte tragen ihre Strichrichtung (als doppelter Winkel, damit die Schreibrichtung egal ist).
// Verglichen wird in beide Richtungen: Ist jeder Teil des Musters da? Ist nichts zu viel?
function near(A, B, tol) { let n = 0; const t2 = tol * tol; for (const a of A) { for (const b of B) { const x = a[0] - b[0], y = a[1] - b[1]; if (x * x + y * y <= t2) { n++; break; } } } return n / (A.length || 1); }
function features(strokes, step) { // → [x, y, cos2θ, sin2θ, Strichnummer]
  return strokes.flatMap((p, k) => { const r = resample(p, step); if (r.length < 2 || len(p) < step * 2) return [[r[0][0], r[0][1], 0, 0, k]]; return r.map((q, i) => { const a = r[Math.max(0, i - 1)], b = r[Math.min(r.length - 1, i + 1)], t = 2 * Math.atan2(b[1] - a[1], b[0] - a[0]); return [q[0], q[1], Math.cos(t), Math.sin(t), k]; }); });
}
function match(A, B, sig) { // je Punkt aus A: Güte des besten Gegenstücks und dessen Versatz
  const q = 1 / (2 * sig * sig), lim = sig * sig * 9;
  return A.map(a => { let m = 0, dx = 0, dy = 0; for (const b of B) { const x = b[0] - a[0], y = b[1] - a[1], d = x * x + y * y; if (d > lim) continue; const dot = !a[2] && !a[3] || !b[2] && !b[3] ? .8 : a[2] * b[2] + a[3] * b[3]; const v = Math.exp(-d * q) * (dot > .5 ? 1 : Math.max(.12, .56 + dot * .88)); if (v > m) { m = v; dx = x; dy = y; } } return [m, dx, dy]; });
}
const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
// schwächster Bereich: gleitendes Fenster über Strichnummer oder x-Achse
function weakest(P, m, groups, minN) { const g = new Map(); P.forEach((p, i) => { for (const k of groups(p)) (g.get(k) || g.set(k, []).get(k)).push(m[i][0]); }); let w = 1; for (const v of g.values()) if (v.length >= minN) w = Math.min(w, mean(v)); return w; }

const TPL = {}, SIG = 7;
function tpl(z) { return TPL[z] ||= (() => { const st = strokesOf(z), b = box(st.flat()), k = 100 / Math.max(b.w, b.h); return { f: features(st.map(p => p.map(([x, y]) => [(x - b.x - b.w / 2) * k, (y - b.y - b.h / 2) * k])), 4.5), w: b.w * k, h: b.h * k, n: st.length }; })(); }
function normTo(strokes, w, h, lim, step) { const b = box(strokes.flat()), kx = w / b.w, ky = h / b.h, k = Math.sqrt(kx * ky), sx = Math.min(k * lim, Math.max(k / lim, kx)), sy = Math.min(k * lim, Math.max(k / lim, ky)); return features(strokes.map(p => p.map(([x, y]) => [(x - b.x - b.w / 2) * sx, (y - b.y - b.h / 2) * sy])), step); }
// kleine Verschiebungen ausgleichen: das Muster weicht örtlich, aber nur begrenzt, zum Geschriebenen hin aus
function bend(T, U, sig, reach, max) { let P = T; for (let it = 0; it < 2; it++) { const m = match(P, U, sig * 1.6); P = P.map((p, i) => { let w = 1e-6, x = 0, y = 0; for (let j = 0; j < P.length; j++) { const a = P[j][0] - p[0], b = P[j][1] - p[1], g = Math.exp(-(a * a + b * b) / (2 * reach * reach)) * m[j][0]; w += g; x += g * m[j][1]; y += g * m[j][2]; } const dx = p[0] + x / w - T[i][0], dy = p[1] + y / w - T[i][1], d = Math.hypot(dx, dy), k = d > max ? max / d : 1; return [T[i][0] + dx * k, T[i][1] + dy * k, p[2], p[3], p[4]]; }); } return P; }
function rate(T, U, sig, reach, max, gT, gU, minN) {
  const P = bend(T, U, sig, reach, max), a = match(P, U, sig), b = match(U, P, sig), c = mean(a.map(x => x[0])), p = mean(b.map(x => x[0]));
  return { c, p, s: .3 * (c + p) + .4 * Math.min(weakest(P, a, gT, minN), weakest(U, b, gU, minN), c, p) };
}
const byStroke = p => [p[4]];
function signRate(z, strokes) { const t = tpl(z); return rate(t.f, normTo(strokes, t.w, t.h, 1.45, 4.5), SIG, 22, 13, byStroke, byStroke, 1); }
export function scoreSign(z, strokes) { return strokes.length && strokes.flat().length > 2 ? signRate(z, strokes).s : 0; }
export function classify(strokes, candidates = ZEICHEN.map(z => z.d)) {
  return candidates.filter(z => STR[z]).map(z => ({ z, s: scoreSign(z, strokes) })).sort((a, b) => b.s - a.s);
}
// Urteil über ein frei geschriebenes Zeichen
export const PASS = { sign: .62, word: .75 };
export function judgeSign(z, strokes, pool) {
  const s = scoreSign(z, strokes), r = classify(strokes, pool && pool.length > 3 ? pool : undefined), best = r[0] || { z, s: 0 };
  const twin = ZWILLINGE.some(p => p.includes(z) && p.includes(best.z));
  const other = best.z !== z && best.s > PASS.sign - .1 && best.s > s + (twin ? .02 : .06) ? best.z : null, ok = s >= PASS.sign && !other; let tip = '';
  const L = strokes.map(p => ({ l: len(p), b: box(p) })), all = box(strokes.flat());
  const head = L.findIndex(q => q.b.w > all.w * .55 && q.b.h < all.h * .16 && q.b.y < all.y + all.h * .45);
  if (ok && strokes.length > 1 && head === 0 && Z_HEAD(z)) tip = 'Die Kopflinie kommt eigentlich zuletzt.';
  if (!ok && !other) { const q = signRate(z, strokes); tip = q.c < q.p ? 'Da fehlt noch ein Teil.' : 'Da ist etwas zu viel oder verrutscht.'; }
  return { ok, s, other, tip };
}
// Hat das Muster selbst eine Kopflinie als letzten Strich?
const Z_HEAD = z => { const st = strokesOf(z), p = st[st.length - 1], b = box(p), a = box(st.flat()); return b.w > a.w * .5 && b.h < 20; };

// ---------- Wörter: Schriftbild rendern ----------
let fontReady = null;
export const loadFonts = () => fontReady ||= (document.fonts ? Promise.all([document.fonts.load('100 80px "Noto Deva Thin"', 'क'), document.fonts.load('400 80px "Tiro Deva"', 'क')]) : Promise.resolve()).catch(() => {});
const RC = new Map();
function wordPts(deva) { // P: Bildpunkte für die Vorlage, f: Merkmale mit Strichrichtung
  if (RC.has(deva)) return RC.get(deva);
  const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }), px = 90, font = `100 ${px}px "Noto Deva Thin"`;
  x.font = font; const w = Math.ceil(x.measureText(deva).width) + 40; c.width = w; c.height = 210; x.font = font; x.fillStyle = '#000'; x.fillText(deva, 20, 130);
  const d = x.getImageData(0, 0, w, 210).data, on = (i, j) => i >= 0 && j >= 0 && i < w && j < 210 && d[(j * w + i) * 4 + 3] > 90, A = [];
  for (let j = 0; j < 210; j++) for (let i = 0; i < w; i++) if (on(i, j)) A.push([i, j]);
  const b = box(A.length ? A : [[0, 0]]), used = new Uint8Array(w * 210), F = [];
  for (const [i, j] of A) { // ausdünnen auf etwa 4 px Abstand, Richtung aus der Umgebung
    if (used[j * w + i]) continue; let n = 0, sx = 0, sy = 0, xx = 0, yy = 0, xy = 0;
    for (let v = -6; v <= 6; v++) for (let u = -6; u <= 6; u++) if (u * u + v * v <= 36 && on(i + u, j + v)) { n++; sx += u; sy += v; xx += u * u; yy += v * v; xy += u * v; if (u * u + v * v <= 12) used[(j + v) * w + i + u] = 1; }
    xx = xx / n - (sx / n) ** 2; yy = yy / n - (sy / n) ** 2; xy = xy / n - sx * sy / n / n; const e = Math.hypot(xx - yy, 2 * xy), tr = xx + yy, ani = e / (tr || 1);
    F.push(ani < .55 ? [i, j, 0, 0, 0] : [i, j, (xx - yy) / e, 2 * xy / e, 0]);
  }
  const r = { P: A.filter(([i, j]) => (i + j) % 2 === 0).map(([a, e]) => [a - b.x, e - b.y]), f: F.map(p => [p[0] - b.x - b.w / 2, p[1] - b.y - b.h / 2, p[2], p[3], 0]), w: b.w, h: b.h }; RC.set(deva, r); return r;
}
function scoreWord(deva, strokes) {
  const t = wordPts(deva); if (!t.f.length || !strokes.length) return 0;
  const U = normTo(strokes, t.w, t.h, 1.4, 4), W = 30, win = p => { const k = Math.floor((p[0] + 2000) / W); return [k, 'h' + Math.floor((p[0] + 2000 + W / 2) / W)]; };
  return rate(t.f, U, 5, 17, 12, win, win, 6).s;
}
export function judgeWord(deva, strokes, rivals = []) {
  const s = scoreWord(deva, strokes); let other = null, bs = Math.max(s + .04, PASS.word - .1);
  for (const r of rivals) { const q = scoreWord(r, strokes); if (q > bs) { bs = q; other = r; } }
  const ok = s >= PASS.word && !other; return { ok, s, other, tip: ok || other ? '' : s < .6 ? 'Das passt noch nicht.' : 'Fast! Achte auf Zeichen über und unter der Linie.' };
}
// Lange Texte in Häppchen von höchstens vier Silbenzeichen teilen
export function chunks(text, max = 4) {
  return String(text).split(/\s+/).filter(w => /[a-zāīūṛṝḷ]/i.test(w)).flatMap(w => { const a = aksharas(w); if (/^o[ṃm]$/.test(w) || a.length <= max) return [w]; const n = Math.ceil(a.length / max), k = Math.ceil(a.length / n), o = []; for (let i = 0; i < a.length; i += k) o.push(a.slice(i, i + k).join('')); return o; });
}

// ---------- Stift und Handballen ----------
// Sobald ein Stift schreibt, zählt auf der Tafel nur noch er; die Hand darf aufliegen. Gilt je Gerät (nicht im Spielstand).
const PEN = 'akshara.stift';
let penOn = false, penAt = -1e9, lastDownAt = -1e9, penDown = false, lastDown = '', palmUp = -1e9; const touches = new Map(), pads = new Set();
try { penOn = localStorage.getItem(PEN) === '1'; } catch (_) {}
function setPen(v) { if (penOn === v) return; penOn = v; try { localStorage.setItem(PEN, v ? '1' : '0'); } catch (_) {} for (const p of pads) p.host.isConnected ? p.tag() : pads.delete(p); }
const penBusy = () => penOn && (penDown || performance.now() - penAt < 500), padThere = () => [...pads].some(p => p.host.isConnected);
// Berührungen neben der Tafel, während geschrieben wird, dürfen weder scrollen noch Knöpfe auslösen.
window.addEventListener('pointerdown', e => { lastDown = e.pointerType; lastDownAt = performance.now(); if (e.pointerType === 'pen') { penDown = true; penAt = performance.now(); for (const t of touches.values()) t.palm = true; } else if (e.pointerType === 'touch') touches.set(e.pointerId, { t: performance.now(), palm: penBusy() }); }, true);
for (const n of ['pointerup', 'pointercancel']) window.addEventListener(n, e => { if (e.pointerType === 'pen') { penDown = false; penAt = performance.now(); return; } const t = touches.get(e.pointerId); touches.delete(e.pointerId); if (t && penOn && padThere() && (t.palm || performance.now() - t.t > 700)) palmUp = performance.now(); }, true);
window.addEventListener('pointermove', e => { if (e.pointerType === 'pen') penAt = performance.now(); }, true);
for (const n of ['touchstart', 'touchmove']) window.addEventListener(n, e => { if (padThere() && penBusy() && (n === 'touchmove' || lastDown === 'touch') && e.cancelable) e.preventDefault(); }, { capture: true, passive: false });
window.addEventListener('click', e => { if (performance.now() - palmUp < 350 && lastDown === 'touch' && padThere()) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);

// ---------- Leinwand ----------
export class Pad {
  constructor(host, { ratio = 1, onStroke, onStart } = {}) {
    this.host = host; this.ratio = ratio; this.onStroke = onStroke; this.onStart = onStart; this.strokes = []; this.cur = null; this.under = null; this.locked = false;
    this.cv = document.createElement('canvas'); this.cv.className = 'pad-cv'; this.cv.setAttribute('aria-label', 'Schreibfläche'); host.appendChild(this.cv); pads.add(this); this.tag();
    this.x = this.cv.getContext('2d'); this.fit();
    this.ro = new ResizeObserver(() => { if (!host.isConnected) return this.ro.disconnect(); if (Math.abs(host.clientWidth - this.w) > 1) this.fit(); }); this.ro.observe(host);
    // Eingabe: Zeiger-Ereignisse zuerst, Touch-Ereignisse als Netz darunter. Liefert ein Browser (z. B. auf dem iPad)
    // bei einem der beiden Wege nichts, zeichnet der andere trotzdem.
    const c = this.cv, pos = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * this.w / (r.width || 1), (e.clientY - r.top) * this.h / (r.height || 1)]; };
    const okP = p => Number.isFinite(p[0]) && Number.isFinite(p[1]);
    const add = p => { if (okP(p) && dist(p, this.cur[this.cur.length - 1]) > 1.2) this.cur.push(p); };
    const start = (p, pen, id) => { if (this.locked) { if (!this.onLocked || !this.onLocked()) return false; } this.cur = [p]; this.penCur = pen; this.pid = id; this.ghost = null; this.onStart && this.onStart(); this.draw(); return true; };
    const end = () => { const st = this.cur; this.cur = null; if (!st) return; this.strokes.push(st); this.draw(); this.onStroke && this.onStroke(st); };
    c.addEventListener('pointerdown', e => {
      if (e.button > 0) return; e.preventDefault(); const pen = e.pointerType === 'pen', p = pos(e);
      if (pen) { if (this.cur && !this.penCur) this.cur = null; setPen(true); }
      else if (penOn && e.pointerType === 'touch') { this.ghost = { id: e.pointerId, p: [p] }; return; } // wohl der Handballen
      if (this.cur) { if (e.pointerType === 'touch' && !e.isPrimary) return; this.cur = null; } // hängen gebliebener Strich
      if (start(p, pen, e.pointerId)) try { c.setPointerCapture(e.pointerId); } catch (_) {}
    });
    c.addEventListener('pointermove', e => {
      const g = this.ghost; if (g && g.id === e.pointerId) { g.p.push(pos(e)); return; }
      if (!this.cur || e.pointerId !== this.pid) return; e.preventDefault(); const here = pos(e); let list = [];
      try { list = e.getCoalescedEvents ? e.getCoalescedEvents().map(pos) : []; } catch (_) {}
      // Zwischenpunkte nur nehmen, wenn sie wirklich zu diesem Ereignis gehören (manche Browser liefern leere oder falsche Listen)
      if (list.length && list.every(okP) && dist(list[list.length - 1], here) < 6) list.forEach(add);
      add(here); this.soon();
    });
    const up = e => {
      const g = this.ghost; if (g && g.id === e.pointerId) { this.ghost = null; // Ein klarer Strich ohne Stift in der Nähe: Es wird wieder mit dem Finger geschrieben.
        if (!this.cur && len(g.p) > 50 && performance.now() - penAt > 3000) { setPen(false); if (start(g.p[0], false, -1)) { this.cur = g.p; end(); } } return; }
      if (!this.cur || e.pointerId !== this.pid) return; if (e.type === 'pointercancel' && this.cur.length < 4) { this.cur = null; return this.draw(); } if (e.type === 'pointerup') add(pos(e)); end();
    };
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    const mine = l => { const a = this.cur[this.cur.length - 1]; return [...l].filter(t => !this.penCur || !t.touchType || t.touchType === 'stylus').map(t => pos(t)).filter(p => okP(p) && (l.length === 1 || dist(p, a) < 120)).sort((p, q) => dist(p, a) - dist(q, a))[0]; };
    c.addEventListener('touchstart', e => { if (e.cancelable) e.preventDefault(); const t = e.changedTouches[0]; if (this.cur || this.ghost || !t || performance.now() - lastDownAt < 300) return; const pen = t.touchType === 'stylus'; if (penOn && !pen) return; if (pen) setPen(true); start(pos(t), pen, 't'); }, { passive: false });
    c.addEventListener('touchmove', e => { if (e.cancelable) e.preventDefault(); if (!this.cur) return; const p = mine(e.changedTouches); if (p) { add(p); this.soon(); } }, { passive: false });
    c.addEventListener('touchend', () => { if (this.cur && this.pid === 't') end(); }); c.addEventListener('touchcancel', () => { if (this.cur && this.pid === 't') end(); });
  }
  tag() { let t = this.host.querySelector('.pad-pen'); if (!penOn) { if (t) t.remove(); return; } if (t) return; t = document.createElement('button'); t.className = 'pad-pen'; t.type = 'button'; t.textContent = 'Stift · Hand frei'; t.title = 'Antippen, um wieder mit dem Finger zu schreiben'; t.setAttribute('aria-label', 'Stift-Modus. Antippen, um wieder mit dem Finger zu schreiben'); t.onclick = () => setPen(false); this.host.appendChild(t); }
  fit() { const ow = this.w, dpr = Math.min(3, window.devicePixelRatio || 1); this.w = Math.max(120, this.host.clientWidth); this.h = Math.round(this.w * this.ratio); this.cv.width = this.w * dpr; this.cv.height = this.h * dpr; this.cv.style.height = this.h + 'px'; this.x.setTransform(dpr, 0, 0, dpr, 0, 0); if (ow) this.strokes = this.strokes.map(s => s.map(p => [p[0] * this.w / ow, p[1] * this.w / ow])); this.draw(); }
  clear() { this.strokes = []; this.cur = null; this.draw(); }
  undo() { this.strokes.pop(); this.draw(); }
  ink(p, color = '#67e8f9', scale = 1) { // Rohrfeder: schräge breite Spitze
    const x = this.x, W = Math.max(5, Math.min(this.w, this.h * 1.6) * .024) * scale;
    x.save(); x.strokeStyle = x.fillStyle = color; x.lineCap = x.lineJoin = 'round';
    if (p.length < 2 || len(p) < 3) { x.beginPath(); x.arc(p[0][0], p[0][1], W * .8, 0, 7); x.fill(); x.restore(); return; }
    if (S.settings.nib === false) { x.lineWidth = W; x.beginPath(); p.forEach((q, i) => i ? x.lineTo(...q) : x.moveTo(...q)); x.stroke(); x.restore(); return; }
    const nx = W * .42, ny = W * .42; x.lineWidth = W * .42; // Federkante unter 45°
    for (let i = 1; i < p.length; i++) { const [a, b] = p[i - 1], [c, d] = p[i]; x.beginPath(); x.moveTo(a - nx, b - ny); x.lineTo(a + nx, b + ny); x.lineTo(c + nx, d + ny); x.lineTo(c - nx, d - ny); x.closePath(); x.fill(); x.stroke(); }
    x.restore();
  }
  soon() { this.raf ||= requestAnimationFrame(() => { this.raf = 0; this.draw(); }); } // höchstens einmal je Bild zeichnen
  draw() { const x = this.x; if (!this.w) return; x.clearRect(0, 0, this.w, this.h); this.under && this.under(x, this); for (const s of this.strokes) this.ink(s, this.color); if (this.cur) this.ink(this.cur, '#a5f3fc'); this.over && this.over(x, this); }
}

const rule = (x, y, w, c, dash) => { x.save(); x.strokeStyle = c; x.lineWidth = 1; if (dash) x.setLineDash(dash); x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); x.restore(); };

// Ein Zeichen: zeigen → nachziehen → aus dem Kopf. done({ ok, tries, tip, other })
export function signPad(host, z, phase, { onDone, onSwitch, onMsg = () => {}, pool } = {}) {
  const T = strokesOf(z), F = frame(z); let step = 0, tries = 0, anim = null, prog = 0, flash = 0, dead = false, miss = 0, wrong = null;
  const pad = new Pad(host, { ratio: 1, onStart: () => { if (phase === 'zeigen') return; if (anim && phase !== 'zeigen') { cancelAnimationFrame(anim); anim = null; prog = 0; } }, onStroke: s => phase === 'nachziehen' ? trace(s) : null });
  const k = () => pad.w / F.s, to = p => [(p[0] - F.x) * k(), (p[1] - F.y) * k()], back = p => [p[0] / k() + F.x, p[1] / k() + F.y];
  const line = (x, P, c, w, frac = 1) => { x.save(); x.strokeStyle = x.fillStyle = c; x.lineWidth = w * k(); x.lineCap = x.lineJoin = 'round'; if (P.length < 2) { if (frac > .1) { const q = to(P[0]); x.beginPath(); x.arc(q[0], q[1], w * k() * .85, 0, 7); x.fill(); } x.restore(); return P[0]; }
    const L = len(P) * frac; let a = 0, tip = P[0]; x.beginPath(); x.moveTo(...to(P[0])); for (let i = 1; i < P.length; i++) { const d = dist(P[i], P[i - 1]); if (a + d > L) { const t = (L - a) / (d || 1); tip = [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * t, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * t]; x.lineTo(...to(tip)); break; } a += d; tip = P[i]; x.lineTo(...to(P[i])); } x.stroke(); x.restore(); return tip; };
  const mark = (x, P, n) => { const q = to(P[0]); x.save(); x.fillStyle = '#a78bfa'; x.beginPath(); x.arc(q[0], q[1], 11, 0, 7); x.fill(); x.fillStyle = '#020617'; x.font = '700 13px "Share Tech Mono",monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(n, q[0], q[1] + .5);
    if (P.length > 1) { const e = P[P.length - 1], p2 = resample(P, 24), b = p2[Math.max(0, p2.length - 2)], a = Math.atan2(e[1] - b[1], e[0] - b[0]), t = to(e); x.translate(...t); x.rotate(a); x.fillStyle = '#a78bfa'; x.beginPath(); x.moveTo(9, 0); x.lineTo(-6, -7); x.lineTo(-6, 7); x.fill(); } x.restore(); };
  pad.color = '#67e8f9';
  pad.under = x => {
    rule(x, to([0, 177])[1], pad.w, 'rgba(167,139,250,.28)', [4, 6]); rule(x, to([0, 360])[1], pad.w, 'rgba(148,163,184,.16)', [2, 8]);
    if (phase === 'kopf' && !pad.reveal) return;
    T.forEach((P, i) => line(x, P, phase === 'kopf' ? 'rgba(167,139,250,.5)' : 'rgba(148,163,184,.2)', 24));
    if (phase === 'kopf') return;
    if (wrong) pad.ink(wrong, 'rgba(251,113,133,.8)');
    for (let i = 0; i < step; i++) line(x, T[i], '#67e8f9', 22);
    if (step < T.length) { if (phase === 'nachziehen') line(x, T[step], flash ? 'rgba(251,113,133,.45)' : 'rgba(167,139,250,.3)', 24); if (anim) { const tip = line(x, T[step], phase === 'zeigen' ? '#67e8f9' : 'rgba(167,139,250,.85)', 22, prog); const q = to(tip); x.save(); x.fillStyle = '#fff'; x.shadowColor = '#22d3ee'; x.shadowBlur = 16; x.beginPath(); x.arc(q[0], q[1], 7, 0, 7); x.fill(); x.restore(); } mark(x, T[step], step + 1); }
  };
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function show(all, then) { cancelAnimationFrame(anim); let t0 = null; const dur = () => still ? 60 : 260 + len(T[step]) * 2.4; const f = t => { if (dead || !host.isConnected) return; t0 ??= t; prog = Math.min(1, (t - t0) / dur()); anim = requestAnimationFrame(f); pad.draw(); if (prog >= 1) { if (all) step++; if (all && step < T.length) { t0 = t + 160; prog = 0; } else { cancelAnimationFrame(anim); anim = null; prog = 0; pad.draw(); then && then(); } } }; anim = requestAnimationFrame(f); }
  // Wer beim Zuschauen schon losschreibt, ist sofort beim Nachziehen
  pad.onLocked = () => { if (phase !== 'zeigen') return false; cancelAnimationFrame(anim); anim = null; prog = 0; step = 0; phase = 'nachziehen'; pad.locked = false; onSwitch && onSwitch(); return true; };
  function trace(s) {
    pad.strokes = []; const P = T[step], U = s.map(back); let why = '';
    if (P.length < 2 || len(P) < 30) { if (dist(U[0], P[0]) > 85) why = 'Der Punkt sitzt woanders.'; }
    else { const a = bySteps(P, 24), b = bySteps(U, 24), m = q => q.reduce((n, p, i) => n + dist(p, a[i]), 0) / 24; const d = m(b), r = m(b.slice().reverse()); const shape = near(resample(P, 10), resample(U, 6), 42) * .5 + near(resample(U, 6), resample(P, 10), 42) * .5; const n = joined(U); if (n > 1) return good(n);
      if (!(d < 62 && r > d * .8 || shape > .85 && d < 90 || miss >= 2 && shape > .72 && d < r)) why = r < 60 && r < d ? 'Andere Richtung! Beginne beim violetten Punkt.' : dist(b[0], a[0]) > 95 ? 'Beginne beim violetten Punkt.' : 'Bleib näher auf der Spur.'; }
    if (why) { tries++; miss++; flash = 1; wrong = s; pad.draw(); onMsg(why, false); setTimeout(() => { flash = 0; wrong = null; if (host.isConnected) pad.draw(); }, 650); if (miss >= 2) show(false); return; }
    good(1);
  }
  // mehrere Striche in einem Zug geschrieben? Das ist erlaubt.
  function joined(U) { let best = 0; const u = resample(U, 8); for (let n = 2; step + n <= T.length; n++) { const X = T.slice(step, step + n); if (X.every(P => near(resample(P, 8), u, 36) > .85) && near(u, X.flatMap(P => resample(P, 8)), 36) > .85) best = n; } return best; }
  function good(n) {
    miss = 0; step += n; onMsg(step < T.length ? `Strich ${step} von ${T.length} sitzt.` : 'Geschafft!', true); pad.draw(); if (step >= T.length) { pad.locked = true; onDone && onDone({ ok: true, tries }); }
  }
  if (phase === 'zeigen') { pad.locked = true; loadFonts(); show(true, () => onDone && onDone({ ok: true, tries: 0, shown: true })); }
  else pad.draw();
  return { pad, replay() { step = 0; pad.strokes = []; show(true, () => {}); }, hint() { if (phase === 'nachziehen' && step < T.length) show(false); else if (phase === 'kopf') { pad.reveal = true; pad.draw(); setTimeout(() => { pad.reveal = false; pad.draw(); }, 1400); } },
    check() { if (!pad.strokes.length) return null; const r = judgeSign(z, pad.strokes, pool); return r; }, solve() { pad.locked = true; pad.reveal = true; pad.draw(); }, clear: () => pad.clear(), undo: () => pad.undo(), kill() { dead = true; } };
}

// Ein Wort oder Häppchen: Vorlage hell unterlegt oder ohne
export function wordPad(host, deva, { guide = true } = {}) {
  const n = [...deva.replace(/[\u093e-\u094d\u0902\u0903\u0901]/g, '')].length;
  const pad = new Pad(host, { ratio: n <= 2 ? .66 : n <= 3 ? .56 : .5 }); pad.color = '#67e8f9'; let on = guide, solved = false;
  const layout = () => { const t = wordPts(deva), m = 26, s = Math.min((pad.w - m * 2) / t.w, (pad.h - m * 2) / t.h); return { t, s, x: (pad.w - t.w * s) / 2, y: (pad.h - t.h * s) / 2 }; };
  pad.under = x => { if (!on && !solved) { rule(x, pad.h * .34, pad.w, 'rgba(167,139,250,.28)', [4, 6]); return; } const l = layout(), r = 1.5 * l.s; x.fillStyle = solved ? 'rgba(167,139,250,.55)' : 'rgba(148,163,184,.34)'; for (const [a, b] of l.t.P) { x.beginPath(); x.arc(l.x + a * l.s, l.y + b * l.s, r, 0, 7); x.fill(); } };
  loadFonts().then(() => { RC.delete(deva); if (host.isConnected) pad.draw(); });
  return { pad, guide(v) { on = v ?? !on; pad.draw(); return on; }, check(rivals) { return pad.strokes.length ? judgeWord(deva, pad.strokes, rivals) : null; }, solve() { solved = true; pad.locked = true; pad.draw(); }, clear: () => pad.clear(), undo: () => pad.undo(), kill() {} };
}
export { toDeva };
