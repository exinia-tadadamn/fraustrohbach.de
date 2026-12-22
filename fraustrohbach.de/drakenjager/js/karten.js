// Karteikarten: Vorderseite Niederländisch, Rückseite Deutsch.
// Abgehakt wird eine Karte erst, wenn sie (1) richtig ausgesprochen und
// (2) die Übersetzung richtig eingetippt wurde. Wiederholung nach dem
// Leitner-Prinzip: jede richtige Runde schiebt die Karte ein Fach weiter.

import { S, save } from './state.js';
import { LEVELS, LESSONS } from './content.js';
import { WORDS, wordUnlocked, CORE_LEVELS, GOAL_B1, conjugate } from './wortschatz.js';
import { verbenView, verbTable } from './verbtrainer.js';
import { checkView } from './wortcheck.js';
import { jetpackView } from './jetpack.js';
import { speech, listen, similarity, micReason } from './speech.js';
import { $, $$, esc, attr, ICON, words, fx, toast, modal } from './ui.js';
import * as G from './game.js';

const MIN = 60_000, H = 60 * MIN, D = 24 * H;
// Fach 0 = neu/falsch … Fach 5 = gemeistert
export const BOX_WAIT = [0, 10 * MIN, 1 * H, 8 * H, 1 * D, 3 * D];
export const BOX_NAME = ['neu', '10 min', '1 h', '8 h', '1 Tag', 'gemeistert'];
const ROUND = 10;
const SPEAK_OK = 0.72;

const ICON_CARDS = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="7" width="14" height="13" rx="1" stroke="currentColor" stroke-width="2" fill="none"/><path d="M7 4h13v13" stroke="currentColor" stroke-width="2" fill="none"/></svg>';

// ---------- Kartenstapel ----------
const ALL = WORDS;

function cardState(id) { return (S.cards || {})[id]; }
function setCard(id, st) { (S.cards || (S.cards = {}))[id] = st; }

function deckCards(filter) {
  let list;
  if (filter === 'frei') list = ALL.filter(wordUnlocked);
  else if (filter === 'alle') list = ALL;
  else if (filter === 'verben') list = ALL.filter(c => c.verb && wordUnlocked(c));
  else if (filter === 'basis') list = ALL.filter(c => c.src === 'basis' && wordUnlocked(c));
  else if (filter.startsWith('L:')) list = ALL.filter(c => c.lesson === filter.slice(2));
  else list = ALL.filter(c => c.level === filter);
  return list;
}

function stats(list) {
  const now = Date.now();
  let neu = 0, due = 0, learning = 0, master = 0;
  for (const c of list) {
    const st = cardState(c.id);
    if (!st) { neu++; continue; }
    if (st.box >= 5) master++; else learning++;
    if (st.box < 5 && st.due <= now) due++;
  }
  return { neu, due, learning, master, total: list.length };
}

function buildRound(list) {
  const now = Date.now();
  const due = list.filter(c => { const st = cardState(c.id); return st && st.box < 5 && st.due <= now; })
    .sort((a, b) => cardState(a.id).box - cardState(b.id).box || cardState(a.id).due - cardState(b.id).due);
  const fresh = list.filter(c => !cardState(c.id));
  let round = [...due, ...fresh].slice(0, ROUND);
  if (!round.length) {
    // nichts fällig: die am wenigsten sicheren Karten vorziehen
    round = list.filter(c => cardState(c.id)).sort((a, b) => cardState(a.id).box - cardState(b.id).box || cardState(a.id).due - cardState(b.id).due).slice(0, ROUND);
  }
  return round;
}

// ---------- Übersetzung prüfen ----------
function normDe(s) {
  return s.toLowerCase()
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/^\s*(der|die|das|ein|eine|einen|sich|zu)\s+/, '')
    .replace(/\s+/g, ' ').trim();
}
function lev(a, b) {
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}
function answers(de) {
  const base = de.replace(/\/r\b/g, '');                       // welche/r → welche
  const noParen = base.replace(/\([^)]*\)/g, ' ');
  const set = new Set([noParen, base]);
  for (const part of noParen.split(/[,;/]| oder /)) set.add(part);
  const paren = (base.match(/\(([^)]*)\)/) || [])[1];
  if (paren && !normDe(noParen)) { set.add(paren); paren.split(/\s+/).filter(w => w.length >= 5).forEach(w => set.add(w)); } // „(bestätigendes Füllwort)“
  return [...set].map(normDe).filter(a => a.length > 1 || normDe(noParen).length <= 1);
}
export function checkTranslation(de, typed) {
  const t = normDe(typed);
  if (!t) return { ok: false, close: false };
  let best = Infinity, bestLen = 1;
  for (const a of answers(de)) {
    const d = lev(a, t);
    if (d < best) { best = d; bestLen = a.length; }
  }
  const ok = best === 0 || (best <= 1 && bestLen >= 5) || (best <= 2 && bestLen >= 10);
  return { ok, exact: best === 0 };
}

// Niederländisch eintippen (Richtung Deutsch → Niederländisch)
const normNl = s => String(s).toLowerCase().normalize('NFC').replace(/[’‘`]/g, "'").replace(/[.!?¿¡,;:„“"()]/g, ' ').replace(/\s+/g, ' ').trim();
const ART = /^(de|het|een) /;
export function checkDutch(nl, typed) {
  const t = normNl(typed);
  if (!t) return { ok: false };
  const variants = new Set([nl]);
  nl.split(/\s*[\/,;]\s*/).forEach(v => v && variants.add(v));
  let best = { ok: false, exact: false, note: '' };
  for (const v of [...variants].map(normNl).filter(Boolean)) {
    const art = (v.match(ART) || [])[1], bare = v.replace(ART, '');
    const tArt = (t.match(ART) || [])[1], tBare = t.replace(ART, '');
    const near = (a, b) => a === b ? 0 : lev(a, b);
    const d = near(bare, tBare), tol = bare.length >= 6 ? 1 : 0;
    if (d > tol) continue;
    if (art && tArt && art !== tArt && art !== 'een' && tArt !== 'een') return { ok: false, wrongArt: true, note: `Artikel falsch: es heißt <b>${art}</b> ${bare}` };
    const note = (art && !tArt && art !== 'een') ? `Merk dir den Artikel: <b>${art}</b> ${bare}` : d ? 'Kleiner Tippfehler' : '';
    const r = { ok: true, exact: d === 0 && !note, note };
    if (r.exact) return r;
    if (!best.ok) best = r;
  }
  return best;
}

// ---------- Ansicht ----------
let run = null;   // laufende Runde

// Reiter oben im Karten-Bereich
export function tabs(active) {
  const t = [['', 'Wörter'], ['verben', 'Verben'], ['jetpack', 'Jetpack'], ['check', 'Check']];
  return `<nav class="seg" aria-label="Karten-Bereiche">${t.map(([k, label]) => `<a href="#/karten${k ? '/' + k : ''}" class="${k === active ? 'on' : ''}">${label}</a>`).join('')}</nav>`;
}

// „sicher“ = mindestens Fach 3 (nach 1 h noch gewusst)
export function vocabProgress() {
  const core = ALL.filter(w => CORE_LEVELS.includes(w.level));
  const st = w => (S.cards || {})[w.id];
  const sure = core.filter(w => st(w) && st(w).box >= 3).length;
  const master = core.filter(w => st(w) && st(w).box >= 5).length;
  const seen = core.filter(w => st(w)).length;
  const verbs = core.filter(w => w.verb);
  const verbsSure = verbs.filter(w => st(w) && st(w).box >= 3).length;
  return { total: core.length, sure, master, seen, verbs: verbs.length, verbsSure,
    perLevel: CORE_LEVELS.map(lv => { const ws = core.filter(w => w.level === lv); return { lv, total: ws.length, sure: ws.filter(w => st(w) && st(w).box >= 3).length }; }) };
}

function goalCard() {
  const p = vocabProgress();
  const pct = Math.min(100, 100 * p.sure / GOAL_B1);
  return `<article class="card goal">
    <p class="eyebrow">Ziel bis B1</p>
    <h2>${p.sure} von ${GOAL_B1} Wörtern sicher</h2>
    <div class="bar goalbar"><i style="width:${pct}%"></i></div>
    <p class="muted tiny">Im Kurs stecken <b>${p.total}</b> Wörter bis B1, davon <b>${p.verbs} Verben</b> (${p.verbsSure} sicher). „Sicher“ = mindestens dreimal richtig ausgesprochen und übersetzt (Fach „8 h“ oder höher).</p>
    <div class="lv-bars">${p.perLevel.map(l => `<div><span>${esc(l.lv)}</span><div class="bar"><i style="width:${l.total ? 100 * l.sure / l.total : 0}%"></i></div><b>${l.sure}/${l.total}</b></div>`).join('')}</div>
  </article>`;
}

export function kartenView(view, arg) {
  if (arg === 'runde' && run) return renderCard(view);
  run = null;
  if (arg === 'verben' || arg === 'konjugieren') return verbenView(view, arg, tabs);
  if (arg === 'jetpack') return jetpackView(view, tabs);
  if (arg === 'check') return checkView(view, { tabs, vocabProgress, checkTranslation });
  const filter = S.cardDeck || 'frei';
  const list = deckCards(filter);
  const st = stats(list);
  const opts = [
    ['frei', 'Alle freigeschalteten Lektionen'],
    ['verben', 'Nur Verben (freigeschaltet)'],
    ['basis', 'Grundwortschatz (freigeschaltet)'],
    ['alle', 'Alle Wörter (auch gesperrte)'],
    ...LEVELS.map(l => [l.id, `Sektor ${l.id} – ${l.name}`])
  ];
  const lessonOpts = LESSONS.map(l => [`L:${l.id}`, `${l.level} · ${l.title}`]);
  const boxes = [0, 1, 2, 3, 4, 5].map(b => list.filter(c => { const s = cardState(c.id); return s && s.box === b; }).length);

  view.innerHTML = `
    ${tabs('')}
    <header class="lv-head"><p class="eyebrow">Karteikarten</p><h1>Wörter-Training</h1>
      <p class="muted">Gefragt wird in beide Richtungen: mal steht <b>Niederländisch</b> vorne und du tippst die deutsche Übersetzung, mal steht <b>Deutsch</b> vorne und du tippst das niederländische Wort. Eine Karte wird erst abgehakt, wenn du sie <b>richtig aussprichst</b> und die <b>Übersetzung eintippst</b>. Gewusste Karten wandern ins nächste Fach und kommen später wieder – falsche sofort zurück nach vorne.</p></header>

    <article class="card">
      <label class="field">Stapel
        <select id="deck">
          <optgroup label="Sammlungen">${opts.map(([v, t]) => `<option value="${attr(v)}" ${v === filter ? 'selected' : ''}>${esc(t)}</option>`).join('')}</optgroup>
          <optgroup label="Einzelne Lektion">${lessonOpts.map(([v, t]) => `<option value="${attr(v)}" ${v === filter ? 'selected' : ''}>${esc(t)}</option>`).join('')}</optgroup>
        </select></label>
      <label class="field">Richtung
        <select id="dir">${[['mix', 'Gemischt (beide Richtungen)'], ['nl', 'Niederländisch → Deutsch'], ['de', 'Deutsch → Niederländisch']].map(([v, t]) => `<option value="${v}" ${(S.cardDir || 'mix') === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
      <div class="big-stats four">
        <div><b>${st.due}</b><span>fällig</span></div>
        <div><b>${st.neu}</b><span>neu</span></div>
        <div><b>${st.learning}</b><span>lernend</span></div>
        <div><b>${st.master}</b><span>gemeistert</span></div>
      </div>
      <div class="boxes" aria-label="Fächer">${boxes.map((n, b) => `<div class="box b${b}"><i style="height:${list.length ? Math.max(n ? 6 : 0, 100 * n / list.length) : 0}%"></i><b>${n}</b><span>${BOX_NAME[b]}</span></div>`).join('')}</div>
      ${list.length ? `<button class="btn primary big" id="start">${ICON_CARDS} Runde starten (${Math.min(ROUND, list.length)} Karten)</button>`
        : '<p class="notice">In diesem Stapel sind noch keine Wörter freigeschaltet.</p>'}
      <p class="muted tiny">${listen.available() ? `${ICON.mic} Aussprache wird per Mikrofon geprüft.` : `${ICON.mic} Mikrofon-Prüfung gerade nicht verfügbar${listen.blocked() ? ` (${esc(listen.blocked())})` : navigator.onLine === false ? ' (offline)' : ''} – du hörst dir das Wort an, sprichst laut nach und bestätigst selbst.`}</p>
    </article>

    ${goalCard()}

    <article class="card"><p class="eyebrow">Wörter im Stapel</p>
      <input class="search" id="card-q" type="search" placeholder="Suchen …" aria-label="Wörter durchsuchen">
      <div class="card-list">${list.map(c => { const s = cardState(c.id); return `
        <div class="card-row" data-s="${attr((c.nl + ' ' + c.de).toLowerCase())}">
          <button class="say mini" data-say="${attr(c.nl)}" aria-label="Abspielen">${ICON.play}</button>
          <span class="nl">${esc(c.nl)}</span><span class="de">${esc(c.de)}</span>
          <span class="pip b${s ? s.box : 'n'}" title="${s ? 'Fach: ' + BOX_NAME[s.box] : 'neu'}">${s ? (s.box >= 5 ? ICON.check : s.box) : '·'}</span>
        </div>`; }).join('')}</div>
    </article>`;

  $('#deck').onchange = e => { S.cardDeck = e.target.value; save(); kartenView(view); };
  $('#dir').onchange = e => { S.cardDir = e.target.value; save(); };
  const q = $('#card-q');
  q.oninput = () => { const t = q.value.toLowerCase().trim(); $$('.card-row').forEach(r => r.hidden = t && !r.dataset.s.includes(t)); };
  const start = $('#start');
  if (start) start.onclick = () => {
    const cards = buildRound(list);
    run = { cards, i: 0, done: 0, wrong: 0, again: [], startedAt: Date.now(), dirs: new Map() };
    location.hash = '#/karten/runde';
  };
}

function renderCard(view) {
  if (run.i >= run.cards.length) {
    if (run.again.length) { run.cards.push(...run.again.splice(0)); }
    else return finish(view);
  }
  const c = run.cards[run.i];
  const st = cardState(c.id);
  const micOk = listen.available();
  const t = { spoken: false, typed: false, listened: false, tries: 0 };
  // Richtung: nl = Niederländisch vorne (Deutsch eintippen), de = Deutsch vorne (Niederländisch eintippen)
  const mode = S.cardDir || 'mix';
  // Die Richtung gehört zu dieser Position in der Runde – wird die Karte neu gezeichnet, bleibt sie gleich
  run.dirAt = run.dirAt || {};
  let dir = run.dirAt[run.i];
  if (!dir) {
    const last = run.dirs.get(c.id);
    dir = mode !== 'mix' ? mode : last ? (last === 'nl' ? 'de' : 'nl') : (Math.random() < 0.5 ? 'nl' : 'de');
    run.dirAt[run.i] = dir;
    run.dirs.set(c.id, dir);
  }
  const toNl = dir === 'de';

  view.innerHTML = `
    <div class="sess-head">
      <button class="btn ghost" id="quit" aria-label="Zurück zum Stapel">${ICON.x}</button>
      <div class="sess-t"><p class="eyebrow">Karteikarte · ${st ? 'Fach ' + esc(BOX_NAME[st.box]) : 'neu'}</p><div class="bar prog"><i style="width:${100 * run.i / run.cards.length}%"></i></div></div>
      <span class="readout">${run.i + 1}/${run.cards.length}</span></div>

    <div class="flip" id="flip">
      <div class="flip-in">
        ${toNl ? `
        <article class="card face front">
          <p class="eyebrow">Deutsch → wie heißt das auf Niederländisch?</p>
          <p class="fc-word de">${esc(c.de)}</p>
          <p class="muted tiny center">${c.verb ? 'Ein Verb – gesucht ist die Grundform (Infinitiv).' : /^(de|het) /.test(c.nl) ? 'Ein Nomen – mit Artikel (de/het) tippen.' : '&nbsp;'}</p>
        </article>
        <article class="card face back">
          <p class="eyebrow">Niederländisch</p>
          <div class="fc-word">${words(c.nl)}</div>
          <div class="row center"><button class="btn" id="play">${ICON.play} Anhören</button><button class="btn" id="slow">${ICON.slow} Langsam</button></div>
          <p class="fc-sub">${esc(c.de)}</p>
          ${c.verb ? verbTable(c.verb, { mini: true }) : ''}
          <p class="muted tiny center">aus: ${esc(c.title || '')} (${esc(c.level)})</p>
        </article>` : `
        <article class="card face front">
          <p class="eyebrow">Niederländisch → was heißt das auf Deutsch?</p>
          <div class="fc-word">${words(c.nl)}</div>
          <div class="row center"><button class="btn" id="play">${ICON.play} Anhören</button><button class="btn" id="slow">${ICON.slow} Langsam</button></div>
          <p class="muted tiny center">Tipp: Wort antippen → Lese-Lupe mit Silben und Betonung.</p>
        </article>
        <article class="card face back">
          <p class="eyebrow">Deutsch</p>
          <p class="fc-word de">${esc(c.de)}</p>
          <p class="fc-sub">${esc(c.nl)} <button class="say mini" data-say="${attr(c.nl)}" aria-label="Abspielen">${ICON.play}</button></p>
          ${c.verb ? verbTable(c.verb, { mini: true }) : ''}
          <p class="muted tiny center">aus: ${esc(c.title || '')} (${esc(c.level)})</p>
        </article>`}
      </div>
    </div>

    <article class="card tasks ${toNl ? 'to-nl' : ''}">
      <div class="task" id="t-speak">
        <h3><span class="tick">${toNl ? 2 : 1}</span> Aussprechen</h3>
        ${toNl ? '<p class="muted tiny wait-type">Erst das Wort eintippen – dann wird die Karte umgedreht und du sprichst es nach.</p>' : ''}
        <div id="speak-ui">${micOk
          ? `<button class="btn primary" id="mic">${ICON.mic} Jetzt sprechen</button>`
          : `<p class="muted tiny">Mikrofon-Prüfung nicht verfügbar. Hör dir das Wort an, sprich es laut nach und bestätige ehrlich.</p><button class="btn" id="self-ok" disabled>${ICON.check} Laut &amp; richtig ausgesprochen</button>`}</div>
        <div id="heard"></div>
      </div>
      <div class="task" id="t-type">
        <h3><span class="tick">${toNl ? 1 : 2}</span> ${toNl ? 'Niederländisch eintippen' : 'Übersetzung eintippen'}</h3>
        <form id="tf" class="row nowrap" autocomplete="off">
          <input id="tr" class="tr-input" placeholder="${toNl ? 'Nederlands …' : 'Deutsch …'}" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Übersetzung">
          <button class="btn primary" type="submit">Prüfen</button>
        </form>
        <div id="tfb"></div>
      </div>
      <div class="row"><button class="btn ghost" id="dunno">Weiß ich nicht – umdrehen</button></div>
      <div id="next"></div>
    </article>`;

  const play = rate => { t.listened = true; const so = $('#self-ok'); if (so) so.disabled = false; return speech.say(c.nl, { rate }); };
  $('#play').onclick = () => play(1);
  $('#slow').onclick = () => play(0.6);
  if (S.settings.autoplay && !toNl) setTimeout(() => play(1), 250);
  // Deutsch → Niederländisch: Sprechen erst nach dem Eintippen (sonst verrät der Ton die Lösung)
  const speakUi = $('#speak-ui');
  if (toNl) { speakUi.hidden = true; setTimeout(() => $('#tr').focus(), 50); }
  const revealNl = () => {
    if (!toNl) return;
    $('#flip').classList.add('flipped');
    speakUi.hidden = false; const w = $('.wait-type'); if (w) w.remove();
    play(1);
  };

  $('#quit').onclick = () => { run = null; location.hash = '#/karten'; };

  const markTask = (id, ok) => { const el = $('#' + id); el.classList.toggle('done', ok); el.classList.toggle('bad', !ok); if (ok) el.querySelector('.tick').innerHTML = ICON.check; };

  const maybeDone = () => {
    if (!(t.spoken && t.typed)) return;
    // Karte abgehakt
    const box = Math.min(5, (st ? st.box : 0) + 1);
    setCard(c.id, { box, due: Date.now() + BOX_WAIT[box], ok: ((st && st.ok) || 0) + 1, bad: (st && st.bad) || 0 });
    run.done++;
    G.correct({ base: 10, anchor: $('#flip') });
    $('#flip').classList.add('flipped', 'won');
    $('#dunno').remove();
    showNext(box >= 5 ? `${ICON.check} Gemeistert!` : `${ICON.check} Abgehakt – kommt in ${BOX_NAME[box]} wieder.`);
  };

  const fail = reason => {
    setCard(c.id, { box: 0, due: Date.now(), ok: (st && st.ok) || 0, bad: ((st && st.bad) || 0) + 1 });
    run.wrong++;
    if (!run.again.includes(c)) run.again.push(c);
    const dead = G.wrong({ dmg: 5, penalty: 5, anchor: $('#flip') });
    if (dead) { const r = G.emergencyHeal(); toast(r.capsule ? 'Notlandung! Rettungskapsel: HP voll, Fortschritt bleibt.' : `Notlandung! HP auf 50 %${r.lost ? ` – ${r.lost} Sternenstaub Reparatur` : ''}. Dein Fortschritt bleibt.`, 'warn'); }
    $('#flip').classList.add('flipped');
    $$('#mic, #self-ok, #tf button, #dunno').forEach(b => b && (b.disabled = true));
    $('#tr').disabled = true;
    speech.say(c.nl, { rate: 0.8 });
    showNext(`<span class="bad-txt">${reason}</span> Die Karte kommt in dieser Runde noch einmal.`);
  };

  const showNext = html => {
    $('#next').innerHTML = `<p class="fc-msg">${html}</p><button class="btn primary big" id="go">Nächste Karte</button>`;
    $('#go').onclick = () => { run.i++; renderCard(view); window.scrollTo(0, 0); };
    $('#go').focus({ preventScroll: true });
    if (document.activeElement && document.activeElement.blur && document.activeElement.id === 'tr') document.activeElement.blur();
    $('#flip').scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // 1) Aussprechen
  const mic = $('#mic');
  if (mic) mic.onclick = async () => {
    speech.stop();
    mic.disabled = true; mic.classList.add('rec'); mic.innerHTML = `${ICON.mic} Ich höre zu …`;
    try {
      const alts = await listen.once('nl-NL');
      const bare = c.nl.replace(/^(de|het|een) /i, '');
      const best = alts.reduce((m, a) => Math.max(m, similarity(c.nl, a), similarity(bare, a)), 0);
      mic.classList.remove('rec');
      if (!alts.length) { mic.disabled = false; mic.innerHTML = `${ICON.mic} Nochmal sprechen`; $('#heard').innerHTML = '<p class="muted tiny">Nichts gehört – nochmal, etwas lauter.</p>'; return; }
      const pct = Math.round(best * 100);
      if (best >= SPEAK_OK) {
        t.spoken = true; fx('ok'); markTask('t-speak', true); mic.remove();
        $('#heard').innerHTML = `<p class="ok-txt">Gehört: <b>${esc(alts[0])}</b> · ${pct}% ✓</p>`;
        if (!toNl) $('#tr').focus(); maybeDone();
      } else {
        t.tries++;
        mic.disabled = false; mic.innerHTML = `${ICON.mic} Nochmal sprechen`;
        $('#heard').innerHTML = `<p class="bad-txt">Gehört: <b>${esc(alts[0])}</b> · ${pct}% – noch nicht ganz. Hör genau hin (${ICON.slow} langsam) und versuch’s nochmal.</p>`;
        fx('bad');
        if (t.tries === 2) speech.say(c.nl, { rate: 0.6 });
      }
    } catch (err) {
      mic.remove();
      $('#speak-ui').innerHTML = `<div class="notice warn"><b>Mikrofon-Prüfung nicht möglich (${esc(err.message)}).</b> ${esc(micReason(err.message))}</div>
        <p class="muted tiny">Hör dir das Wort an, sprich es laut nach und bestätige ehrlich.</p><button class="btn" id="self-ok">${ICON.check} Laut &amp; richtig ausgesprochen</button>`;
      bindSelf(true);
    }
  };
  const bindSelf = enabled => {
    const so = $('#self-ok'); if (!so) return;
    if (enabled) so.disabled = false;
    so.onclick = () => {
      if (!t.listened) { toast('Erst anhören, dann nachsprechen.'); return; }
      t.spoken = true; markTask('t-speak', true); so.remove();
      $('#heard').innerHTML = '<p class="muted tiny">Selbst bestätigt.</p>';
      if (!toNl) $('#tr').focus(); maybeDone();
    };
  };
  bindSelf(false);

  // 2) Übersetzung
  $('#tf').onsubmit = e => {
    e.preventDefault();
    const v = $('#tr').value;
    if (!v.trim()) return;
    const r = toNl ? checkDutch(c.nl, v) : checkTranslation(c.de, v);
    const sol = toNl ? c.nl : c.de;
    if (r.ok) {
      t.typed = true; markTask('t-type', true);
      $('#tr').disabled = true; $('#tf button').remove();
      $('#tfb').innerHTML = `<p class="ok-txt">${r.exact ? 'Richtig!' : `Fast richtig – genau: <b>${esc(sol)}</b>`}</p>${r.note ? `<p class="muted tiny">${r.note}</p>` : ''}`;
      if (!t.spoken) { fx('ok'); $('#tfb').innerHTML += '<p class="muted tiny">Jetzt noch aussprechen.</p>'; }
      revealNl();
      maybeDone();
    } else {
      markTask('t-type', false);
      $('#tfb').innerHTML = `<p>Deine Antwort: <s>${esc(v)}</s> · richtig: <b>${esc(sol)}</b></p>${r.note ? `<p class="muted tiny">${r.note}</p>` : ''}`;
      fail(r.wrongArt ? 'Falscher Artikel.' : 'Übersetzung falsch.');
    }
  };
  $('#dunno').onclick = () => {
    $('#tfb').innerHTML = `<p>Richtig wäre: <b>${esc(toNl ? c.nl : c.de)}</b></p>`;
    fail('Kein Problem – jetzt merken.');
  };
}

function finish(view) {
  const r = run; run = null;
  const perfect = r.wrong === 0 && r.done >= 5;
  if (perfect) G.bonus(20, 'Fehlerfreie Kartenrunde');
  save();
  view.innerHTML = `
    <header class="lv-head center"><p class="eyebrow">Karteikarten</p><h1>Runde geschafft!</h1></header>
    <article class="card">
      <div class="big-stats"><div><b>${r.done}</b><span>abgehakt</span></div><div><b>${r.wrong}</b><span>Fehler</span></div><div><b>${Math.round((Date.now() - r.startedAt) / 60000)}</b><span>Minuten</span></div></div>
      <p class="muted">${perfect ? 'Fehlerfrei – +20 Sternenstaub!' : 'Falsche Karten bleiben vorne im Stapel und kommen beim nächsten Mal zuerst.'}</p>
      <div class="row"><button class="btn primary" id="again">${ICON.repeat} Nächste Runde</button><a class="btn" href="#/karten">Zum Stapel</a></div>
    </article>`;
  $('#again').onclick = () => {
    const list = deckCards(S.cardDeck || 'frei');
    run = { cards: buildRound(list), i: 0, done: 0, wrong: 0, again: [], startedAt: Date.now(), dirs: new Map() };
    renderCard(view);
  };
}
