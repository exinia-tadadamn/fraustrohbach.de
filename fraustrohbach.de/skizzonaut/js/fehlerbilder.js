// Kleine Vergleichszeichnungen zum Fehlerkatalog: [hakt, besser], je 160 × 120
import { katze } from './figuren.js';

const r = v => Math.round(v * 10) / 10;
const P = (d, w = 2, x = '') => `<path d="${d}" stroke-width="${w}" ${x}/>`;
const L = (a, b, c, d, w = 2) => P(`M${r(a)} ${r(b)}L${r(c)} ${r(d)}`, w);
const C = (x, y, a, w = 2, e = '') => `<circle cx="${r(x)}" cy="${r(y)}" r="${r(a)}" stroke-width="${w}" ${e}/>`;
const E = (x, y, a, b, rot = 0, w = 2, e = '') => `<ellipse cx="${r(x)}" cy="${r(y)}" rx="${r(a)}" ry="${r(b)}" stroke-width="${w}" ${rot ? `transform="rotate(${rot} ${x} ${y})"` : ''} ${e}/>`;
const R = (x, y, b, h, e = '', w = 2) => `<rect x="${r(x)}" y="${r(y)}" width="${r(b)}" height="${r(h)}" stroke-width="${w}" ${e}/>`;
const F = o => `fill="currentColor" stroke="none" opacity="${o}"`;
const V = F(1), DUNKEL = 'fill="#0a1122"';
const n = (k, f) => Array.from({ length: k }, (_, i) => f(i)).join('');
// Linien in einer Kugel; b(t) = Durchhang bei Höhe t von -1 bis 1
const kugel = (b, dick = () => 1.5) => C(80, 60, 46) + n(9, i => { const t = -.8 + i * .2, h = 46 * Math.sqrt(1 - t * t), y = 60 + t * 46; return P(`M${r(80 - h)} ${r(y)}Q80 ${r(y + b(t))} ${r(80 + h)} ${r(y)}`, dick(i)); });
const strahl = (x, y, w, a, b, d = 2) => L(x + Math.cos(w) * a, y + Math.sin(w) * a, x + Math.cos(w) * b, y + Math.sin(w) * b, d);
const baum = (gleich) => { let s = '', q = [[80, 116, -90, 34]]; for (let e = 0; e < 5; e++) { const neu = []; for (const [x, y, w, l] of q) { const a = w * Math.PI / 180, X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; s += L(x, y, X, Y, gleich ? 3 : 7 * .58 ** e); const k = gleich ? l * .92 : l * .72; if (!gleich || e < 3) neu.push([X, Y, w - 28, k], [X, Y, w + 28, k]); } q = neu; } return `<g ${gleich ? 'transform="translate(16 24) scale(.8)"' : ''}>${s}</g>`; };
const dreh = (k, f, rot) => { let q = [[24, 4], [136, 4], [136, 116], [24, 116]], s = ''; for (let i = 0; i < k; i++) { s += P('M' + q.map(p => p.map(r).join(' ')).join('L') + 'Z', 1.8); const t = typeof f === 'function' ? f(i) : f; q = rot ? q.map((p, j) => { const z = q[(j + 1) % 4]; return [p[0] + (z[0] - p[0]) * t, p[1] + (z[1] - p[1]) * t]; }) : q.map(p => [80 + (p[0] - 80) * (1 - t), 60 + (p[1] - 60) * (1 - t)]); } return s; };
const gang = (x, y, zusatz = '') => R(8, 6, 144, 108) + [[8, 6], [152, 6], [8, 114], [152, 114]].map(([a, b]) => L(a, b, a + (x - a) * .8, b + (y - b) * .8)).join('') + zusatz;
const huegel = (y, h, o) => `<path d="M0 ${y}Q30 ${y - h} 62 ${y - h * .3}T120 ${y - h * .4}T160 ${y - h * .2}V120H0Z" ${F(o)}/>`;
const kaktus = (x, y, s, w = 2) => `<g transform="translate(${x} ${y}) scale(${s})">${P('M0 0V-50M0 -18H-13V-34M0 -26H13V-42', w / s, 'stroke-linecap="round"')}</g>`;
const pose = (x, y, d, w = 0, s = 1) => `<g transform="translate(${x} ${y}) rotate(${w}) scale(${s})">${P(d, 3, 'stroke-linecap="round"')}</g>`;
const LAUF = 'M-34 -6Q-10 -26 22 -14M-34 -6L-52 4M-34 -6L-46 14M20 -12L40 6M20 -12L48 -4M-34 -8Q-52 -22 -60 -14';
const lauf = `${pose(80, 64, LAUF)}${C(110, 42, 10, 3)}${P('M102 36L102 24L110 32L118 24L118 37', 3)}`;
const wellen = (y, a, w) => P(`M6 ${r(y)}Q44 ${r(y - a)} 80 ${r(y)}T154 ${r(y)}`, w);
const stern = (x, y, a) => P(`M${x} ${y - a}L${x + a * .3} ${y - a * .3}L${x + a} ${y}L${x + a * .3} ${y + a * .3}L${x} ${y + a}L${x - a * .3} ${y + a * .3}L${x - a} ${y}L${x - a * .3} ${y - a * .3}Z`, 0, V);
const verlauf = (id, stops) => `<defs><radialGradient id="${id}" cx=".3" cy=".28" r=".85">${stops.map(([o, a]) => `<stop offset="${o}" stop-color="currentColor" stop-opacity="${a}"/>`).join('')}</radialGradient></defs>`;
const kopf = (x, y, s, w = 2) => `<g transform="translate(${x} ${y}) scale(${s})">${P('M-22 -8L-20 -34L-6 -22Q0 -24 6 -22L20 -34L22 -8Q22 18 0 20Q-22 18 -22 -8Z', w / s)}</g>`;
const kiste = (x1, x2) => { const y = 34, a = [80, 48], b = [80, 104], t = .42, p = (q, x, u) => [q[0] + (x - q[0]) * u, q[1] + (y - q[1]) * u], u1 = Math.min(.8, 48 / Math.abs(x1 - 80)), u2 = Math.min(.8, 48 / Math.abs(x2 - 80)); const A = p(a, x1, u1), B = p(b, x1, u1), D = p(a, x2, u2), G = p(b, x2, u2); return L(...a, ...b, 3) + L(...a, ...A) + L(...b, ...B) + L(...A, ...B) + L(...a, ...D) + L(...b, ...G) + L(...D, ...G) + (t ? L(4, y, 156, y, .7) : ''); };

export const BILDER = {
  zitter: [P('M10 80l9 -7l7 5l8 -11l9 6l7 -9l9 5l8 -12l8 6l9 -10l8 5l8 -11l9 6l8 -9l9 3l9 -9', 2.4), P('M10 84Q80 52 150 34', 2.4)],
  stueckel: [n(9, i => P(`M${10 + i * 16} ${r(84 - Math.sin(i / 2.6) * 44 + (i % 2) * 4)}L${29 + i * 16} ${r(84 - Math.sin((i + 1) / 2.6) * 44 - (i % 3))}`, 2.2)), P('M10 86Q78 -6 152 86', 2.4)],
  gleichdick: [kugel(t => 21 * t), kugel(t => 21 * t, i => .8 + i * .3) + P('M122 80A46 46 0 0 1 52 97', 6)],
  zufallsdick: [kugel(t => 21 * t, i => [1, 5, 1.5, 1, 4.5, 1, 5, 1, 2.5][i]), kugel(t => 21 * t, i => .8 + i * .45)],
  abstand: [n(8, i => wellen(20 + [0, 6, 22, 27, 45, 52, 72, 78][i], 22, 1.8)), n(8, i => wellen(20 + i * 11.2, 22, 1.8))],
  zusammen: [n(6, i => P(`M${20 + i * 9} 112Q${50 + i * 4} ${-50 + i * 34} ${84 + i * 2} 60Q${100 + i} ${100 - i * 8} 150 ${100 - i * 9}`, 1.8)), n(6, i => P(`M${14 + i * 10} 114V${60 + i * 3}A${66 - i * 10} ${50 - i * 7} 0 0 1 ${146 - i * 10} ${60 + i * 3}V114`, 1.8))],
  randgerade: [kugel(t => 3 * t), kugel(t => 21 * t)],
  gleichbogen: [kugel(() => 18), kugel(t => 21 * t)],
  ueberrand: [C(80, 60, 44) + n(8, i => L(30 + (i % 3) * 9, 26 + i * 10, 134 - (i % 4) * 9, 26 + i * 10, 1.6)), C(80, 60, 44) + n(8, i => { const y = 26 + i * 10, h = Math.sqrt(44 * 44 - (y - 60) ** 2); return L(80 - h, y, 80 + h, y, 1.6); })],
  echoglatt: [kopf(80, 66, .8) + n(3, i => E(80, 60 - i, 30 + i * 13, 32 + i * 11)), n(4, i => kopf(80, 66, .8 + i * .45))],
  stoerfremd: [n(9, i => i > 2 && i < 6 ? L(6, 12 + i * 12, 58, 12 + i * 12) + L(102, 12 + i * 12, 154, 12 + i * 12) : L(6, 12 + i * 12, 154, 12 + i * 12)) + C(80, 60, 19, 3), n(8, i => { const d = i - 3.5, y = 60 + d * 14, a = Math.sign(d) * Math.max(0, 40 - Math.abs(d) * 9); return P(`M6 ${y}C52 ${y} 48 ${r(y + a)} 80 ${r(y + a)}S108 ${y} 154 ${y}`); }) + C(80, 60, 17, 3)],
  fleckklumpen: [E(80, 66, 34, 44, 0, 0, V) + P('M58 34L60 24L70 28ZM102 34L100 24L90 28Z', 0, V), `<g ${V}>${E(74, 72, 40, 22, -8, 0)}${C(116, 46, 17, 0)}</g>${P('M104 38L103 18L116 30L128 20L130 42Z', 0, V)}${P('M38 74Q14 60 26 30', 7, 'stroke-linecap="round"')}${P('M52 84L46 112M66 88L68 112M98 84L96 112M108 76L118 110', 8, 'stroke-linecap="round"')}`],
  lueckenzu: [R(30, 42, 84, 66, V + ' rx="20"') + C(120, 42, 19, 0, V) + P('M106 34L105 12L120 25L133 14L135 38Z', 0, V), `<g ${V}>${E(74, 58, 42, 18, 0, 0)}${C(122, 40, 17, 0)}</g>${P('M109 32L108 12L121 24L134 14L136 36Z', 0, V)}${P('M44 66L34 110M58 68L64 110M92 68L86 110M102 64L116 108', 8, 'stroke-linecap="round"')}${P('M34 54Q6 46 20 14', 7, 'stroke-linecap="round"')}`],
  formmix: [C(80, 34, 22) + R(54, 56, 52, 30) + P('M50 116L80 86L110 116Z'), C(80, 36, 22) + C(80, 84, 32) + C(56, 112, 7) + C(104, 112, 7) + P('M62 24L60 8L74 15ZM98 24L100 8L86 15Z', 2, V)],
  formrumpf: [R(48, 52, 64, 60) + C(80, 32, 20) + C(40, 74, 9) + C(120, 74, 9), R(48, 52, 64, 60) + R(56, 14, 48, 36) + R(30, 64, 16, 22) + R(114, 64, 16, 22) + R(56, 4, 11, 10) + R(93, 4, 11, 10)],
  gleichegroesse: [katze(34, 104, .62) + katze(80, 104, .62) + katze(126, 104, .62), katze(20, 108, .4) + katze(62, 108, .95) + katze(124, 108, .58)],
  symmetrie: [katze(80, 112, .95).replace(/<path d="M22.*?\/>/, ''), `<g transform="rotate(-9 80 112)">${katze(76, 112, .95)}</g>`],
  astgleich: [baum(true), baum(false)],
  groessennah: [katze(34, 104, .72) + katze(82, 104, .62) + katze(126, 104, .55), katze(44, 110, 1) + katze(100, 110, .42) + katze(134, 110, .15)],
  richtunglos: [C(80, 60, 50) + n(5, i => n(5, j => Math.hypot(i - 2, j - 2) < 2.6 ? E(48 + i * 16, 28 + j * 16, 3, 6, 0, 0, V) : '')), C(80, 60, 50) + n(5, j => n(5, i => { const x = 48 + i * 16, y = 28 + j * 16; return Math.hypot(i - 2, j - 2) < 2.6 ? E(x, y, 3, 7, r((i - 2) * -(j - 2) * 12 + 90), 0, V) : ''; }))],
  glattstueck: [P('M6 70' + n(37, i => `L${10 + i * 4} ${r(70 - Math.sin(i / 11) * 22 + (i % 2 ? 3 : -3))}`), 2), P('M6 78L14 70L12 62L24 66L28 52L22 40L36 34L44 46L40 58L54 62L58 74L70 70L68 54L80 48L76 30L88 22L98 32L94 44L108 52L106 66L118 70L122 58L136 60L134 44L146 38L154 46', 2)],
  allesvoll: [n(9, i => n(7, j => C(14 + i * 16.500, 12 + j * 16, 6, 1.8))), n(4, i => n(7, j => i + j * .4 < 4.4 ? C(14 + i * 16, 12 + j * 16, 6, 1.8) : '')) + C(118, 40, 13, 2.4)],
  keinzentrum: [n(6, i => n(4, j => C(22 + i * 23, 22 + j * 25, 8))), n(6, i => n(4, j => i === 3 && j === 1 ? C(91, 47, 12, 0, V) : C(22 + i * 23, 22 + j * 25, 6, 1)))],
  konkurrenz: [C(42, 60, 26, 0, V) + C(118, 60, 26, 0, V), C(56, 56, 34, 0, V) + C(132, 88, 11, 2)],
  schrumpfungleich: [dreh(6, i => [.1, .32, .12, .4, .1, .2][i], false), dreh(7, .2, false)],
  drehungweg: [dreh(8, .14, false), dreh(14, .12, true)],
  naht: [C(80, 60, 44, 3, 'stroke-dasharray="250 27"') + L(124, 44, 124, 76, 5), C(80, 60, 44, 3) + C(80, 60, 34, 1.5)],
  zitrone: [P('M14 60Q80 8 146 60Q80 112 14 60Z', 2.6), E(80, 60, 66, 28, 0, 2.6)],
  teileschweben: [R(12, 34, 62, 54) + R(76, 50, 60, 22), R(12, 34, 66, 54) + E(78, 61, 6, 17, 0, 2.6, DUNKEL) + P('M78 50H138M78 72H138') + E(138, 61, 4, 11)],
  kantenauseinander: [P('M20 50H70V104H20ZM20 50L52 14L128 4L70 50M128 4V88L70 104'), P('M20 50H78V108H20ZM20 50L62 20H112L78 50M112 20V68L78 108')],
  koerperweg: [R(20, 32, 120, 58) + n(10, i => n(5, j => R(24 + i * 11.500, 36 + j * 10.500, 8, 7, '', 1.4))), R(20, 32, 120, 58) + n(3, i => n(4, j => R(104 + i * 11, 40 + j * 11, 8, 7, '', 1.4))) + L(20, 76, 100, 76, 1.4)],
  musterflach: [C(80, 60, 48) + n(7, i => { const x = 38 + i * 14, h = Math.sqrt(48 * 48 - (x - 80) ** 2); return L(x, 60 - h, x, 60 + h, 1.6) + L(80 - h, x - 20, 80 + h, x - 20, 1.6); }), C(80, 60, 48) + [-1, -.72, -.38, 0, .38, .72, 1].map(k => k ? P(`M80 12A${r(48 * Math.abs(k))} 48 0 0 ${k > 0 ? 1 : 0} 80 108`, 1.6) : L(80, 12, 80, 108, 1.6)).join('') + n(5, i => { const t = -.66 + i * .33, h = 48 * Math.sqrt(1 - t * t); return P(`M${r(80 - h)} ${r(60 + t * 48)}Q80 ${r(60 + t * 48 + 26 * t)} ${r(80 + h)} ${r(60 + t * 48)}`, 1.6); })],
  flachfell: [E(80, 60, 60, 42) + n(6, i => n(5, j => L(44 + i * 14, 32 + j * 13, 44 + i * 14, 40 + j * 13, 1.8))), E(80, 60, 60, 42) + n(5, i => { const x = -44 + i * 22; return n(5, j => { const w = -1 + j * .5; return P(`M${r(80 + x * Math.cos(w))} ${r(60 + 38 * Math.sin(w) - 4)}q${r(x * .1)} 4 ${r(-x * .08)} 9`, 1.8); }); })],
  flachschiff: [P('M12 62L44 36H116L150 62L116 84H44Z') + C(108, 58, 8), P('M10 72L40 58H108L146 74L108 98H40Z') + P('M10 72L52 36H104L146 74M40 58L52 36M108 58L104 36') + `<path d="M10 72L40 58H108L146 74L108 98H40Z" ${F(.35)}/>`],
  gelenkfalsch: [pose(80, 16, 'M-30 0H30M-26 0L-34 46L-26 92H-14M26 0L34 46L26 92H38'), pose(80, 16, 'M-34 4Q0 -8 34 2M-30 4L-16 38L-38 66L-32 92H-18M30 2L22 40L30 92H42') + C(64, 54, 4, 2, DUNKEL) + C(42, 82, 4, 2, DUNKEL)],
  standunsicher: [`<g transform="rotate(28 72 108)">${katze(54, 108, .9)}</g>${L(96, 8, 96, 114, 1)}${L(10, 112, 150, 112)}`, katze(80, 108, .95) + L(80, 4, 80, 116, 1) + L(10, 112, 150, 112)],
  gleichgross: [L(4, 58, 156, 58, 1.4) + kaktus(34, 104, .8) + kaktus(80, 84, .8) + kaktus(126, 68, .8), L(4, 46, 156, 46, 1.4) + kaktus(32, 122, 2.1, 5) + kaktus(92, 80, .8, 2.4) + kaktus(132, 54, .28, 1.4)],
  tiefestrich: [n(4, i => P(`M0 ${40 + i * 22}Q40 ${10 + i * 22} 80 ${38 + i * 22}T160 ${32 + i * 22}`, 3.5)), n(4, i => P(`M0 ${40 + i * 22}Q40 ${10 + i * 22} 80 ${38 + i * 22}T160 ${32 + i * 22}`, .7 + i * i * .75))],
  fluchtverfehlt: [R(8, 6, 144, 108) + L(8, 6, 66, 60) + L(152, 6, 92, 40) + L(8, 114, 74, 78) + L(152, 114, 88, 66) + C(80, 58, 2.500, 0, V), gang(80, 58, C(80, 58, 2.500, 0, V))],
  abstandgleich: [L(4, 10, 156, 48) + L(4, 112, 156, 72) + n(6, i => L(14 + i * 26, 12.500 + i * 6.500, 14 + i * 26, 109 - i * 6.800, 2)), L(4, 10, 156, 48) + L(4, 112, 156, 72) + [10, 58, 90, 113, 129, 140, 148].map(x => L(x, 10 + (x - 4) * .25, x, 112 - (x - 4) * .263)).join('')],
  augenhoehe: [gang(80, 60), gang(80, 98)],
  kippkanten: [P('M20 112L30 14L76 20L70 112M84 112L96 26L146 18L136 112M8 112H152'), P('M24 112V14H70V112M88 112V26H140V112M8 112H152')],
  punktezunah: [kiste(18, 142), kiste(-190, 350)],
  schweben: [katze(80, 84, .7) + L(6, 106, 154, 106, 1.4), E(86, 101, 40, 6, 0, 0, F(.45)) + katze(80, 100, .8) + L(6, 84, 44, 84, 1.4) + L(124, 84, 154, 84, 1.4)],
  tiefeflach: [gang(80, 60), R(0, 0, 160, 120, F(.3)) + gang(80, 60) + C(80, 60, 13, 0, V) + `<path d="M0 0H160V120H138V20H22V120H0Z" fill="#000" stroke="none"/>`],
  musterohneflucht: [P('M4 6L156 42V78L4 114Z') + n(9, i => C(16 + i * 16.500, 60, 6, 1.8)), P('M4 6L156 42V78L4 114Z') + [20, 58, 88, 111, 128, 141, 150].map((x, i) => C(x, 60, 17 * .72 ** i, 1.8)).join('')],
  massstabfehlt: [P('M10 112L40 30L70 14L112 40L150 112Z'), P('M10 112L40 30L70 14L112 40L150 112Z') + katze(138, 114, .09) + katze(26, 114, .07)],
  riesigluft: [katze(76, 90, .5) + L(4, 92, 156, 92, 1.4), `<g transform="translate(-30 -30)">${katze(110, 190, 1.9)}</g>` + P('M142 104l10 -4l-10 -4z', 1, V)],
  ebenenkleben: [huegel(56, 34, .55) + huegel(84, 30, .55) + huegel(110, 26, .55), huegel(56, 34, .2) + huegel(84, 30, .5) + huegel(112, 28, 1)],
  fernescharf: [n(6, i => { const x = 6 + i * 25, h = 40 + i * 13 % 34; return R(x, 112 - h, 21, h) + n(3, j => R(x + 4, 118 - h + j * 11, 4, 5, '', 1.2) + R(x + 12, 118 - h + j * 11, 4, 5, '', 1.2)); }), n(8, i => R(i * 20, 34 + i * 17 % 26, 20, 80, F(.18))) + n(3, i => { const x = 8 + i * 52, h = 52 + i * 17 % 28; return R(x, 114 - h, 38, h, DUNKEL) + n(3, j => R(x + 7, 122 - h + j * 13, 7, 7, '', 1.4) + R(x + 22, 122 - h + j * 13, 7, 7, '', 1.4)); })],
  barriere: [huegel(60, 30, .25) + R(0, 78, 160, 6, V) + R(0, 96, 160, 6, V) + n(8, i => R(6 + i * 21, 68, 7, 48, V)), huegel(60, 30, .25) + `<path d="M20 120Q124 96 74 78Q50 68 86 58L90 58Q62 68 96 78Q150 98 84 120Z" ${V}/>`],
  stufennah: [n(5, i => R(8 + i * 29, 28, 28, 64, F(.4 + i * .07))), n(5, i => R(8 + i * 29, 28, 28, 64, F(i * .25)) + R(8 + i * 29, 28, 28, 64, '', 1))],
  lichtwechsel: [C(44, 60, 26) + `<path d="M44 34A26 26 0 0 1 44 86Z" ${V}/>` + C(116, 60, 26) + `<path d="M116 34A26 26 0 0 0 116 86Z" ${V}/>`, C(44, 66, 26) + `<path d="M44 40A26 26 0 0 0 44 92Z" ${V}/>` + C(116, 66, 26) + `<path d="M116 40A26 26 0 0 0 116 92Z" ${V}/>` + stern(14, 18, 9)],
  randdunkel: [verlauf('vA', [[.1, 1], [.95, .06]]) + C(80, 60, 50, 1, 'fill="url(#vA)"'), verlauf('vB', [[.1, 1], [.72, .06], [1, .45]]) + C(80, 60, 50, 1, 'fill="url(#vB)"')],
  lichtueberall: [[[34, 40], [80, 78], [126, 40]].map(([x, y]) => C(x, y, 21) + C(x - 7, y - 7, 5, 0, V) + C(x + 8, y + 6, 4, 0, V)).join(''), [[34, 40], [80, 78], [126, 40]].map(([x, y], i) => C(x, y, 21, 1.4) + (i ? '' : C(x, y, 21, 0, V))).join('') + n(6, i => strahl(34, 40, i * Math.PI / 3, 25, 32))],
  hintergrundgleich: [R(8, 6, 144, 108, F(.5)) + katze(80, 108, .9).replace('<g ', '<g opacity=".3" '), R(8, 6, 144, 108, F(.95)) + `<g color="#0a1122">${katze(80, 108, .9)}</g>`],
  halbhalb: [n(8, i => R(8 + i * 18, 6, 9, 108, V)), R(8, 6, 144, 108, V) + `<circle cx="108" cy="44" r="20" fill="#0a1122" stroke="none"/>`],
  toneverstreut: [n(7, i => n(5, j => R(8 + i * 21, 6 + j * 22, 19, 20, F([.1, .9, .4, .7, .2][(i * 3 + j * 2) % 5])))), R(8, 6, 144, 108, F(.15)) + `<path d="M8 114V52L64 40L88 114Z" ${V}/>` + R(100, 20, 40, 60, F(.5))],
  zaghaftdunkel: [R(8, 6, 144, 108, F(.72)) + C(104, 46, 22, 0, V), R(8, 6, 144, 108, 'fill="#000"') + `<path d="M126 46A24 24 0 1 1 100 23A19 19 0 0 0 126 46Z" ${V}/>`],
  weissverloren: [R(8, 6, 144, 108, F(.3)) + C(80, 60, 32, 0, F(.3)), R(8, 6, 144, 108, F(.3)) + C(80, 60, 32, 0, F(.3)) + C(70, 48, 10, 0, V)],
  aktionslinie: [pose(80, 60, 'M-40 0H34M-34 0V40M-20 0V40M20 0V40M32 0V40M-40 0V-26') + C(46 + 74, 46, 12, 3), lauf],
  ovaleneben: [P('M12 96Q70 -10 148 70', 1.4) + E(34, 40, 17, 12) + E(78, 74, 21, 14) + E(130, 34, 13, 11), P('M12 96Q70 -10 148 70', 1.4) + E(34, 62, 18, 12, -52) + E(78, 34, 22, 14, -6) + E(128, 51, 14, 11, 38)],
  steif: [pose(80, 14, 'M0 14V60M-22 22H22M-14 60H14M-14 60V98M14 60V98M-22 22V58M22 22V58') + C(80, 18, 10, 3), pose(80, 14, 'M8 16Q-14 36 4 58M-24 30L20 14M-12 52L18 64M-12 52L-30 96M18 64L24 98M-24 30L-46 14M20 14L42 34') + C(94, 20, 10, 3)],
  boden: [katze(80, 96, .8), `<g transform="translate(80 60) rotate(128)">${pose(0, 6, 'M-30 0Q0 -22 26 -4M-30 0L-46 18M-30 0L-24 26M24 -4L44 10M24 -4L20 24M-30 -2Q-50 -10 -44 -32')}${C(36, -14, 11, 3)}</g>` + stern(24, 26, 6) + stern(138, 98, 6)],
  linienkreuz: [L(10, 20, 150, 100, 4) + L(10, 100, 150, 20, 4) + L(80, 6, 80, 114, 4), L(8, 96, 118, 52, 4) + L(34, 112, 152, 64, 4) + L(20, 58, 130, 14, 4)],
  tempofehlt: [P('M40 50H104L128 60L104 72H40Z', 2.4) + n(7, i => C(16 + i * 22, i % 2 ? 22 : 98, 2, 0, V)), `<g transform="rotate(-14 80 60)">${P('M58 50H122L148 61L122 72H58Z', 2.4)}${n(6, i => L(-6 + i * 9, 12 + i * 19, 40 + i * 11 % 40, 12 + i * 19, 1.8))}</g>`],
  fellstarr: [lauf.replace('Q-52 -22 -60 -14', 'V-46'), lauf + n(4, i => L(18 + i * 5, 30 + i * 8, 34 + i * 7, 28 + i * 8, 1.8))],
  farbenstreit: [R(8, 10, 48, 100, 'fill="#ef4444" stroke="none"') + R(56, 10, 48, 100, 'fill="#22c55e" stroke="none"') + R(104, 10, 48, 100, 'fill="#eab308" stroke="none"'), R(8, 10, 144, 100, 'fill="#164e63" stroke="none"') + R(104, 10, 36, 100, 'fill="#7dd3fc" stroke="none"') + R(114, 46, 9, 9, 'fill="#fb7185" stroke="none"')],
  leuchtfehlt: [R(8, 6, 144, 108, 'fill="#fde68a" stroke="none"') + C(80, 60, 20, 0, 'fill="#fffbeb" stroke="none"'), R(8, 6, 144, 108, 'fill="#1e1b4b" stroke="none"') + C(80, 60, 40, 0, 'fill="#7c2d12" stroke="none"') + C(80, 60, 28, 0, 'fill="#f59e0b" stroke="none"') + C(80, 60, 18, 0, 'fill="#fffbeb" stroke="none"')],
  stoerfarbe: [R(8, 6, 144, 108, 'fill="#1e3a8a" stroke="none"') + n(9, i => C(24 + i * 37 % 124, 20 + i * 29 % 84, 7, 0, 'fill="#fb923c" stroke="none"')), R(8, 6, 144, 108, 'fill="#1e3a8a" stroke="none"') + C(106, 44, 10, 0, 'fill="#fb923c" stroke="none"')],
  detailueberall: [n(4, i => n(3, j => R(10 + i * 36, 8 + j * 36, 34, 34) + n(3, k => L(14 + i * 36, 16 + j * 36 + k * 9, 40 + i * 36, 16 + j * 36 + k * 9, 1.3)))), n(4, i => n(3, j => R(10 + i * 36, 8 + j * 36, 34, 34) + (i > 1 && j === 1 ? n(4, k => L(14 + i * 36, 50 + k * 7, 40 + i * 36, 50 + k * 7, 1.3) + C(18 + i * 36 + k * 6, 76, 1.500, 0, V)) : '')))],
  mittig: [R(8, 6, 144, 108) + katze(80, 80, .42), R(8, 6, 144, 108) + L(56, 6, 56, 114, .7) + L(104, 6, 104, 114, .7) + L(8, 42, 152, 42, .7) + L(8, 78, 152, 78, .7) + katze(104, 96, .62)],
  tangente: [C(50, 60, 32, 2.6) + C(114, 60, 32, 2.6), C(100, 52, 32, 2.6) + C(62, 68, 32, 2.6, DUNKEL)],
  gequetscht: [R(8, 6, 144, 108) + katze(118, 112, .98).replace('M22 -4C48 0 56 -18 46 -34', 'M22 -4C30 -2 32 -10 30 -34'), R(8, 6, 144, 108) + katze(72, 108, .92)],
  blickhinaus: [R(8, 6, 144, 108) + P('M16 100Q70 80 152 14M30 108Q90 96 152 40', 3), R(8, 6, 144, 108) + P('M16 100Q70 96 116 74Q150 50 118 30Q90 20 78 40', 3) + C(84, 52, 7, 0, V)],
  ausschnittgleich: [n(3, i => R(6 + i * 51, 34, 46, 52) + katze(29 + i * 51, 80, .36)), R(6, 34, 46, 52) + katze(40, 82, .13) + L(6, 82, 52, 82, 1.2) + R(57, 34, 46, 52) + katze(80, 80, .4) + R(108, 34, 46, 52) + E(131, 60, 18, 12) + E(131, 60, 4, 11, 0, 0, V)],
  aufbaugleich: [n(4, i => { const x = 10 + i % 2 * 74, y = 6 + (i >> 1) * 56; return R(x, y, 66, 50) + L(x, y + 25, x + 66, y + 25, 1.4) + C(x + 33, y + 18, 8); }), R(10, 6, 66, 50) + L(10, 48, 76, 48, 1.4) + C(60, 20, 6) + R(84, 6, 66, 50) + L(84, 14, 150, 14, 1.4) + P('M96 56L112 14M140 56L122 14') + R(10, 62, 66, 50) + L(10, 104, 76, 76, 1.4) + R(84, 62, 66, 50) + `<path d="M84 112V70Q124 66 128 112Z" ${V}/>`],
  schief: [`<g transform="rotate(-12 80 60)">${kopf(80, 66, 1.7)}</g>` + E(62, 60, 6, 4, 0, 0, V) + E(100, 60, 6, 4, 0, 0, V), `<g transform="rotate(-12 80 60)">${kopf(80, 66, 1.7) + E(62, 62, 6, 4, 0, 0, V) + E(98, 62, 6, 4, 0, 0, V) + L(80, 16, 80, 110, .8)}</g>`],
  vorneunklar: [R(20, 40, 120, 40, 'rx="20"') + C(50, 60, 6) + C(110, 60, 6), P('M20 46H92Q134 46 146 62Q132 78 92 78H20Z') + E(116, 58, 13, 7, 0, 0, V) + L(20, 50, 8, 44) + L(20, 74, 8, 80)]
};

const flaeche = (s, art) => `<svg viewBox="0 0 160 120" class="${art}" aria-hidden="true">${s}</svg>`;
export const vergleich = id => BILDER[id] ? `<div class="fbild"><figure>${flaeche(BILDER[id][0], 'hakt')}<figcaption>Hakt</figcaption></figure><figure>${flaeche(BILDER[id][1], 'gut')}<figcaption>Besser</figcaption></figure></div>` : '';
