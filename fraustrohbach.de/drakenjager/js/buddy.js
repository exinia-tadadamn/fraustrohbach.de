// Begleiter: dein Kater schwebt mit Jetpack in der Ecke – ohne Funktion, nur Gesellschaft.
// Freut sich bei richtigen Antworten, schaut traurig bei Fehlern, winkt beim Antippen.

import { S, save } from './state.js';
import { avatarSVG } from './avatar.js';
import { onHud } from './game.js';

const HELLO = [['Hoi!', 'Hallo!'], ['Goed zo!', 'Gut so!'], ['Zet ’m op!', 'Du schaffst das!'], ['Je kunt het!', 'Du kannst das!'], ['Gezellig, hè?', 'Gemütlich, oder?'], ['Lekker bezig!', 'Läuft bei dir!'], ['Ik ben bij je.', 'Ich bin bei dir.'], ['Tot zo!', 'Bis gleich!']];
let el = null, lastEq = '', moodT = null, bubbleT = null;

function look(mood = 'happy') {
  const eq = { ...S.inv.eq, cape: 'jetpack', weapon: 'none' };
  return avatarSVG(eq, { size: 62, mood });
}

function render(mood) {
  if (!el) return;
  el.querySelector('.bd-cat').innerHTML = look(mood);
}

function setMood(cls, ms, mood) {
  if (!el) return;
  el.classList.remove('joy', 'sad', 'wave');
  void el.offsetWidth;                       // Animation neu starten
  el.classList.add(cls);
  if (mood) render(mood);
  clearTimeout(moodT);
  moodT = setTimeout(() => { el.classList.remove(cls); if (mood) render('happy'); }, ms);
}

function bubble(nl, de) {
  const b = el.querySelector('.bd-bubble');
  b.innerHTML = `<b>${nl}</b><small>${de}</small>`;
  b.hidden = false;
  clearTimeout(bubbleT); bubbleT = setTimeout(() => { b.hidden = true; }, 2600);
}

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

export function startBuddy() {
  if (el) return;
  el = document.createElement('div');
  el.id = 'buddy';
  el.className = 'buddy';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<div class="bd-bubble" hidden></div><div class="bd-fly"><div class="bd-cat"></div><div class="bd-flame"><i></i><i></i></div></div>`;
  document.body.appendChild(el);
  lastEq = JSON.stringify(S.inv.eq); render('happy');
  el.addEventListener('click', () => {
    const [nl, de] = HELLO[Math.floor(Math.random() * HELLO.length)];
    setMood('wave', 1200); bubble(nl, de);
  });
  window.addEventListener('dj-answer', e => {
    if (e.detail && e.detail.ok) setMood('joy', 900);
    else setMood('sad', 1600, 'hurt');
  });
  window.addEventListener('hashchange', updateBuddy);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', updateBuddy);
  onHud(updateBuddy);
  updateBuddy();
}

export function setBuddy(on) { S.settings.buddy = on; save(); updateBuddy(); }
