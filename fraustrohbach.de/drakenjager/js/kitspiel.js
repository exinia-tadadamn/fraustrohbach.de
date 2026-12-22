// Kit-Spiele: Satz-Schmiede (Deutsch → Niederländisch bauen/tippen) und Gesprächs-Simulator.
import { S, save } from './state.js';
import { PHRASES } from './content.js';
import * as G from './game.js';
import { speech } from './speech.js';
import { $, $$, esc, attr, ICON, nlBlock, shuffle, fx, toast } from './ui.js';
import DIALOGS from './data/gespraeche.js';
import MEDIA, { MEDIA_TIPS } from './data/medien.js';

const MIN = 60e3, H = 60 * MIN, D = 24 * H;
const WAIT = [0, 10 * MIN, 1 * H, 8 * H, 1 * D, 3 * D, 7 * D];
const BOXN = ['neu', '10 min', '1 h', '8 h', '1 Tag', '3 Tage', 'sitzt'];
const ROUND = 10, DAILY = 10;

// ---------- gemeinsame Helfer ----------
export const tokens = s => s.replace(/[„“"]/g, '').split(/\s+/).map(t => t.replace(/^[(¡¿]+|[.,!?;:)–—]+$/g, '')).filter(t => t && !/^[–—-]$/.test(t));
const norm = s => s.toLowerCase().replace(/[’`]/g, "'").replace(/[„“"]/g, '').replace(/[.,!?;:()–—]/g, ' ').replace(/\s+/g, ' ').trim();
function lev(a, b) {
  const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
  let p = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) { const c = [i]; for (let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; }
  return p[n];
}
export function checkSentence(target, typed) {
  const a = norm(target), b = norm(typed);
  if (!b) return { ok: false };
  if (a === b) return { ok: true, exact: true };
  const d = lev(a, b), tol = Math.max(1, Math.floor(a.length / 15));
  return d <= tol ? { ok: true, exact: false } : { ok: false, d };
}

const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const yesterday = () => { const d = new Date(Date.now() - D); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
function daily() {
  const k = S.kitDay || (S.kitDay = { day: '', n: 0, streak: 0, best: 0, last: '' });
  if (k.day !== today()) { k.day = today(); k.n = 0; }
  return k;
}
function countDaily() {
  const k = daily();
  k.n++;
  if (k.n === DAILY) {
    k.streak = k.last === yesterday() ? k.streak + 1 : k.last === today() ? k.streak : 1;
    k.last = today(); k.best = Math.max(k.best || 0, k.streak);
    G.bonus(30, 'Tagesmission geschafft');
    toast(`${ICON.star} Tagesmission geschafft! ${k.streak} Tag${k.streak > 1 ? 'e' : ''} in Folge.`, 'armor');
  }
  save();
}
export function missionCard() {
  const k = daily();
  const pct = Math.min(100, Math.round(100 * k.n / DAILY));
  const streak = k.last === today() || k.last === yesterday() ? k.streak : 0;
  return `<div class="pbar kit-mission"><div class="pbar-top"><span>${ICON.star} Tagesmission: ${DAILY} Sätze richtig</span><b>${Math.min(k.n, DAILY)}/${DAILY}</b></div>
    <div class="pbar-track" role="progressbar" aria-valuenow="${pct}"><i style="width:${pct}%"></i></div>
    <p class="pbar-sub">${k.n >= DAILY ? 'Heute geschafft! ' : ''}Serie: ${streak} Tag${streak === 1 ? '' : 'e'}${k.best ? ` · Rekord ${k.best}` : ''}</p></div>`;
}

export function kitTabs(active) {
  return `<nav class="seg kit-tabs">${[['', 'Sätze'], ['schmiede', 'Schmiede'], ['gespraech', 'Gespräche'], ['medien', 'Medien'], ['meine', 'Meine Sätze']].map(([id, n]) => `<a href="#/kit${id ? '/' + id : ''}" class="${id === active ? 'on' : ''}">${n}</a>`).join('')}</nav>`;
}

const allSentences = () => [...PHRASES.flatMap((c, ci) => c.items.map(([nl, de]) => ({ nl, de, ci }))), ...(S.mine || []).map(([nl, de]) => ({ nl, de, ci: 'mine' }))];
const catName = ci => ci === 'mine' ? 'Meine Sätze' : PHRASES[ci].cat;
const rec = nl => (S.kit || (S.kit = {}))[nl];
const setRec = (nl, r) => { (S.kit || (S.kit = {}))[nl] = r; save(); };

// Satzbausteine (mit Ablenkern ab Fach 1)
function tileUi(target, extra = []) {
  const toks = tokens(target);
  const pool = shuffle([...toks.map(t => ({ t, real: true })), ...extra.map(t => ({ t, real: false }))]);
  return { toks, pool, html: `<div class="order-line" id="line" aria-live="polite"></div>
    <div class="tiles no-lupe" id="tiles">${pool.map((o, i) => `<button class="tile" data-i="${i}">${esc(o.t)}</button>`).join('')}</div>` };
}
function bindTiles(ui, onChange) {
  const chosen = [];
  const line = $('#line'), tiles = $('#tiles');
  const sync = () => {
    line.innerHTML = chosen.map((i, n) => `<button class="tile in" data-n="${n}">${esc(ui.pool[i].t)}</button>`).join('') || '<span class="muted">Tippe die Wörter in der richtigen Reihenfolge an …</span>';
    $$('.tile', tiles).forEach(t => t.classList.toggle('used', chosen.includes(+t.dataset.i)));
    onChange(chosen.length);
  };
  tiles.onclick = e => { const t = e.target.closest('.tile'); if (!t || t.classList.contains('used') || line.classList.contains('done')) return; chosen.push(+t.dataset.i); sync(); };
  line.onclick = e => { const t = e.target.closest('.tile'); if (!t || line.classList.contains('done')) return; chosen.splice(+t.dataset.n, 1); sync(); };
  sync();
  return () => chosen.map(i => ui.pool[i].t).join(' ');
}
function distractors(target, n) {
  const have = new Set(tokens(target).map(t => t.toLowerCase()));
  const cand = [...new Set(allSentences().flatMap(s => tokens(s.nl)))].filter(t => !have.has(t.toLowerCase()) && t.length > 2);
  return shuffle(cand).slice(0, n);
}
function hurt(anchor) {
  const dead = G.wrong({ dmg: 4, penalty: 3, anchor });
  if (dead) { const r = G.emergencyHeal(); toast(r.capsule ? 'Notlandung! Rettungskapsel: HP voll, Fortschritt bleibt.' : 'Notlandung! HP auf 50 %. Dein Fortschritt bleibt.', 'warn'); }
}

// ---------- Satz-Schmiede ----------
let forge = null;

function pickRound(cat) {
  const now = Date.now();
  const list = allSentences().filter(s => cat === '' || String(s.ci) === cat);
  const due = list.filter(s => rec(s.nl) && rec(s.nl).due <= now && rec(s.nl).box < 6).sort((a, b) => rec(a.nl).due - rec(b.nl).due);
  const fresh = list.filter(s => !rec(s.nl));
  let pick = [...due, ...fresh].slice(0, ROUND);
  if (pick.length < ROUND) pick = [...pick, ...shuffle(list.filter(s => !pick.includes(s))).slice(0, ROUND - pick.length)];
  return pick;
}

function forgeHome(view) {
  const cat = S.kitCat ?? '';
  const list = allSentences(), now = Date.now();
  const st = { neu: 0, lern: 0, sitzt: 0, due: 0 };
  list.forEach(s => { const r = rec(s.nl); if (!r) st.neu++; else if (r.box >= 6) st.sitzt++; else { st.lern++; if (r.due <= now) st.due++; } });
  view.innerHTML = `
    <header class="lv-head"><p class="eyebrow">Überlebens-Kit</p><h1>Satz-Schmiede</h1>
      <p class="muted">Du siehst den deutschen Satz und schmiedest ihn auf Niederländisch. Neue Sätze baust du aus Bausteinen, ab Fach „1 h“ tippst du sie selbst. Jeder Satz kommt wieder, bis er sitzt.</p></header>
    ${kitTabs('schmiede')}
    ${missionCard()}
    <article class="card">
      <div class="fc-stats"><div><b>${st.neu}</b><span>neu</span></div><div><b>${st.lern}</b><span>lernend</span></div><div><b>${st.due}</b><span>fällig</span></div><div><b>${st.sitzt}</b><span>sitzen</span></div></div>
      <label class="field">Thema: <select id="fcat"><option value="">Alle Themen</option>${PHRASES.map((c, i) => `<option value="${i}" ${String(i) === cat ? 'selected' : ''}>${esc(c.cat)}</option>`).join('')}${(S.mine || []).length ? `<option value="mine" ${cat === 'mine' ? 'selected' : ''}>Meine Sätze (${S.mine.length})</option>` : ''}</select></label>
      <button class="btn primary big" id="fstart">${ICON.star} Schmiede-Runde starten (${ROUND} Sätze)</button>
    </article>`;
  $('#fcat').onchange = e => { S.kitCat = e.target.value; save(); };
  $('#fstart').onclick = () => { forge = { items: pickRound(S.kitCat ?? ''), i: 0, ok: 0, bad: 0 }; location.hash = '#/kit/schmiede/runde'; };
}

function forgeCard(view) {
  const f = forge;
  if (f.i >= f.items.length) return forgeDone(view);
  const it = f.items[f.i];
  const r = rec(it.nl) || { box: 0, due: 0, ok: 0, bad: 0 };
  const typeMode = r.box >= 2;
  const ui = typeMode ? null : tileUi(it.nl, r.box >= 1 ? distractors(it.nl, 2) : []);
  view.innerHTML = `
    <div class="sess-top"><button class="btn ghost sm" id="fquit">${ICON.back} Ende</button><span class="muted">Satz ${f.i + 1}/${f.items.length} · Fach: ${BOXN[r.box]}</span></div>
    <article class="card qcard forge">
      <p class="eyebrow">${esc(catName(it.ci))}</p>
      <p class="de-big">${esc(it.de)}</p>
      <p class="muted tiny">${typeMode ? 'Tippe den Satz auf Niederländisch.' : 'Baue den Satz auf Niederländisch.'}</p>
      ${typeMode ? `<form id="ff" autocomplete="off"><textarea id="ft" class="tr-input" rows="2" placeholder="Nederlands …" autocapitalize="off" autocorrect="off" spellcheck="false"></textarea><div class="row"><button class="btn primary" type="submit">Prüfen</button><button class="btn ghost" type="button" id="fhint">Tipp: erstes Wort</button></div></form>`
        : `${ui.html}<button class="btn primary" id="fcheck" disabled>Prüfen</button>`}
      <div class="row"><button class="btn ghost" id="fdunno">Weiß ich nicht</button></div>
      <div id="ffb"></div>
    </article>`;
  $('#fquit').onclick = () => { forge = null; location.hash = '#/kit/schmiede'; };
  let get = null;
  if (!typeMode) get = bindTiles(ui, n => { $('#fcheck').disabled = !n; });
  else setTimeout(() => $('#ft').focus(), 50);

  const finish = ok => {
    const nr = ok
      ? { box: Math.min(6, r.box + 1), ok: (r.ok || 0) + 1, bad: r.bad || 0 }
      : { box: 0, ok: r.ok || 0, bad: (r.bad || 0) + 1 };
    nr.due = Date.now() + WAIT[nr.box];
    setRec(it.nl, nr);
    const anchor = $('.forge');
    if (ok) { f.ok++; G.correct({ base: typeMode ? 15 : 10, anchor }); countDaily(); }
    else { f.bad++; hurt(anchor); f.items.push(it); }
    $$('#fcheck, #ff button, #fdunno').forEach(b => b && (b.disabled = true));
    const line = $('#line'); if (line) line.classList.add('done');
    if ($('#ft')) $('#ft').disabled = true;
    $('#ffb').innerHTML = `<div class="fb ${ok ? 'ok' : 'bad'}"><p><b>${ok ? 'Richtig!' : 'Noch nicht.'}</b> ${ok ? (nr.box >= 6 ? 'Der Satz sitzt!' : `Kommt in ${BOXN[nr.box]} wieder.`) : 'Kommt in dieser Runde noch einmal.'}</p>${nlBlock(it.nl)}</div>
      <button class="btn primary big" id="fnext">Weiter</button>`;
    speech.say(it.nl);
    $('#fnext').onclick = () => { f.i++; forgeCard(view); window.scrollTo(0, 0); };
    $('#fnext').focus({ preventScroll: true });
  };
  if (!typeMode) $('#fcheck').onclick = () => finish(norm(get()) === norm(it.nl));
  else {
    $('#ff').onsubmit = e => { e.preventDefault(); const v = $('#ft').value; if (!v.trim()) return; finish(checkSentence(it.nl, v).ok); };
    $('#ft').onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('#ff').requestSubmit(); } };
    $('#fhint').onclick = () => { const w = tokens(it.nl)[0]; if (!$('#ft').value.trim()) $('#ft').value = w + ' '; $('#ft').focus(); $('#fhint').disabled = true; };
  }
  $('#fdunno').onclick = () => finish(false);
}

function forgeDone(view) {
  const f = forge; forge = null;
  view.innerHTML = `${kitTabs('schmiede')}<article class="card result"><p class="eyebrow">Runde geschafft</p><h1>${ICON.star} ${f.ok} Sätze geschmiedet</h1>
    <p class="muted">${f.bad ? `${f.bad} Fehlversuche – diese Sätze kommen bald wieder.` : 'Ohne Fehler – stark!'}</p>
    ${missionCard()}
    <div class="row"><button class="btn primary" id="again">Noch eine Runde</button><a class="btn" href="#/kit/gespraech">Zu den Gesprächen</a></div></article>`;
  $('#again').onclick = () => { forge = { items: pickRound(S.kitCat ?? ''), i: 0, ok: 0, bad: 0 }; forgeCard(view); };
}

// ---------- Gesprächs-Simulator ----------
let talk = null;

function talkHome(view) {
  const done = S.talks || {};
  view.innerHTML = `
    <header class="lv-head"><p class="eyebrow">Überlebens-Kit</p><h1>Gesprächs-Simulator</h1>
      <p class="muted">Jemand aus der Familie fragt dich etwas. Hör zu, wähle, was du antworten willst, und bau die Antwort auf Niederländisch. Sprich sie danach laut mit – so übst du echtes Reden.</p></header>
    ${kitTabs('gespraech')}
    ${missionCard()}
    <div class="talk-list">${DIALOGS.map(d => `<button class="card talk-pick" data-id="${d.id}">
      <span class="eyebrow">${esc(d.who)} · ${d.turns.length} Fragen</span><b>${esc(d.title)}</b>
      <span class="muted tiny">${done[d.id] ? `${ICON.check} ${done[d.id].best}/${d.turns.length} beste Runde` : 'noch nicht gespielt'}</span></button>`).join('')}</div>`;
  $$('.talk-pick').forEach(b => b.onclick = () => { talk = { d: DIALOGS.find(x => x.id === b.dataset.id), i: 0, ok: 0, log: [] }; location.hash = '#/kit/gespraech/runde'; });
}

function talkTurn(view) {
  const t = talk, d = t.d;
  if (t.i >= d.turns.length) return talkDone(view);
  const u = d.turns[t.i];
  const opts = shuffle([{ de: u.aDe, ok: true }, ...u.x.map(de => ({ de, ok: false }))]);
  const log = t.log.map(l => `<div class="bubble them"><b>${esc(d.who)}:</b> ${esc(l.q)}</div><div class="bubble me">${esc(l.a)}</div>`).join('');
  view.innerHTML = `
    <div class="sess-top"><button class="btn ghost sm" id="tquit">${ICON.back} Ende</button><span class="muted">${esc(d.title)} · ${t.i + 1}/${d.turns.length}</span></div>
    ${t.i === 0 ? `<p class="muted">${esc(d.intro)}</p>` : ''}
    <div class="chat">${log}
      <div class="bubble them now"><b>${esc(d.who)}:</b> <span id="qtext" class="hid">${esc(u.q)}</span>
        <div class="row"><button class="say big" data-say="${attr(u.q)}" aria-label="Anhören">${ICON.play}</button><button class="say big slow" data-say="${attr(u.q)}" data-rate="0.6" aria-label="Langsam">${ICON.slow}</button><button class="btn ghost sm" id="show">Text zeigen</button></div>
        <p class="muted tiny hid" id="qde">${esc(u.qDe)}</p></div>
    </div>
    <article class="card qcard talk">
      <div id="step1"><p class="eyebrow">1 · Was antwortest du?</p>
        <div class="opts">${opts.map((o, i) => `<button class="opt" data-i="${i}">${esc(o.de)}</button>`).join('')}</div></div>
      <div id="step2" hidden></div>
      <div id="tfb"></div>
    </article>`;
  $('#tquit').onclick = () => { talk = null; location.hash = '#/kit/gespraech'; };
  setTimeout(() => speech.say(u.q), 300);
  $('#show').onclick = () => { $('#qtext').classList.remove('hid'); $('#qde').classList.remove('hid'); $('#show').remove(); };
  let firstTry = true;
  $$('#step1 .opt').forEach(b => b.onclick = () => {
    const o = opts[+b.dataset.i];
    if (!o.ok) { b.classList.add('wrong'); b.disabled = true; firstTry = false; fx('bad'); $('#qtext').classList.remove('hid'); return; }
    b.classList.add('right'); fx('ok');
    $$('#step1 .opt').forEach(x => x.disabled = true);
    $('#qtext').classList.remove('hid');
    buildAnswer(view, u, firstTry);
  });
}

function buildAnswer(view, u, firstTry) {
  const t = talk;
  const ui = tileUi(u.a, distractors(u.a, 2));
  const s2 = $('#step2'); s2.hidden = false;
  s2.innerHTML = `<p class="eyebrow">2 · Sag es auf Niederländisch</p><p class="de-big">${esc(u.aDe)}</p>${ui.html}<button class="btn primary" id="tcheck" disabled>Antworten</button>`;
  const get = bindTiles(ui, n => { $('#tcheck').disabled = !n; });
  s2.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  $('#tcheck').onclick = () => {
    const ok = norm(get()) === norm(u.a);
    $('#line').classList.add('done'); $('#tcheck').disabled = true;
    const anchor = $('.talk');
    if (ok && firstTry) { t.ok++; G.correct({ base: 15, anchor }); countDaily(); }
    else if (ok) { G.correct({ base: 8, anchor }); }
    else hurt(anchor);
    t.log.push({ q: u.q, a: u.a });
    $('#tfb').innerHTML = `<div class="fb ${ok ? 'ok' : 'bad'}"><p><b>${ok ? 'Gut gesagt!' : 'So heißt es richtig:'}</b> Jetzt laut mitsprechen:</p>${nlBlock(u.a)}</div>
      <button class="btn primary big" id="tnext">Weiter</button>`;
    speech.say(u.a);
    $('#tnext').onclick = () => { t.i++; talkTurn(view); window.scrollTo(0, document.body.scrollHeight); };
    $('#tnext').focus({ preventScroll: true });
  };
}

function talkDone(view) {
  const t = talk; talk = null;
  const n = t.d.turns.length;
  S.talks = S.talks || {};
  const prev = S.talks[t.d.id] || { best: 0, runs: 0 };
  S.talks[t.d.id] = { best: Math.max(prev.best, t.ok), runs: prev.runs + 1 };
  if (t.ok === n) G.bonus(25, 'Gespräch perfekt');
  save();
  view.innerHTML = `${kitTabs('gespraech')}<article class="card result"><p class="eyebrow">Gespräch beendet</p><h1>${t.ok}/${n} beim ersten Versuch</h1>
    <div class="chat">${t.log.map(l => `<div class="bubble them"><b>${esc(t.d.who)}:</b> ${esc(l.q)}</div><div class="bubble me">${nlBlock(l.a, { cls: 'sm' })}</div>`).join('')}</div>
    <p class="muted">Tipp: Spiel das Gespräch noch einmal und sprich deine Antworten laut, bevor du die Bausteine antippst.</p>
    ${missionCard()}
    <div class="row"><button class="btn primary" id="again">Nochmal</button><a class="btn" href="#/kit/gespraech">Anderes Gespräch</a></div></article>`;
  $('#again').onclick = () => { talk = { d: t.d, i: 0, ok: 0, log: [] }; talkTurn(view); };
}

// ---------- Einstieg ----------
export function kitGameView(view, arg, sub) {
  requestAnimationFrame(() => $('.kit-tabs a.on')?.scrollIntoView({ inline: 'nearest', block: 'nearest' }));
  if (arg === 'schmiede') return sub === 'runde' && forge ? forgeCard(view) : forgeHome(view);
  if (arg === 'medien') return mediaView(view);
  if (arg === 'meine') return mineView(view);
  if (arg === 'gespraech') return sub === 'runde' && talk ? talkTurn(view) : talkHome(view);
}
export const talkCount = DIALOGS.length;

// ---------- Medien: externe Quellen zum Hören & Lesen ----------
const MEDIA_PTS = 3;
function mediaDay() {
  const m = S.media || (S.media = { day: '', done: [], log: {} });
  if (m.day !== today()) { m.day = today(); m.done = []; }
  return m;
}
function mediaView(view) {
  const m = mediaDay();
  const total = Object.values(m.log || {}).reduce((a, b) => a + b, 0);
  view.innerHTML = `
    <header class="lv-head"><p class="eyebrow">Überlebens-Kit</p><h1>Medien</h1>
      <p class="muted">Echtes Niederländisch zum Hören und Lesen. Links öffnen in einem neuen Tab. Tippe nach dem Hören auf „Heute gehört“ – jede Quelle zählt einmal am Tag ${MEDIA_PTS} Punkte für die Tagesmission.</p></header>
    ${kitTabs('medien')}
    ${missionCard()}
    <p class="pbar-sub">${total ? `Bisher ${total}× gehört oder gelesen.` : 'Noch nichts abgehakt – fang mit NOS in Makkelijke Taal an.'}</p>
    <details class="card media-tips"><summary>${ICON.star} So lernst du am meisten</summary><ul>${MEDIA_TIPS.map(t => `<li>${esc(t)}</li>`).join('')}</ul></details>
    ${MEDIA.map(c => `<section class="kit-cat"><h2>${esc(c.cat)}</h2>${c.items.map(r => {
      const done = m.done.includes(r.id), n = (m.log || {})[r.id] || 0;
      return `<article class="card media ${done ? 'done' : ''}">
        <div class="media-top"><h3>${esc(r.name)}</h3><span class="tag">${esc(r.lvl)}</span></div>
        <p class="tiny muted">${esc(r.kind)}${n ? ` · ${n}× abgehakt` : ''}</p>
        <p>${esc(r.what)}</p>${r.tip ? `<p class="tiny muted">Tipp: ${esc(r.tip)}</p>` : ''}
        <div class="media-btns">${r.links.map(([t, u]) => `<a class="btn sm" href="${attr(u)}" target="_blank" rel="noopener noreferrer">${esc(t)} ↗</a>`).join('')}
          <button class="btn sm ${done ? 'ok' : 'primary'}" data-heard="${attr(r.id)}" ${done ? 'disabled' : ''}>${(() => { const w = /Artikel|Kurs/.test(r.kind) ? 'gelesen' : 'gehört'; return done ? `✓ Heute ${w}` : `Heute ${w}`; })()}</button></div>
      </article>`; }).join('')}</section>`).join('')}
    <p class="muted tiny">Einen schönen Satz gehört? ${ICON.star} <a href="#/kit/meine">Unter „Meine Sätze“ aufschreiben</a>.</p>`;
  $$('[data-heard]', view).forEach(b => b.onclick = () => {
    const mm = mediaDay(), id = b.dataset.heard;
    if (mm.done.includes(id)) return;
    mm.done.push(id); mm.log = mm.log || {}; mm.log[id] = (mm.log[id] || 0) + 1;
    for (let i = 0; i < MEDIA_PTS; i++) countDaily();
    G.bonus(5, 'Zugehört');
    mediaView(view);
  });
}


// ---------- Meine Sätze: eigene Sätze sammeln & schmieden ----------
function mineView(view) {
  const mine = S.mine || [];
  const sits = mine.filter(([nl]) => (rec(nl)?.box || 0) >= 6).length;
  view.innerHTML = `
    <header class="lv-head"><p class="eyebrow">Überlebens-Kit</p><h1>Meine Sätze</h1>
      <p class="muted">Sätze, die du selbst gehört oder gebraucht hast – aus Serien, Podcasts oder Gesprächen mit der Familie. Sie kommen als Thema „Meine Sätze“ in die Satz-Schmiede und wandern durch die Fächer wie alle anderen.</p></header>
    ${kitTabs('meine')}
    ${missionCard()}
    <article class="card">
      <label class="field">Niederländisch<input id="mine-nl" autocomplete="off" autocapitalize="sentences" lang="nl" placeholder="z. B. Dat is echt gezellig."></label>
      <label class="field">Deutsch<input id="mine-de" autocomplete="off" placeholder="z. B. Das ist echt gemütlich."></label>
      <button class="btn primary" id="mine-add">Satz speichern</button>
    </article>
    ${mine.length ? `<div class="mine-head"><p class="muted">${mine.length} ${mine.length === 1 ? 'Satz' : 'Sätze'} · ${sits} sitzen</p>
      <button class="btn primary sm" id="mine-forge">${ICON.star} In der Schmiede üben</button></div>` : '<p class="muted">Noch keine eigenen Sätze. Tipp: Unter „Medien“ findest du Podcasts und Videos zum Sammeln.</p>'}
    <div id="kit">${mine.map(([nl, de], i) => { const r = rec(nl); return `
      <div class="kit-row mine-row">${nlBlock(nl, { cls: 'sm' })}<p class="de">${esc(de)}</p>
        <p class="tiny muted">Fach: ${r ? BOXN[Math.min(r.box, 6)] : 'neu'} <button class="btn ghost sm" data-del="${i}" aria-label="Satz löschen">✕ Löschen</button></p></div>`; }).reverse().join('')}</div>`;
  const add = () => {
    const nl = $('#mine-nl').value.trim(), de = $('#mine-de').value.trim();
    if (!nl || !de) { toast('Bitte beide Felder ausfüllen.'); return; }
    S.mine = [...(S.mine || []).filter(x => x[0] !== nl), [nl, de]]; save();
    toast('Gespeichert – jetzt auch in der Satz-Schmiede.');
    mineView(view);
  };
  $('#mine-add').onclick = add;
  $('#mine-de').onkeydown = e => { if (e.key === 'Enter') add(); };
  const f = $('#mine-forge');
  if (f) f.onclick = () => { S.kitCat = 'mine'; save(); forge = { items: pickRound('mine'), i: 0, ok: 0, bad: 0 }; location.hash = '#/kit/schmiede/runde'; };
  $$('[data-del]', view).forEach(b => b.onclick = () => {
    const [nl] = (S.mine || [])[+b.dataset.del] || [];
    if (!nl || !confirm(`„${nl}“ löschen?`)) return;
    S.mine = S.mine.filter((_, k) => k !== +b.dataset.del); save(); mineView(view);
  });
}
