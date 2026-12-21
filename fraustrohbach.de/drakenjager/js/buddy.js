// Begleiter: dein Kater fliegt mit Jetpack über dem Bildschirm – nur Gesellschaft.
// Lässt sich mit Maus/Finger überall hinziehen, kreist gemütlich um seinen Platz,
// freut sich über richtige Antworten und gibt ab und zu einen Tipp.

import { S, save } from './state.js';
import { avatarSVG } from './avatar.js';
import { onHud } from './game.js';
import { LESSON } from './content.js';
import { WORDS, wordUnlocked } from './wortschatz.js';

const RADIUS = 90;          // ca. 5 cm Flugkreis (Durchmesser)
const SIZE = 66;
const TIP_MIN = 55e3, TIP_MAX = 110e3;

const HELLO = [['Hoi!', 'Hallo!'], ['Goed zo!', 'Gut so!'], ['Zet ’m op!', 'Du schaffst das!'], ['Je kunt het!', 'Du kannst das!'], ['Gezellig, hè?', 'Gemütlich, oder?'], ['Lekker bezig!', 'Läuft bei dir!'], ['Ik ben bij je.', 'Ich bin bei dir.'], ['Tot zo!', 'Bis gleich!']];
const JOY = [['Top!', 'Super!'], ['Goed zo!', 'Gut so!'], ['Knap!', 'Klasse!'], ['Precies!', 'Genau!']];
const SAD = [['Geeft niks.', 'Macht nichts.'], ['Volgende keer!', 'Nächstes Mal!'], ['Rustig aan.', 'Immer mit der Ruhe.']];

// Wichtige Regeln – kurz und knackig
const RULES = [
  'Silben-Regel: Endet die Silbe auf einen Vokal (offen), ist er lang: ma-ken. Endet sie auf einen Konsonanten, ist er kurz: kat-ten.',
  '<b>ij</b> und <b>ei</b> klingen gleich – ungefähr wie „äi“: tijd, klein.',
  '<b>ui</b> klingt wie „öi“ mit runden Lippen: huis, uit.',
  '<b>oe</b> spricht man „u“: boek = Buch.',
  '<b>eu</b> klingt wie ein langes „ö“: neus = Nase.',
  '<b>g</b> und <b>ch</b> kratzen hinten im Hals – wie „ach“: goed, lachen.',
  'Das Verb steht im Hauptsatz immer an <b>Position 2</b>: Morgen <b>ga</b> ik naar huis.',
  'Fragen mit jij: das t fällt weg – <b>Werk jij?</b> aber: Hij werkt.',
  '<b>de</b> oder <b>het</b>? Alle Mehrzahlen haben de. Verkleinerungen auf -je haben immer het: het huisje.',
  '’t kofschip: Endet der Stamm auf t, k, f, s, ch oder p → Imperfekt mit -te, sonst -de.',
  'Perfekt mit <b>zijn</b> bei Bewegung zu einem Ziel und Veränderung: ik ben gegaan, hij is gegroeid.',
  'Trennbare Verben: die Vorsilbe wandert ans Ende – ik bel je <b>op</b>.',
  'Mehrzahl meist mit <b>-en</b> (boek → boeken), nach -el, -er, -je oft mit <b>-s</b> (tafel → tafels).',
  '<b>niet</b> verneint Verben und Adjektive, <b>geen</b> verneint Nomen ohne Artikel: Ik heb geen tijd.',
  '„Gezellig“ ist mehr als gemütlich: es meint ein warmes Miteinander – perfekt für Weihnachten mit der Familie!',
  'Mit dem Imperativ höflich sein: einfach „even“ oder „maar“ dazu – Kom maar binnen!'
];

let el, mover, fly, catBox, bubbleEl;
let lastEq = '', moodT = null, bubbleT = null, tipT = null, wanderT = null;
let anchor = null, off = { x: 0, y: 0 }, drag = null;

const plain = s => String(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\[\[(.+?)\]\]/g, '<b>$1</b>');

function look(mood = 'happy') { return avatarSVG({ ...S.inv.eq, cape: 'jetpack', weapon: 'none' }, { size: 62, mood }); }
function render(mood) { if (catBox) catBox.innerHTML = look(mood); }

// ---------- Position ----------
function defaultAnchor() {
  const nav = document.getElementById('nav');
  const navH = nav ? nav.getBoundingClientRect().height : 64;
  const right = Math.max(8, (window.innerWidth - 760) / 2 + 8);
  return { x: window.innerWidth - right - SIZE, y: window.innerHeight - navH - SIZE * 1.4 - 8 };
}
function clamp(p) {
  const pad = 4;
  return { x: Math.max(pad, Math.min(window.innerWidth - SIZE - pad, p.x)), y: Math.max(pad, Math.min(window.innerHeight - SIZE * 1.3 - pad, p.y)) };
}
function loadAnchor() {
  const p = S.settings.buddyPos;
  anchor = clamp(p ? { x: p.x * window.innerWidth, y: p.y * window.innerHeight } : defaultAnchor());
}
function place() {
  const p = clamp({ x: anchor.x + off.x, y: anchor.y + off.y });
  off = { x: p.x - anchor.x, y: p.y - anchor.y };
  el.style.left = anchor.x + 'px'; el.style.top = anchor.y + 'px';
  mover.style.transform = `translate(${off.x}px, ${off.y}px)`;
}

// Gemütlich im Kreis um den Platz herumfliegen
function wander() {
  clearTimeout(wanderT);
  if (!drag && !el.hidden && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const a = Math.random() * Math.PI * 2, r = RADIUS * (0.25 + Math.random() * 0.75);
    const nx = Math.cos(a) * r, ny = Math.sin(a) * r * 0.7;
    fly.style.setProperty('--tilt', `${Math.max(-12, Math.min(12, (nx - off.x) / 8))}deg`);
    off = { x: nx, y: ny };
    place();
  }
  wanderT = setTimeout(wander, 2600 + Math.random() * 2600);
}

// ---------- Stimmung & Sprechblase ----------
function setMood(cls, ms, mood) {
  el.classList.remove('joy', 'sad', 'wave');
  void el.offsetWidth;
  el.classList.add(cls);
  if (mood) render(mood);
  clearTimeout(moodT);
  moodT = setTimeout(() => { el.classList.remove(cls); if (mood) render('happy'); }, ms);
}

function bubble(html, ms = 2800, tip = false) {
  bubbleEl.innerHTML = html;
  bubbleEl.classList.toggle('tip', tip);
  bubbleEl.hidden = false;
  // Blase dorthin, wo Platz ist
  const r = el.getBoundingClientRect();
  bubbleEl.classList.toggle('below', r.top < 170);
  bubbleEl.classList.toggle('left', r.left + SIZE / 2 < window.innerWidth / 2);
  clearTimeout(bubbleT); bubbleT = setTimeout(() => { bubbleEl.hidden = true; }, ms);
}
const say2 = ([nl, de]) => `<b>${nl}</b><small>${de}</small>`;
const pick = a => a[Math.floor(Math.random() * a.length)];

// Passender Tipp zur aktuellen Seite
function tipText() {
  const [, page, arg] = (location.hash || '#/karte').split('/');
  const L = LESSON[arg];
  const r = Math.random();
  if (L && ['lektion', 'lernen', 'quest'].includes(page) && L.summary && r < 0.7) return `<span class="eyebrow">Tipp · ${L.planet}</span>${plain(pick(L.summary))}`;
  if (page === 'spiel' && r < 0.5) return `<span class="eyebrow">Tipp</span>Unsicher? Lies das Wort laut – die Silben-Regel verrät oft die Schreibung.`;
  if ((page === 'karten' || r < 0.4)) {
    const ws = WORDS.filter(w => wordUnlocked(w));
    if (ws.length) { const w = pick(ws); return `<span class="eyebrow">Wort-Tipp</span><b>${w.nl}</b> = ${w.de}`; }
  }
  return `<span class="eyebrow">Regel</span>${pick(RULES)}`;
}
function giveTip() {
  if (el.hidden || drag) return;
  const a = document.activeElement;
  if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) return;          // nicht beim Tippen stören
  if (document.querySelector('.modal-wrap')) return;
  setMood('wave', 1200);
  bubble(tipText(), 9000, true);
}
function scheduleTip() {
  clearTimeout(tipT);
  tipT = setTimeout(() => { if (!document.hidden) giveTip(); scheduleTip(); }, TIP_MIN + Math.random() * (TIP_MAX - TIP_MIN));
}

// ---------- Sichtbarkeit ----------
function visible() {
  const route = location.hash || '#/karte';
  const keyboard = window.visualViewport && window.visualViewport.height < window.innerHeight * 0.72;
  return S.settings.buddy !== false && !route.startsWith('#/karten/jetpack') && !keyboard;
}
export function updateBuddy() {
  if (!el) return;
  el.hidden = !visible();
  document.body.classList.toggle('has-buddy', !el.hidden);
  const eq = JSON.stringify(S.inv.eq);
  if (eq !== lastEq) { lastEq = eq; render('happy'); }
}

// ---------- Ziehen mit Maus oder Finger ----------
function onDown(e) {
  if (e.button > 0) return;
  drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ax: anchor.x + off.x, ay: anchor.y + off.y, moved: false };
  el.setPointerCapture(e.pointerId);
}
function onMove(e) {
  if (!drag || e.pointerId !== drag.id) return;
  const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
  if (!drag.moved && Math.hypot(dx, dy) < 6) return;
  if (!drag.moved) { drag.moved = true; el.classList.add('dragging'); bubbleEl.hidden = true; }
  e.preventDefault();
  anchor = clamp({ x: drag.ax + dx, y: drag.ay + dy }); off = { x: 0, y: 0 };
  place();
}
function onUp(e) {
  if (!drag || e.pointerId !== drag.id) return;
  const wasDrag = drag.moved; drag = null;
  el.classList.remove('dragging');
  if (wasDrag) {
    S.settings.buddyPos = { x: anchor.x / window.innerWidth, y: anchor.y / window.innerHeight };
    save();
    bubble(say2(['Hier is het fijn!', 'Hier gefällt’s mir!']), 1800);
    wanderT = setTimeout(wander, 2500);
  } else {
    // Antippen: abwechselnd Gruß oder Tipp
    setMood('wave', 1200);
    if (Math.random() < 0.5) bubble(say2(pick(HELLO)));
    else bubble(tipText(), 9000, true);
  }
}

export function startBuddy() {
  if (el) return;
  el = document.createElement('div');
  el.id = 'buddy';
  el.className = 'buddy';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<div class="bd-move"><div class="bd-bubble" hidden></div><div class="bd-fly"><div class="bd-cat"></div><div class="bd-flame"><i></i><i></i></div></div></div>`;
  document.body.appendChild(el);
  mover = el.querySelector('.bd-move'); fly = el.querySelector('.bd-fly'); catBox = el.querySelector('.bd-cat'); bubbleEl = el.querySelector('.bd-bubble');
  lastEq = JSON.stringify(S.inv.eq); render('happy');
  loadAnchor(); place();

  el.addEventListener('pointerdown', onDown);
  el.addEventListener('pointermove', onMove);
  el.addEventListener('pointerup', onUp);
  el.addEventListener('pointercancel', () => { drag = null; el.classList.remove('dragging'); });
  bubbleEl.addEventListener('pointerdown', e => { e.stopPropagation(); bubbleEl.hidden = true; });

  window.addEventListener('dj-answer', e => {
    if (el.hidden) return;
    if (e.detail && e.detail.ok) { setMood('joy', 900); if (Math.random() < 0.15) bubble(say2(pick(JOY)), 1500); }
    else { setMood('sad', 1600, 'hurt'); if (Math.random() < 0.3) bubble(say2(pick(SAD)), 1800); }
  });
  window.addEventListener('hashchange', updateBuddy);
  window.addEventListener('resize', () => { loadAnchor(); place(); updateBuddy(); });
  if (window.visualViewport) window.visualViewport.addEventListener('resize', updateBuddy);
  onHud(updateBuddy);
  updateBuddy();
  wanderT = setTimeout(wander, 1500);
  scheduleTip();
}

export function setBuddy(on) { S.settings.buddy = on; save(); updateBuddy(); }
export function resetBuddyPos() { delete S.settings.buddyPos; save(); if (el) { loadAnchor(); off = { x: 0, y: 0 }; place(); } }
