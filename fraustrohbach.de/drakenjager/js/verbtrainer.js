// Verben: Nachschlagen (alle Formen) und Konjugations-Training.

import { S, save } from './state.js';
import { speech } from './speech.js';
import { $, $$, esc, attr, ICON, modal, toast } from './ui.js';
import { WORDS, wordUnlocked, CORE_LEVELS } from './wortschatz.js';
import { conjugate, PRONOUNS, TENSES } from './verben.js';
import * as G from './game.js';
import { rulesCard, ruleFor, stepsFor, hebbenZijnCard } from './regeln.js';

const VERB_WORDS = WORDS.filter(w => w.verb);
const ROUND = 10;
let run = null;

const say = t => `<button class="say mini" data-say="${attr(t)}" aria-label="Abspielen">${ICON.play}</button>`;

// ---------- Tabelle ----------
export function verbTable(v, { mini = false } = {}) {
  const c = conjugate(v);
  if (mini) {
    return `<table class="vt mini"><tbody>
      <tr><th>jetzt</th><td>${esc(c.present[0])} · ${esc(c.present[2].replace('hij/zij', 'hij'))} · ${esc(c.present[3])}</td></tr>
      <tr><th>früher</th><td>${esc(c.past[0])} · ${esc(c.past[3])}</td></tr>
      ${c.perfect ? `<tr><th>Perfekt</th><td>${esc(c.perfect[0])}</td></tr>` : ''}
    </tbody></table>`;
  }
  const col = (title, rows) => rows ? `<div class="vt-col"><h3>${title}</h3>${rows.map(r => `<div class="vt-row">${say(r.replace('hij/zij', 'hij'))}<span>${esc(r)}</span></div>`).join('')}</div>` : '';
  return `<div class="vt-grid">
    ${col('Präsens', c.present)}
    ${col('Imperfekt', c.past)}
    ${col(`Perfekt <small>(mit ${esc(c.aux)})</small>`, c.perfect)}
    ${col('Zukunft', c.future)}
  </div>
  <p class="vt-extra">${c.imperative ? `<b>Imperativ:</b> ${esc(c.imperative)} ${say(c.imperative)} · ` : ''}<b>Frage mit jij:</b> ${esc(c.inverted)} ${say(c.inverted)}
  ${v.f.w ? `<br><b>Feste Verbindung:</b> ${esc(v.f.w)}` : ''}</p>
  ${explain(v, c)}`;
}

// Kurze Erklärung, warum die Formen so aussehen
function explain(v, c) {
  const tips = [];
  const strong = !!v.f.i;
  if (v.f.p) tips.push('Präsens unregelmäßig – auswendig lernen.');
  else tips.push(`Stamm: <b>${esc(c.stem)}</b> (ik-Form). jij/hij: Stamm + t${c.stem.endsWith('t') ? ' – hier steht schon ein t, also kein zweites' : ''}. Mehrzahl = Infinitiv.`);
  if (strong) tips.push('Stark/unregelmäßig: Imperfekt und Partizip ändern den Vokal – auswendig lernen.');
  else tips.push(`Regelmäßig: Der letzte Laut des Stamms ${c.kof ? 'steckt' : 'steckt nicht'} in <b>’t kofschip</b> → Imperfekt mit <b>-${c.kof ? 'te' : 'de'}</b>, Partizip auf <b>-${c.kof ? 't' : 'd'}</b>.`);
  if (v.particle && !v.particle.includes(' ')) tips.push(`Trennbar: im Hauptsatz wandert <b>${esc(v.particle)}</b> ans Satzende; im Partizip steht ge- in der Mitte (${esc(c.pp)}).`);
  if (v.f.n) tips.push('Untrennbare Vorsilbe (be-, ge-, ver-, her-, ont-, er-): Partizip ohne ge-.');
  if (c.aux === 'zijn') tips.push('Perfekt mit <b>zijn</b>: Bewegung zu einem Ziel oder Zustandsänderung.');
  if (c.aux === 'hebben/zijn') tips.push('Perfekt mit <b>hebben</b> (Tätigkeit: „ik heb gefietst“) oder <b>zijn</b> (mit Ziel: „ik ben naar huis gefietst“).');
  if (v.reflexive) tips.push('Reflexiv: me – je – zich – ons – jullie/je – zich.');
  return `<ul class="vt-tips">${tips.map(t => `<li>${t}</li>`).join('')}</ul>`;
}

export function openVerb(v) {
  const w = VERB_WORDS.find(x => x.verb === v) || { de: v.de };
  modal(`<div class="verb-modal">
    <p class="eyebrow">Verb · ${esc(v.level)}</p>
    <h2>${esc(v.inf)} ${say(v.inf)}</h2>
    <p class="de-big">${esc(w.de)}</p>
    ${verbTable(v)}
    ${v.ex ? `<div class="nl-block sm">${say(v.ex[0])}<div><p class="nl-text">${esc(v.ex[0])}</p><p class="muted">${esc(v.ex[1])}</p></div></div>` : ''}
    <button class="btn ghost" data-close>Schließen</button>
  </div>`, { cls: 'm-verb' });
}

// ---------- Übersicht ----------
export function verbenView(view, arg, tabs) {
  if (arg === 'konjugieren' && run) return renderTask(view);
  run = null;
  const lv = S.verbLevel || 'alle';
  const list = VERB_WORDS.filter(w => lv === 'alle' ? CORE_LEVELS.includes(w.level) : w.level === lv);
  const unlocked = VERB_WORDS.filter(wordUnlocked);
  const conj = S.conj || {};
  const sure = VERB_WORDS.filter(w => (conj[w.verb.id] || 0) >= 3).length;
  view.innerHTML = `
    ${tabs('verben')}
    <header class="lv-head"><p class="eyebrow">Verben</p><h1>Konjugieren & Benutzen</h1>
      <p class="muted">${VERB_WORDS.filter(w => CORE_LEVELS.includes(w.level)).length} wichtige Verben bis B1 – mit allen Formen, Beispielsatz und Regel. Tippe ein Verb an für die ganze Tabelle.</p></header>

    <article class="card">
      <p class="eyebrow">Training</p>
      <div class="big-stats"><div><b>${unlocked.length}</b><span>freigeschaltet</span></div><div><b>${sure}</b><span>sicher konjugiert</span></div><div><b>${VERB_WORDS.length}</b><span>Verben gesamt</span></div></div>
      <button class="btn primary big" id="konj" ${unlocked.length ? '' : 'disabled'}>${ICON.repeat} Konjugieren üben (${ROUND} Aufgaben)</button>
      <p class="muted tiny">Welche Zeiten abgefragt werden, richtet sich nach deinem Stand: Präsens ab A1, Perfekt ab A2, Imperfekt & Zukunft ab B1. Bei jeder Aufgabe steht die Regel dabei, und „Tipp“ rechnet sie dir Schritt für Schritt vor.</p>
    </article>

    <article class="card jp-teaser"><div><p class="eyebrow">Mini-Spiel</p><h2>Jetpack-Flug: starke Verben</h2><p class="muted">gaan – ging – gegaan im Flug auswendig lernen.</p></div><a class="btn primary" href="#/karten/jetpack">${ICON.plane} Abheben</a></article>

    ${hebbenZijnCard()}

    ${rulesCard()}

    <article class="card">
      <div class="chips-row">${['alle', ...CORE_LEVELS].map(l => `<button class="chip-btn ${l === lv ? 'on' : ''}" data-vl="${attr(l)}">${l === 'alle' ? 'A1.0–B1' : esc(l)}</button>`).join('')}</div>
      <input class="search" id="verb-q" type="search" placeholder="Verb suchen (deutsch oder niederländisch) …" aria-label="Verben durchsuchen">
      <div class="card-list">${list.map(w => { const c = conjugate(w.verb); const sc = conj[w.verb.id] || 0; return `
        <div class="card-row verb-row" data-v="${attr(w.verb.id)}" data-s="${attr((w.nl + ' ' + w.de).toLowerCase())}">
          ${say(w.nl)}
          <span class="nl">${esc(w.nl)}<small>${esc(c.past[0].split(' ').slice(1).join(' '))} · ${esc((c.perfect ? c.perfect[2] : '–').split(' ').slice(1).join(' '))}</small></span>
          <span class="de">${esc(w.de)}</span>
          <span class="pip ${sc >= 3 ? 'b5' : sc > 0 ? 'b2' : wordUnlocked(w) ? 'bn' : 'locked'}" title="${sc >= 3 ? 'sicher' : sc ? sc + '× richtig' : 'noch nicht geübt'}">${sc >= 3 ? ICON.check : wordUnlocked(w) ? sc : ICON.lock}</span>
        </div>`; }).join('')}</div>
    </article>`;
  // [[…]] in den Regeln als Abspiel-Chips
  $$('.rules-mini li').forEach(li => { li.innerHTML = li.innerHTML.replace(/\[\[(.+?)\]\]/g, (_, t) => `<span class="nl-chip">${say(t)}<span class="nl-t">${t}</span></span>`); });
  $$('[data-vl]').forEach(b => b.onclick = () => { S.verbLevel = b.dataset.vl; save(); verbenView(view, 'verben', tabs); });
  const q = $('#verb-q');
  q.oninput = () => { const t = q.value.toLowerCase().trim(); $$('.verb-row').forEach(r => r.hidden = t && !r.dataset.s.includes(t)); };
  $$('.verb-row').forEach(r => r.addEventListener('click', e => { if (e.target.closest('[data-say]')) return; openVerb(VERB_WORDS.find(w => w.verb.id === r.dataset.v).verb); }));
  $('#konj').onclick = () => {
    run = { tasks: buildTasks(), i: 0, ok: 0, wrong: 0, tabs };
    if (!run.tasks.length) { run = null; return toast('Noch keine Verben freigeschaltet.'); }
    location.hash = '#/karten/konjugieren';
  };
}

// ---------- Training ----------
function allowedTenses() {
  const t = ['present'];
  if (G.levelUnlocked('A2')) t.push('perfect');
  if (G.levelUnlocked('B1')) t.push('past', 'future');
  return t;
}

function buildTasks() {
  const conj = S.conj || {};
  const pool = VERB_WORDS.filter(wordUnlocked).map(w => w.verb);
  if (!pool.length) return [];
  // schwache Verben zuerst, etwas Zufall
  const sorted = pool.map(v => ({ v, k: (conj[v.id] || 0) + Math.random() * 1.5 })).sort((a, b) => a.k - b.k).map(x => x.v);
  const tenses = allowedTenses();
  const tasks = [];
  for (let i = 0; i < ROUND; i++) {
    const v = sorted[i % sorted.length];
    const c = conjugate(v);
    let tense = tenses[Math.floor(Math.random() * tenses.length)];
    if (!c[tense]) tense = 'present';
    const person = Math.floor(Math.random() * 6);
    tasks.push({ v, tense, person });
  }
  return tasks;
}

const norm = s => s.toLowerCase().replace(/[.,!?¿]/g, ' ').replace(/\s+/g, ' ').trim();

function accepted(v, tense, person) {
  const c = conjugate(v);
  const full = c[tense][person];
  const pron = PRONOUNS[person];
  const ans = full.slice(pron.length + 1);
  const set = new Set([ans]);
  if (tense === 'perfect' && c.aux === 'hebben/zijn') {
    const z = ['ben', 'bent', 'is', 'zijn', 'zijn', 'zijn'][person];
    set.add(ans.replace(/^\S+/, z));
  }
  if (v.verb === 'willen' && tense === 'past') set.add(person < 3 ? 'wou' : 'wilden');
  if (v.verb === 'kunnen' && tense === 'present' && person === 1) set.add('kan');
  if (v.verb === 'houden' && tense === 'present' && person === 0) set.add('houd');
  const out = new Set();
  for (const a of set) {
    out.add(norm(a));
    for (const p of pron.split('/')) out.add(norm(p + ' ' + a));
  }
  return { ok: out, show: ans, full: full.replace('hij/zij', person === 2 ? 'hij' : 'hij/zij') };
}

function renderTask(view) {
  if (run.i >= run.tasks.length) return finishTasks(view);
  const { v, tense, person } = run.tasks[run.i];
  const acc = accepted(v, tense, person);
  view.innerHTML = `
    <div class="sess-head">
      <button class="btn ghost" id="quit" aria-label="Zurück">${ICON.x}</button>
      <div class="sess-t"><p class="eyebrow">Konjugieren · ${esc(TENSES[tense])}</p><div class="bar prog"><i style="width:${100 * run.i / run.tasks.length}%"></i></div></div>
      <span class="readout">${run.i + 1}/${run.tasks.length}</span></div>
    <article class="card qcard konj">
      <p class="eyebrow">${esc(TENSES[tense])}</p>
      <p class="konj-q"><span class="pron">${esc(PRONOUNS[person])}</span> + <span class="nl-t">${esc(v.inf)}</span> ${say(v.inf)}</p>
      <p class="muted center">${esc(v.de)}</p>
      <p class="konj-rule"><span class="eyebrow">Regel</span> ${esc(ruleFor(tense))}</p>
      <div id="ktip"></div>
      <form id="kf" class="row nowrap" autocomplete="off">
        <span class="pron-pre">${esc(PRONOUNS[person])}</span>
        <input id="ka" class="tr-input" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Form eintippen …" aria-label="Verbform">
        <button class="btn primary" type="submit">Prüfen</button>
      </form>
      <div class="row"><button class="btn ghost sm" id="tipb">Tipp: Schritt für Schritt</button><button class="btn ghost sm" id="cheat">Spickzettel</button></div>
      <div id="kfb"></div>
    </article>`;
  let tipUsed = false;
  $('#tipb').onclick = () => {
    tipUsed = true; $('#tipb').remove();
    $('#ktip').innerHTML = `<ol class="rt-steps tip">${stepsFor(v, tense, person).map(x => `<li>${x}</li>`).join('')}</ol>`;
    input.focus();
  };
  $('#cheat').onclick = () => modal(`${rulesCard(tense)}<button class="btn ghost" data-close>Schließen</button>`, { cls: 'm-rules' });
  $('#quit').onclick = () => { run = null; location.hash = '#/karten/verben'; };
  const input = $('#ka');
  setTimeout(() => input.focus(), 50);
  $('#kf').onsubmit = e => {
    e.preventDefault();
    const val = norm(input.value);
    if (!val) return;
    const ok = acc.ok.has(val);
    const conj = S.conj || (S.conj = {});
    input.disabled = true; $('#kf button').remove();
    if (ok) {
      run.ok++; conj[v.id] = (conj[v.id] || 0) + 1;
      G.correct({ base: tipUsed ? 5 : 10, anchor: $('.konj-q') });
      $('#kfb').innerHTML = `<p class="ok-txt">${ICON.check} Richtig: <b>${esc(acc.full)}</b></p>`;
    } else {
      run.wrong++; conj[v.id] = Math.max(0, (conj[v.id] || 0) - 1);
      const dead = G.wrong({ dmg: 5, penalty: 5, anchor: $('.konj-q') });
      if (dead) { const r = G.emergencyHeal(); toast(r.capsule ? 'Notlandung! Rettungskapsel: HP voll, Fortschritt bleibt.' : `Notlandung! HP auf 50 %${r.lost ? ` – ${r.lost} Sternenstaub Reparatur` : ''}. Dein Fortschritt bleibt.`, 'warn'); }
      $('#kfb').innerHTML = `<p class="bad-txt">Richtig wäre: <b>${esc(acc.full)}</b></p>${tipUsed ? '' : `<ol class="rt-steps tip">${stepsFor(v, tense, person).map(x => `<li>${x}</li>`).join('')}</ol>`}${verbTable(v, { mini: true })}`;
    }
    save();
    speech.say(acc.full.replace('hij/zij', 'hij'), { rate: 0.9 });
    $('#kfb').innerHTML += `${v.ex ? `<div class="nl-block sm">${say(v.ex[0])}<div><p class="nl-text">${esc(v.ex[0])}</p><p class="muted">${esc(v.ex[1])}</p></div></div>` : ''}
      <div class="row"><button class="btn primary big" id="kn">Weiter</button><button class="btn ghost" id="kt">Ganze Tabelle</button></div>`;
    $('#kn').onclick = () => { run.i++; renderTask(view); };
    $('#kt').onclick = () => openVerb(v);
    $('#kn').focus({ preventScroll: true });
  };
}

function finishTasks(view) {
  const r = run; run = null;
  if (r.wrong === 0) G.bonus(20, 'Fehlerfrei konjugiert');
  view.innerHTML = `
    <header class="lv-head center"><p class="eyebrow">Konjugieren</p><h1>Runde geschafft!</h1></header>
    <article class="card">
      <div class="big-stats"><div><b>${r.ok}</b><span>richtig</span></div><div><b>${r.wrong}</b><span>falsch</span></div><div><b>${Math.round(100 * r.ok / r.tasks.length)}%</b><span>Quote</span></div></div>
      <div class="row"><button class="btn primary" id="again">${ICON.repeat} Nochmal</button><a class="btn" href="#/karten/verben">Zur Verbliste</a></div>
    </article>`;
  $('#again').onclick = () => { run = { tasks: buildTasks(), i: 0, ok: 0, wrong: 0, tabs: r.tabs }; renderTask(view); };
}
