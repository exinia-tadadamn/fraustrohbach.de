// Zeichenhelfer für das Formenlabor (viewBox 0 0 400 300). Farben von außen: currentColor und --g (Grund).
const r1 = v => Math.round(v * 10) / 10, PI = Math.PI;
const pt = p => `${r1(p[0])} ${r1(p[1])}`;
const weg = (ps, zu) => 'M' + ps.map(pt).join('L') + (zu ? 'Z' : '');
const P = (d, w = 2, x = '') => `<path d="${d}" stroke-width="${w}" ${x}/>`;
const G = 'style="fill:var(--g)"', VOLL = 'fill="currentColor"', STR = 'stroke-dasharray="5 6"';
const C = (x, y, r, w = 2, a = '') => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" stroke-width="${w}" ${a}/>`;
const zart = s => `<g opacity=".38">${s}</g>`;
const ton = (ps, o) => `<path d="${weg(ps, 1)}" ${VOLL} fill-opacity="${o}" stroke-width="2"/>`;
const flaeche = (ps, o = 0, w = 2) => `<path d="${weg(ps, 1)}" stroke-width="${w}" ${G}/>` + (o ? `<path d="${weg(ps, 1)}" ${VOLL} fill-opacity="${o}" stroke="none"/>` : '');
const sterne = q => q.map(([x, y, r = 5]) => `<path d="M${x} ${y - r}l${r * .28} ${r * .72}l${r * .72} ${r * .28}l${-r * .72} ${r * .28}l${-r * .28} ${r * .72}l${-r * .28} ${-r * .72}l${-r * .72} ${-r * .28}l${r * .72} ${-r * .28}z" ${VOLL} stroke="none"/>`).join('');
const schiff = (x, y, s = 1, w = 0) => `<g transform="translate(${x} ${y}) rotate(${w}) scale(${s})"><path d="M-26 0Q-10 -13 20 -5L28 0L20 5Q-10 13 -26 0Z" stroke-width="2" ${G}/><path d="M-12 -8L-26 -20L-22 -3M-12 8L-26 20L-22 3" stroke-width="2"/><circle cx="8" cy="0" r="3.500" ${VOLL}/></g>`;

// ---------- Bänder, die sich über- und unterkreuzen ----------
// kurven: geschlossene Punktlisten [x, y, z]. Die größere z liegt oben.
function kreuzungen(kurven) {
  const st = kurven.flatMap((k, n) => k.map((p, i) => ({ n, i, a: p, b: k[(i + 1) % k.length] })).slice(0, k.offen ? -1 : undefined)), aus = [];
  for (let u = 0; u < st.length; u++) for (let v = u + 1; v < st.length; v++) {
    const { a, b, n, i } = st[u], q = st[v], l = kurven[n].length;
    if (n === q.n && (Math.abs(i - q.i) < 3 || Math.abs(i - q.i) > l - 3)) continue;
    const dx = b[0] - a[0], dy = b[1] - a[1], ex = q.b[0] - q.a[0], ey = q.b[1] - q.a[1], d = dx * ey - dy * ex; if (!d) continue;
    const s = ((q.a[0] - a[0]) * ey - (q.a[1] - a[1]) * ex) / d, t = ((q.a[0] - a[0]) * dy - (q.a[1] - a[1]) * dx) / d;
    if (s < 0 || s >= 1 || t < 0 || t >= 1) continue;
    const oben = a[2] >= q.a[2] ? st[u] : q, unten = oben === q ? st[u] : q;
    aus.push({ x: a[0] + s * dx, y: a[1] + s * dy, oben, unten });
  }
  return aus;
}
const stueck = (k, i, weit) => { // Teilstück um Punkt i, nach beiden Seiten so lang wie weit
  const n = k.length, geh = r => { const q = []; let s = 0, j = i; while (s < weit && !(k.offen && (j + r < 0 || j + r >= n))) { const a = k[(j + n * 9) % n], b = k[(j + r + n * 9) % n]; s += Math.hypot(a[0] - b[0], a[1] - b[1]); j += r; q.push(b); } return q; };
  return [...geh(-1).reverse(), k[i], ...geh(1)];
};
function baender(kurven, w, { schatten = false, farben = null } = {}) {
  const ks = kreuzungen(kurven), farbe = (n, o = '') => farben ? `<path d="${o}" stroke-width="${w - 4}" style="stroke:${farben[n % farben.length]}"/>` : '';
  const band = d => P(d, w) + `<path d="${d}" stroke-width="${w - 4}" style="stroke:var(--g)"/>`;
  let s = kurven.map((k, n) => band(weg(k, !k.offen)) + farbe(n, weg(k, !k.offen))).join('');
  if (schatten) s += ks.map(k => `<path d="${weg(stueck(kurven[k.unten.n], k.unten.i, w * (schatten === true ? 1.15 : schatten)))}" stroke-width="${w - 4}" stroke-opacity=".45"/>`).join('');
  return s + ks.map(k => { const q = stueck(kurven[k.oben.n], k.oben.i, w * .95), d = weg(q), m = weg(stueck(kurven[k.oben.n], k.oben.i, w * .8)); return `<path d="${m}" stroke-width="${w + 8}" style="stroke:var(--g)"/>` + band(d) + farbe(k.oben.n, d); }).join('');
}
const rundum = (n, f) => Array.from({ length: n }, (_, i) => f(i * 2 * PI / n));

export { r1, PI, weg, P, G, VOLL, STR, C, zart, ton, flaeche, sterne, schiff, kreuzungen, stueck, baender, rundum };
