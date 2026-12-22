// Der Space-Baum: Ansicht neben den Einträgen, nur lesend. Wurzel → Kategorie → erster Tag → zweiter Tag → … → Texte als Sterne.
import { KATEGORIEN } from './prompts.js';
import * as Sp from './speicher.js';

const $ = s => document.querySelector(s);
let svg = null;
const h = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const EBENE = 165, SPALTE = 146, KNOTEN = 124, BLATT = 66, MAX = 5;
const zu = new Set(), ganz = new Set();
let v = { x: 0, y: 0, s: 1 }, kiste = null, bewegt = false, offenId = null;

function aufbau() {
  const wurzel = { id: '', name: '', kinder: new Map(), blaetter: [], n: 0 };
  const kind = (k, id, name, kat) => { if (!k.kinder.has(id)) k.kinder.set(id, { id: k.id + '/' + id, name, kat, kinder: new Map(), blaetter: [], n: 0 }); return k.kinder.get(id); };
  for (const k of ['journal', 'gedicht', 'fiktion']) kind(wurzel, k, KATEGORIEN[k].name, k);
  for (const e of Sp.liste()) {
    let k = kind(wurzel, e.kat, KATEGORIEN[e.kat].name, e.kat); wurzel.n++; k.n++;
    for (const t of e.tags) { k = kind(k, t, t, e.kat); k.n++; }
    k.blaetter.push(e);
  }
  return wurzel;
}

// Jeder Zweig bekommt eigene Spalten, darum überlappt nichts. Texte stapeln sich über ihrem Tag.
function setzen(k, tiefe, x0) {
  k.y = -tiefe * EBENE; k.tiefe = tiefe;
  const auf = !zu.has(k.id), kinder = auf ? [...k.kinder.values()] : [], mitte = Math.ceil(kinder.length / 2);
  let x = x0; const mitten = [];
  const block = () => { k.bx = x + SPALTE / 2; mitten.push(x + SPALTE / 2); x += SPALTE; };
  kinder.forEach((c, i) => { if (i === mitte && k.blaetter.length) block(); x = setzen(c, tiefe + 1, x); mitten.push(c.x); });
  if (auf && k.blaetter.length && mitte >= kinder.length) block();
  if (!mitten.length) { mitten.push(x + KNOTEN / 2); x += KNOTEN; }
  // Lange Tag-Namen brauchen Platz
  const breite = Math.max(KNOTEN, k.name.length * 10 + 24);
  if (x - x0 < breite) { const d = (breite - (x - x0)) / 2; schieben(k, d); mitten.forEach((_, i) => { mitten[i] += d; }); x = x0 + breite; }
  k.x = auf && k.blaetter.length ? k.bx : (mitten[0] + mitten[mitten.length - 1]) / 2; k.auf = auf; k.sicht = kinder;
  return x;
}
function schieben(k, d) { if (k.bx != null) k.bx += d; if (!zu.has(k.id)) for (const c of k.kinder.values()) { c.x += d; schieben(c, d); } }

const STERN = 'M0-9Q1.500-1.500 9 0Q1.500 1.500 0 9Q-1.500 1.500-9 0Q-1.500-1.500 0-9z';
const kurz = (s, n) => s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s;
// Titel auf höchstens zwei Zeilen unter dem Stern
function zweizeilig(s, n = 15) {
  const w = s.split(/\s+/); let a = w.shift();
  while (w.length && (a + ' ' + w[0]).length <= n) a += ' ' + w.shift();
  return [a, w.join(' ')].filter(Boolean).map((z, i) => `<tspan x="0" y="${24 + i * 17}">${h(kurz(z, n))}</tspan>`).join('');
}
function malen(k, aus) {
  const f = k.kat ? `var(--${k.kat})` : '#06b6d4', r = k.tiefe === 1 ? 24 : 15 + Math.min(7, Math.sqrt(k.n) * 1.6);
  for (const c of k.sicht) {
    const dy = k.y - c.y;
    // Trägt der Knoten selbst Texte, schwingt der Ast zuerst zur Seite und kreuzt keine Titel
    const kurve = k.auf && k.blaetter.length ? `${k.x + (c.x - k.x) * .7} ${k.y} ${c.x} ${k.y - dy * .1}` : `${k.x} ${k.y - dy * .55} ${c.x} ${c.y + dy * .5}`;
    aus.aeste.push(`<path class="ast" d="M${k.x} ${k.y}C${kurve} ${c.x} ${c.y}" stroke="var(--${c.kat})" stroke-opacity=".65" stroke-width="${(2 + Math.min(9, Math.sqrt(c.n) * 2)).toFixed(1)}"/>`);
    malen(c, aus);
  }
  aus.x1 = Math.max(aus.x1, k.x + 90); aus.x0 = Math.min(aus.x0, k.x - 90); aus.y0 = Math.min(aus.y0, k.y - 60);
  if (k.auf && k.blaetter.length) {
    const alle = ganz.has(k.id) || k.blaetter.length <= MAX, l = alle ? k.blaetter : k.blaetter.slice(0, MAX - 1), n = l.length + (alle ? 0 : 1);
    const oben = k.y - 80 - (n - 1) * BLATT;
    aus.aeste.push(`<path class="ast" d="M${k.x} ${k.y}V${oben}" stroke="${f}" stroke-opacity=".45" stroke-width="1.500"/>`);
    l.forEach((e, i) => { const y = k.y - 80 - i * BLATT; aus.blaetter.push(`<g class="blatt${e.id === offenId ? ' an' : ''}" data-e="${h(e.id)}" tabindex="0" role="button" transform="translate(${k.bx} ${y})"><title>${h(e.titel || 'Ohne Titel')}</title><rect x="-66" y="-14" width="132" height="60" fill="transparent"/><path d="${STERN}" fill="${f}"/><text>${zweizeilig(e.titel || e.text.trim().split('\n')[0] || 'Ohne Titel')}</text></g>`); });
    if (!alle) aus.blaetter.push(`<g class="blatt" data-mehr="${h(k.id)}" tabindex="0" role="button" transform="translate(${k.bx} ${oben})"><rect x="-66" y="-14" width="132" height="60" fill="transparent"/><circle r="3" fill="${f}"/><text y="24">${k.blaetter.length - l.length} weitere</text></g>`);
    aus.y0 = Math.min(aus.y0, oben - 30); aus.x1 = Math.max(aus.x1, k.bx + 74);
  }
  if (k.tiefe) aus.knoten.push(`<g class="knoten${k.tiefe === 1 ? ' kat' : ''}" data-k="${h(k.id)}" tabindex="0" role="button" aria-expanded="${k.auf}" aria-label="${h(k.name)}, ${k.n} ${k.n === 1 ? 'Text' : 'Texte'}" transform="translate(${k.x} ${k.y})"><circle r="${r + 8}" fill="#020617"/><ellipse class="ring" rx="${r + 11}" ry="${(r + 11) * .34}" transform="rotate(-18)" fill="none" stroke="${f}" stroke-opacity=".6" stroke-width="2"/><circle r="${r}" fill="${f}" ${k.n ? '' : 'fill-opacity=".3"'} ${k.auf || !k.n ? '' : 'stroke="#fff" stroke-width="3" stroke-dasharray="4 4"'}/><text class="zahl" y="5">${k.n || ''}</text><text class="n" y="${r + (k.tiefe === 1 ? 31 : 26)}">${h(k.name)}</text></g>`);
}

function zeichnen(einpassen) {
  const w = aufbau(); setzen(w, 0, 0);
  const kats = w.sicht; w.x = (kats[0].x + kats[kats.length - 1].x) / 2;
  const aus = { aeste: [], blaetter: [], knoten: [], x0: 1e9, x1: -1e9, y0: 0 };
  malen(w, aus);
  const wurzel = `<g transform="translate(${w.x} 0)">
    <path d="M-15 62Q-6 24-9 0H9Q6 24 15 62z" fill="#0e7490"/><path class="ast" d="M-12 60q-26 6-44 26M12 60q26 6 44 26M-4 62q-8 14-22 30M4 62q8 14 22 30" stroke="#0e7490" stroke-width="5"/>
    <ellipse cy="100" rx="98" ry="15" fill="none" stroke="#22d3ee" stroke-width="3" stroke-opacity=".7"/><path d="M-62 82H62q0 52-42 52H-20q-42 0-42-52z" fill="#1e293b" stroke="#64748b"/><path d="M62 90q28 0 22 20t-32 14" fill="none" stroke="#64748b" stroke-width="7"/><ellipse cy="82" rx="62" ry="10" fill="#2a1a12" stroke="#64748b"/>
    <text y="115" text-anchor="middle" style="font:400 15px var(--mono)" fill="#e2e8f0">${w.n} ${w.n === 1 ? 'Text' : 'Texte'}</text></g>`;
  const geruest = `${aus.aeste.join('')}${wurzel}${aus.blaetter.join('')}${aus.knoten.join('')}`;
  const aktiv = document.activeElement && svg.contains(document.activeElement) ? { ...document.activeElement.dataset } : null;
  svg.innerHTML = `<g id="welt">${geruest}</g>`;
  if (aktiv) for (const el of svg.querySelectorAll('[tabindex]')) if (JSON.stringify({ ...el.dataset }) === JSON.stringify(aktiv)) { el.focus(); break; }
  kiste = { x0: Math.min(aus.x0, w.x - 110), x1: Math.max(aus.x1, w.x + 110), y0: aus.y0, y1: 145, wurzel: w.x };
  $('#keime').hidden = w.n > 0;
  if (einpassen || !bewegt) ganzZeigen(svg.clientWidth < 700 ? .62 : .4); else stellen();
}
function stellen() { const g = $('#welt'); if (g) g.setAttribute('transform', `translate(${v.x} ${v.y}) scale(${v.s})`); }
function ganzZeigen(min = .12) {
  if (!kiste || !svg.clientWidth) return;
  const W = svg.clientWidth, H = svg.clientHeight, oben = 14, unten = 14, rand = 10;
  const bw = kiste.x1 - kiste.x0, bh = kiste.y1 - kiste.y0;
  v.s = Math.max(min, Math.min(1.25, (W - 2 * rand) / bw, (H - oben - unten) / bh));
  v.x = W / 2 - (bw * v.s > W ? kiste.wurzel : kiste.x0 + bw / 2) * v.s; v.y = H - unten - kiste.y1 * v.s; bewegt = false; stellen();
}
function zoomen(f, x = svg.clientWidth / 2, y = svg.clientHeight / 2) {
  const s = Math.max(.12, Math.min(3, v.s * f)); v.x = x - (x - v.x) * s / v.s; v.y = y - (y - v.y) * s / v.s; v.s = s; bewegt = true; stellen();
}

/* ---------- Bedienung ---------- */
const finger = new Map(); let weg = 0, abstand = 0;
const da = () => svg && svg.isConnected;
const punkt = e => { const r = svg.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
addEventListener('pointermove', e => {
  const p = finger.get(e.pointerId); if (!p || !da()) return;
  const q = punkt(e), dx = q[0] - p[0], dy = q[1] - p[1]; finger.set(e.pointerId, q); weg += Math.abs(dx) + Math.abs(dy);
  if (finger.size === 1) { if (weg > 6) { v.x += dx; v.y += dy; bewegt = true; svg.classList.add('zieht'); stellen(); } return; }
  const [a, b] = [...finger.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
  if (abstand) zoomen(d / abstand, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
  abstand = d;
});
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => { finger.delete(e.pointerId); abstand = 0; if (da()) svg.classList.remove('zieht'); });
// Auch beim ersten Sichtbarwerden: Die Anmeldesperre kann die Seite beim Zeichnen noch verdecken
const groesse = new ResizeObserver(() => { if (da() && !bewegt) ganzZeigen(svg.clientWidth < 700 ? .62 : .4); });
addEventListener('keydown', e => { if (e.key === 'Escape' && da()) schliessen(); });

function druecken(el) {
  const { k, e, mehr } = el.dataset;
  if (e) lesen(e);
  else if (mehr != null) { ganz.add(mehr); zeichnen(); }
  else if (k != null) { zu.has(k) ? zu.delete(k) : zu.add(k); zeichnen(); }
}
function lesen(id) {
  const e = Sp.hole(id); if (!e) return schliessen();
  offenId = id;
  $('#lese').innerHTML = `<p class="eyebrow" style="color:var(--${e.kat});letter-spacing:.08em;text-transform:none">${[KATEGORIEN[e.kat].name, ...e.tags].map(h).join(' › ')}</p><h2>${h(e.titel || 'Ohne Titel')}</h2><p class="leise">${new Date(e.geaendert).toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' })}</p><pre>${h(e.text)}</pre>${e.prompt ? `<p class="impuls">Impuls: ${h(e.prompt)}</p>` : ''}<div class="reihe"><a class="btn haupt" href="#/blatt/${h(encodeURIComponent(id))}">Weiterschreiben</a><button class="btn" id="schliessen" type="button">Schließen</button></div>`;
  $('#lese').hidden = false;
  $('#schliessen').onclick = schliessen;
  svg.querySelectorAll('.blatt').forEach(b => b.classList.toggle('an', b.dataset.e === id));
}
function schliessen() { offenId = null; $('#lese').hidden = true; svg.querySelectorAll('.an').forEach(b => b.classList.remove('an')); }

// Baut die Ansicht in das übergebene Element
export function baumZeigen(ziel) {
  ziel.innerHTML = `<div class="lkopf"><div><h2>Space-Baum</h2><p class="leise">Tippe auf einen Stern, um den Text zu lesen, oder auf einen Tag, um den Ast einzuklappen.</p></div>
    <div class="reihe zoom"><button class="btn" id="zminus" type="button" aria-label="Verkleinern">−</button><button class="btn" id="zganz" type="button">Ganzer Baum</button><button class="btn" id="zplus" type="button" aria-label="Vergrößern">+</button></div></div>
  <div class="baumfeld"><svg id="baum" role="group" aria-label="Baum deiner Einträge nach Kategorien und Tags"></svg>
    <p class="keime leise" id="keime" hidden>Noch sind nur Knospen dran. Sobald du etwas schreibst und Tags vergibst, wächst der Baum.</p>
    <aside class="lese" id="lese" aria-label="Eintrag" hidden></aside></div>`;
  svg = $('#baum'); bewegt = false; groesse.disconnect(); groesse.observe(svg); offenId = null; finger.clear();
  svg.addEventListener('pointerdown', e => { finger.set(e.pointerId, punkt(e)); if (finger.size === 1) weg = 0; abstand = 0; });
  // Normales Scrollen gehört der Seite; Strg + Rad oder Aufziehen auf dem Trackpad vergrößert
  svg.addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); zoomen(Math.exp(-e.deltaY * .008), ...punkt(e)); }, { passive: false });
  svg.addEventListener('click', ev => { if (weg > 6) return; const el = ev.target.closest('[tabindex]'); if (el) druecken(el); else schliessen(); });
  svg.addEventListener('keydown', ev => { if (ev.key !== 'Enter' && ev.key !== ' ') return; const el = ev.target.closest('[tabindex]'); if (el) { ev.preventDefault(); druecken(el); } });
  $('#zganz').onclick = () => ganzZeigen(); $('#zplus').onclick = () => zoomen(1.3); $('#zminus').onclick = () => zoomen(1 / 1.3);
  zeichnen(true);
}
let warte;
export function baumAuffrischen() { clearTimeout(warte); warte = setTimeout(() => { if (!da()) return; zeichnen(); if (offenId) lesen(offenId); }, 120); }
