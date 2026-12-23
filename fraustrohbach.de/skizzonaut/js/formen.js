// Formenlabor: Knoten, unmögliche Körper und Kacheln. Alles ist hier selbst konstruiert (viewBox 0 0 400 300).
// Escher kommt nur als Prinzip vor, zerlegt in Bausteine. Seine Bilder sind geschützt und werden nicht nachgezeichnet.
// s: Schritte als [Text, bisherige Linien, neue Linien]. Farben kommen von außen: currentColor und --g (Grund).
import { katze } from './figuren.js';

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
  const st = kurven.flatMap((k, n) => k.map((p, i) => ({ n, i, a: p, b: k[(i + 1) % k.length] }))), aus = [];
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
  const n = k.length, geh = r => { const q = []; let s = 0, j = i; while (s < weit) { const a = k[(j + n * 9) % n], b = k[(j + r + n * 9) % n]; s += Math.hypot(a[0] - b[0], a[1] - b[1]); j += r; q.push(b); } return q; };
  return [...geh(-1).reverse(), k[i], ...geh(1)];
};
function baender(kurven, w, { schatten = false, farben = null } = {}) {
  const ks = kreuzungen(kurven), farbe = (n, o = '') => farben ? `<path d="${o}" stroke-width="${w - 4}" style="stroke:${farben[n % farben.length]}"/>` : '';
  const band = d => P(d, w) + `<path d="${d}" stroke-width="${w - 4}" style="stroke:var(--g)"/>`;
  let s = kurven.map((k, n) => band(weg(k, 1)) + farbe(n, weg(k, 1))).join('');
  if (schatten) s += ks.map(k => `<path d="${weg(stueck(kurven[k.unten.n], k.unten.i, w * 1.15))}" stroke-width="${w - 4}" stroke-opacity=".45"/>`).join('');
  return s + ks.map(k => { const q = stueck(kurven[k.oben.n], k.oben.i, w * .95), d = weg(q), m = weg(stueck(kurven[k.oben.n], k.oben.i, w * .8)); return `<path d="${m}" stroke-width="${w + 8}" style="stroke:var(--g)"/>` + band(d) + farbe(k.oben.n, d); }).join('');
}
const marken = kurven => kreuzungen(kurven).map(k => C(k.x, k.y, 17, 2.5)).join('');
const faden = kurven => kurven.map(k => P(weg(k, 1), 3)).join('');
const rundum = (n, f) => Array.from({ length: n }, (_, i) => f(i * 2 * PI / n));
const klee = rundum(210, t => [200 + 42 * (Math.sin(t) + 2 * Math.sin(2 * t)), 124 - 42 * (Math.cos(t) - 2 * Math.cos(2 * t)), -Math.sin(3 * t)]);
const stern5 = rundum(260, u => { const t = u * 2, r = 82 + 40 * Math.cos(2.5 * t); return [200 + r * Math.sin(t), 152 - r * Math.cos(t), Math.sin(2.5 * t)]; });
// Drei Ringe: A liegt über B, B über C, C über A. Keine zwei hängen zusammen, alle drei schon.
const RM = [[200, 112], [242, 184], [158, 184]];
const ringe = RM.map(([x, y]) => rundum(110, t => [x + 74 * Math.cos(t), y + 74 * Math.sin(t), 0]));
ringe.forEach((k, n) => k.forEach(p => { const m = RM[(n + 1) % 3], o = RM[(n + 2) % 3], zu = q => Math.abs(Math.hypot(p[0] - q[0], p[1] - q[1]) - 74); p[2] = zu(m) < zu(o) ? 1 : -1; }));

const kreuzTeil = `${P('M20 72L100 18', 18)}<path d="M20 72L100 18" stroke-width="14" style="stroke:var(--g)"/><path d="M34 27L86 63" stroke-width="27" style="stroke:var(--g)"/>${P('M20 18L100 72', 18)}<path d="M20 18L100 72" stroke-width="14" style="stroke:var(--g)"/>`;
const bandTeil = `${P('M12 58Q40 12 64 46T112 34', 18)}<path d="M12 58Q40 12 64 46T112 34" stroke-width="14" style="stroke:var(--g)"/>${P('M12 58Q40 12 64 46T112 34', 1.4, STR)}`;

// ---------- Dreibalken ----------
const linienpunkt = (a, da, b, db) => { // Schnittpunkt zweier Linien aus drei Richtungen
  const n = k => [Math.cos(PI / 2 + k * 2 * PI / 3), Math.sin(PI / 2 + k * 2 * PI / 3)], [ax, ay] = n(a), [bx, by] = n(b), d = ax * by - ay * bx;
  return [200 + (da * by - db * ay) / d, 176 + (ax * db - bx * da) / d];
};
const D1 = 24, D2 = 48, D3 = 72;
const winkel = k => { const a = k, b = (k + 1) % 3, c = (k + 2) % 3; return [linienpunkt(a, D3, c, D2), linienpunkt(a, D3, b, D2), linienpunkt(b, D2, c, D1), linienpunkt(b, D1, c, D1), linienpunkt(a, D2, b, D1), linienpunkt(a, D2, c, D3)]; };
const dreieck = d => weg([0, 1, 2].map(k => linienpunkt(k, d, (k + 1) % 3, d)), 1);

// ---------- Würfelgestell ----------
const VF = [[96, 104], [242, 104], [242, 250], [96, 250]], VH = VF.map(([x, y]) => [x + 72, y - 56]);
const balken = (ps, zu, w = 17) => P(weg(ps, zu), w, 'stroke-linejoin="miter" stroke-linecap="square"') + `<path d="${weg(ps, zu)}" stroke-width="${w - 4}" stroke-linejoin="miter" stroke-linecap="square" style="stroke:var(--g)"/>`;
const ueber = (a, b, w = 17) => `<path d="${weg([a, b])}" stroke-width="${w + 7}" style="stroke:var(--g)"/>` + P(weg([a, b]), w) + `<path d="${weg([a, b])}" stroke-width="${w - 4}" style="stroke:var(--g)"/>`;
const streben = VF.map((p, i) => P(weg([p, VH[i]]), 17) + `<path d="${weg([p, VH[i]])}" stroke-width="13" style="stroke:var(--g)"/>`).join('');
const gestell = balken(VH, 1) + streben + balken(VF, 1);

// ---------- Endlose Treppe ----------
const TS = 37, TH = TS / 7;
const TWEG = (() => { const q = []; let x = 0, y = 0; for (const [n, dx, dy] of [[5, 1, 0], [4, 0, 1], [3, -1, 0], [2, 0, -1]]) for (let i = 0; i < n; i++) { q.push([x, y]); x += dx; y += dy; } return q; })();
const tp = (x, y, i) => [182 + (x - y) * TS * .866, 70 + (x + y) * TS * .5 - i * TH];
const oben = ([x, y], i) => [tp(x, y, i), tp(x + 1, y, i), tp(x + 1, y + 1, i), tp(x, y + 1, i)];
const block = (t, i, tief = 44) => { const [, b, c, d] = oben(t, i), r = p => [p[0], p[1] + tief]; return flaeche([d, c, r(c), r(d)], .42) + flaeche([c, b, r(b), r(c)], .16) + flaeche(oben(t, i)); };
const treppe = (teil, tief) => TWEG.map((t, i) => [t, i]).filter(([, i]) => teil(i)).sort((a, b) => a[0][0] + a[0][1] - b[0][0] - b[0][1]).map(([t, i]) => block(t, i, tief)).join('');
const aufStufe = (i, s = .3) => { const q = oben(TWEG[i], i); return katze(r1((q[0][0] + q[2][0]) / 2), r1((q[0][1] + q[2][1]) / 2 + 5), s); };

// ---------- Drei Schwerkräfte ----------
const SR = 128, ecke = w => [200 + SR * Math.cos(w * PI / 180), 150 + SR * Math.sin(w * PI / 180)];
const bodenP = (u, v, h = 0) => [200 + (u - v) * SR * .866, 150 + (u + v) * SR * .5 - h];
const drehe = (s, w) => `<g transform="rotate(${w} 200 150)">${s}</g>`;
const raute = weg([bodenP(0, 0), bodenP(1, 0), bodenP(1, 1), bodenP(0, 1)], 1);
const fliesen = [.25, .5, .75].map(q => P(weg([bodenP(q, 0), bodenP(q, 1)]) + weg([bodenP(0, q), bodenP(1, q)]), 1)).join('');
const quader = (u, v, b, l, h, z = 0) => { const p = (a, c, k) => bodenP(u + a, v + c, k); return flaeche([p(0, l, z), p(b, l, z), p(b, l, h), p(0, l, h)], .4, 1.6) + flaeche([p(b, 0, z), p(b, l, z), p(b, l, h), p(b, 0, h)], .15, 1.6) + flaeche([p(0, 0, h), p(b, 0, h), p(b, l, h), p(0, l, h)], 0, 1.6); };
const stufen = quader(.08, .46, .14, .4, 30) + quader(.22, .46, .14, .4, 20) + quader(.36, .46, .14, .4, 10);
const KP = bodenP(.84, .64), bewohner = katze(r1(KP[0]), r1(KP[1]), .38);
const dreimal = s => [0, 120, 240].map(w => drehe(s, w)).join('');

// ---------- Katzenkachel ----------
const OK = [[0, 0], [.1, .02], [.17, -.27], [.4, -.05], [.6, -.05], [.83, -.27], [.9, .02], [1, 0]];
const SK = Array.from({ length: 13 }, (_, i) => [Math.sin(i / 12 * 2 * PI) * .1, i / 12]);
const misch = (ps, t) => ps.map(([x, y], i, a) => ps === OK ? [x, y * t] : [x * t, y]);
const kachel = (x, y, g, l = 1, r = l, o = l) => { const m = q => q.map(([a, b]) => [x + a * g, y + b * g]), top = misch(OK, o); return [...m(top), ...m(misch(SK, r).map(([a, b]) => [a + 1, b])), ...m(top.map(([a, b]) => [a, b + 1])).reverse(), ...m(misch(SK, l)).reverse()]; };
const gesicht = (x, y, g, hell) => { const f = hell ? 'style="fill:var(--g);stroke:none"' : `${VOLL} stroke="none"`, s = hell ? 'style="stroke:var(--g)"' : ''; return `<g><ellipse cx="${r1(x + g * .33)}" cy="${r1(y + g * .34)}" rx="${r1(g * .075)}" ry="${r1(g * .1)}" ${f}/><ellipse cx="${r1(x + g * .67)}" cy="${r1(y + g * .34)}" rx="${r1(g * .075)}" ry="${r1(g * .1)}" ${f}/><path d="M${r1(x + g * .45)} ${r1(y + g * .5)}h${r1(g * .1)}l${r1(-g * .05)} ${r1(g * .06)}z" ${f}/><path d="M${r1(x + g * .22)} ${r1(y + g * .53)}h${r1(-g * .13)}M${r1(x + g * .78)} ${r1(y + g * .53)}h${r1(g * .13)}" stroke-width="1.5" ${s}/></g>`; };
const feld = (sp, z, x0, y0, g, f) => Array.from({ length: sp * z }, (_, i) => f(x0 + i % sp * g, y0 + Math.floor(i / sp) * g, (i % sp + Math.floor(i / sp)) % 2, i % sp)).join('');
const katzfeld = (x0, y0, sp, z, g, augen) => feld(sp, z, x0, y0, g, (x, y, d) => `<path d="${weg(kachel(x, y, g), 1)}" stroke-width="2" ${d ? VOLL : G}/>`) + (augen ? feld(sp, z, x0, y0, g, (x, y, d) => gesicht(x, y, g, d)) : '');

// ---------- Verwandlung ----------
const VG = 45, stufe = c => Math.max(0, Math.min(1, (c - 1.5) / 4.5));
const wandel = (nur = () => true, augen) => feld(8, 4, 20, 66, VG, (x, y, d, c) => nur(c) ? `<path d="${weg(kachel(x, y, VG, stufe(c), stufe(c + 1), stufe(c + .5)), 1)}" stroke-width="1.6" ${d ? VOLL : G}/>${augen && c > 4 ? gesicht(x, y, VG, d) : ''}` : '');

// ---------- Kreisgrenze ----------
const KR = [0, 62, 97, 116, 126, 131.5], KN = [0, 12, 24, 48, 96], pol = (w, r) => [200 + r * Math.cos(w - PI / 2), 150 + r * Math.sin(w - PI / 2)];
const kringe = (bis = 5) => KR.slice(1, bis + 1).map(r => C(200, 150, r, 1.5)).join('');
const speichen = KN.slice(1).map((n, e) => Array.from({ length: n }, (_, i) => P(weg([pol(i * 2 * PI / n, KR[e + 1]), pol(i * 2 * PI / n, KR[e + 2])]), 1.3)).join('')).join('');
// Ein Katzenkopf, der seine Zelle füllt und mit ihr schrumpft
const kopfRing = (e, voll) => { const n = KN[e], a = KR[e], b = KR[e + 1], w = 2 * PI / n; return Array.from({ length: n }, (_, i) => { const m = i * w, p = (dw, f) => pol(m + w / 2 + dw * w, a + f * (b - a)), k = [[-.36, .12], [-.45, .4], [-.42, .98], [-.17, .72], [.17, .72], [.42, .98], [.45, .4], [.36, .12], [0, .02]].map(([x, y]) => p(x, y)); return `<path d="${weg(k, 1)}" stroke-width="1.3" ${voll ? (i % 2 ? VOLL : G) : ''}/>` + (voll && e < 3 ? [-.18, .18].map(x => { const [cx, cy] = p(x, .46); return `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1((b - a) * .075)}" ${i % 2 ? 'style="fill:var(--g);stroke:none"' : VOLL}/>`; }).join('') : ''); }).join(''); };
const mitte = katze(200, 192, .82);

// ---------- Bild im Bild ----------
const bildEbene = (tiefe, hinten, ab = 0, vorn = () => '') => { let s = ''; for (let e = tiefe - 1; e >= 0; e--) s = `${e >= ab ? hinten(e) : ''}${s ? `<g transform="translate(200 146) rotate(11) scale(.66) translate(-200 -146)">${s}</g>` : ''}${e >= ab ? vorn(e) : ''}`; return s; };
const RAHMEN = `<rect x="62" y="40" width="276" height="212" stroke-width="5" ${G}/><rect x="74" y="52" width="252" height="188" stroke-width="1.6"/>`;

// ---------- Möbiusband ----------
const mob = (u, v) => { const r = 1 + v * .36 * Math.cos(u / 2), x = r * Math.cos(u), y = r * Math.sin(u), z = v * .36 * Math.sin(u / 2); return [200 + 128 * x, 156 + 128 * (y * .5 - z * .87), y * .87 + z * .5]; };
const MN = 72, mu = i => i * 2 * PI / MN + .4;
const mobFlaeche = (raster, fuell) => Array.from({ length: MN }, (_, i) => { const a = mu(i), b = mu(i + 1.06), q = [mob(a, -1), mob(b, -1), mob(b, 1), mob(a, 1)]; return { t: (q[0][2] + q[2][2]) / 2, s: `<path d="${weg(q, 1)}" stroke-width=".8" style="fill:var(--g);stroke:var(--g)"/>${fuell && i % 6 < 3 ? `<path d="${weg(q, 1)}" ${VOLL} fill-opacity=".3" stroke="none"/>` : ''}${P(weg([q[0], q[1]]) + weg([q[3], q[2]]), 2.4)}${raster && i % 3 === 0 ? P(weg([q[0], q[3]]), 1.2) : ''}` }; }).sort((a, b) => a.t - b.t).map(x => x.s).join('');
const mitteM = P(weg(rundum(80, u => mob(u, 0)), 1), 1.6, STR);
const quer = Array.from({ length: 24 }, (_, i) => P(weg([mob(mu(i * 3), -1), mob(mu(i * 3), 1)]), 1.6)).join('');
const kante = P(weg(Array.from({ length: 180 }, (_, i) => mob(mu(i * .8), 1)), 1), 2.4);

const T = (a, o) => `<text x="${a[0]}" y="${a[1]}" ${VOLL} stroke="none" font-size="${o || 15}" font-family="Inter,system-ui,sans-serif" text-anchor="middle">${a[2]}</text>`;
const [dA, dB, dC] = [0, 1, 2].map(winkel);

// Reihenfolge = Sektor. hilfe/ganz: die beiden Vorlagen zum Ausdrucken oder Unterlegen.
export const FORMEN = [
  {
    id: 'kleeblatt', n: 1, name: 'Kleeblattknoten', auch: 'Trefoil Knot, der einfachste echte Knoten', gruppe: 'Knoten',
    idee: 'Eine einzige Linie ohne Anfang und Ende, die sich dreimal selbst kreuzt. Die Regel heißt: drüber, drunter, drüber, drunter. Mehr braucht es nicht.',
    escher: 'In „Knoten“ (1965) hat Escher diese Schlinge als dicke Bänder gezeichnet. Hier bleiben nur die Linie, die Kreuzung und das Band.',
    teile: [['Schlaufe', P('M20 78C-6 10 60 2 60 40S126 10 100 78', 3)], ['Kreuzung: einer oben, einer unten', kreuzTeil], ['Band um die Linie', bandTeil]],
    s: [
      ['Drei Punkte wie an den Ecken eines Dreiecks. Um jeden legst du gleich eine Schlaufe.', '', [0, 1, 2].map(i => C(200 + 74 * Math.sin(i * 2 * PI / 3), 124 + 74 * Math.cos(i * 2 * PI / 3), 48, 1.6, STR)).join('') + C(200, 124, 4, 2, VOLL)],
      ['Fahre den Weg erst mit dem Finger nach. Dann eine Linie in einem Zug, bis sie wieder am Anfang ankommt.', '', faden([klee])],
      ['Kreise die drei Kreuzungen ein. Geh die Linie entlang und schreib abwechselnd „oben“ und „unten“ dazu.', faden([klee]), marken([klee])],
      ['Zieh links und rechts neben der Linie eine Kante. Das untere Band hört vor der Kreuzung auf und kommt dahinter wieder heraus.', '', baender([klee], 24)],
      ['Unter jede Kreuzung ein Stück Schatten. Jetzt liegt das obere Band wirklich darüber.', '', baender([klee], 24, { schatten: true })],
      ['So wird Sci-Fi daraus: eine Raumstation, in der man ewig spazieren geht.', baender([klee], 28, { schatten: true }) + P(weg(klee, 1), 3, 'stroke-dasharray="2 11" stroke-linecap="round" opacity=".8"'), sterne([[42, 50, 8], [352, 44, 6], [372, 200, 5], [30, 220, 6], [200, 24, 5]]) + schiff(66, 134, .9, -20) + katze(200, 142, .34)]
    ],
    hilfe: faden([klee]) + marken([klee]), ganz: baender([klee], 24), min: 40,
    a: ['Übe den Weg fünfmal klein und locker in einem Zug.', 'Zeichne ihn groß als Band. Achte auf den Wechsel von oben und unten.', 'Mach etwas Technisches daraus: Station, Rohrleitung, Antrieb oder Kabel eines Roboters.'],
    c: ['An jeder Kreuzung ist klar, was oben liegt.', 'Das Band ist überall gleich breit.', 'Aus dem Knoten ist ein Ding mit Funktion geworden.'], z: ['kreuzungfalsch', 'abstand zusammen', 'funktionunklar geschichtefehlt']
  },
  {
    id: 'katzenkachel', n: 2, name: 'Katzenkachel', auch: 'Parkettierung, lückenloses Muster aus einer Figur', gruppe: 'Kacheln',
    idee: 'Was du auf einer Seite wegschneidest, klebst du gegenüber wieder an. Dadurch passt die Figur immer an sich selbst, egal wie wild ihre Kante ist.',
    escher: 'Escher hat so Vögel, Fische und Echsen verzahnt, zum Beispiel in „Reptilien“ (1943). Hier ist nur der Trick dahinter, mit einer eigenen Katze.',
    teile: [['Quadrat', '<rect x="32" y="17" width="56" height="56" stroke-width="2.500"/>'], ['Oben Ohren, unten dieselbe Kerbe', P(weg(OK.map(([x, y]) => [32 + x * 56, 28 + y * 56])), 2.5) + P(weg(OK.map(([x, y]) => [32 + x * 56, 76 + y * 56])), 2.5)], ['Links wie rechts', P(weg(SK.map(([x, y]) => [38 + x * 56, 18 + y * 56])), 2.5) + P(weg(SK.map(([x, y]) => [84 + x * 56, 18 + y * 56])), 2.5)]],
    s: [
      ['Ein Quadrat. Aus Karton geschnitten wird es zur Schablone.', '', '<rect x="130" y="90" width="140" height="140" stroke-width="2.500"/>'],
      ['Oben wachsen zwei Ohren heraus. Unten schneidest du genau dieselbe Form hinein.', zart('<rect x="130" y="90" width="140" height="140" stroke-width="2"/>'), P(weg(OK.map(([x, y]) => [130 + x * 140, 90 + y * 140])), 3) + P(weg(OK.map(([x, y]) => [130 + x * 140, 230 + y * 140])), 3)],
      ['Links eine Welle, rechts dieselbe Welle. Fertig ist die Kachel.', zart('<rect x="130" y="90" width="140" height="140" stroke-width="2"/>') + P(weg(OK.map(([x, y]) => [130 + x * 140, 90 + y * 140])), 3) + P(weg(OK.map(([x, y]) => [130 + x * 140, 230 + y * 140])), 3), [0, 140].map(d => P(weg(SK.map(([x, y]) => [130 + d + x * 140, 90 + y * 140])), 3)).join('')],
      ['Augen, Nase, Schnurrhaare. Das Kinn macht der Katze darunter Platz für die Ohren.', P(weg(kachel(130, 90, 140), 1), 3), gesicht(130, 90, 140)],
      ['Aneinanderlegen: Jede Katze sitzt genau in der Lücke der anderen.', '', feld(4, 3, 60, 54, 70, (x, y) => P(weg(kachel(x, y, 70), 1), 2))],
      ['Hell und dunkel im Wechsel. So wird Sci-Fi daraus: die Schutzhaut eines Raumschiffs.', '', katzfeld(60, 54, 4, 3, 70, true)]
    ],
    hilfe: feld(4, 3, 60, 54, 70, (x, y) => `<rect x="${x}" y="${y}" width="70" height="70" stroke-width="1.4"/>`) + P(weg(kachel(130, 124, 70), 1), 3), ganz: katzfeld(60, 54, 4, 3, 70).replaceAll(VOLL, G), min: 50,
    a: ['Schneide ein Quadrat aus Karton. Schneide oben etwas ab und klebe es unten an, dann dasselbe mit links und rechts.', 'Dreh die Form und schau, was für ein Wesen darin steckt.', 'Umfahre die Schablone mindestens zwölfmal und fülle hell und dunkel im Wechsel.'],
    c: ['Die Kacheln schließen ohne Lücken.', 'Man erkennt ein Wesen darin.', 'Helle und dunkle Kacheln trennen sich klar.'], z: ['kachelluecke', 'ohrenweg fleckklumpen geraten', 'stufennah toneverstreut']
  },
  {
    id: 'kreisgrenze', n: 3, name: 'Kreisgrenze', auch: 'Unendlichkeit in einem Kreis', gruppe: 'Kacheln',
    idee: 'Vom Zentrum zum Rand halbiert sich ungefähr jeder Schritt, dafür verdoppelt sich die Anzahl. Der Rand wird nie erreicht, und trotzdem passt alles auf ein Blatt.',
    escher: 'Eschers „Kreislimit“-Bilder (1958 bis 1960) rechnen mit gekrümmter Geometrie. Diese Fassung nutzt nur Ringe und Verdoppeln.',
    teile: [['Ringe rücken zusammen', [40, 24, 12, 5].map((d, i) => P(`M${14 + i * 0} ${0}`, 0) + C(60, 45, 42 - d * .85, 2)).join('')], ['Stücke verdoppeln sich', P('M60 84V52M38 78L48 52M82 78L72 52', 2) + P('M20 40A44 44 0 0 1 100 40', 2) + [-60, -36, -12, 12, 36, 60].map(w => P(`M${r1(60 + 44 * Math.sin(w * PI / 180))} ${r1(58 - 44 * Math.cos(w * PI / 180))}L${r1(60 + 56 * Math.sin(w * PI / 180))} ${r1(58 - 56 * Math.cos(w * PI / 180))}`, 2)).join('')], ['Ein Motiv füllt sein Stück', P('M28 76L18 48L26 12L46 28H74L94 12L102 48L92 76Z', 2.5) + C(46, 50, 5, 2, VOLL) + C(74, 50, 5, 2, VOLL)]],
    s: [
      ['Ein großer Kreis und darin ein kleiner, knapp halb so groß.', '', C(200, 150, 131.5, 2.5) + C(200, 150, 62, 2)],
      ['Teile den übrigen Abstand immer ungefähr in der Mitte. Vier oder fünf Ringe reichen.', C(200, 150, 131.5, 2.5) + C(200, 150, 62, 2), [97, 116, 126].map(r => C(200, 150, r, 1.6)).join('')],
      ['Speichen: innen zwölf Stücke, im nächsten Ring vierundzwanzig, dann achtundvierzig.', kringe(), speichen],
      ['In jedes Stück derselbe Katzenkopf, die Ohren zeigen nach außen.', zart(kringe() + speichen), kopfRing(1) + kopfRing(2)],
      ['Weiter nach außen. Ganz am Rand genügen kleine Zacken.', kopfRing(1) + kopfRing(2), kopfRing(3) + kopfRing(4) + C(200, 150, 131.5, 2.5)],
      ['So wird Sci-Fi daraus: ein Portal. In der Mitte sitzt, wer hindurchwill.', '', [1, 2, 3, 4].map(e => kopfRing(e, true)).join('') + C(200, 150, 131.5, 3) + mitte]
    ],
    hilfe: kringe() + speichen, ganz: [1, 2, 3, 4].map(e => kopfRing(e)).join('') + C(200, 150, 131.5, 2.5), min: 60,
    a: ['Leg die Hilfslinien unter dein Blatt oder zieh die Ringe mit dem Zirkel.', 'Erfinde ein einfaches Motiv, das ein Stück ganz ausfüllt: Fisch, Flügel, Schiff oder Katze.', 'Wiederhole es bis an den Rand und lass es mit jedem Ring einfacher werden.'],
    c: ['Jeder Ring ist deutlich schmaler als der vorige.', 'Das Motiv bleibt in jeder Größe dasselbe.', 'Am Rand wird es fein, ohne zuzulaufen.'], z: ['schrumpfungleich groessennah', 'regelbruch', 'kleinteilig zusammen']
  },
  {
    id: 'wuerfel', n: 4, name: 'Unmöglicher Würfel', auch: 'Ein Gestell, bei dem hinten vorne ist', gruppe: 'Unmögliche Körper',
    idee: 'Zuerst baust du ein ganz normales Würfelgestell. Dann vertauschst du an einer einzigen Kreuzung, was vorn liegt. Jedes Teil für sich stimmt, das Ganze kann es nicht geben.',
    escher: 'In „Belvedere“ (1958) hält eine Figur genau so einen Würfel in der Hand, und das ganze Gebäude folgt demselben Fehler.',
    teile: [['Rahmen vorn', '<g transform="translate(30 15) scale(.42)">' + balken([[0, 0], [142, 0], [142, 142], [0, 142]], 1, 20) + '</g>'], ['Schräge Strebe', balken([[34, 66], [86, 24]], 0, 14)], ['Richtig und vertauscht', `<g transform="translate(-26 0)">${balken([[60, 14], [60, 76]], 0, 13)}${ueber([34, 45], [86, 45], 13)}</g><g transform="translate(30 0)">${balken([[34, 45], [86, 45]], 0, 13)}${ueber([60, 14], [60, 76], 13)}</g>`]],
    s: [
      ['Ein Quadrat vorn.', '', P(weg(VF, 1), 2.5)],
      ['Dasselbe Quadrat noch einmal, schräg nach hinten oben verschoben.', P(weg(VF, 1), 2.5), P(weg(VH, 1), 2.5)],
      ['Verbinde die Ecken. Das ist der Würfel, den jeder kennt.', P(weg(VF, 1), 2.5) + P(weg(VH, 1), 2.5), VF.map((p, i) => P(weg([p, VH[i]]), 2.5)).join('')],
      ['Aus Linien werden Balken. Alles, was vorn ist, verdeckt das Hintere.', '', gestell],
      ['Der Trick: Der hintere linke Pfosten läuft jetzt vor dem vorderen Querbalken vorbei. Eine Stelle genügt.', gestell, ueber([168, 80], [168, 128]) + C(168, 104, 32, 1.6, STR)],
      ['So wird Sci-Fi daraus: ein Käfig, aus dem man einfach herausfällt.', gestell + ueber([168, 80], [168, 128]), katze(184, 241, .72) + sterne([[42, 60, 8], [360, 120, 6], [350, 256, 7], [48, 190, 5]])]
    ],
    hilfe: P(weg(VF, 1), 2.5) + P(weg(VH, 1), 2.5) + VF.map((p, i) => P(weg([p, VH[i]]), 2.5)).join(''), ganz: gestell + ueber([168, 80], [168, 128]), min: 40,
    a: ['Zeichne das Gestell zweimal: einmal richtig, einmal mit der vertauschten Kreuzung.', 'Such eine zweite Stelle, die du vertauschen kannst.', 'Baue daraus einen Gegenstand: Käfig, Reaktor, Andockstation oder Katzenbaum.'],
    c: ['Gegenüberliegende Balken laufen gleich.', 'Die vertauschte Stelle ist sauber gezeichnet.', 'Der Fehler wirkt wie Absicht.'], z: ['kantenauseinander kippkanten', 'kreuzungfalsch', 'absichtunklar']
  },
  {
    id: 'dreibalken', n: 5, name: 'Dreibalken', auch: 'Tribar oder Penrose-Dreieck', gruppe: 'Unmögliche Körper',
    idee: 'Drei Balken, die sich im rechten Winkel treffen und trotzdem ein Dreieck schließen. Gezeichnet ist es überraschend leicht: dreimal dasselbe Winkelstück, jeweils weitergedreht.',
    escher: 'In „Wasserfall“ (1961) stecken solche Dreiecke übereinander in einer Wasserrinne. Oscar Reutersvärd hatte die Figur 1934 gefunden, Lionel und Roger Penrose machten sie 1958 bekannt.',
    teile: [['Ein Winkelstück', `<g transform="translate(-20 -13) scale(.4)">${flaeche(dA, 0, 4)}</g>`], ['Dasselbe, gedreht', `<g transform="translate(-20 -13) scale(.4)">${flaeche(dB, .4, 4)}</g>`], ['Und noch einmal', `<g transform="translate(-20 -13) scale(.4)">${flaeche(dC, .16, 4)}</g>`]],
    s: [
      ['Ein kleines Dreieck mit drei gleichen Seiten.', '', P(dreieck(D1), 2.5)],
      ['Zwei größere außen herum, immer mit demselben Abstand.', P(dreieck(D1), 2.5), P(dreieck(D2), 2) + P(dreieck(D3), 2)],
      ['Das erste Winkelstück: außen eine Seite entlang, um die Ecke und innen weiter.', zart(P(dreieck(D1), 2) + P(dreieck(D2), 2) + P(dreieck(D3), 2)), flaeche(dA, 0, 3)],
      ['Dreh das Blatt um ein Drittel und zeichne dasselbe Stück noch einmal.', zart(P(dreieck(D1), 2) + P(dreieck(D2), 2) + P(dreieck(D3), 2)) + flaeche(dA, 0, 3), flaeche(dB, 0, 3)],
      ['Und ein drittes Mal. Die Spitzen fallen dabei weg.', flaeche(dA, 0, 3) + flaeche(dB, 0, 3), flaeche(dC, 0, 3)],
      ['Drei Töne: hell, mittel, dunkel. Erst dadurch wird es ein Körper.', '', flaeche(dA, 0, 3) + flaeche(dB, .55, 3) + flaeche(dC, .22, 3)],
      ['So wird Sci-Fi daraus: ein Sprungtor. Das Schiff fliegt hinein und kommt von oben.', flaeche(dA, 0, 3) + flaeche(dB, .55, 3) + flaeche(dC, .22, 3), schiff(200, 180, .8, -35) + sterne([[50, 60, 8], [350, 70, 7], [66, 150, 5], [340, 160, 5], [200, 14, 5]])]
    ],
    hilfe: P(dreieck(D1), 2) + P(dreieck(D2), 2) + P(dreieck(D3), 2), ganz: flaeche(dA, 0, 3) + flaeche(dB, 0, 3) + flaeche(dC, 0, 3), min: 40,
    a: ['Zeichne die drei Dreiecke ineinander, dann die drei Winkelstücke.', 'Gib jedem Stück einen eigenen Ton.', 'Setze das Dreieck in eine Szene: als Tor, Station, Schmuck oder Bahn für eine Katze.'],
    c: ['Alle drei Balken sind gleich breit.', 'Jeder Ton bleibt auf seiner Seite.', 'Man glaubt es kurz, bevor man stutzt.'], z: ['kantenauseinander abstand', 'lichtwechsel stufennah', 'absichtunklar flachschiff']
  },
  {
    id: 'treppe', n: 6, name: 'Endlose Treppe', auch: 'Penrose-Treppe, eine Runde immer bergauf', gruppe: 'Unmögliche Körper',
    idee: 'Vier Treppenstücke im Quadrat. Weil die Seiten verschieden viele Stufen haben, landet die letzte Stufe wieder an der ersten. Das ist Rückkopplung zum Laufen.',
    escher: 'In „Treppauf, treppab“ (1960) laufen Mönche auf dem Dach eines Klosters im Kreis. Hier siehst du nur die Stufen, Block für Block.',
    teile: [['Ein Block', `<g transform="translate(-122 -56)">${block([0, 0], 0, 34)}</g>`], ['Jeder Block etwas höher', `<g transform="translate(-52 -38) scale(.66)">${[2, 1, 0].map(k => block([0, 2 - k], (2 - k) * 2, 40)).join('')}</g>`], ['Seiten mit 5, 4, 3 und 2 Schritten', P(weg([[60, 8], [106, 34], [70, 55 + 17], [42, 56]], 1), 2.5) + T([92, 17, '5'], 13) + T([97, 62, '4'], 13) + T([48, 76, '3'], 13) + T([42, 36, '2'], 13)]],
    s: [
      ['Der Weg von schräg oben: fünf Schritte nach rechts unten, vier nach links unten, drei zurück, zwei hinauf.', '', P(weg(TWEG.map((t, i) => { const q = oben(t, i); return [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2]; }), 1), 3)],
      ['Auf jeden Schritt kommt eine Raute. Jede liegt ein kleines Stück höher als die vorige.', '', TWEG.map((t, i) => P(weg(oben(t, i), 1), 2)).join('')],
      ['Zieh die hinteren Blöcke nach unten. Fang hinten an, vorn deckt später zu.', zart(TWEG.map((t, i) => P(weg(oben(t, i), 1), 2)).join('')), treppe(i => i < 5)],
      ['Dann die rechte Seite nach vorn.', treppe(i => i < 5), treppe(i => i >= 5 && i < 9)],
      ['Vorn und links schließen den Kreis. Folge den Stufen mit dem Finger: Du gehst immer hinauf.', '', treppe(() => true)],
      ['So wird Sci-Fi daraus: Katzen auf Patrouille, die nie Feierabend haben.', treppe(() => true), aufStufe(2) + aufStufe(6) + aufStufe(9) + aufStufe(12, .28)]
    ],
    hilfe: TWEG.map((t, i) => P(weg(oben(t, i), 1), 2)).join(''), ganz: treppe(() => true).replaceAll(/<path[^>]*fill-opacity[^>]*\/>/g, ''), min: 60,
    a: ['Spure zuerst die Rauten der Vorlage nach und nummeriere sie.', 'Zieh die Blöcke von hinten nach vorn herunter.', 'Lass jemanden darauf laufen und baue etwas darunter: Turm, Stadt oder Raumschiff.'],
    c: ['Alle Stufen sind gleich hoch.', 'Die Runde schließt sich ohne sichtbare Naht.', 'Die Figuren stehen fest auf ihren Stufen.'], z: ['massverrutscht kantenauseinander', 'naht', 'schweben standunsicher']
  },
  {
    id: 'dreiringe', n: 7, name: 'Drei Ringe', auch: 'Borromäische Ringe', gruppe: 'Knoten',
    idee: 'Keine zwei Ringe hängen zusammen, und trotzdem hält der ganze Verbund. Nimmst du einen weg, fallen die anderen auseinander. Erst Schatten zeigen, wer oben liegt.',
    escher: 'In „Schlangen“ (1969), seinem letzten Holzschnitt, verkettet Escher viele Ringe. Hier sind es nur drei.',
    teile: [['Ein Ring', C(60, 45, 30, 16) + `<circle cx="60" cy="45" r="30" stroke-width="12" style="stroke:var(--g)"/>`], ['Kreuzung', kreuzTeil], ['Schatten neben dem oberen Band', kreuzTeil + `<path d="M34 62L46 54M74 35L86 27" stroke-width="14" stroke-opacity=".5"/>`]],
    s: [
      ['Drei gleich große Kreise. Ihre Mitten bilden ein Dreieck.', P(weg(RM, 1), 1.4, STR), faden(ringe)],
      ['Sechs Kreuzungen einkreisen. Die Regel: Ring 1 liegt immer über 2, Ring 2 über 3, Ring 3 über 1.', faden(ringe), marken(ringe) + T([200, 62, '1'], 18) + T([290, 238, '2'], 18) + T([110, 238, '3'], 18)],
      ['Aus Linien werden Bänder. Das untere Band macht an der Kreuzung Pause.', '', baender(ringe, 20)],
      ['Schatten auf das untere Band, direkt neben dem oberen. Das Licht kommt überall aus derselben Richtung.', '', baender(ringe, 20, { schatten: true })],
      ['So wird Sci-Fi daraus: der Antrieb eines Schiffs, mit einem Stern in der Mitte.', baender(ringe, 20, { schatten: true }), sterne([[200, 160, 26], [40, 50, 8], [362, 60, 7], [352, 250, 5], [46, 236, 6]]) + schiff(326, 116, .8, 24)]
    ],
    hilfe: faden(ringe) + marken(ringe), ganz: baender(ringe, 20), min: 45,
    a: ['Zeichne die Ringe mit Zirkel, Tasse oder frei Hand.', 'Leg an jeder Kreuzung fest, wer oben ist, bevor du die Kanten ziehst.', 'Setze Schatten in drei Tönen und mach ein Gerät daraus.'],
    c: ['An jeder Kreuzung ist klar, was oben liegt.', 'Die Schatten folgen einer Lichtrichtung.', 'Die Ringe wirken rund und nicht eierig.'], z: ['kreuzungfalsch', 'lichtwechsel lichtueberall', 'schief zitter']
  },
  {
    id: 'schwerkraft', n: 8, name: 'Drei Schwerkräfte', auch: 'Ein Raum, drei Böden', gruppe: 'Unmögliche Körper',
    idee: 'Eine Würfelecke von innen hat drei Flächen, und jede darf Boden sein. Du zeichnest immer dieselbe Szene und drehst nur das Blatt um ein Drittel.',
    escher: 'In „Relativität“ (1953) teilen sich drei Schwerkräfte ein Treppenhaus. Hier ist es eine einzige Ecke mit einer Treppe pro Boden.',
    teile: [['Eine Raute als Boden', P(weg([[60, 14], [106, 45], [60, 76], [14, 45]], 1), 2.5)], ['Drei Stufen darauf', `<g transform="translate(-91 -141) scale(.95)">${stufen}</g>`], ['Wer dort steht, zeigt oben', katze(60, 78, .62)]],
    s: [
      ['Ein Sechseck.', '', P(weg([30, 90, 150, 210, 270, 330].map(ecke), 1), 2.5)],
      ['Drei Linien von der Mitte zu jeder zweiten Ecke. Schon ist es eine Zimmerecke.', P(weg([30, 90, 150, 210, 270, 330].map(ecke), 1), 2.5), [30, 150, 270].map(w => P(weg([[200, 150], ecke(w)]), 2.5)).join('')],
      ['Fliesen auf alle drei Flächen, immer parallel zu den Kanten.', dreimal(P(raute, 2.5)), dreimal(fliesen)],
      ['Auf den unteren Boden kommt eine kleine Treppe mit einer Katze.', dreimal(P(raute, 2.5) + zart(fliesen)), stufen + bewohner],
      ['Dreh das Blatt um ein Drittel und zeichne dieselbe Szene wieder. Dann noch einmal.', dreimal(P(raute, 2.5) + zart(fliesen)) + stufen + bewohner, drehe(stufen, 120) + drehe(stufen, 240) + dreimal(bewohner)],
      ['So wird Sci-Fi daraus: ein Wohnmodul ohne oben. Drei Töne trennen die drei Böden.', '', [0, .3, .14].map((o, i) => drehe(`<path d="${raute}" stroke-width="2.5" ${G}/><path d="${raute}" ${VOLL} fill-opacity="${o}" stroke="none"/>${zart(fliesen)}${stufen}`, i * 120)).join('') + dreimal(bewohner)]
    ],
    hilfe: dreimal(P(raute, 2.5) + fliesen), ganz: dreimal(P(raute, 2.5) + stufen.replaceAll(/<path[^>]*fill-opacity[^>]*\/>/g, '')) + dreimal(bewohner), min: 60,
    a: ['Zeichne das Sechseck groß und teile es in drei Böden.', 'Richte jeden Boden ein und dreh dabei wirklich das Blatt.', 'Verbinde zwei Böden mit etwas, das beide benutzen: Tür, Rohr, Schwanz oder Tasse.'],
    c: ['Jede Figur steht glaubwürdig auf ihrem Boden.', 'Beim Drehen des Blattes wird jeder Boden einmal der richtige.', 'Es gibt eine Stelle, an der sich zwei Welten berühren.'], z: ['schweben standunsicher', 'einoben kippkanten', 'geschichtefehlt absichtunklar']
  },
  {
    id: 'sternknoten', n: 9, name: 'Sternknoten', auch: 'Fünfblattknoten, der große Bruder des Kleeblatts', gruppe: 'Knoten',
    idee: 'Dieselbe Regel wie beim Kleeblatt, nur mit fünf Kreuzungen. Weil ein Band sich durch alles zieht, ist er ein schönes Feld für Farbverläufe.',
    escher: 'Diese Form ist nicht von Escher, sie führt seinen Kleeblattknoten einen Schritt weiter. Neu dazu kommt hier die Farbe.',
    teile: [['Stern in einem Zug', P(weg([0, 2, 4, 1, 3].map(i => [60 + 40 * Math.sin(i * .4 * PI), 48 - 40 * Math.cos(i * .4 * PI)]), 1), 2.5)], ['Kreuzung', kreuzTeil], ['Band um die Linie', bandTeil]],
    s: [
      ['Ein Fünfstern in einem Zug, locker aus dem Arm.', '', P(weg([0, 2, 4, 1, 3].map(i => [200 + 118 * Math.sin(i * .4 * PI), 152 - 118 * Math.cos(i * .4 * PI)]), 1), 2.5)],
      ['Runde die Spitzen zu weiten Bögen ab.', zart(P(weg([0, 2, 4, 1, 3].map(i => [200 + 118 * Math.sin(i * .4 * PI), 152 - 118 * Math.cos(i * .4 * PI)]), 1), 2)), faden([stern5])],
      ['Fünf Kreuzungen. Auch hier: oben, unten, oben, unten, bis du wieder am Anfang bist.', faden([stern5]), marken([stern5])],
      ['Das Band. Lass in der Mitte Luft, dort wird es sonst eng.', '', baender([stern5], 20)],
      ['Farbe: Das Band wechselt von Türkis über Violett zu Pink und zurück. An den Kreuzungen treffen verschiedene Farben aufeinander.', baender([stern5], 20), '<!--farbe-->'],
      ['So wird Sci-Fi daraus: ein Nebel, der sich selbst hält.', '', '<!--nebel-->']
    ],
    hilfe: faden([stern5]) + marken([stern5]), ganz: baender([stern5], 20), min: 50,
    a: ['Zeichne den Knoten als Band.', 'Such drei Farben aus und lass sie entlang des Bandes ineinander übergehen.', 'Mach den Hintergrund so dunkel, dass das Band leuchtet.'],
    c: ['An jeder Kreuzung ist klar, was oben liegt.', 'Die Farben wechseln weich.', 'Das Band leuchtet vor dem Grund.'], z: ['kreuzungfalsch', 'kantengleich matsch farbenstreit', 'leuchtfehlt hintergrundgleich']
  },
  {
    id: 'bildimbild', n: 10, name: 'Bild im Bild', auch: 'Droste-Effekt mit Drehung', gruppe: 'Schleifen',
    idee: 'Ein Rahmen enthält das ganze Bild noch einmal, kleiner und etwas gedreht. Nach vier Runden entsteht eine Spirale, die den Blick in die Mitte zieht.',
    escher: 'In „Bildgalerie“ (1956) steht ein Besucher in dem Bild, das er gerade betrachtet. Hier bleibt davon der einfache Kern: verkleinern, drehen, wiederholen.',
    teile: [['Rahmen', '<rect x="22" y="14" width="76" height="60" stroke-width="4"/>'], ['Kleiner und gedreht', zart('<rect x="22" y="14" width="76" height="60" stroke-width="3"/>') + '<rect x="34" y="24" width="52" height="41" stroke-width="3" transform="rotate(11 60 44)"/>'], ['Dieselbe Szene', katze(60, 80, .66)]],
    s: [
      ['Ein Rahmen, nicht ganz so breit wie das Blatt.', '', bildEbene(1, () => RAHMEN)],
      ['Darin derselbe Rahmen: auf zwei Drittel verkleinert und ein bisschen gedreht.', bildEbene(1, () => RAHMEN), bildEbene(2, () => RAHMEN, 1)],
      ['Miss nach und wiederhole: wieder zwei Drittel, wieder dieselbe Drehung.', bildEbene(2, () => RAHMEN), bildEbene(5, () => RAHMEN, 2)],
      ['Verbinde die Ecken mit einem Schwung. Das ist die Spirale, der der Blick folgt.', bildEbene(5, () => RAHMEN), (() => { let q = [62, 40]; const ps = [q]; for (let i = 0; i < 5; i++) { const x = (q[0] - 200) * .66, y = (q[1] - 146) * .66, w = 11 * PI / 180; q = [200 + x * Math.cos(w) - y * Math.sin(w), 146 + x * Math.sin(w) + y * Math.cos(w)]; ps.push(q); } return P(weg(ps), 4, 'stroke-linecap="round"'); })()],
      ['Auf jeden Rahmen kommt dieselbe Katze. Sie schaut in ein Bild, in dem sie sitzt.', bildEbene(5, () => RAHMEN), bildEbene(4, () => katze(112, 238, .62))],
      ['So wird Sci-Fi daraus: Der Rahmen ist ein Bildschirm, und ganz innen wartet eine Pointe.', '', bildEbene(5, e => RAHMEN + (e < 4 ? '' : sterne([[200, 146, 80]])), 0, e => e < 4 ? katze(112, 238, .62) + sterne([[306, 68, 9], [288, 60, 4], [314, 88, 4]]) : '')]
    ],
    hilfe: bildEbene(5, () => RAHMEN.replaceAll(G, '')), ganz: bildEbene(5, () => RAHMEN, 0, e => e < 4 ? katze(112, 238, .62) : ''), min: 50,
    a: ['Zeichne den ersten Rahmen groß und die nächsten vier nach derselben Regel.', 'Erfinde eine Szene, die auf jede Ebene passt.', 'Ändere auf jeder Ebene eine Kleinigkeit und setze in die Mitte eine Pointe.'],
    c: ['Jede Ebene ist gleich stark verkleinert.', 'Die Drehung ergibt eine Spirale.', 'Der Blick landet in der Mitte.'], z: ['schrumpfungleich groessennah', 'drehungweg', 'pointefehlt keinzentrum']
  },
  {
    id: 'moebius', n: 11, name: 'Möbiusband', auch: 'Ein Band mit nur einer Seite', gruppe: 'Schleifen',
    idee: 'Ein Papierstreifen, einmal halb verdreht und zum Ring geklebt. Wer darauf läuft, kommt auf der Rückseite wieder vorbei. Bau dir eins, dann zeichnet es sich viel leichter.',
    escher: 'Auf „Möbiusband II“ (1963) laufen Ameisen über ein Gitterband. Hier sind es die Querlinien, auf die es ankommt: Sie drehen sich unterwegs einmal halb.',
    teile: [['Streifen', '<rect x="14" y="32" width="92" height="26" stroke-width="2.500"/>'], ['Halbe Drehung', P('M14 26C50 26 70 64 106 64M14 64C50 64 70 26 106 26', 2.5) + P('M14 26V64M106 26V64M36 28V61M84 29V62', 1.6)], ['Querlinien kippen mit', [0, 1, 2, 3, 4, 5, 6].map(i => { const w = i * PI / 6, x = 15 + i * 15; return P(weg([[x - 9 * Math.sin(w), 45 - 26 * Math.cos(w)], [x + 9 * Math.sin(w), 45 + 26 * Math.cos(w)]]), 2.4); }).join('')]],
    s: [
      ['Eine flache Ellipse als Mittellinie.', '', mitteM],
      ['Kurze Querlinien rundherum. Von einer zur nächsten kippen sie ein kleines Stück weiter.', mitteM, quer],
      ['Verbinde die Enden. Es ist nur eine einzige Kante, die zweimal herumläuft.', zart(mitteM + quer), kante],
      ['Räum auf: Was hinten liegt, verschwindet unter dem vorderen Stück.', '', mobFlaeche(false)],
      ['Das Gitter zeigt, wie sich die Fläche dreht.', '', mobFlaeche(true)],
      ['So wird Sci-Fi daraus: eine Rennbahn, auf der oben und unten dasselbe sind.', mobFlaeche(true, true), katze(200, 226, .3) + schiff(322, 74, .9, 28) + sterne([[52, 50, 8], [360, 236, 6], [40, 246, 5], [206, 150, 6]])]
    ],
    hilfe: mitteM + quer, ganz: mobFlaeche(true), min: 50,
    a: ['Klebe ein Möbiusband aus Papier und zieh mit dem Stift eine Linie, bis du wieder am Anfang bist.', 'Zeichne es aus zwei Blickrichtungen, erst die Querlinien, dann die Kante.', 'Mach daraus Technik: Förderband, Rennbahn, Rumpf oder Halsband.'],
    c: ['Die Querlinien drehen sich nach und nach.', 'Vorn verdeckt hinten.', 'Die Form hat eine glaubwürdige Funktion.'], z: ['sprung musterflach', 'kreuzungfalsch', 'funktionunklar grundlos']
  },
  {
    id: 'verwandlung', n: 12, name: 'Verwandlung', auch: 'Metamorphose, eine Form wird zur anderen', gruppe: 'Kacheln',
    idee: 'Links liegen Quadrate, rechts sitzen Katzen. Dazwischen ändert sich jede Kachel nur ein bisschen. Wer von links nach rechts schaut, erlebt eine Geschichte ohne Worte.',
    escher: 'In „Metamorphose II“ (1939 bis 1940) verwandeln sich Muster, Tiere und eine Stadt auf vier Metern Länge. Hier reichen acht Spalten und ein Tier.',
    teile: [0, .5, 1].map((t, i) => [['Anfang', 'Mittendrin', 'Ende'][i], P(weg(kachel(34, 24, 54, t), 1), 2.5) + (i === 2 ? gesicht(34, 24, 54) : '')]),
    s: [
      ['Ein Raster aus Quadraten, acht Spalten breit.', '', feld(8, 4, 20, 66, VG, (x, y) => `<rect x="${x}" y="${y}" width="${VG}" height="${VG}" stroke-width="1.6"/>`)],
      ['Zeichne zuerst das Ziel ganz rechts: zwei Spalten fertige Katzenkacheln.', zart(feld(8, 4, 20, 66, VG, (x, y) => `<rect x="${x}" y="${y}" width="${VG}" height="${VG}" stroke-width="1.6"/>`)), wandel(c => c > 5).replaceAll(VOLL, G)],
      ['Jetzt die Mitte: halb Quadrat, halb Katze. Die Ohren sind erst kleine Hügel.', wandel(c => c < 2 || c > 5).replaceAll(VOLL, G), wandel(c => c === 3 || c === 4).replaceAll(VOLL, G)],
      ['Fülle die Lücken. Zwei Nachbarn teilen sich immer dieselbe Kante.', '', wandel().replaceAll(VOLL, G)],
      ['Hell und dunkel im Wechsel. Das hält alles zusammen.', '', wandel()],
      ['So wird Sci-Fi daraus: Bodenplatten einer Station wachen auf.', '', wandel(undefined, true)]
    ],
    hilfe: zart(feld(8, 4, 20, 66, VG, (x, y) => `<rect x="${x}" y="${y}" width="${VG}" height="${VG}" stroke-width="1.6"/>`)) + wandel(c => c > 5).replaceAll(VOLL, G), ganz: wandel().replaceAll(VOLL, G), min: 60,
    a: ['Lege Anfang und Ende fest: Quadrat und Katze, Stern und Schiff, Welle und Drache.', 'Zeichne zuerst die Mitte, dann immer wieder die Mitte dazwischen.', 'Fülle hell und dunkel und lass die Verwandlung am Rand weitergehen.'],
    c: ['Jeder Schritt ist ein kleiner Schritt.', 'Die Kacheln schließen ohne Lücken.', 'Man erkennt Anfang und Ende klar.'], z: ['uebergangsprung sprung', 'kachelluecke', 'vorneunklar geraten']
  }
];

// Farbverlauf entlang des Bandes, stückweise von unten nach oben gezeichnet
{
  const f = FORMEN.find(x => x.id === 'sternknoten'), F = [[34, 211, 238], [139, 92, 246], [244, 114, 182], [139, 92, 246]], n = stern5.length;
  const farbe = i => { const t = i / n * 4, a = F[Math.floor(t) % 4], b = F[(Math.floor(t) + 1) % 4], m = t % 1; return `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * m)).join(' ')})`; };
  const seg = i => `<path d="${weg([0, 1, 2].map(k => stern5[(i + k + n) % n]))}" stroke-width="18" style="stroke:${farbe((i + n) % n)}"/>`;
  const bunt = Array.from({ length: n }, (_, i) => seg(i)).join('') + kreuzungen([stern5]).map(({ oben: { i } }) => `<path d="${weg(stueck(stern5, i, 13))}" stroke-width="27" style="stroke:var(--g)"/>` + Array.from({ length: 13 }, (_, k) => seg(i - 6 + k)).join('')).join('');
  f.s[4][2] = bunt; f.s[4][1] = '';
  f.s[5][2] = `<g opacity=".3">${rundum(26, t => C(200 + 128 * Math.sin(t) * (1 + .1 * Math.sin(5 * t)), 150 - 122 * Math.cos(t), 9 + 7 * Math.sin(t * 7) ** 2, 1.4)).join('')}</g>${bunt}${sterne([[200, 152, 24], [40, 40, 8], [360, 56, 7], [374, 240, 6], [30, 210, 5]])}${schiff(66, 120, .8, -30)}`;
}

export const FORM = id => FORMEN.find(f => f.id === id);
const rahmen = (inhalt, vb, titel, k = '') => `<svg class="figur ${k}" viewBox="${vb}" role="img" aria-label="${titel}"><g fill="none" stroke="currentColor" stroke-linejoin="round">${inhalt}</g></svg>`;
export const formSVG = (f, i) => rahmen(`<g class="alt">${f.s[i][1]}</g><g class="neu">${f.s[i][2]}</g>`, '0 0 400 300', `${f.name}, Schritt ${i + 1}`);
export const formBild = f => rahmen(f.s.at(-1)[1] + f.s.at(-1)[2], '0 0 400 300', f.name, 'bildchen');
export const teilSVG = ([t, s]) => rahmen(s, '0 0 120 90', t, 'bildchen');
// Vorlage als eigenständiges SVG: dunkelgraue Linien auf Weiß, Querformat A4
export const vorlageSVG = (f, art) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-12 0 424 300" width="2120" height="1500" style="--g:#fff;color:#475569"><rect x="-12" width="424" height="300" fill="#fff"/><g fill="none" stroke="currentColor" stroke-linejoin="round" ${art === 'hilfe' ? 'opacity=".55"' : ''}>${f[art]}</g></svg>`;
