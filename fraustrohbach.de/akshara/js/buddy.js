// Begleiter: dein Schleifenwesen schwebt über dem Bildschirm – nur Gesellschaft.
// Lässt sich mit Maus/Finger überall hinziehen, kreist gemütlich um seinen Platz,
// freut sich über richtige Antworten und gibt ab und zu einen Tipp.

import { S, save } from './state.js';
import { wesenSVG as avatarSVG } from './wesen.js';
import { onHud } from './game.js';
import { LESSONS } from './content.js';
import { toDeva } from './sanskrit.js';
const LESSON = Object.fromEntries(LESSONS.map(l => [l.id, l]));

const RADIUS = 90;          // ca. 5 cm Flugkreis (Durchmesser)
const SIZE = 66;
const TIP_MIN = 55e3, TIP_MAX = 110e3;

const HELLO = [['namaste', 'Ich verneige mich vor dir!'], ['svāgatam', 'Willkommen!'], ['sādhu sādhu', 'Gut so!'], ['likha', 'Schreib!'], ['śāntiḥ', 'Frieden!'], ['ahaṃ spandaḥ', 'Ich bin die Schwingung!']];
const JOY = [['sādhu', 'Gut!'], ['sundaram', 'Schön!'], ['śobhanam', 'Prächtig!']];
const SAD = [['punaḥ', 'Nochmal!'], ['mandaṃ mandam', 'Ganz langsam.'], ['mā bhaiṣīḥ', 'Hab keine Angst!']];
const RULES = [
  'Schreibreihenfolge: <b>Körper, Pfosten, Kopflinie</b>. Die Linie zuletzt.',
  'Das kurze i-Zeichen steht <b>vor</b> dem Konsonanten, gesprochen wird es danach: कि = ki.',
  '<b>e</b> und <b>o</b> sind im Sanskrit immer lang.',
  'c spricht man „tsch“, <b>j</b> „dsch“, <b>ś</b> und <b>ṣ</b> beide wie „sch“.',
  'p, t, k <b>ohne</b> Hauch. Nur ph, th, kh haben einen.',
  'Bei <b>namaḥ</b> steht der Dativ: śivāya, devyai, gurave.',
  'Verb am Satzende suchen, dann den Nominativ dazu.',
  'a + i = e, a + u = o: das ist schon der halbe Sandhi.',
  'ऽ ist ein verschwundenes a.',
  'Schreib ein Zeichen dreimal von Hand: Die Hand merkt es sich besser als das Auge.',
  'Lange Wörter von hinten lesen: Das letzte Glied ist der Kern.',
  'ḥ klingt am Satzende nach: namaḥa, śāntihi.'
];

let el, mover, fly, catBox, bubbleEl;
let lastEq = '', moodT = null, bubbleT = null, tipT = null, wanderT = null;
let anchor = null, off = { x: 0, y: 0 }, drag = null;

const plain = s => String(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\[\[(.+?)\]\]/g, '<b>$1</b>');

function look(mood = 'happy') { return avatarSVG(S.inv.eq, { size: 62, mood, level: S.lvl }); }
function render(mood) { if (catBox) catBox.innerHTML = look(mood); }

// ---------- Position ----------
function defaultAnchor() {
  const nav = document.getElementById('nav');
  const navH = nav ? nav.getBoundingClientRect().height : 64;
  const right = Math.max(8, (window.innerWidth - 760) / 2 + 8);
  return { x: window.innerWidth - right - SIZE, y: window.innerHeight - navH - SIZE * 1.4 - 34 };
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
const say2 = ([sa, de]) => `<b class="dv">${toDeva(sa)}</b><small>${sa} · ${de}</small>`;
const pick = a => a[Math.floor(Math.random() * a.length)];

// Passender Tipp zur aktuellen Seite
function tipText() {
  const [, page, arg] = (location.hash || '#/karte').split('/');
  const L = LESSON[arg];
  const r = Math.random();
  if (L && ['lektion', 'lernen', 'quest'].includes(page) && L.summary && r < 0.7) return `<span class="eyebrow">Tipp · ${L.planet}</span>${plain(pick(L.summary))}`;
  if (page === 'spiel' && r < 0.5) return `<span class="eyebrow">Tipp</span>Unsicher? Sprich das Wort laut, Silbe für Silbe. Man schreibt genau, was man spricht.`;
  if (r < 0.4) {
    const ws = LESSONS.filter(l => S.lessons[l.id] && S.lessons[l.id].learn).flatMap(l => l.vocab);
    if (ws.length) { const w = pick(ws); return `<span class="eyebrow">Wort-Tipp</span><b class="dv">${toDeva(w[0])}</b> ${w[0]} = ${w[1]}`; }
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
  return S.settings.buddy !== false && !/^#\/(regen|spiel|schreiben\/|werkstatt|schreibstation)/.test(route) && !keyboard;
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
    bubble(say2(['atra tiṣṭhāmi', 'Hier bleibe ich!']), 1800);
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
  el.innerHTML = `<div class="bd-move"><div class="bd-bubble" hidden></div><div class="bd-fly"><div class="bd-cat"></div></div></div>`;
  document.body.appendChild(el);
  mover = el.querySelector('.bd-move'); fly = el.querySelector('.bd-fly'); catBox = el.querySelector('.bd-cat'); bubbleEl = el.querySelector('.bd-bubble');
  lastEq = JSON.stringify(S.inv.eq); render('happy');
  loadAnchor(); place();

  el.addEventListener('pointerdown', onDown);
  el.addEventListener('pointermove', onMove);
  el.addEventListener('pointerup', onUp);
  el.addEventListener('pointercancel', () => { drag = null; el.classList.remove('dragging'); });
  bubbleEl.addEventListener('pointerdown', e => { e.stopPropagation(); bubbleEl.hidden = true; });

  window.addEventListener('ak-answer', e => {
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
