// Kleine UI-Bausteine: Markup, Sanskrit-Chips, Icons, Sound-Effekte, Toasts.
import { S } from './state.js';
import { toDeva, toIast } from './sanskrit.js';

export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];

export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

const P = (d, extra = '') => `<svg class="ic" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" ${extra}>${d}</svg>`;
export const ICON = {
  play: P('<path d="M7 4.5v15l13-7.5z" fill="currentColor"/>'),
  slow: P('<path d="M3 15c0-4 3.5-7 8-7s8 3 8 7H3z M19 15h2.5 M6 15v3 M15 15v3 M9 8.5c1-2 3-3 5-2" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>'),
  syl: P('<path d="M4 12h3 M10.5 12h3 M17 12h3" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>'),
  heart: P('<path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z" fill="currentColor"/>'),
  shield: P('<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z" fill="currentColor"/>'),
  star: P('<path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.3 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z" fill="currentColor"/>'),
  bolt: P('<path d="M13 2L4 14h7l-1 8 9-12h-7z" fill="currentColor"/>'),
  map: P('<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z M9 4v14 M15 6v14" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/>'),
  book: P('<path d="M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4z M20 4h-4a3 3 0 0 0-3 3" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/><path d="M20 4v14h-6" stroke="currentColor" stroke-width="2" fill="none"/>'),
  chat: P('<path d="M4 5h16v11H9l-5 4z" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/>'),
  bag: P('<path d="M5 8h14l-1 13H6z M9 8V6a3 3 0 0 1 6 0v2" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/>'),
  check: P('<path d="M4 12l5 5L20 6" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),
  x: P('<path d="M5 5l14 14 M19 5L5 19" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>'),
  lock: P('<rect x="5" y="11" width="14" height="10" rx="1" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3" stroke="currentColor" stroke-width="2" fill="none"/>'),
  back: P('<path d="M15 5l-7 7 7 7" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),
  coin: P('<circle cx="12" cy="12" r="9" fill="currentColor"/><path d="M12 7v10 M9 9.5h4.5a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3H15" stroke="#020617" stroke-width="1.6" fill="none"/>'),
  gem: P('<path d="M6 3h12l4 6-10 12L2 9z" fill="currentColor"/>'),
  repeat: P('<path d="M4 12a8 8 0 0 1 14-5l2 2 M20 4v5h-5 M20 12a8 8 0 0 1-14 5l-2-2 M4 20v-5h5" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>'),
  plane: P('<path d="M2 13l8-2 4-8 2 1-2 7 6 1 2-2h2l-2 4 2 4h-2l-2-2-6 1 2 7-2 1-4-8-8-2z" fill="currentColor"/>'),
  pen: P('<path d="M4 20l1.5-5L16 4.5a2.1 2.1 0 0 1 3 0l.5.5a2.1 2.1 0 0 1 0 3L9 18.5z M14 7l3 3" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/>'),
  undo: P('<path d="M9 7H15a5 5 0 0 1 0 10H8 M9 3L5 7l4 4" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),
  eye: P('<path d="M2 12q10-14 20 0q-10 14-20 0z" stroke="currentColor" stroke-width="2" fill="none"/><circle cx="12" cy="12" r="3" fill="currentColor"/>'),
  knot: P('<path d="M12 3c6 0 6 9 0 9s-6 9 0 9 6-9 0-9-6-9 0-9z M3 12c0-6 9-6 9 0s9 6 9 0-9-6-9 0-9 6-9 0z" stroke="currentColor" stroke-width="1.8" fill="none"/>'),
  flag: P('<path d="M5 21V4 M5 4h12l-2 4 2 4H5" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/>')
};

// ---------- Sanskrit-Bausteine ----------
// Alles Sanskrit kommt als IAST herein und wird als Devanāgarī gezeigt; die Umschrift steht klein dabei
// und lässt sich über die Einstellung „Umschrift“ zeigen, verdecken oder ausblenden (body-Klassen ia-*).
export function attr(s) { return esc(s).replace(/\n/g, ' '); }
export const isDeva = s => /[\u0900-\u097F]/.test(s);
export function words(text) {
  return String(text ?? '').split(/(\s+)/).map(p => !p.trim() ? p : /[a-zāīūṛṝḷṃḥṅñṭḍṇśṣ]/i.test(p) ? `<span class="w" data-w="${attr(p)}">${esc(toDeva(p))}</span>` : esc(toDeva(p))).join('');
}
const latin = t => isDeva(t) ? toIast(t) : t;
export const dv = (t, cls = '') => `<span class="dv ${cls}" lang="sa">${esc(isDeva(t) ? t : toDeva(t))}</span>`;
export const ia = (t, cls = '') => `<i class="ia ${cls}">${esc(latin(t))}</i>`;
export const sayBtn = (t, cls = '', rate) => `<button class="say ${cls}" data-say="${attr(latin(t))}" ${rate ? `data-rate="${rate}"` : ''} aria-label="${rate ? 'Langsam abspielen' : 'Abspielen'}">${rate ? ICON.slow : ICON.play}</button>`;
export function chip(text) {
  const t = latin(text);
  return `<span class="nl-chip">${sayBtn(t)}<span class="dv" lang="sa">${words(t)}</span> ${ia(t)}</span>`;
}
export function skBlock(text, { slow = true, cls = '', iast = true, force = false } = {}) {
  return `<div class="nl-block ${cls}"><div class="nl-btns">${sayBtn(text, 'big')}${slow ? sayBtn(text, 'big slow', .6) : ''}</div>
    <div class="nl-text"><span class="dv" lang="sa">${words(text)}</span>${iast ? ia(text, force ? 'force' : '') : ''}</div></div>`;
}
// Mini-Markup: **fett**, [[iast]]. plain = ohne Knöpfe (für Antwort-Knöpfe)
export function md(text, plain = false) {
  const parts = [];
  let s = String(text ?? '').replace(/\[\[(.+?)\]\]/g, (_, t) => { parts.push(t); return `\u0001${parts.length - 1}\u0001`; });
  s = esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  return s.replace(/\u0001(\d+)\u0001/g, (_, i) => plain ? `${dv(parts[+i])} ${ia(parts[+i], 'force')}` : chip(parts[+i]));
}

export function shuffle(a) {
  const r = a.slice();
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
}
export const pick = (a, n) => shuffle(a).slice(0, n);

// ---- Sound-Effekte (WebAudio, ohne Dateien) ----
let ac = null;
// iPhone: Ohne diese Einstellung schaltet der Stumm-Schalter Web-Audio stumm (Safari 16.4+/iOS 17).
export function setAudioSession() {
  try { if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; } catch (_) {}
}
// Audio muss auf Handys im Rahmen eines Fingertipps gestartet werden – sonst bleibt es stumm.
function unlockAudio() {
  setAudioSession();
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!ac) {
      ac = new AC();
      const b = ac.createBuffer(1, 1, 22050), src = ac.createBufferSource();
      src.buffer = b; src.connect(ac.destination); src.start(0);
    }
    if (ac.state !== 'running') ac.resume().catch(() => {});
  } catch (_) {}
}
['pointerdown', 'touchend', 'keydown', 'click'].forEach(ev => window.addEventListener(ev, unlockAudio, { capture: true, passive: true }));
export function audioState() { return ac ? ac.state : 'noch nicht gestartet'; }

export function fx(kind, force = false) {
  if (!S.settings.fx && !force) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state !== 'running') ac.resume().catch(() => {});
    const seq = {
      ok: [[660, 0, .08], [990, .08, .12]],
      bad: [[200, 0, .18], [140, .12, .2]],
      boost: [[523, 0, .08], [659, .08, .08], [784, .16, .08], [1047, .24, .2]],
      level: [[392, 0, .12], [523, .12, .12], [659, .24, .12], [784, .36, .3]],
      coin: [[1200, 0, .06], [1600, .06, .1]],
      hit: [[300, 0, .05], [90, .05, .25]]
    }[kind] || [];
    const t0 = ac.currentTime;
    for (const [f, start, dur] of seq) {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = kind === 'bad' || kind === 'hit' ? 'sawtooth' : 'triangle';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t0 + start);
      g.gain.exponentialRampToValueAtTime(0.12, t0 + start + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + start + dur);
      o.connect(g).connect(ac.destination);
      o.start(t0 + start); o.stop(t0 + start + dur + 0.02);
    }
  } catch (_) {}
}

// ---- Toasts & schwebende Punkte ----
export function toast(html, kind = '') {
  const box = $('#toasts');
  const el = document.createElement('div');
  el.className = 'toast ' + kind;
  el.innerHTML = html;
  box.appendChild(el);
  setTimeout(() => el.classList.add('out'), 2600);
  setTimeout(() => el.remove(), 3200);
}

export function floatText(text, kind = 'plus', anchor) {
  const el = document.createElement('div');
  el.className = 'float ' + kind;
  el.textContent = text;
  const r = anchor ? anchor.getBoundingClientRect() : { left: window.innerWidth / 2, top: window.innerHeight / 2, width: 0, height: 0 };
  el.style.left = (r.left + r.width / 2) + 'px';
  el.style.top = (r.top + r.height / 2) + 'px';
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1100);
}

export function modal(html, { cls = '', onClose } = {}) {
  const wrap = document.createElement('div');
  wrap.className = 'modal-wrap';
  wrap.innerHTML = `<div class="modal ${cls}" role="dialog" aria-modal="true">${html}</div>`;
  const close = () => { wrap.remove(); onClose && onClose(); };
  wrap.addEventListener('click', e => { if (e.target === wrap || e.target.closest('[data-close]')) close(); });
  document.body.appendChild(wrap);
  const f = wrap.querySelector('[autofocus], button');
  if (f) f.focus({ preventScroll: true });
  return { el: wrap, close };
}
