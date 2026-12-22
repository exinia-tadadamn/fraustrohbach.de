// Zeichenregen: Asteroiden mit Lauten fallen. Wer das richtige Zeichen auf die Tafel schreibt, löst sie auf.
import { S, save, lessonState } from './state.js';
import { LESSONS } from './content.js';
import { $, esc, ICON, fx, shuffle } from './ui.js';
import { Pad, classify, signSVG } from './schrift.js';
import * as G from './game.js';
import { speech } from './speech.js';
const pool = () => { const z = LESSONS.filter(l => l.signs && lessonState(l.id).learn).flatMap(l => l.signs); return z.length >= 5 ? z : LESSONS.slice(0, 2).flatMap(l => l.signs); };
export function regenView(view) {
  view.innerHTML = `<button class="btn ghost back" data-go="#/schreiben">${ICON.back} Schreiben</button><header class="lv-head"><p class="eyebrow">Spiel</p><h1>Zeichenregen</h1><p class="lead">Asteroiden fallen auf dein Wesen zu, jeder trägt einen Laut. Schreibe das passende Zeichen auf die Tafel, und er zerspringt zu Sternenstaub.</p></header>
    <article class="card"><p>${pool().length} Zeichen sind im Spiel. Drei Einschläge, dann ist Schluss. Dein Rekord: <b>${S.regen.best}</b></p><div class="row"><button class="btn primary" data-m="laut">Laut → Zeichen</button><button class="btn" data-m="bild">Abschreiben (leicht)</button></div></article>`;
  view.querySelectorAll('[data-m]').forEach(b => b.onclick = () => play(view, b.dataset.m));
}
function play(view, mode) {
  const Z = pool(); let rocks = [], lives = 3, pts = 0, last = 0, spawn = 0, n = 0, run = true, timer = null, bag = [];
  view.innerHTML = `<div class="rg-top"><button class="btn ghost" id="quit">${ICON.x}</button><b id="rg-p">0</b><span id="rg-l"></span></div><div class="rg-sky" id="sky"></div><div class="pad rg-pad" id="pad"></div><p class="center muted tiny" id="rg-m">Schreib einfach los. Kurze Pause = fertig.</p>`;
  const sky = $('#sky'), msg = t => { const m = $('#rg-m'); if (m) m.innerHTML = t; }, life = () => $('#rg-l').innerHTML = ICON.heart.repeat(lives); life();
  const pad = new Pad($('#pad'), { ratio: .62, onStart: () => clearTimeout(timer), onStroke: () => { clearTimeout(timer); timer = setTimeout(judge, 750); } });
  $('#quit').onclick = () => { run = false; regenView(view); };
  const t = z => G.Z_BY_(z).t;
  function add() { if (!bag.length) bag = shuffle(Z); const z = bag.pop(); if (rocks.some(r => t(r.z) === t(z))) return; const el = document.createElement('div'); el.className = 'rock'; el.innerHTML = `<span>${mode === 'bild' ? signSVG(z, { size: 44 }) : esc(t(z))}</span><em>${signSVG(z, { size: 30, color: '#f9a825' })}</em>`; el.style.left = 6 + Math.random() * 74 + '%'; sky.appendChild(el); rocks.push({ z, el, y: -60, v: 11 + Math.min(26, n * .9) }); n++; if (mode === 'laut' && rocks.length === 1) speech.say(G.Z_BY_(z).a); }
  function judge() {
    if (!run || !pad.strokes.length) return; const r = classify(pad.strokes, Z), top = r[0].s, hit = rocks.map(k => ({ k, s: r.find(q => q.z === k.z).s })).sort((a, b) => b.s - a.s)[0];
    if (hit && hit.s > .58 && hit.s >= top - .05) { pad.clear(); hit.k.el.classList.add('weg'); setTimeout(() => hit.k.el.remove(), 420); rocks = rocks.filter(k => k !== hit.k); pts += 10; fx('ok'); G.wrote(hit.k.z, true); speech.say(G.Z_BY_(hit.k.z).a); $('#rg-p').textContent = pts; msg('Getroffen!'); if (rocks.length === 0) spawn = 0; }
    else if (pad.strokes.length >= 6 || top > .62) { msg(top > .58 ? `Das sieht aus wie <b>${esc(t(r[0].z))}</b>.` : 'Nicht erkannt. Nochmal!'); pad.clear(); fx('bad'); }
    else { msg('Noch nicht erkannt. Schreib weiter …'); timer = setTimeout(() => { pad.clear(); }, 1600); }
  }
  function frame(ts) {
    if (!run) return; if (!sky.isConnected) { run = false; return; } const dt = Math.min(60, ts - (last || ts)) / 1000; last = ts; spawn -= dt; if (spawn <= 0 && rocks.length < 4) { add(); spawn = Math.max(3, 7 - n * .14); }
    const H = sky.clientHeight; for (const k of rocks) { k.y += k.v * dt; k.el.style.transform = `translateY(${k.y}px)`; if (k.y > H * .42) k.el.classList.add('tipp'); if (k.y > H - 54) { k.dead = true; k.el.remove(); lives--; fx('hit'); life(); msg(`Das wäre <b>${esc(t(k.z))}</b> gewesen: ${signSVG(k.z, { size: 34, color: '#f9a825' })}`); document.body.classList.remove('hit'); void document.body.offsetWidth; document.body.classList.add('hit'); } }
    rocks = rocks.filter(k => !k.dead); if (lives <= 0) return end(); requestAnimationFrame(frame);
  }
  function end() { run = false; clearTimeout(timer); const rec = pts > S.regen.best; S.regen.best = Math.max(S.regen.best, pts); S.regen.runs++; if (pts) G.bonus(Math.round(pts / 2), 'Zeichenregen'); save(); view.innerHTML = `<article class="card result center"><p class="eyebrow">Zeichenregen</p><h1>${pts} Punkte</h1><p>${rec ? 'Neuer Rekord!' : `Rekord: ${S.regen.best}`}</p><div class="row" style="justify-content:center"><button class="btn primary" id="re">Nochmal</button><button class="btn" data-go="#/schreiben">Zurück</button></div></article>`; $('#re').onclick = () => play(view, mode); }
  requestAnimationFrame(frame);
}
