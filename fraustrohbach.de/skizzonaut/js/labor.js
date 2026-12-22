// Handlabor: kurze Übungen auf dem Bildschirm mit gemessenem Ergebnis (0 bis 100).
// Strich = Liste von [x, y]. Jede Übung hat: neu() → Aufgabe, zeichne(ctx, A, phase),
// werte(strich, A) → { p, text }. phase: 'vor' | 'auf' (Auflösung)

const W = 640, H = 420;
export const GROESSE = [W, H];
const z = (a, b) => a + Math.random() * (b - a);
const abst = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const grenze = v => Math.max(0, Math.min(100, Math.round(v)));
const TEAL = '#22d3ee', INK = '#e2e8f0', LEISE = '#64748b', PINK = '#f472b6';

const punkt = (c, x, y, r = 6, f = INK) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const weg = (c, ps, farbe, w = 3, dash = []) => { c.strokeStyle = farbe; c.lineWidth = w; c.setLineDash(dash); c.lineCap = c.lineJoin = 'round'; c.beginPath(); ps.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); c.setLineDash([]); };
export const strichMalen = (c, ps) => weg(c, ps, TEAL, 3.5);

// n gleichmäßig verteilte Punkte entlang des Strichs
function teile(ps, n) {
  const l = [0]; for (let i = 1; i < ps.length; i++) l.push(l[i - 1] + abst(ps[i], ps[i - 1]));
  const g = l[l.length - 1] || 1, out = []; let k = 0;
  for (let i = 0; i < n; i++) {
    const t = g * i / (n - 1);
    while (k < l.length - 2 && l[k + 1] < t) k++;
    const f = (t - l[k]) / ((l[k + 1] - l[k]) || 1);
    out.push([ps[k][0] + (ps[k + 1][0] - ps[k][0]) * f, ps[k][1] + (ps[k + 1][1] - ps[k][1]) * f]);
  }
  return out;
}
const vergleiche = (strich, ziel) => {
  const a = teile(strich, 50), b = teile(ziel, 50), br = b.slice().reverse();
  const m = q => a.reduce((s, p, i) => s + abst(p, q[i]), 0) / 50;
  return Math.min(m(b), m(br));
};
const kurve = () => { const y = [z(110, 310), z(70, 350), z(70, 350), z(110, 310)], x = [z(70, 120), z(180, 300), z(340, 460), z(520, 570)]; const r = []; for (let i = 0; i <= 60; i++) { const t = i / 60, u = 1 - t; const f = q => u ** 3 * q[0] + 3 * u * u * t * q[1] + 3 * u * t * t * q[2] + t ** 3 * q[3]; r.push([f(x), f(y)]); } return r; };

function rund(strich, cx, cy, a, b, rot) {
  const c = Math.cos(-rot), s = Math.sin(-rot);
  const q = teile(strich, 90).map(([x, y]) => { const dx = x - cx, dy = y - cy; return [(dx * c - dy * s) / a, (dx * s + dy * c) / b]; });
  const fehler = q.reduce((m, p) => m + Math.abs(Math.hypot(...p) - 1), 0) / q.length;
  const sektoren = new Set(q.map(p => Math.floor((Math.atan2(p[1], p[0]) + Math.PI) / Math.PI * 9.999)));
  return { fehler, luecke: abst(q[0], q[q.length - 1]), ganz: sektoren.size >= 17 };
}
const rundP = (cx, cy, a, b, rot) => Array.from({ length: 73 }, (_, i) => { const t = i * Math.PI / 36, x = Math.cos(t) * a, y = Math.sin(t) * b; return [cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]; });
const rundWert = r => !r.ganz ? { p: 0, text: 'Einmal ganz herum, bitte.' } : { p: grenze(104 - r.fehler * 420 - Math.max(0, r.luecke - .12) * 60), text: r.luecke > .35 ? 'Anfang und Ende treffen sich noch nicht.' : r.fehler > .1 ? 'An einer Seite eingedellt. Schneller fahren hilft.' : 'Schön rund.' };

export const UEBUNGEN = {
  gerade: {
    name: 'Laserstrahl', was: 'Verbinde die zwei Punkte mit einem geraden Zug.', warum: 'Sichere Linien, Kanten, Triebwerke.',
    neu() { let a, b; do { a = [z(60, W - 60), z(50, H - 50)]; b = [z(60, W - 60), z(50, H - 50)]; } while (abst(a, b) < 260); return { a, b }; },
    zeichne(c, A, ph) { if (ph === 'auf') weg(c, [A.a, A.b], PINK, 2, [6, 6]); punkt(c, ...A.a); punkt(c, ...A.b); },
    werte(s, { a, b }) {
      const l = abst(a, b), e = teile(s, 60);
      const ab = e.reduce((m, p) => m + Math.abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / l, 0) / 60;
      const ende = Math.min(abst(s[0], a) + abst(s[s.length - 1], b), abst(s[0], b) + abst(s[s.length - 1], a));
      return { p: grenze(103 - ab / l * 1500 - Math.max(0, ende - 14) * .7), text: ende > 40 ? 'Gerade, aber am Ziel vorbei. Vorher auf den Endpunkt schauen.' : ab > 5 ? 'Leichter Bogen. Aus der Schulter ziehen.' : 'Sauberer Strahl.' };
    }
  },
  kreis: {
    name: 'Umlaufbahn', was: 'Zeichne einen Kreis durch die vier Marken, in einem Zug.', warum: 'Planeten, Helme, Katzenköpfe.',
    neu() { const r = z(75, 160); return { r, x: z(r + 30, W - r - 30), y: z(r + 25, H - r - 25) }; },
    zeichne(c, { x, y, r }, ph) { if (ph === 'auf') weg(c, rundP(x, y, r, r, 0), PINK, 2, [6, 6]); punkt(c, x, y, 3, LEISE);[[r, 0], [-r, 0], [0, r], [0, -r]].forEach(([a, b]) => punkt(c, x + a, y + b, 5)); },
    werte: (s, { x, y, r }) => rundWert(rund(s, x, y, r, r, 0))
  },
  ellipse: {
    name: 'Schubdüse', was: 'Zeichne eine Ellipse durch die vier Marken.', warum: 'Zylinder, Räder und Düsen aus jeder Sicht.',
    neu() { const a = z(110, 170), b = a * z(.25, .65); return { a, b, rot: z(-.7, .7), x: z(210, W - 210), y: z(180, H - 180) }; },
    zeichne(c, { x, y, a, b, rot }, ph) { const q = rundP(x, y, a, b, rot); if (ph === 'auf') weg(c, q, PINK, 2, [6, 6]); weg(c, [q[0], q[36]], LEISE, 1, [4, 6]); weg(c, [q[18], q[54]], LEISE, 1, [4, 6]);[0, 18, 36, 54].forEach(i => punkt(c, ...q[i], 5)); },
    werte(s, A) { const r = rundWert(rund(s, A.x, A.y, A.a, A.b, A.rot)); if (r.text === 'Schön rund.') r.text = 'Saubere Ellipse.'; return r; }
  },
  echo: {
    name: 'Echolinie', was: 'Ziehe die nächste Linie im gleichen Abstand, vom linken zum rechten Punkt.', warum: 'Echo-Muster, Fell, Schraffur.',
    neu() { const d = z(24, 40), ph = z(0, 6), a = z(14, 34), f = z(.009, .016), y0 = z(110, 190); const k = o => Array.from({ length: 61 }, (_, i) => { const x = 60 + i * (W - 120) / 60; return [x, y0 + o * d + Math.sin(x * f + ph) * a]; }); return { vor: [k(0), k(1)], ziel: k(2) }; },
    zeichne(c, A, ph) { A.vor.forEach(k => weg(c, k, INK, 2.5)); if (ph === 'auf') weg(c, A.ziel, PINK, 2, [6, 6]); punkt(c, ...A.ziel[0]); punkt(c, ...A.ziel[60]); },
    werte(s, A) { const m = vergleiche(s, A.ziel); return { p: grenze(104 - m * 5), text: m < 4 ? 'Perfektes Echo.' : m < 9 ? 'Nah dran. Schau auf die Lücke, nicht auf den Stift.' : 'Der Abstand wandert. Etwas langsamer.' }; }
  },
  geist: {
    name: 'Geisterkurve', was: 'Präg dir die Kurve ein. Sie verschwindet, dann zeichnest du sie aus dem Kopf.', warum: 'Formen merken, freies Zeichnen.', geist: 2200,
    neu() { return { k: kurve() }; },
    zeichne(c, A, ph) { if (ph === 'zeigen') weg(c, A.k, INK, 3); if (ph === 'auf') weg(c, A.k, PINK, 2, [6, 6]); punkt(c, ...A.k[0]); punkt(c, ...A.k[60]); },
    werte(s, A) { const m = vergleiche(s, A.k); return { p: grenze(106 - m * 2.6), text: m < 9 ? 'Fotografisches Gedächtnis.' : m < 20 ? 'Die Richtung stimmt.' : 'Merk dir den höchsten und den tiefsten Punkt.' }; }
  },
  flucht: {
    name: 'Fluchtpunkt', was: 'Ziehe vom hellen Punkt eine Linie, die genau auf den Fluchtpunkt zielt. Halte vor dem Kreis an.', warum: 'Räume, Gänge, Schiffe in der Tiefe.',
    neu() { let v, a; do { v = [z(180, W - 180), z(130, H - 130)]; a = [Math.random() < .5 ? z(30, 130) : z(W - 130, W - 30), z(30, H - 30)]; } while (abst(v, a) < 220); return { v, a }; },
    zeichne(c, { v, a }, ph) { weg(c, [[20, v[1]], [W - 20, v[1]]], LEISE, 1, [4, 6]); if (ph === 'auf') weg(c, [a, v], PINK, 2, [6, 6]); punkt(c, ...v, 5, PINK); c.strokeStyle = LEISE; c.lineWidth = 1; c.beginPath(); c.arc(...v, abst(v, a) * .4, 0, 7); c.stroke(); punkt(c, ...a); },
    werte(s, { v, a }) { const st = s[0], e = s[s.length - 1]; if (abst(st, a) > 45) return { p: 0, text: 'Bitte am hellen Punkt beginnen.' }; if (abst(e, st) < 70) return { p: 0, text: 'Etwas länger ziehen.' }; let w = Math.abs(Math.atan2(e[1] - st[1], e[0] - st[0]) - Math.atan2(v[1] - st[1], v[0] - st[0])) * 180 / Math.PI; if (w > 180) w = 360 - w; return { p: grenze(102 - w * 9), text: `${w.toFixed(1).replace('.', ',')}° daneben.` }; }
  },
  teilen: {
    name: 'Augenmaß', was: '', warum: 'Proportionen, Fraktale, Bildaufteilung.', tippen: true,
    neu() { const [f, n] = [[1 / 2, 'die Hälfte'], [1 / 3, 'ein Drittel'], [2 / 3, 'zwei Drittel'], [1 / 4, 'ein Viertel']][Math.floor(z(0, 4))]; let a, b; do { a = [z(50, W - 50), z(50, H - 50)]; b = [z(50, W - 50), z(50, H - 50)]; } while (abst(a, b) < 300); return { a, b, f, was: `Tippe auf ${n} der Strecke, vom hellen Punkt aus.` }; },
    zeichne(c, { a, b, f }, ph) { weg(c, [a, b], LEISE, 2); punkt(c, ...a, 8); punkt(c, ...b, 5, LEISE); if (ph === 'auf') punkt(c, a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, 6, PINK); },
    werte(s, { a, b, f }) { const p = s[0], l = abst(a, b), t = ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / l / l, d = Math.abs(t - f) * 100; return { p: grenze(103 - d * 9), text: `${d.toFixed(1).replace('.', ',')} % daneben.` }; }
  },
  grau: { name: 'Grauwert', was: 'Mische genau das linke Grau.', warum: 'Licht und Schatten sicher treffen.', regler: true, nurGrau: true },
  farbe: { name: 'Farbfang', was: 'Triff die linke Farbe mit den drei Reglern.', warum: 'Farben sehen und mischen.', regler: true },
  blitz: { name: 'Blitzskizze', was: 'Zeichne auf Papier, bis der Timer abgelaufen ist.', warum: 'Schwung, Mut, Bewegung.', timer: true }
};

// Farbabstand im OKLab-Raum
const lin = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
function hsl(h, s, l) { const f = n => { const k = (n + h / 30) % 12; return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)); }; return [f(0), f(8), f(4)]; }
function lab([r, g, b]) { r = lin(r); g = lin(g); b = lin(b); const l = Math.cbrt(.4122 * r + .5363 * g + .0515 * b), m = Math.cbrt(.2119 * r + .6807 * g + .1074 * b), s = Math.cbrt(.0883 * r + .2817 * g + .63 * b); return [.2105 * l + .7936 * m - .0041 * s, 1.978 * l - 2.4286 * m + .4506 * s, .0259 * l + .7828 * m - .8087 * s]; }
export function farbWert(a, b) {
  const x = lab(hsl(a[0], a[1] / 100, a[2] / 100)), y = lab(hsl(b[0], b[1] / 100, b[2] / 100)), d = Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]);
  return { p: grenze(104 - d * 420), text: Math.abs(x[0] - y[0]) > .05 ? (y[0] > x[0] ? 'Deine war zu hell.' : 'Deine war zu dunkel.') : d > .06 ? 'Helligkeit stimmt, der Ton ist verrutscht.' : 'Kaum zu unterscheiden.' };
}
export const neueFarbe = nurGrau => nurGrau ? [0, 0, Math.round(z(12, 90))] : [Math.round(z(0, 359)), Math.round(z(30, 90)), Math.round(z(25, 75))];
export const POSEN = ['Katze springt über einen Mond', 'Katze lauert auf ein Alien', 'Katze streckt sich in Schwerelosigkeit', 'Kater repariert eine Antenne', 'Katze fällt durch ein Portal', 'Katze jagt einen Kometen', 'Katze schläft auf einem Roboter', 'Katze buckelt vor einem schwarzen Loch', 'Katze steuert mit den Hinterpfoten', 'Katze balanciert auf Saturnringen', 'Katze taucht nach Sternen', 'Katze putzt ihren Helm'];
