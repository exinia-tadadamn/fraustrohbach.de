// Zeichenschritte als SVG (viewBox 0 0 400 300). Jede Figur ist eine Liste von
// [Text, SVG]. Schritte bauen aufeinander auf; der neueste leuchtet.
// voll: true = jeder Schritt ist ein ganzes Bild (nichts wird übereinandergelegt).

const r1 = v => Math.round(v * 10) / 10;
const L = (x1, y1, x2, y2, w = 2) => `<path d="M${r1(x1)} ${r1(y1)}L${r1(x2)} ${r1(y2)}" stroke-width="${w}"/>`;
const P = (d, w = 2, extra = '') => `<path d="${d}" stroke-width="${w}" ${extra}/>`;
const C = (x, y, r, w = 2, extra = '') => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" stroke-width="${w}" ${extra}/>`;
const El = (x, y, a, b, rot = 0, w = 2, extra = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" stroke-width="${w}" ${rot ? `transform="rotate(${rot} ${x} ${y})"` : ''} ${extra}/>`;
const VOLL = 'class="voll"', DECK = 'class="deck"';

// Sitzende Katze als Fleck, Fußpunkt (x, y), Höhe ungefähr 100·s
export const katze = (x, y, s = 1, fill = 'currentColor') =>
  `<g transform="translate(${x} ${y}) scale(${s})" fill="${fill}" stroke="none"><path d="M-26 0C-34 -34 -22 -52 -14 -58C-24 -66 -24 -80 -19 -86L-20 -104L-7 -94Q0 -96 7 -94L20 -104L19 -86C24 -80 24 -66 14 -58C24 -50 34 -32 26 0Z"/><path d="M22 -4C48 0 56 -18 46 -34" fill="none" stroke="${fill}" stroke-width="8" stroke-linecap="round"/></g>`;

function linie() {
  const cx = 200, cy = 158, R = 92;
  let aussen = '', innen = '';
  for (let y = 24; y <= 288; y += 11) {
    const h = Math.abs(y - cy) < R ? Math.sqrt(R * R - (y - cy) ** 2) : 0;
    if (!h) { aussen += L(14, y, 386, y, 1.4); continue; }
    aussen += L(14, y, cx - h - 3, y, 1.4) + L(cx + h + 3, y, 386, y, 1.4);
    innen += P(`M${r1(cx - h)} ${y}Q${cx} ${r1(y + (34 * (y - cy) / R + 12) * (h / R))} ${r1(cx + h)} ${y}`, 1.6);
  }
  return [
    ['Ein Kreis in einem Zug. Er darf eiern.', C(cx, cy, R, 2.4)],
    ['Der Weltraum bekommt gerade Linien. Vor dem Kreis hältst du an.', aussen],
    ['Im Kreis biegen sich die Linien um die Kugel. Je näher am Rand, desto stärker.', innen],
    ['Zwei Ohren und zwei schmale Augen dazu.', `<g ${DECK}>${P('M128 98L132 34L176 69Z', 2.4)}${P('M272 98L268 34L224 69Z', 2.4)}</g><g ${VOLL}>${El(168, 140, 15, 9)}${El(232, 140, 15, 9)}</g>`],
    ['Auf der Schattenseite wird der Umriss dick. Jetzt hat der Planet Gewicht.', P(`M${cx + 78} ${cy - 49}A${R} ${R} 0 0 1 ${cx - 40} ${cy + 83}`, 7)]
  ];
}

function silhouette() {
  const form = `<circle cx="200" cy="92" r="46"/><path d="M158 76L152 22L192 48Z"/><path d="M242 76L248 22L208 48Z"/><ellipse cx="200" cy="198" rx="50" ry="70"/><ellipse cx="172" cy="264" rx="26" ry="13"/><ellipse cx="228" cy="264" rx="26" ry="13"/>`;
  return [
    ['Zwei Grundformen: Kreis für den Kopf, Ei für den Körper.', C(200, 92, 46) + El(200, 198, 50, 70)],
    ['Dreiecke für die Ohren, flache Ovale für die Pfoten.', P('M158 76L152 22L192 48Z') + P('M242 76L248 22L208 48Z') + El(172, 264, 26, 13) + El(228, 264, 26, 13)],
    ['Der Schwanz macht einen großen Bogen. Die Lücke zum Körper ist wichtig.', P('M246 232C330 250 340 160 296 138', 14, 'stroke-linecap="round"')],
    ['Alles schwarz füllen. Erkennst du sie noch? Dann stimmt der Fleck.', `<g ${VOLL}>${form}</g>${P('M246 232C330 250 340 160 296 138', 14, 'stroke-linecap="round"')}`],
    ['Erst jetzt die Details: aussparen statt draufzeichnen. Ein Helm macht sie zur Astronautin.', `<g class="loch"><ellipse cx="183" cy="92" rx="9" ry="12"/><ellipse cx="217" cy="92" rx="9" ry="12"/><path d="M194 112h12l-6 7z"/><rect x="180" y="168" width="40" height="30"/></g>${C(200, 84, 74, 3)}`]
  ];
}

function fraktal() {
  const ebenen = [];
  let aeste = [[200, 290, -90, 84]];
  for (let e = 0; e < 7; e++) {
    let s = ''; const neu = [];
    for (const [x, y, w, l] of aeste) {
      const a = w * Math.PI / 180, b = (w + 14) * Math.PI / 180;
      const x2 = x + Math.cos(b) * l, y2 = y + Math.sin(b) * l;
      s += P(`M${r1(x)} ${r1(y)}Q${r1(x + Math.cos(a - .15) * l * .55)} ${r1(y + Math.sin(a - .15) * l * .55)} ${r1(x2)} ${r1(y2)}`, r1(Math.max(1, 9 * .66 ** e)), 'stroke-linecap="round"');
      neu.push([x2, y2, w - 27, l * .73], [x2, y2, w + 31, l * .7]);
    }
    ebenen.push(s); aeste = neu;
  }
  const koepfe = aeste.filter((_, i) => i % 5 === 0).map(([x, y]) => `<path d="M${r1(x - 5)} ${r1(y)}l0 -9l4 3h2l4 -3v9q-5 4 -10 0z"/>`).join('');
  return [
    ['Die Regel: Jeder Ast teilt sich in zwei, jeder ist gut zwei Drittel so lang. Hier ist der erste.', ebenen[0]],
    ['Regel einmal anwenden: zwei Äste.', ebenen[1]],
    ['Dieselbe Regel auf jeden neuen Ast. Vier.', ebenen[2]],
    ['Noch einmal. Die Linien werden mit jeder Ebene dünner.', ebenen[3] + ebenen[4]],
    ['Zwei Ebenen weiter siehst du einen Baum und keine Rechnung mehr.', ebenen[5] + ebenen[6]],
    ['Und jetzt der Regelbruch: Hier blühen Katzenköpfe.', `<g ${VOLL}>${koepfe}</g>`]
  ];
}

function volumen() {
  return [
    ['Zuerst die Achse: Wohin fliegt das Schiff?', P('M24 214L380 92', 1.2, 'stroke-dasharray="7 6"')],
    ['Drei Querschnitte quer zur Achse. Das sind Ellipsen, auch die verdeckte Seite.', El(110, 184.500, 15, 44, -19) + El(245, 138, 15, 44, -19) + El(312, 115, 8, 24, -19)],
    ['Außen verbinden: Ein Rumpf entsteht.', L(96, 143, 231, 97) + L(124, 226, 259, 180) + L(231, 97, 304, 93) + L(259, 180, 320, 138) + P('M304 93Q356 90 366 97Q358 112 320 138')],
    ['Flügel und Triebwerk sind wieder einfache Körper.', P('M150 217L96 284L160 270L222 193') + P('M140 128L104 70L150 74L196 109') + P('M96 143L62 166Q58 190 76 214L124 226') + El(69, 190, 8, 25, -19)],
    ['Linien laufen um den Rumpf herum. Sie zeigen, dass er rund ist.', P('M141 128Q170 160 169 211', 1.6) + P('M153 124Q182 156 181 207', 1.6) + P('M212 104Q241 136 240 187', 1.6) + El(281, 114, 17, 11, -15, 2.4)],
    ['Eine Pilotin ans Fenster, Schatten an den Bauch. Startklar.', `<g ${VOLL}><path d="M272 119l0 -13l6 4h6l5 -7l1 13q-9 6 -18 3z"/></g>` + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => L(134 + i * 11, 218 - i * 3.75, 128 + i * 11, 205 - i * 3.75, 2)).join('')]
  ];
}

function raum() {
  const vx = 200, vy = 128;
  const rahmen = t => [vx - 184 * t, vy - 116 * t, vx + 184 * t, vy + 160 * t];
  const box = (t, w) => { const [a, b, c, d] = rahmen(t); return P(`M${r1(a)} ${r1(b)}H${r1(c)}V${r1(d)}H${r1(a)}Z`, w); };
  const ts = [.74, .55, .41, .3, .22];
  const [a, b, c, d] = rahmen(1), [e, f, g, h] = rahmen(.16);
  const wand = (t1, t2, o, u, s) => { const p = (t, k) => `${r1(vx + s * 184 * t)} ${r1(vy + (k * 276 - 116) * t)}`; return P(`M${p(t1, o)}L${p(t2, o)}L${p(t2, u)}L${p(t1, u)}Z`, 1.8); };
  return [
    ['Augenhöhe festlegen und einen Fluchtpunkt darauf setzen.', L(14, vy, 386, vy, 1.2) + `<g ${VOLL}>${C(vx, vy, 5)}</g>`],
    ['Vorne ein Rechteck. Von jeder Ecke eine Linie zum Punkt.', box(1, 2.6) + L(a, b, e, f) + L(c, b, g, f) + L(a, d, e, h) + L(c, d, g, h)],
    ['Rahmen einsetzen. Die Abstände werden nach hinten immer kleiner.', ts.map((t, i) => box(t, 2.4 - i * .3)).join('')],
    ['Türen und Lampen zielen auf denselben Punkt.', wand(.93, .79, .34, .985, -1) + wand(.69, .59, .34, .985, 1) + wand(.52, .44, .34, .985, -1) + [.86, .64, .47].map(t => P(`M${r1(vx - 40 * t)} ${r1(vy - 116 * t)}h${r1(80 * t)}L${r1(vx + 40 * t * .9)} ${r1(vy - 116 * t * .9)}h${r1(-80 * t * .9)}Z`, 1.6)).join('')],
    ['Eine Katze ganz hinten, ihr Schatten kommt auf dich zu.', `<g ${VOLL}><path d="M194 160L206 160L236 268L164 268Z" opacity=".35" stroke="none"/></g><g ${VOLL}>${katze(200, 166, .26)}</g>`]
  ];
}

function rueckkopplung() {
  const ebene = `<rect x="30" y="16" width="340" height="268" stroke-width="3"/><path d="M58 284C52 214 76 184 94 178C70 160 70 128 82 112L78 72L108 94Q126 88 144 94L174 72L170 112C182 128 182 160 158 178C172 184 184 200 188 218" stroke-width="3"/><ellipse cx="108" cy="134" rx="7" ry="11" ${VOLL}/><ellipse cx="146" cy="134" rx="7" ry="11" ${VOLL}/><path d="M184 214Q204 206 214 190" stroke-width="3"/>`;
  const tief = n => { let s = ebene; for (let i = 0; i < n; i++) s = `<g transform="translate(284 126) rotate(14) scale(.46) translate(-200 -150)">${s}</g>`; return s; };
  return [
    ['Eine Katze hält einen Rahmen. Noch ist er leer.', tief(0)],
    ['In den Rahmen kommt dasselbe Bild, kleiner und leicht gedreht.', tief(1)],
    ['Das neue Bild hat auch einen Rahmen. Also wieder dasselbe hinein.', tief(2)],
    ['Jede Runde erbt Größe und Drehung der vorigen. So dreht sich das Ganze von allein in eine Spirale.', tief(3) + tief(4)]
  ];
}

function licht() {
  const cx = 190, cy = 138, R = 90;
  let h1 = '', h2 = '', b = '';
  for (let i = -20; i < 40; i++) h1 += L(60 + i * 9, 260, 180 + i * 9, 20, 1.5);
  for (let i = -20; i < 50; i++) h2 += L(20 + i * 9, 20, 160 + i * 9, 260, 1.5);
  for (let i = 0; i < 24; i++) b += L(178 + i * 8.5, 262, 194 + i * 8.5, 232, 1.6);
  const clip = `<defs><clipPath id="sk-s"><path d="M${cx + 48} ${cy - 76}A${R} ${R} 0 1 1 ${cx - 72} ${cy + 54}Q${cx + 34} ${cy + 46} ${cx + 48} ${cy - 76}Z"/></clipPath><clipPath id="sk-k"><path d="M${cx + 58} ${cy - 62}Q${cx + 108} ${cy + 86} ${cx - 56} ${cy + 64}Q${cx + 40} ${cy + 50} ${cx + 58} ${cy - 62}Z"/></clipPath><clipPath id="sk-b"><ellipse cx="282" cy="246" rx="92" ry="13"/></clipPath></defs>`;
  return [
    ['Ein Kreis und ein Pfeil: Das Licht kommt von links oben.', C(cx, cy, R) + P('M34 22L84 60M84 60L66 58M84 60L78 43', 2.4)],
    ['Zieh die Grenze zwischen Tag und Nacht. Sie ist gebogen, weil die Form rund ist.', P(`M${cx + 48} ${cy - 76}Q${cx + 34} ${cy + 46} ${cx - 72} ${cy + 54}`)],
    ['Die Nachtseite bekommt Schraffur.', clip + `<g clip-path="url(#sk-s)">${h1}</g>`],
    ['Am dunkelsten ist es kurz vor dem Rand. Dort eine zweite Lage darüber.', `<g clip-path="url(#sk-k)">${h2}</g>`],
    ['Schatten auf dem Boden: flach, mit klarer Kante, weg vom Licht.', El(282, 246, 92, 13, 0, 1.4) + `<g clip-path="url(#sk-b)">${b}</g>`],
    ['Ein Lichtfleck und zwei Ohren. Fertig ist der Katzenmond.', `<g ${VOLL}>${El(150, 92, 15, 9, -35)}</g>` + P('M112 92L108 34L150 58', 2.4) + P('M222 55L260 26L268 92', 2.4)]
  ];
}

function gestik() {
  return [
    ['Eine einzige Linie für die ganze Bewegung, vom Kopf bis zur Schwanzspitze.', P('M56 176C120 84 220 92 268 150S352 210 376 120', 3.4)],
    ['Zwei Ovale darauf: Brustkorb und Becken. Dazwischen bleibt Platz zum Biegen.', El(150, 118, 40, 28, -14) + El(252, 140, 31, 25, 38)],
    ['Der Kopf ist ein Kreis, die Ohren zeigen in Flugrichtung mit.', C(88, 128, 27) + P('M70 108L60 74L88 101') + P('M92 101L108 72L112 115')],
    ['Beine als Linien mit Knick. Vorne greifen sie, hinten drücken sie ab.', P('M132 138L98 178L60 196') + P('M160 146L136 192L96 218') + P('M248 164L282 200L262 244') + P('M272 158L312 192L304 240')],
    ['Jetzt erst die Haut darüberziehen. Bauch und Rücken folgen der ersten Linie.', P('M108 108Q150 78 206 98Q262 112 282 146Q316 194 352 184Q384 172 384 118', 2.8) + P('M106 148Q150 160 196 142Q222 142 240 162', 2.8) + `<g ${VOLL}>${C(80, 126, 3.5)}${P('M64 134l-6 3l7 3z')}</g>`],
    ['Ein paar schwebende Tropfen, und die Schwerkraft ist weg.', C(40, 240, 9) + C(66, 262, 5) + C(196, 232, 7) + C(210, 40, 8) + C(236, 56, 4) + C(330, 60, 10)]
  ];
}

const PAL = {
  grau: ['#0b0d12', '#3a3f4a', '#8b919c', '#5b616d', '#15181f', '#f2f3f5', '#d5d8dd'],
  ton: ['#04222b', '#0b4a5c', '#2aa3bd', '#12677d', '#021319', '#dff8fd', '#8bdcec'],
  nachbar: ['#0c1445', '#2c2a86', '#7b52c7', '#1f6fb5', '#0a0a2c', '#a9e8ff', '#5ad1e6'],
  gegen: ['#062c3a', '#0e6377', '#1f9bb0', '#0a4354', '#031a23', '#ff7a45', '#ffb08a'],
  fremd: ['#3b0d3a', '#8a1f66', '#ee5a8f', '#2c7a6b', '#1c0820', '#d6ff6b', '#ffd0e0']
};
function szene(p, id) {
  const [a, b, c, d, e, f, g] = PAL[p];
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><g stroke="none"><rect width="400" height="300" fill="url(#${id})"/><circle cx="278" cy="112" r="74" fill="${c}"/><path d="M278 38a74 74 0 0 1 0 148a96 96 0 0 0 0 -148z" fill="${b}" opacity=".7"/><ellipse cx="278" cy="112" rx="112" ry="18" fill="none" stroke="${g}" stroke-width="5" transform="rotate(-16 278 112)"/>${[[40, 40], [92, 84], [140, 30], [60, 130], [176, 70], [380, 30], [20, 88]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="${g}"/>`).join('')}<path d="M0 222Q90 172 180 214T400 196V300H0Z" fill="${d}"/><path d="M0 262Q120 226 240 256T400 244V300H0Z" fill="${e}"/></g>${katze(106, 252, 1.05, f)}`;
}
const farbe = () => [
  ['Erst nur Grau. Man sieht die Katze, weil sie am hellsten ist.', szene('grau', 'fg1')],
  ['Eine Farbe, viele Helligkeiten. Ruhig und kühl.', szene('ton', 'fg2')],
  ['Nachbarfarben: Blau, Violett, Türkis. Harmonisch und verträumt.', szene('nachbar', 'fg3')],
  ['Gegenfarben: Alles ist Petrol, nur die Katze ist orange. Der Blick springt sofort hin.', szene('gegen', 'fg4')],
  ['Frei erfunden: Die Grauwerte sind fast dieselben geblieben. Darum darf der Himmel pink sein.', szene('fremd', 'fg5')]
];

function komposition() {
  return [
    ['Himmel und zwei Monde. Der große sitzt neben der Mitte.', `<g stroke="none"><rect width="400" height="300" fill="#a9cfe0"/><circle cx="268" cy="96" r="50" fill="#e4f3f8"/><circle cx="342" cy="52" r="17" fill="#cfe7f0"/></g>`],
    ['Die Ferne: blass und einfach, kaum dunkler als der Himmel.', `<path d="M0 168L48 122L86 150L142 96L196 158L250 128L304 164L356 120L400 154V300H0Z" fill="#82b0c6" stroke="none"/>`],
    ['Die Mitte: Hier steht, worum es geht. Etwas mehr Kontrast.', `<g fill="#43788f" stroke="none"><path d="M0 208Q120 178 240 204T400 194V300H0Z"/><path d="M226 206V112L236 92L246 112V206ZM254 206V136H272V206ZM280 206V74L288 52L296 74V206ZM304 206V126H318V206ZM206 206V150H220V206Z"/></g><g fill="#eafcff" stroke="none"><circle cx="288" cy="86" r="3"/><circle cx="236" cy="124" r="3"/><circle cx="263" cy="150" r="2.500"/><circle cx="311" cy="140" r="2.500"/></g>`],
    ['Näher: dunkler, mit klaren Formen. Die Hügel führen zur Stadt.', `<path d="M0 226Q70 198 150 236Q250 278 400 224V300H0Z" fill="#164358" stroke="none"/>`],
    ['Ganz vorne fast schwarz. Die Katze schaut dorthin, wo wir hinschauen sollen.', `<path d="M0 238Q60 226 128 262Q170 284 210 300H0Z" fill="#04141c" stroke="none"/>${katze(72, 246, 1.15, '#04141c')}`]
  ];
}

function maschine() {
  const bein = (x, k) => P(`M${x} 178L${x - 22 * k} 220L${x + 8 * k} 262`, 11, 'stroke-linejoin="round"');
  return [
    ['Große Formen zuerst: Rumpf, Kopf, Haltung.', P('M112 128Q130 92 206 98L282 112Q306 136 288 178L148 184Q108 172 112 128Z', 2.6) + P('M50 92L60 56L78 78H104L122 54L130 94L120 130L90 142L60 128Z', 2.6)],
    ['Vier Beine mit Knick. Vorne knicken sie anders als hinten.', bein(146, 1) + bein(176, .8) + bein(252, -1) + bein(280, -.8)],
    ['Gelenke, Pfoten und ein Kabel als Schwanz.', C(146, 178, 13) + C(176, 178, 11) + C(252, 176, 13) + C(280, 172, 11) + [154, 182, 244, 274].map(x => P(`M${x - 18} 272L${x - 12} 258H${x + 12}L${x + 18} 272Z`)).join('') + P('M292 134C348 140 340 76 372 66', 5)],
    ['Details nur in Gruppen: an der Schulter und am Triebwerk.', P('M150 116h26v16h-26zM180 116h10v7h-10zM180 126h10v6h-10zM154 138h18', 1.6) + P('M254 126h26M254 133h26M254 140h26', 1.6) + C(238, 134, 9, 1.6) + C(238, 134, 4, 1.6)],
    ['Die Flanke bleibt glatt. Ein leuchtendes Visier, und jemand schaut dich an.', `<g ${VOLL}>${P('M64 98L88 104L84 112L66 108Z')}${P('M116 98L98 104L101 112L114 108Z')}</g>` + P('M200 160Q226 166 250 160', 1.4)]
  ];
}

function erzaehlung() {
  const f = [[16, 14], [206, 14], [16, 154], [206, 154]];
  const rahmen = i => `<rect x="${f[i][0]}" y="${f[i][1]}" width="178" height="130" stroke-width="2.6"/>`;
  const k = (x, y, s) => `<g ${VOLL}>${katze(x, y, s)}</g>`;
  const pfote = (x1, y1, x2, y2) => P(`M${x1} ${y1}L${x2} ${y2}`, 9, 'stroke-linecap="round"');
  return [
    ['Bild 1, weit: Eine Katze findet ein Loch im Raum.', rahmen(0) + k(66, 134, .72) + El(156, 88, 14, 34) + El(156, 88, 8, 26)],
    ['Bild 2, nah: Was passiert, wenn man hineingreift?', rahmen(1) + El(330, 80, 26, 56) + El(330, 80, 17, 44) + pfote(212, 98, 326, 80) + P('M318 70l8 2M317 78h9', 1.5)],
    ['Bild 3, weit: Hinter ihr geht ein zweites Loch auf. Den Rest denkst du dir selbst.', rahmen(2) + k(112, 274, .72) + El(42, 214, 11, 30) + pfote(44, 212, 84, 216) + El(180, 226, 8, 28)],
    ['Bild 4: Sie tippt sich selbst an und dreht sich um. Dort ist ein Loch. Weiter bei Bild 1.', rahmen(3) + k(306, 274, .72) + P('M288 190l-8 -12M306 184v-14M324 190l8 -12', 2.6) + El(226, 226, 11, 34) + P('M196 284C120 296 60 296 40 288M40 288l10 -5M40 288l9 6', 2)]
  ];
}

export const FIGUREN = {
  1: { t: 'Planet aus Linien', s: linie() }, 2: { t: 'Katze als Fleck', s: silhouette() }, 3: { t: 'Baum aus einer Regel', s: fraktal() },
  4: { t: 'Schiff aus Körpern', s: volumen() }, 5: { t: 'Gang der Station', s: raum() }, 6: { t: 'Bild im Bild', s: rueckkopplung() },
  7: { t: 'Tag und Nacht', s: licht() }, 8: { t: 'Schwebende Katze', s: gestik() }, 9: { t: 'Eine Szene, fünf Paletten', s: farbe(), voll: true },
  10: { t: 'Welt in fünf Ebenen', s: komposition(), roh: true }, 11: { t: 'Katzenmech', s: maschine() }, 12: { t: 'Comic als Schleife', s: erzaehlung() }
};

export function figurSVG(n, i) {
  const f = FIGUREN[n];
  const teile = f.voll ? `<g>${f.s[i][1]}</g>` : f.s.slice(0, i + 1).map((s, k) => `<g class="${k === i && !f.roh ? 'neu' : 'alt'}">${s[1]}</g>`).join('');
  return `<svg class="figur" viewBox="0 0 400 300" role="img" aria-label="${f.t}, Schritt ${i + 1}">${teile}</svg>`;
}
