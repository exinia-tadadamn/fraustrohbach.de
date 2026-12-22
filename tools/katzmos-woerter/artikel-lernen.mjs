// Schritt 2 der Artikeldaten: zählt in Millionen Sätzen, welche Hauptwörter mit und ohne Artikel stehen.
// Aufruf: node artikel-lernen.mjs <ordner mit formen.tsv, tatoeba.txt, beispiele.txt> <ziel/artikel-de.txt>
import { readFileSync, writeFileSync } from 'node:fs';
import { Woerter, zerlegen, gruppen, fehltStelle, BEGLEITER } from '../../fraustrohbach.de/schreibcafe/js/artikel.js';
const [, , Q, ZIEL] = process.argv, F = new Map();
for (const z of readFileSync(`${Q}/formen.tsv`, 'utf8').split('\n')) { const [f, x, a] = z.split('\t'); if (f) F.set(f, { x: parseInt(x, 16), a: a || '' }); }
// Jeder 20. Satz bleibt zum Messen außen vor (artikel-messen.mjs)
const saetze = ['tatoeba.txt', 'beispiele.txt'].flatMap(n => readFileSync(`${Q}/${n}`, 'utf8').split('\n').filter((_, i) => i % 20));
const T0 = saetze.map(zerlegen), klein = new Map(), eig = new Map();
// Großgeschriebene Wörter mitten im Satz, die nicht in der Liste stehen: Orte und Namen
for (const T of T0) for (let i = 1; i < T.length; i++) { const x = T[i]; if (!x.wort || x.satz) continue; if (/^\p{Lu}/u.test(x.t)) { if (!F.has(x.t)) eig.set(x.t, (eig.get(x.t) || 0) + 1); } else klein.set(x.k, 1); }
const orte = new Set([...F].filter(([, v]) => v.a.includes('o')).map(x => x[0]));
for (const [w, n] of eig) if (n >= 25 && w.length > 2 && w !== w.toUpperCase() && !klein.has(w.toLowerCase())) F.set(w, { x: 0, a: 'n' });
const W = new Woerter([...F].map(([f, v]) => `${f} ${v.x.toString(16)}`).join('\n'));
const Z = new Map(), z = f => Z.get(f) || (Z.set(f, { mit: 0, bar: 0, vbar: 0, vmit: 0, g: [0, 0, 0, 0], paar: new Map(), adj: 0 }), Z.get(f));
for (const T of T0) for (const { i, n, d, v, adj, j } of gruppen(T, W)) {
  const s = z(n.kopf || T[i].t);
  if (d >= 0) {
    if (!(d > 0 && T[d - 1].t === ',')) { if (adj) s.adj++; else { v ? s.vmit++ : s.mit++; } const m = BEGLEITER.get(T[d].k); if (m && !v) for (let g = 0; g < 4; g++) if ((m & n.x) >> 4 * g & 15 && !((m & n.x) & ~(15 << 4 * g))) s.g[g]++; }
  } else if (fehltStelle(T, i, j, v)) { if (v) { s.vbar++; s.paar.set(v, (s.paar.get(v) || 0) + 1); } else s.bar++; }
}
const paare = new Map(), out = []; let f = 0, o = 0;
for (const [w, v] of F) {
  let { x, a } = v; const s = Z.get(w) || z(w), m = s.mit + s.vmit, b = s.bar + s.vbar, gs = s.g[0] + s.g[1] + s.g[2];
  // Seltene Zweitgeschlechter streichen, wenn die Sätze eindeutig sind
  if (gs >= 40) for (let g = 0; g < 3; g++) if (s.g[g] / gs < .01) x &= ~(15 << 4 * g);
  let marke = a.includes('e') && (m < 40 || !(x & 0xfff)) ? 'e' : '';
  if (a.includes('j')) marke += 'j';
  if (a === 'n') { if (m / (m + b || 1) < .05 && m + b >= 15) out.push(`${w} 0 o`), o++; continue; }
  const einzahl = x & 0xddd, mehr = x & 0xd000;
  if (a.includes('o') || (m + b >= 60 && (s.mit + s.vmit) / (m + b) < .015)) { if (einzahl && !mehr && b >= 5 && m / (m + b) < .06) { marke += 'o'; o++; } }
  else if (einzahl && !mehr && s.mit + s.bar >= 12 && s.bar / (s.mit + s.bar) < .055) {
    marke += 'f'; f++;
    for (const [v2, n] of s.paar) if (n >= 2 || s.vmit < 15) { paare.has(v2) || paare.set(v2, []); paare.get(v2).push(w); }
  }
  out.push([w, x.toString(16), marke].join(' ').trim());
}
writeFileSync(ZIEL, out.sort().join('\n') + '\n\n' + [...paare].map(([v, l]) => [v, ...l].join(' ')).join('\n') + '\n');
for (const w of (process.env.BLICK || '').split(' ')) if (w) console.log(w, JSON.stringify(Z.get(w)), [...(Z.get(w)?.paar || [])].join(' '));
console.log('Formen', out.length, 'Artikel nötig', f, 'ohne Artikel', o);
