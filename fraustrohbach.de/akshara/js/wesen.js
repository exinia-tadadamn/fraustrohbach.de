// Spanda, das Schleifenwesen: ein lebendiges Muster aus Hypotrochoiden, Lissajous-Schleifen und Spiralen.
// An jeder Schleifenspitze sitzt eine verkleinerte Kopie des Ganzen – mit deinem Level wächst die Tiefe des Fraktals.
// Dazu alle Shop-Teile und die Granthis (Knoten), die am Ende jedes Sektors gelöst werden.
const T = Math.PI * 2, r1 = n => Math.round(n * 10) / 10;
let uid = 0;

const curve = (fn, n, close = true) => { let d = ''; for (let i = 0; i <= n; i++) { const [x, y] = fn(i / n); d += (i ? 'L' : 'M') + r1(x) + ' ' + r1(y); } return d + (close ? 'Z' : ''); };
// Hypotrochoide mit k Schleifen
const rose = (cx, cy, R, k, dep, rot = 0, n = 220) => curve(t => { const a = t * T, q = R * (1 - dep) + 0; const x = q * Math.cos(a) + R * dep * Math.cos((k - 1) * a), y = q * Math.sin(a) - R * dep * Math.sin((k - 1) * a); const c = Math.cos(rot), s = Math.sin(rot); return [cx + x * c - y * s, cy + x * s + y * c]; }, n);
const lissa = (cx, cy, w, h, a, b, n = 90) => curve(t => [cx + w * Math.sin(a * t * T), cy + h * Math.sin(b * t * T)], n);
const spiral = (x, y, dir, turns, len, end = 1.2, n = 60) => curve(t => { const a = t * turns * T, r = len * Math.exp(-t * end * 1.6); return [x + dir * (len - r * Math.cos(a)), y - r * Math.sin(a) * .8]; }, n, false);
const poly = (cx, cy, r, n, rot = 0, r2) => { let p = ''; const m = r2 ? n * 2 : n; for (let i = 0; i < m; i++) { const a = rot + i / m * T, q = r2 && i % 2 ? r2 : r; p += `${r1(cx + q * Math.cos(a))},${r1(cy + q * Math.sin(a))} `; } return p; };
const petals = (cx, cy, r, w, n, rot, fill, o = '') => Array.from({ length: n }, (_, i) => `<path d="M${cx} ${cy}q${w} ${-r / 2} 0 ${-r}q${-w} ${r / 2} 0 ${r}" transform="rotate(${r1((rot + i / n) * 360)} ${cx} ${cy})" fill="${fill}" ${o}/>`).join('');
// Zweig-Fraktal (Geweih, Haare)
function branch(x, y, a, l, d, spread = .5, k = .68) { if (d < 0 || l < 1) return ''; const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; return `M${r1(x)} ${r1(y)}L${r1(x2)} ${r1(y2)}` + branch(x2, y2, a - spread, l * k, d - 1, spread, k) + branch(x2, y2, a + spread * .8, l * k, d - 1, spread, k); }
const sier = (x, y, s, d) => d ? sier(x, y, s / 2, d - 1) + sier(x + s / 2, y, s / 2, d - 1) + sier(x + s / 4, y - s * .433, s / 2, d - 1) : `M${r1(x)} ${r1(y)}h${r1(s)}l${r1(-s / 2)} ${r1(-s * .866)}Z`;

// Gestalt: k = Zahl der Schleifen, dep = Tiefe der Schleifen
export const FORM = {
  indigo: { name: 'Spanda, die Schwingung', price: 0, a: '#22d3ee', b: '#a78bfa', c: '#e0f2fe', k: 6, dep: .36 },
  lotus: { name: 'Padma, die Lotusform', price: 150, a: '#f472b6', b: '#fb7185', c: '#ffe4e6', k: 8, dep: .3 },
  agni: { name: 'Agni, die Glut', price: 200, a: '#f43f5e', b: '#e879f9', c: '#ffe4e6', k: 5, dep: .42 },
  soma: { name: 'Soma, das Mondlicht', price: 200, a: '#cbd5e1', b: '#93c5fd', c: '#ffffff', k: 4, dep: .4 },
  vana: { name: 'Vana, der Farnwald', price: 250, a: '#34d399', b: '#5eead4', c: '#ccfbf1', k: 7, dep: .33 },
  megha: { name: 'Megha, die Regenwolke', price: 250, a: '#60a5fa', b: '#6366f1', c: '#e0e7ff', k: 9, dep: .28 },
  tamas: { name: 'Tamas, das Dunkel', price: 350, a: '#64748b', b: '#4c1d95', c: '#c4b5fd', k: 3, dep: .46 },
  svarna: { name: 'Tārā, das Sternenlicht', price: 500, a: '#818cf8', b: '#2dd4bf', c: '#e0e7ff', k: 12, dep: .22 },
  indra: { name: 'Indradhanus, der Regenbogen', price: 650, a: '#f472b6', b: '#22d3ee', c: '#e0f2fe', k: 10, dep: .26 },
  shunya: { name: 'Śūnya, die leuchtende Leere', price: 900, a: '#f8fafc', b: '#0ea5e9', c: '#ffffff', k: 16, dep: .18 }
};
const I = (name, price, style, c, c2, x = {}) => ({ name, price, style, c, c2, crit: 0, pts: 0, def: 0, ...x });
export const SHOP = {
  werkzeug: { label: 'Werkzeuge', kind: 'weapon', must: true, items: {
    feder: I('Rohrfeder', 0, 'feder', '#c4b5fd', '#4c1d95'), pinsel: I('Fuchspinsel', 120, 'feder', '#f472b6', '#1e293b', { crit: 4, pts: 1 }), pfau: I('Pfauenfeder', 220, 'pfau', '#22d3ee', '#16a34a', { crit: 7, pts: 1 }),
    gabel: I('Stimmgabel 432', 280, 'gabel', '#cbd5e1', '#64748b', { crit: 9, pts: 1 }), floete: I('Kṛṣṇas Flöte', 340, 'floete', '#67e8f9', '#6d28d9', { crit: 10, pts: 2 }), muschel: I('Śaṅkha, das Schneckenhorn', 420, 'muschel', '#ffe4e6', '#fb7185', { crit: 12, pts: 2 }),
    chakra: I('Sudarśana-Rad', 560, 'rad', '#a78bfa', '#e879f9', { crit: 16, pts: 2 }), dreizack: I('Triśūla', 700, 'dreizack', '#e2e8f0', '#22d3ee', { crit: 20, pts: 3 }), vina: I('Vīṇā der Sarasvatī', 850, 'vina', '#f9a8d4', '#4c1d95', { crit: 22, pts: 4 }), vajra: I('Vajra, der Diamantblitz', 1200, 'vajra', '#a5f3fc', '#a78bfa', { crit: 30, pts: 5 }) } },
  krone: { label: 'Kronen', kind: 'look', excludes: 'helm', items: {
    lotus: I('Lotuskrone', 120, 'lotus', '#f472b6', '#fbcfe8'), mond: I('Mondsichel', 140, 'mond', '#e0f2fe', '#c4b5fd'), flamme: I('Flammenkrone', 180, 'flamme', '#f472b6', '#c4b5fd'), geweih: I('Fraktalgeweih', 260, 'geweih', '#5eead4', '#34d399'),
    sierp: I('Sierpiński-Pyramide', 320, 'sierp', '#22d3ee', '#a78bfa'), mukuta: I('Mukuṭa, die Königskrone', 450, 'mukuta', '#a78bfa', '#fb7185'), sonne: I('Sonnenscheibe', 380, 'sonne', '#a78bfa', '#e0f2fe'), om: I('Schwebendes Om', 600, 'om', '#c4b5fd', '#22d3ee') } },
  blick: { label: 'Augen & Blick', kind: 'look', items: {
    stern: I('Sternenaugen', 90, 'stern', '#e0f2fe', ''), sichel: I('Lächelnde Augen', 90, 'sichel', '#e0f2fe', ''), spirale: I('Spiralblick', 130, 'spirale', '#22d3ee', ''), dritt: I('Drittes Auge', 220, 'dritt', '#a78bfa', '#e0f2fe'),
    brille: I('Gelehrtenbrille', 150, 'brille', '#a78bfa', ''), visier: I('Prisma-Visier', 240, 'visier', '#22d3ee', '#f472b6'), tausend: I('Tausend Augen', 400, 'tausend', '#e0f2fe', '#a78bfa') } },
  haar: { label: 'Strahlenhaar', kind: 'look', items: {
    flut: I('Gaṅgā-Locken', 130, 'wellen', '#60a5fa', '#a5f3fc'), glut: I('Feuermähne', 150, 'strahlen', '#f472b6', '#c4b5fd'), farn: I('Farnlocken', 200, 'farn', '#34d399', '#5eead4'), nacht: I('Nachtschleier', 170, 'wellen', '#4c1d95', '#a78bfa'), blitz: I('Blitzhaar', 220, 'strahlen', '#22d3ee', '#ffffff'), rosen: I('Spirallocken', 240, 'spiralen', '#f472b6', '#fb7185') } },
  gewand: { label: 'Gewänder', kind: 'look', items: {
    schal: I('Lotusschal', 80, 'schal', '#f472b6', '#a78bfa'), sari: I('Sternensari', 180, 'sari', '#be185d', '#a78bfa'), nebel: I('Nebeltuch', 200, 'sari', '#4338ca', '#22d3ee'), mala: I('Rudrākṣa-Mālā', 160, 'mala', '#6d28d9', '#a78bfa'), perlen: I('Perlenkette', 190, 'mala', '#e2e8f0', '#22d3ee'),
    mandala: I('Mandala-Mantel', 380, 'mandala', '#a78bfa', '#22d3ee'), guertel: I('Sonnengürtel', 150, 'guertel', '#a78bfa', '#fb7185'), blatt: I('Palmblatt-Robe', 260, 'sari', '#0d9488', '#c4b5fd') } },
  schwingen: { label: 'Schwingen', kind: 'look', items: {
    hamsa: I('Haṃsa-Schwingen', 220, 'feder', '#f8fafc', '#cbd5e1'), garuda: I('Garuḍa-Schwingen', 420, 'feder', '#a78bfa', '#b91c1c'), falter: I('Falterflügel', 240, 'falter', '#a78bfa', '#f472b6'), blatt: I('Blattflügel', 200, 'falter', '#34d399', '#5eead4'), licht: I('Lichtgitter', 460, 'gitter', '#22d3ee', '#a78bfa'), nacht: I('Nachtflügel', 300, 'feder', '#1e1b4b', '#6366f1'), pfau: I('Pfauenrad', 700, 'pfau', '#0ea5e9', '#16a34a') } },
  gefaehrte: { label: 'Gefährten', kind: 'look', items: {
    hamsa: I('Haṃsa, der Schwan', 260, 'vogel', '#f8fafc', '#f472b6'), papagei: I('Śuka, der Papagei', 240, 'vogel', '#4ade80', '#ef4444'), schlange: I('Nāga, die Schlange', 300, 'schlange', '#34d399', '#c4b5fd'), schild: I('Kūrma, die Schildkröte', 280, 'schildkroete', '#0d9488', '#c4b5fd'), maus: I('Mūṣika, die Maus', 200, 'maus', '#94a3b8', '#fbcfe8'), klein: I('Kleines Echo deiner selbst', 420, 'echo', '', ''), biene: I('Bhramara, die Biene', 180, 'biene', '#67e8f9', '#1e293b'), komet: I('Zahmer Komet', 220, 'komet', '#a5f3fc', '#f472b6') } },
  aura: { label: 'Auren', kind: 'look', items: {
    ringe: I('Klangringe', 120, 'ringe', '#22d3ee', ''), bluete: I('Blume des Lebens', 320, 'blume', '#a78bfa', ''), sterne: I('Sternenstaub', 160, 'sterne', '#e0f2fe', ''), yantra: I('Yantra', 480, 'yantra', '#a78bfa', '#fb7185'), flammen: I('Flammenkranz', 300, 'flammen', '#f472b6', '#c4b5fd'), mandel: I('Mandelbrot-Schatten', 650, 'mandel', '#a78bfa', '#22d3ee'), goldspirale: I('Goldene Spirale', 360, 'gold', '#a78bfa', '') } },
  helm: { label: 'Helme', kind: 'armor', excludes: 'krone', items: { blatt: I('Blatthelm', 100, 'helm', '#0d9488', '#5eead4', { def: 5 }), kupfer: I('Amethysthelm', 180, 'helm', '#6d28d9', '#93c5fd', { def: 9 }), tempel: I('Tempelhelm', 320, 'helm', '#64748b', '#22d3ee', { def: 15 }), kristall: I('Kristallhelm', 550, 'helm', '#a78bfa', '#e0f2fe', { def: 24 }) } },
  brust: { label: 'Brustpanzer', kind: 'armor', items: { rinde: I('Rindenpanzer', 120, 'brust', '#4c1d95', '#a78bfa', { def: 7 }), schuppen: I('Nāga-Schuppen', 260, 'schuppen', '#0f766e', '#34d399', { def: 14 }), kavaca: I('Kavaca, die Sternenrüstung', 480, 'brust', '#6d28d9', '#c4b5fd', { def: 22 }), mantra: I('Mantra-Panzer', 800, 'mantra', '#4338ca', '#c4b5fd', { def: 34 }) } },
  schultern: { label: 'Schulterstücke', kind: 'armor', items: { muschel: I('Muschelschultern', 90, 'schulter', '#fda4af', '#fff1f2', { def: 4 }), stein: I('Steinschultern', 170, 'schulter', '#64748b', '#cbd5e1', { def: 8 }), sonne: I('Sonnenschultern', 340, 'schulter', '#818cf8', '#e0f2fe', { def: 14 }) } },
  haende: { label: 'Armreife', kind: 'armor', items: { faden: I('Schutzfaden', 60, 'reif', '#ef4444', '#a78bfa', { def: 3 }), silber: I('Silberreife', 150, 'reif', '#cbd5e1', '#64748b', { def: 7 }), gold: I('Sternenreife', 300, 'reif', '#a78bfa', '#6d28d9', { def: 12 }) } },
  fuesse: { label: 'Schwebekerne', kind: 'armor', items: { stein: I('Schwebestein', 90, 'kern', '#64748b', '#22d3ee', { def: 4 }), lotus: I('Lotussitz', 220, 'lotussitz', '#f472b6', '#fbcfe8', { def: 10 }), wolke: I('Donnerwolke', 380, 'wolke', '#64748b', '#c4b5fd', { def: 16 }) } },
  schild: { label: 'Schilde', kind: 'armor', items: { mond: I('Mondschild', 140, 'schild', '#94a3b8', '#f8fafc', { def: 8 }), sonne: I('Sonnenschild', 320, 'schild', '#818cf8', '#e0f2fe', { def: 15 }), yantra: I('Yantra-Schild', 620, 'yschild', '#6d28d9', '#a78bfa', { def: 26 }) } }
};
export const GEAR = {
  shieldcell: { name: 'Schutzfaden', desc: '+10 Rüstung', price: 25 }, armor20: { name: 'Schutzmantra', desc: '+20 Rüstung', price: 45 }, armor50: { name: 'Großes Schutzmantra', desc: '+50 Rüstung', price: 100 },
  medkit: { name: 'Tulsi-Tee', desc: '+25 HP', price: 30 }, repair: { name: 'Lotusmilch', desc: '+50 HP', price: 55 }, fullrepair: { name: 'Amṛta', desc: 'HP ganz voll', price: 90 },
  revive: { name: 'Rettungskapsel', desc: 'Bei 0 HP: volle Heilung ohne Kosten', price: 150 },
  hint: { name: 'Hinweis-Kristall', desc: 'Streicht zwei falsche Antworten', price: 40 }, hint3: { name: '3 Hinweis-Kristalle', desc: 'Im Bündel günstiger', price: 100 },
  boost: { name: 'Resonanz-Zünder', desc: '15 s doppelte Punkte, wann du willst', price: 60 }, boost3: { name: '3 Resonanz-Zünder', desc: 'Im Bündel günstiger', price: 150 },
  maxhp: { name: 'Herzerweiterung', desc: 'Max-HP dauerhaft +10', price: 250 }, maxarmor: { name: 'Rüstungskern', desc: 'Max-Rüstung dauerhaft +25', price: 300 }, xpchip: { name: 'Weisheitsperle', desc: '+50 Erfahrung', price: 80 }
};
export const SLOTS = Object.keys(SHOP);
export function gearStats(eq) {
  const o = { def: 0, crit: 0, pts: 0 };
  for (const s of SLOTS) { const it = eq[s] && SHOP[s].items[eq[s]]; if (it) { o.def += it.def; o.crit += it.crit; o.pts += it.pts; } }
  return o;
}

const S = (c, w = 2, x = '') => `fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}`;
// ---- Teile ----
const DRAW = {
  aura(it, id) { const c = it.c; switch (it.style) {
    case 'ringe': return [36, 45, 54].map((r, i) => `<circle cx="60" cy="64" r="${r}" ${S(c, 1.2, `opacity="${.6 - i * .16}" stroke-dasharray="${8 + i * 6} ${5 + i * 3}"`)}/>`).join('');
    case 'blume': return Array.from({ length: 6 }, (_, i) => `<circle cx="${r1(60 + 22 * Math.cos(i * T / 6))}" cy="${r1(64 + 22 * Math.sin(i * T / 6))}" r="22" ${S(c, 1, 'opacity=".6"')}/>`).join('') + `<circle cx="60" cy="64" r="22" ${S(c, 1, 'opacity=".6"')}/><circle cx="60" cy="64" r="45" ${S(c, 1.5, 'opacity=".7"')}/>`;
    case 'sterne': return Array.from({ length: 22 }, (_, i) => { const a = i * 2.4, r = 34 + (i * 7) % 24; return `<polygon points="${poly(60 + r * Math.cos(a), 64 + r * Math.sin(a), 1.2 + i % 3, 4, a, .6)}" fill="${c}" opacity="${.5 + (i % 4) * .15}"/>`; }).join('');
    case 'yantra': return `<rect x="16" y="20" width="88" height="88" ${S(it.c, 1.2, 'opacity=".6"')}/><circle cx="60" cy="64" r="43" ${S(it.c2, 1.2, 'opacity=".7"')}/>` + [0, 1, 2].map(i => `<polygon points="${poly(60, 64, 42 - i * 6, 3, -T / 4)}" ${S(it.c, 1.2, 'opacity=".75"')}/><polygon points="${poly(60, 64, 42 - i * 6, 3, T / 4)}" ${S(it.c2, 1.2, 'opacity=".75"')}/>`).join('');
    case 'flammen': return Array.from({ length: 18 }, (_, i) => `<path d="M60 20q6 -8 0 -16q-6 8 0 16" transform="rotate(${i * 20} 60 64)" fill="${i % 2 ? it.c : it.c2}" opacity=".7"/>`).join('');
    case 'mandel': return `<g opacity=".5" fill="${it.c}"><path d="M78 64c0-22-16-34-34-34 10 6 14 16 14 34s-4 28-14 34c18 0 34-12 34-34z" transform="translate(6 0) scale(1.05)"/><circle cx="34" cy="64" r="17"/><circle cx="14" cy="64" r="6"/><circle cx="6" cy="64" r="2.4"/><circle cx="60" cy="22" r="10"/><circle cx="60" cy="106" r="10"/><circle cx="60" cy="8" r="4"/><circle cx="60" cy="120" r="4"/><circle cx="42" cy="40" r="7" fill="${it.c2}"/><circle cx="42" cy="88" r="7" fill="${it.c2}"/></g>`;
    default: return `<path d="${curve(t => { const a = t * 3.2 * T, r = 3 * Math.exp(a * .145); return [60 + r * Math.cos(a), 64 + r * Math.sin(a)]; }, 130, false)}" ${S(c, 1.8, 'opacity=".7"')}/>`; } },
  schwingen(it) { const one = { 
    feder: Array.from({ length: 7 }, (_, i) => `<path d="M0 0q${14 + i} -${14 - i} ${40 - i * 3.5} ${-16 + i * 8}q-${16} ${6} -${40 - i * 3.5} ${16 - i * 8}" transform="rotate(${-28 + i * 9})" fill="${i % 2 ? it.c2 : it.c}" opacity=".9"/>`).join(''),
    falter: `<path d="M0 0C10 -40 48 -44 46 -18C45 0 20 2 0 0Z" fill="${it.c}" opacity=".75"/><path d="M0 0C16 6 38 12 34 28C28 42 6 22 0 0Z" fill="${it.c2}" opacity=".75"/><circle cx="32" cy="-20" r="6" fill="${it.c2}"/><circle cx="32" cy="-20" r="2.5" fill="#fff"/><circle cx="24" cy="18" r="4" fill="${it.c}"/>`,
    gitter: `<path d="${sier(2, 10, 46, 3)}" transform="rotate(-30)" fill="${it.c}" opacity=".75"/><path d="${sier(2, 10, 34, 2)}" transform="rotate(24)" fill="${it.c2}" opacity=".7"/>`,
    pfau: Array.from({ length: 6 }, (_, i) => { const a = -1.45 + i * .42, x = r1(46 * Math.cos(a)), y = r1(46 * Math.sin(a)); return `<path d="M0 0L${x} ${y}" ${S(it.c2, 2)}/><circle cx="${x}" cy="${y}" r="7" fill="${it.c2}"/><circle cx="${x}" cy="${y}" r="4.4" fill="#a78bfa"/><circle cx="${x}" cy="${y}" r="2.6" fill="${it.c}"/>`; }).join('') }[it.style];
    return `<g transform="translate(70 62)">${one}</g><g transform="translate(50 62) scale(-1 1)">${one}</g>`; },
  haar(it) { const g = f => Array.from({ length: 9 }, (_, i) => f(i, -T / 2 + (i + .5) / 9 * T / 2)).join(''); switch (it.style) {
    case 'strahlen': return g((i, a) => `<polygon points="${r1(60 + 22 * Math.cos(a - .16))},${r1(60 + 22 * Math.sin(a - .16))} ${r1(60 + (42 + i % 2 * 9) * Math.cos(a))},${r1(60 + (42 + i % 2 * 9) * Math.sin(a))} ${r1(60 + 22 * Math.cos(a + .16))},${r1(60 + 22 * Math.sin(a + .16))}" fill="${i % 2 ? it.c : it.c2}"/>`);
    case 'farn': return g((i, a) => `<path d="${branch(60 + 24 * Math.cos(a), 60 + 24 * Math.sin(a), a, 9, 3, .55)}" ${S(i % 2 ? it.c : it.c2, 1.4)}/>`);
    case 'spiralen': return g((i, a) => `<g transform="translate(${r1(60 + 25 * Math.cos(a))} ${r1(60 + 25 * Math.sin(a))}) rotate(${r1(a * 57.3)})"><path d="${curve(t => { const q = t * 1.8 * T; const r = 9 * (1 - t); return [9 - r * Math.cos(q), r * Math.sin(q)]; }, 34, false)}" ${S(i % 2 ? it.c : it.c2, 2.2)}/></g>`);
    default: return [-1, 1].map(d => [0, 1, 2, 3].map(i => `<path d="M${60 + d * (6 + i * 5)} ${40 + i * 3}q${d * (16 + i * 2)} ${10 + i * 3} ${d * 10} ${26}t${d * (6 + i)} ${24}" ${S(i % 2 ? it.c : it.c2, 3.2)}/>`).join('')).join(''); } },
  gewand(it) { switch (it.style) {
    case 'schal': return `<path d="M36 74q24 16 48 0l3 7q-27 18 -54 0z" fill="${it.c}"/><path d="M74 84l8 26 -10 -2 -6 -20z" fill="${it.c}"/><path d="M36 78q24 15 48 0" ${S(it.c2, 1.2)}/>`;
    case 'mala': return Array.from({ length: 17 }, (_, i) => { const a = Math.PI * (.08 + .84 * i / 16); return `<circle cx="${r1(60 - 25 * Math.cos(a))}" cy="${r1(70 + 25 * Math.sin(a))}" r="2.6" fill="${i === 8 ? it.c2 : it.c}" stroke="#0f172a" stroke-width=".5"/>`; }).join('') + `<path d="M60 98v7" ${S(it.c2, 3)}/>`;
    case 'guertel': return `<path d="M35 84q25 13 50 0l1 7q-26 13 -52 0z" fill="${it.c}"/><circle cx="60" cy="94" r="6.5" fill="${it.c2}" stroke="${it.c}" stroke-width="2"/>${petals(60, 94, 5, 2, 6, 0, '#fff')}`;
    case 'mandala': return `<path d="M36 74Q60 88 84 74L98 116Q60 134 22 116Z" fill="${it.c}" opacity=".55"/>` + [10, 18, 26].map((r, i) => `<g clip-path="none">${petals(60, 102, r, 4, 12, i * .04, i % 2 ? it.c : it.c2, 'opacity=".5"')}</g>`).join('');
    default: return `<path d="M38 72Q60 86 82 74L94 118Q78 124 70 118Q60 126 50 118Q40 124 26 118Z" fill="${it.c}" opacity=".88"/><path d="M82 70Q58 92 32 112l-4 7Q64 100 88 78z" fill="${it.c2}" opacity=".85"/>${[0, 1, 2, 3, 4].map(i => `<circle cx="${44 + i * 9}" cy="${112 - i % 2 * 5}" r="1.4" fill="${it.c2}"/>`).join('')}`; } },
  brust(it) { const base = `<path d="M42 72Q60 80 78 72L82 86Q74 102 60 104Q46 102 38 86Z" fill="${it.c}" stroke="${it.c2}" stroke-width="1.8"/>`; return base + (it.style === 'schuppen' ? [0, 1, 2].map(r => Array.from({ length: 5 - r }, (_, i) => `<path d="M${46 + r * 3.2 + i * 6.4} ${80 + r * 7}q3.2 6 6.4 0" ${S(it.c2, 1.4)}/>`).join('')).join('') : it.style === 'mantra' ? `<text x="60" y="97" text-anchor="middle" font-size="19" font-family="Tiro Deva,serif" fill="${it.c2}">ॐ</text>` : `<path d="M60 76v26M46 88q14 8 28 0" ${S(it.c2, 1.5)}/><circle cx="60" cy="87" r="4.5" fill="${it.c2}"/>`); },
  schultern: it => [-1, 1].map(d => `<path d="M${60 + d * 20} 74q${d * 6} -13 ${d * 18} -5q${d * 3} 7 ${-d * 2} 13q${-d * 9} 1 ${-d * 16} -8" fill="${it.c}" stroke="${it.c2}" stroke-width="1.6"/><path d="M${60 + d * 25} 73q${d * 6} -5 ${d * 11} 1" ${S(it.c2, 1.4)}/>`).join(''),
  haende: it => [-1, 1].map(d => `<ellipse cx="${60 + d * 35}" cy="78" rx="3.6" ry="6.4" fill="${it.c}" stroke="${it.c2}" stroke-width="1.6"/>`).join(''),
  fuesse(it) { return it.style === 'lotussitz' ? `<g transform="translate(60 126) scale(1 .5)">${petals(0, 0, 32, 11, 9, -.33 + .0, it.c, `stroke="${it.c2}" stroke-width="1"`)}</g><ellipse cx="60" cy="127" rx="22" ry="5" fill="${it.c2}" opacity=".8"/>` : it.style === 'wolke' ? `<g fill="${it.c}"><circle cx="44" cy="126" r="8"/><circle cx="58" cy="122" r="10"/><circle cx="73" cy="126" r="8"/><rect x="40" y="126" width="38" height="8" rx="4"/></g><path d="M60 128l-5 7h6l-4 6" ${S(it.c2, 2.2)}/>` : `<polygon points="${poly(60, 128, 11, 6, 0)}" fill="${it.c}" stroke="${it.c2}" stroke-width="1.8"/><polygon points="${poly(60, 128, 5, 6, .5)}" fill="${it.c2}"/>`; },
  helm: it => `<path d="M35 56Q34 26 60 22Q86 26 85 56L79 50Q60 40 41 50Z" fill="${it.c}" stroke="${it.c2}" stroke-width="2"/><path d="M60 22v-9M60 24v18" ${S(it.c2, 2.4)}/><circle cx="60" cy="12" r="3.4" fill="${it.c2}"/>`,
  krone(it) { switch (it.style) {
    case 'lotus': return `<g transform="translate(60 38) scale(1 .85)">${[-2, 2, -1, 1, 0].map(i => `<path d="M0 0q8 -12 0 -25q-8 13 0 25" transform="rotate(${i * 27})" fill="${i % 2 ? it.c : it.c2}" stroke="${it.c}" stroke-width=".8"/>`).join('')}</g>`;
    case 'mond': return `<path d="M46 26A15 15 0 1 0 74 26A17 13 0 0 1 46 26Z" fill="${it.c}" stroke="${it.c2}"/>`;
    case 'flamme': return [-2, -1, 0, 1, 2].map(i => `<path d="M${60 + i * 8} 38q-7 -${10 + (2 - Math.abs(i)) * 5} 0 -${20 + (2 - Math.abs(i)) * 6}q8 ${12} 0 ${20 + (2 - Math.abs(i)) * 6}" fill="${i % 2 ? it.c2 : it.c}"/>`).join('');
    case 'geweih': return `<path d="${branch(52, 38, -2.15, 13, 4, .48)}" ${S(it.c, 1.9)}/><path d="${branch(68, 38, -.99, 13, 4, .48)}" ${S(it.c2, 1.9)}/>`;
    case 'sierp': return `<path d="${sier(42, 38, 36, 3)}" fill="${it.c}"/><path d="M42 38h36" ${S(it.c2, 2)}/>`;
    case 'mukuta': return `<path d="M42 40L44 24L52 31L60 8L68 31L76 24L78 40Q60 33 42 40Z" fill="${it.c}" stroke="#6d28d9" stroke-width="1.2"/><circle cx="60" cy="27" r="3.4" fill="${it.c2}"/><circle cx="49" cy="34" r="1.8" fill="#22d3ee"/><circle cx="71" cy="34" r="1.8" fill="#22d3ee"/>`;
    case 'sonne': return `<g>${Array.from({ length: 12 }, (_, i) => `<path d="M60 8v-6" transform="rotate(${i * 30} 60 20)" ${S(it.c, 2)}/>`).join('')}<circle cx="60" cy="20" r="9.5" fill="${it.c}" stroke="${it.c2}" stroke-width="2"/></g>`;
    default: return `<text x="60" y="29" text-anchor="middle" font-size="27" font-family="Tiro Deva,serif" fill="${it.c}" stroke="${it.c2}" stroke-width=".5">ॐ</text>`; } },
  schild: it => `<circle cx="22" cy="92" r="14" fill="${it.c}" stroke="${it.c2}" stroke-width="2.4"/>` + (it.style === 'yschild' ? `<polygon points="${poly(22, 92, 10, 3, -T / 4)}" ${S(it.c2, 1.4)}/><polygon points="${poly(22, 92, 10, 3, T / 4)}" ${S(it.c2, 1.4)}/><circle cx="22" cy="92" r="1.8" fill="${it.c2}"/>` : petals(22, 92, 10, 3, 8, 0, it.c2, 'opacity=".9"')),
  werkzeug(it) { const g = b => `<g transform="translate(99 80) rotate(14)">${b}</g>`; switch (it.style) {
    case 'feder': return g(`<path d="M0 22L-2.4 -20L2.4 -20Z" fill="${it.c}" stroke="${it.c2}"/><path d="M-2.4 14L0 26L2.4 14Z" fill="${it.c2}"/><path d="M-2.4 -10h4.8M-2.4 0h4.4" ${S(it.c2, 1)}/>`);
    case 'pfau': return g(`<path d="M0 24V-14" ${S(it.c2, 2)}/><ellipse cx="0" cy="-22" rx="9" ry="12" fill="${it.c2}"/><ellipse cx="0" cy="-22" rx="6" ry="8" fill="#a78bfa"/><circle cx="0" cy="-21" r="4" fill="${it.c}"/>`);
    case 'gabel': return g(`<path d="M0 24V4M-6 -22V-4Q-6 4 0 4Q6 4 6 -4V-22" ${S(it.c, 3.4)}/><path d="M-13 -20q-4 6 0 12M13 -20q4 6 0 12" ${S('#22d3ee', 1.4, 'opacity=".8"')}/>`);
    case 'floete': return `<g transform="translate(94 78) rotate(-24)"><rect x="-24" y="-2.6" width="50" height="5.2" rx="2.6" fill="${it.c}" stroke="${it.c2}"/>${[0, 1, 2, 3, 4].map(i => `<circle cx="${-6 + i * 6}" cy="0" r="1.2" fill="${it.c2}"/>`).join('')}</g>`;
    case 'muschel': return g(`<path d="M0 18C-14 10 -15 -10 0 -18C13 -14 15 6 0 18Z" fill="${it.c}" stroke="${it.c2}" stroke-width="1.6"/><path d="M-9 -4q9 -8 18 0M-9 3q9 -7 17 0M-5 10q6 -4 10 0" ${S(it.c2, 1.3)}/>`);
    case 'rad': return `<g transform="translate(101 74)"><g class="ws-dreh">${petals(0, 0, 19, 4, 12, 0, it.c2)}<circle r="13" ${S(it.c, 3)}/><circle r="4" fill="${it.c}"/></g></g>`;
    case 'dreizack': return g(`<path d="M0 30V-14M-9 -26Q-10 -12 0 -12Q10 -12 9 -26M0 -12V-30" ${S(it.c, 2.8)}/><path d="M-6 -5L6 1V-5L-6 1Z" fill="${it.c2}"/>`);
    case 'vina': return g(`<path d="M0 20V-22" ${S(it.c2, 3.4)}/><circle cx="0" cy="19" r="9" fill="${it.c}" stroke="${it.c2}" stroke-width="1.6"/><circle cx="0" cy="-18" r="5.6" fill="${it.c}" stroke="${it.c2}" stroke-width="1.6"/><path d="M-1.4 16V-20M1.4 16V-20" ${S('#fff', .6)}/>`);
    default: return g(`<path d="M0 -4C-9 -9 -8 -18 0 -23C8 -18 9 -9 0 -4C-3 -10 -3 -15 0 -23M0 4C-9 9 -8 18 0 23C8 18 9 9 0 4" fill="${it.c}" fill-opacity=".5" stroke="${it.c}" stroke-width="1.8"/><circle r="4.6" fill="${it.c2}"/><path d="M0 -23v-5M0 23v5" ${S(it.c2, 1.8)}/>`); } },
  gefaehrte(it, id, eq) { const g = b => `<g transform="translate(20 34)"><g class="ws-freund">${b}</g></g>`; switch (it.style) {
    case 'vogel': return g(`<ellipse cx="0" cy="2" rx="9" ry="6" fill="${it.c}"/><path d="M6 0Q12 -10 7 -13" ${S(it.c, 4)}/><path d="M8 -13l6 1 -5 2.4z" fill="${it.c2}"/><circle cx="7.4" cy="-13.4" r=".9" fill="#0f172a"/><path d="M-4 0q-8 -9 -11 -3q3 6 10 5" fill="${it.c}" stroke="#0f172a" stroke-width=".5"/>`);
    case 'schlange': return g(`<path d="${curve(t => [-14 + t * 26, 6 * Math.sin(t * 2 * T) + 4 - t * 8], 50, false)}" ${S(it.c, 4)}/><circle cx="12" cy="-5" r="4.2" fill="${it.c}"/><circle cx="13" cy="-6" r="1" fill="#0f172a"/><path d="M16 -5l5 -1" ${S('#ef4444', 1)}/>`);
    case 'schildkroete': return g(`<path d="M-12 5Q-10 -9 1 -9T13 5Z" fill="${it.c}"/><path d="M-6 4L-2 -4L5 -4L8 4" ${S(it.c2, 1.2)}/><circle cx="15" cy="1" r="3.6" fill="${it.c2}"/><circle cx="16" cy="0" r=".8" fill="#0f172a"/><path d="M-8 5v4M7 5v4" ${S(it.c2, 3)}/>`);
    case 'maus': return g(`<ellipse cx="0" cy="3" rx="9" ry="6" fill="${it.c}"/><circle cx="8" cy="-2" r="5" fill="${it.c}"/><circle cx="5" cy="-7" r="3" fill="${it.c2}"/><circle cx="11" cy="-7" r="3" fill="${it.c2}"/><circle cx="10" cy="-2" r=".9" fill="#0f172a"/><path d="M-9 4q-8 0 -8 -8" ${S(it.c2, 1.4)}/>`);
    case 'biene': return g(`<ellipse cx="-2" cy="-7" rx="5" ry="7" fill="#e0f2fe" opacity=".7" transform="rotate(-20)"/><ellipse cx="0" cy="2" rx="9" ry="6" fill="${it.c}"/><path d="M-3 -3.6v11M2 -3.8v11.4" ${S(it.c2, 2)}/><circle cx="6.6" cy="1" r="1" fill="${it.c2}"/>`);
    case 'komet': return g(`<path d="M0 0L-18 9M0 -3L-15 2M2 3L-12 14" ${S(it.c2, 2, 'opacity=".7"')}/><circle r="6" fill="${it.c}"/><circle cx="2" cy="-1" r=".9" fill="#0f172a"/><circle cx="-2" cy="-1" r=".9" fill="#0f172a"/>`);
    default: { const f = FORM[eq.form] || FORM.indigo; return g(`<path d="${rose(0, 0, 11, f.k, f.dep, 0, 90)}" fill="${f.a}" fill-opacity=".25" stroke="${f.a}" stroke-width="1.2"/><circle cx="-2.4" cy="0" r="1.2" fill="#fff"/><circle cx="2.4" cy="0" r="1.2" fill="#fff"/>`); } } }
};

function eyes(blick, mood, f) {
  const it = blick && SHOP.blick.items[blick], L = [50, 70], y = 59;
  if (mood === 'hurt') return L.map(x => `<path d="M${x - 5} ${y - 4}l10 8M${x + 5} ${y - 4}l-10 8" ${S('#fff', 2.4)}/>`).join('');
  if (mood === 'joy') return L.map(x => `<path d="M${x - 6} ${y + 2}q6 -9 12 0" ${S('#fff', 3)}/>`).join('');
  const norm = L.map(x => `<ellipse class="ws-lid" cx="${x}" cy="${y}" rx="5.8" ry="7.4" fill="#fff"/><circle class="ws-lid" cx="${x}" cy="${y + .6}" r="3.6" fill="#0b1026"/><circle cx="${x + 1.5}" cy="${y - 1.4}" r="1.3" fill="#fff"/>`).join('');
  switch (it && it.style) {
    case 'stern': return L.map(x => `<polygon points="${poly(x, y, 8, 4, 0, 2.6)}" fill="${it.c}"/>`).join('');
    case 'sichel': return L.map(x => `<path d="M${x - 6} ${y + 2}q6 -9 12 0" ${S(it.c, 3)}/>`).join('');
    case 'spirale': return L.map(x => `<circle cx="${x}" cy="${y}" r="7.4" fill="#fff"/><path d="${curve(t => { const a = t * 2.4 * T; return [x + 6.4 * t * Math.cos(a), y + 6.4 * t * Math.sin(a)]; }, 44, false)}" ${S('#0e7490', 1.5)}/>`).join('');
    case 'dritt': return norm + `<g transform="translate(60 43)"><path d="M0 -8Q7 0 0 8Q-7 0 0 -8Z" fill="${it.c2}"/><circle r="2.8" fill="${it.c}"/></g>`;
    case 'brille': return norm + L.map(x => `<circle cx="${x}" cy="${y}" r="9" ${S(it.c, 2)}/>`).join('') + `<path d="M59 ${y - 1}h2" ${S(it.c, 2)}/>`;
    case 'visier': return `<path d="M40 52Q60 46 80 52L77 65Q60 70 43 65Z" fill="${it.c}" opacity=".85" stroke="#fff" stroke-width="1"/><path d="M46 54l10 10M56 51l12 14" ${S(it.c2, 2.6, 'opacity=".8"')}/>`;
    case 'tausend': return norm + Array.from({ length: 9 }, (_, i) => { const a = i / 9 * T - T / 4; return `<circle cx="${r1(60 + 24 * Math.cos(a))}" cy="${r1(62 + 24 * Math.sin(a))}" r="2.8" fill="${it.c}"/><circle cx="${r1(60 + 24 * Math.cos(a))}" cy="${r1(62 + 24 * Math.sin(a))}" r="1.2" fill="${it.c2}"/>`; }).join('');
    default: return norm;
  }
}

export function wesenSVG(eq = {}, { size = 100, mood = 'happy', level = 1 } = {}) {
  const f = FORM[eq.form] || FORM.indigo, id = 'w' + (++uid), big = size >= 90, mid = size >= 58;
  const part = s => { const it = eq[s] && SHOP[s].items[eq[s]]; return it && DRAW[s] ? DRAW[s](it, id, eq) : ''; };
  const depth = !mid ? 0 : !big ? 1 : level >= 12 ? 2 : 1;
  const tip = 30, kids = []; // selbstähnliche Kopien an den Schleifenspitzen
  if (depth) for (let i = 0; i < f.k; i++) {
    const a = i / f.k * T, x = 60 + tip * Math.cos(a), y = 62 + tip * Math.sin(a), s = Math.min(7.5, 46 / f.k);
    kids.push(`<path d="${rose(x, y, s, f.k, f.dep, a, 70)}" ${S(i % 2 ? f.b : f.a, .9)}/>`);
    if (depth > 1) for (let j = 0; j < Math.min(f.k, 6); j++) { const b = a + j / Math.min(f.k, 6) * T; kids.push(`<circle cx="${r1(x + s * 1.25 * Math.cos(b))}" cy="${r1(y + s * 1.25 * Math.sin(b))}" r="1" fill="${f.c}"/>`); }
  }
  const tail = [[104, 7, 8], [115, 5, 6], [123.5, 3.4, 4], [129, 2, 2.6]].slice(0, mid ? 4 : 3).map(([y, w, h], i) => `<path d="${lissa(60, y - 4, w, h, 1, 2, 40)}" ${S(i % 2 ? f.b : f.a, 1.8 - i * .3)}/>`).join('');
  const arms = [-1, 1].map(d => `<path d="${spiral(60 + d * 24, 78, d, 1.6, 9)}" ${S(d < 0 ? f.a : f.b, 3)}/>`).join('');
  return `<svg class="wesen ${big ? 'lebt' : ''}" viewBox="0 0 120 140" width="${size}" height="${r1(size * 140 / 120)}" role="img" aria-label="Spanda, dein Schleifenwesen">
    <defs><radialGradient id="${id}g"><stop offset="0" stop-color="${f.c}" stop-opacity=".95"/><stop offset=".45" stop-color="${f.a}" stop-opacity=".75"/><stop offset="1" stop-color="${f.b}" stop-opacity=".25"/></radialGradient>
    <linearGradient id="${id}l" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${f.a}"/><stop offset="1" stop-color="${f.b}"/></linearGradient>
    <radialGradient id="${id}h"><stop offset="0" stop-color="${f.b}" stop-opacity=".45"/><stop offset="1" stop-color="${f.b}" stop-opacity="0"/></radialGradient></defs>
    ${part('aura')}<circle cx="60" cy="64" r="50" fill="url(#${id}h)"/>
    ${part('schwingen')}${part('haar')}
    <g class="ws-schwanz">${tail}</g>
    <g class="ws-dreh">${kids.join('')}<path d="${rose(60, 62, 31, f.k, f.dep, 0, mid ? 260 : 120)}" fill="url(#${id}g)" fill-opacity=".55" stroke="url(#${id}l)" stroke-width="1.8"/></g>
    ${mid ? `<g class="ws-dreh r"><path d="${rose(60, 62, 25, f.k + 3, .3, .2, 240)}" ${S(f.c, .9, 'opacity=".7"')}/></g>` : ''}
    <circle cx="60" cy="62" r="19.5" fill="#0b1026" opacity=".62"/><circle cx="60" cy="62" r="19.5" ${S(f.a, 1.2, 'opacity=".8"')}/>
    ${arms}${part('gewand')}${part('brust')}${part('schultern')}${part('haende')}
    ${eyes(eq.blick, mood, f)}<path d="${mood === 'hurt' ? 'M55 73q5 -4 10 0' : 'M54 70q6 6 12 0'}" ${S(f.c, 2)}/>
    ${part('fuesse')}${part('helm')}${eq.helm ? '' : part('krone')}${part('schild')}${part('werkzeug')}${part('gefaehrte')}
  </svg>`;
}

// ---------- Granthis: Torusknoten, die sich mit jeder richtigen Antwort lockern ----------
export const GRANTHI = {
  S1: { name: 'Rekhā-Granthi', de: 'der Linien-Knoten', p: 2, q: 3, a: '#a78bfa', b: '#22d3ee' }, S2: { name: 'Saṃyoga-Granthi', de: 'der Verbindungs-Knoten', p: 2, q: 5, a: '#e879f9', b: '#fb7185' }, S3: { name: 'Dhvani-Granthi', de: 'der Klang-Knoten', p: 3, q: 4, a: '#f472b6', b: '#a78bfa' },
  S4: { name: 'Vibhakti-Granthi', de: 'der Fall-Knoten mit acht Armen', p: 3, q: 8, a: '#38bdf8', b: '#34d399' }, S5: { name: 'Kriyā-Granthi', de: 'der Tat-Knoten', p: 4, q: 5, a: '#34d399', b: '#67e8f9' }, S6: { name: 'Mantra-Granthi', de: 'der Mantra-Knoten', p: 3, q: 7, a: '#f472b6', b: '#67e8f9' }, S7: { name: 'Grantha-Granthi', de: 'der Buch-Knoten', p: 5, q: 8, a: '#fb7185', b: '#a78bfa' }
};
export function granthiSVG(lv, { size = 120, loose = 0 } = {}) {
  const g = GRANTHI[lv], id = 'k' + (++uid), n = 60 * g.q, amp = 17 * (1 - loose), P = [];
  for (let i = 0; i <= n; i++) { const t = i / n * T, r = 34 + amp * Math.cos(g.q * t); const pp = loose >= 1 ? 1 : g.p; P.push([60 + r * Math.cos(pp * t), 60 + r * Math.sin(pp * t), Math.sin(g.q * t)]); }
  // in Abschnitte teilen und nach Tiefe sortieren: so entsteht das Über und Unter
  const seg = []; const step = 6;
  for (let i = 0; i < n; i += step) { const s = P.slice(i, i + step + 2); seg.push({ z: s[Math.floor(s.length / 2)][2], d: s.map((p, j) => (j ? 'L' : 'M') + r1(p[0]) + ' ' + r1(p[1])).join(''), h: i / n }); }
  seg.sort((x, y) => x.z - y.z);
  const w = 7 - g.q * .25;
  return `<svg class="granthi" viewBox="0 0 120 120" width="${size}" height="${size}" role="img" aria-label="${g.name}"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${g.a}"/><stop offset="1" stop-color="${g.b}"/></linearGradient></defs>
    <g class="ws-dreh">${seg.map(s => `<path d="${s.d}" fill="none" stroke="#020617" stroke-width="${r1(w + 3.4)}"/><path d="${s.d}" fill="none" stroke="${s.z > 0 ? g.a : g.b}" stroke-width="${r1(w)}" stroke-linecap="round" opacity="${r1(.75 + .25 * s.z)}"/>`).join('')}</g>
    <path d="M44 60Q60 ${r1(48 - loose * 2)} 76 60Q60 ${r1(72 + loose * 2)} 44 60Z" fill="#020617" stroke="url(#${id})" stroke-width="2"/><circle cx="60" cy="60" r="${r1(5 + loose * 1.5)}" fill="url(#${id})"/><circle cx="60" cy="60" r="2" fill="#020617"/></svg>`;
}
