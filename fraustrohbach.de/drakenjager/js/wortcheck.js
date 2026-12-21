// Wortschatz-Check: Wie viele Wörter kann ich wirklich?
// Zufällige Stichprobe, nur Übersetzung eintippen, Hochrechnung auf den Gesamtwortschatz.

import { S, save } from './state.js';
import { $, $$, esc, attr, ICON, words, fx } from './ui.js';
import { WORDS, wordUnlocked, CORE_LEVELS, GOAL_B1 } from './wortschatz.js';
import * as G from './game.js';

const CHECK_N = 25;
let check = null;

function checkScope(scope) {
  const core = WORDS.filter(w => CORE_LEVELS.includes(w.level));
  return scope === 'b1' ? core : core.filter(wordUnlocked);
}

export function checkView(view, { tabs, vocabProgress, checkTranslation }) {
  const ctx = { tabs, vocabProgress, checkTranslation };
  if (check && check.i < check.items.length) return renderCheck(view, ctx);
  check = null;
  const scope = S.checkScope || 'frei';
  const pool = checkScope(scope);
  const hist = (S.checks || []).slice(-5).reverse();
  const p = vocabProgress();
  view.innerHTML = `
    ${tabs('check')}
    <header class="lv-head"><p class="eyebrow">Wortschatz-Check</p><h1>Was kann ich wirklich?</h1>
      <p class="muted">${CHECK_N} zufällige Wörter, nur Übersetzung eintippen – ohne Hilfen. Aus deiner Trefferquote wird hochgerechnet, wie viele Wörter du sicher kannst. Ziel am Ende von B1: <b>mindestens ${GOAL_B1}</b>, vor allem die Verben.</p></header>
    <article class="card">
      <label class="field">Welche Wörter?
        <select id="scope">
          <option value="frei" ${scope === 'frei' ? 'selected' : ''}>Bis zu meinem Stand (${checkScope('frei').length} Wörter)</option>
          <option value="b1" ${scope === 'b1' ? 'selected' : ''}>Alles von A1.0 bis B1 (${checkScope('b1').length} Wörter)</option>
        </select></label>
      <button class="btn primary big" id="go-check" ${pool.length >= 5 ? '' : 'disabled'}>Check starten</button>
      <p class="muted tiny">Falsch beantwortete Wörter landen automatisch vorne in deinen Karteikarten.</p>
    </article>
    <article class="card"><p class="eyebrow">Ergebnisse</p>
      ${hist.length ? `<div class="card-list">${hist.map(h => `<div class="card-row check-row"><span class="nl">${new Date(h.t).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' })}</span><span class="de">${h.ok}/${h.n} richtig · ${h.scope === 'b1' ? 'A1.0–B1' : 'mein Stand'}</span><b class="est">≈ ${h.est}</b></div>`).join('')}</div>
        <p class="muted tiny">≈ = geschätzte Zahl sicher gewusster Wörter.</p>` : '<p class="muted">Noch kein Check gemacht.</p>'}
      <p class="muted tiny">Laut Karteikarten sicher: <b>${p.sure}</b> Wörter (davon ${p.verbsSure} Verben).</p>
    </article>`;
  $('#scope').onchange = e => { S.checkScope = e.target.value; save(); checkView(view, ctx); };
  $('#go-check').onclick = () => {
    const items = pool.slice().sort(() => Math.random() - 0.5).slice(0, CHECK_N);
    check = { items, i: 0, ok: 0, scope, total: pool.length };
    renderCheck(view, ctx);
  };
}

function renderCheck(view, ctx) {
  if (check.i >= check.items.length) return finishCheck(view, ctx);
  const w = check.items[check.i];
  view.innerHTML = `
    <div class="sess-head">
      <button class="btn ghost" id="quit" aria-label="Abbrechen">${ICON.x}</button>
      <div class="sess-t"><p class="eyebrow">Wortschatz-Check</p><div class="bar prog"><i style="width:${100 * check.i / check.items.length}%"></i></div></div>
      <span class="readout">${check.i + 1}/${check.items.length}</span></div>
    <article class="card qcard">
      <p class="eyebrow">Was heißt …</p>
      <div class="fc-word">${words(w.nl)}</div>
      <div class="row center"><button class="btn" data-say="${attr(w.nl)}">${ICON.play} Anhören</button></div>
      <form id="cf" class="row nowrap" autocomplete="off">
        <input id="ca" class="tr-input" placeholder="Deutsch …" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Übersetzung">
        <button class="btn primary" type="submit">OK</button>
      </form>
      <button class="btn ghost" id="cdunno">Weiß ich nicht</button>
      <div id="cfb"></div>
    </article>`;
  $('#quit').onclick = () => { check = null; checkView(view, ctx); };
  setTimeout(() => { const i = $('#ca'); if (i) i.focus(); }, 50);
  const done = ok => {
    if (ok) { check.ok++; fx('ok'); } else {
      fx('bad');
      const cards = S.cards || (S.cards = {});
      const st = cards[w.id];
      cards[w.id] = { box: 0, due: Date.now(), ok: (st && st.ok) || 0, bad: ((st && st.bad) || 0) + 1 };
      save();
    }
    $('#ca').disabled = true;
    $$('#cf button, #cdunno').forEach(b => { b.hidden = true; });
    $('#cfb').innerHTML = `<p class="${ok ? 'ok-txt' : 'bad-txt'}">${ok ? ICON.check + ' ' : ''}${esc(w.nl)} = <b>${esc(w.de)}</b></p><button class="btn primary big" id="cn">Weiter</button>`;
    $('#cn').onclick = () => { check.i++; renderCheck(view, ctx); };
    $('#cn').focus({ preventScroll: true });
  };
  $('#cf').onsubmit = e => { e.preventDefault(); const v = $('#ca').value; if (!v.trim()) return; done(ctx.checkTranslation(w.de, v).ok); };
  $('#cdunno').onclick = () => done(false);
}

function finishCheck(view, ctx) {
  const c = check; check = null;
  const est = Math.round(c.total * c.ok / c.items.length);
  const list = S.checks || (S.checks = []);
  list.push({ t: Date.now(), n: c.items.length, ok: c.ok, est, scope: c.scope });
  if (list.length > 30) list.splice(0, list.length - 30);
  G.bonus(c.ok, 'Wortschatz-Check');
  const goal = c.scope === 'b1'
    ? (est >= GOAL_B1 ? `Ziel erreicht: Du kannst schätzungsweise <b>${est}</b> Wörter bis B1!` : `Geschätzt <b>${est}</b> Wörter. Bis zum Ziel (${GOAL_B1}) fehlen noch etwa <b>${GOAL_B1 - est}</b> – die Karteikarten helfen.`)
    : `Hochgerechnet auf deinen Stand (${c.total} Wörter): etwa <b>${est}</b> sicher.`;
  view.innerHTML = `
    ${ctx.tabs('check')}
    <header class="lv-head center"><p class="eyebrow">Wortschatz-Check</p><h1>${c.ok} von ${c.items.length} gewusst</h1></header>
    <article class="card"><p>${goal}</p>
      <div class="row"><button class="btn primary" id="again">${ICON.repeat} Neuer Check</button><a class="btn" href="#/karten">Falsche Wörter üben</a></div></article>`;
  $('#again').onclick = () => checkView(view, ctx);
}
