// Kleine Zeichenmaschinen: jede baut aus einer Regel eine ganze Familie von Formen.
import { r1, PI, weg, P, G, VOLL, C, ton, flaeche, kreuzungen, rundum } from './zeichner.js';

export const grad = PI / 180, sin = Math.sin, cos = Math.cos;
export const um = (x, y, r, w) => [x + r * cos(w * grad), y + r * sin(w * grad)];
export const reihe = (n, f) => Array.from({ length: n }, (_, i) => f(i));
export const viele = (n, f) => reihe(n, f).join('');
export const vieleck = (n, r, w = -90, x = 200, y = 150) => reihe(n, i => um(x, y, r, w + i * 360 / n));
export const zufall = (s = 7) => () => (s = s * 16807 % 2147483647) / 2147483647;
export const voll = (ps, o = 1) => `<path d="${weg(ps, 1)}" ${VOLL} fill-opacity="${o}" stroke="none"/>`;
export const linie = (ps, w = 2, x) => P(weg(ps), w, x);
export const form = (ps, w = 2, x) => P(weg(ps, 1), w, x);
export const farbig = (ps, w, f) => `<path d="${weg(ps)}" stroke-width="${w}" style="stroke:${f}"/>`;
export const setz = (s, x = 200, y = 150, w = 0, g = 1, sp = 1) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)}) scale(${g * sp} ${g}) translate(-200 -150)">${s}</g>`;

// ---------- Kamera und Bildschirm: jedes Bild enthält Kopien seiner selbst ----------
// kopien: [dx, dy, Drehung, Größe, gespiegelt]. gen(e) zeichnet nur die Runde e.
export const rueck = (motiv, kopien) => {
  const gen = e => e ? kopien.map(([x, y, w, g, sp]) => setz(gen(e - 1), 200 + x, 150 + y, w, g, sp ? -1 : 1)).join('') : motiv;
  return { gen, alle: (n, ab = 0) => reihe(n - ab, i => gen(i + ab)).join('') };
};
export const SCHIRM = '<rect x="70" y="50" width="260" height="200" rx="8" stroke-width="5"/><rect x="82" y="62" width="236" height="176" rx="3" stroke-width="1.500"/>';

// ---------- Schildkröte: Regeln ersetzen Buchstaben, Buchstaben werden Striche ----------
export function schildkroete(axiom, regeln, n, winkel, start = 0) {
  let s = axiom; for (let i = 0; i < n; i++) s = [...s].map(c => regeln[c] ?? c).join('');
  let x = 0, y = 0, w = start; const ps = [[0, 0]];
  for (const c of s) if (/[A-FM]/.test(c)) { x += cos(w * grad); y += sin(w * grad); ps.push([x, y]); } else if (c === '+') w += winkel; else if (c === '-') w -= winkel;
  return ps;
}
export const passe = (ps, x = 50, y = 28, b = 300, h = 244) => { // in ein Feld einpassen
  const X = ps.map(p => p[0]), Y = ps.map(p => p[1]), x0 = Math.min(...X), y0 = Math.min(...Y), bx = Math.max(...X) - x0, by = Math.max(...Y) - y0, g = Math.min(b / (bx || 1), h / (by || 1));
  return ps.map(p => [x + (b - bx * g) / 2 + (p[0] - x0) * g, y + (h - by * g) / 2 + (p[1] - y0) * g]);
};

// ---------- Bäume ----------
export function baum(aeste, tiefe, { x = 200, y = 276, l = 74, w = -90, dick = 7 } = {}) { // aeste: [Winkel, Länge, ab wo]
  const eb = reihe(tiefe, () => []);
  (function geh(x, y, w, l, e) {
    if (e >= tiefe) return; const [a, b] = um(x, y, l, w); eb[e].push([[x, y], [a, b]]);
    for (const [dw, g, t = 1] of aeste) geh(x + (a - x) * t, y + (b - y) * t, w + dw, l * g, e + 1);
  })(x, y, w, l, 0);
  return eb.map((s, e) => P(s.map(q => weg(q)).join(''), Math.max(1.2, dick * .68 ** e), 'stroke-linecap="round"'));
}
export function pythagoras(winkel, tiefe, seite = 62, x = 169, y = 280) {
  const eb = reihe(tiefe, () => []);
  (function geh(a, b, e) {
    if (e >= tiefe) return; const dx = b[0] - a[0], dy = b[1] - a[1], d = [a[0] + dy, a[1] - dx], c = [b[0] + dy, b[1] - dx]; eb[e].push([a, b, c, d]);
    const l = cos(winkel * grad), w = winkel * grad, s = [d[0] + l * (dx * cos(w) + dy * sin(w)), d[1] + l * (-dx * sin(w) + dy * cos(w))];
    geh(d, s, e + 1); geh(s, c, e + 1);
  })([x, y], [x + seite, y], 0);
  return eb.map((q, e) => q.map(p => flaeche(p, e % 2 ? .3 : 0, Math.max(1, 2.4 - e * .2))).join(''));
}

// ---------- Kurven ----------
export const kurve = (n, f) => rundum(n, f);
export const offen = ps => { ps.offen = true; return ps; };
export const weben = k => { // abwechselnd oben und unten, für jede geschlossene Linie
  const x = kreuzungen([k]), gang = x.flatMap((c, n) => [[c.oben.i, n], [c.unten.i, n]]).sort((a, b) => a[0] - b[0]);
  gang.forEach(([i], j) => { k[i][2] = j % 2 ? 1 : -1; }); return k;
};
export const knoten = (p, q, R = 82, a = 36, n = 90 * p) => reihe(n, i => { const t = i / n * 2 * PI * p, r = R + a * cos(q / p * t); return [200 + r * sin(t), 150 - r * cos(t), sin(q / p * t)]; });
export const wand = (f, u, v) => [...reihe(v.length, j => linie(u.map(a => f(a, v[j])), 1.5)), ...reihe(u.length, i => linie(v.map(b => f(u[i], b)), 1.5))].join('');
export const von = (a, b, n) => reihe(n + 1, i => a + (b - a) * i / n);

// ---------- Uhr und Zahnrad ----------
export const uhr = (x, y, r, h, m) => C(x, y, r, 3) + viele(12, i => linie([um(x, y, r * .86, i * 30), um(x, y, r * (i % 3 ? .93 : .74), i * 30)], i % 3 ? 1.4 : 2.4)) + linie([[x, y], um(x, y, r * .5, h * 30 - 90)], 4, 'stroke-linecap="round"') + linie([[x, y], um(x, y, r * .7, m * 6 - 90)], 2.2, 'stroke-linecap="round"') + C(x, y, r * .06, 2, VOLL);
export const rad = (x, y, z, w = 0, m = 5.2) => { const r = z * m / 2; return form(reihe(z * 4, i => um(x, y, i % 4 < 2 ? r + m * .8 : r - m * .9, w + (i + (i % 4 === 1 ? -.25 : i % 4 === 2 ? .25 : 0)) * 90 / z)), 2, G) + C(x, y, r * .6, 1.6) + C(x, y, r * .16, 2, VOLL) + viele(5, i => linie([um(x, y, r * .16, w + i * 72), um(x, y, r * .6, w + i * 72)], 2)); };
export { ton };
