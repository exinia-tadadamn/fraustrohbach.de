import { S, save, lessonState, exportCode, importCode, exportFile, resetAll, onSaved } from './state.js';
import { sync, start as startSync, signIn, signOut, schedulePush, forcePush, syncNow } from './sync.js';
import { LEVELS, LESSONS, LESSON, LEVEL, PHRASES, CORE_COUNT } from './content.js';
import { speech, listen, similarity, voiceHelp, micReason } from './speech.js';
import { analyzeWord, sylString } from './lesen.js';
import { avatarSVG, dragonSVG, DRAGONS, SHOP, GEAR, FUR } from './avatar.js';
import { $, $$, esc, attr, ICON, words, chip, nlBlock, md, shuffle, fx, toast, floatText, modal, audioState } from './ui.js';
import { kitGameView, kitTabs, missionCard } from './kitspiel.js';
import * as G from './game.js';
import { cacheAll, cachedCount } from './audio.js';
import { startBuddy, setBuddy, resetBuddyPos } from './buddy.js';
import { kartenView, vocabProgress } from './karten.js';
import { GOAL_B1 } from './wortschatz.js';
import { gloss } from './wortschatz.js';
import { openVerb, verbTable } from './verbtrainer.js';

const view = $('#view');
speech.setPrefs({ voiceURI: S.settings.voiceURI, rate: S.settings.rate, source: S.settings.source || 'auto' });

// ---------- HUD ----------
function renderHud() {
  const need = G.xpNeed(S.lvl);
  const b = G.boostLeft();
  $('#hud').innerHTML = `
    <button class="hud-ava" data-go="#/kater" aria-label="Profil">${avatarSVG(S.inv.eq, { size: 40 })}</button>
    <div class="hud-main">
      <div class="hud-row"><span class="hud-lvl">LVL ${S.lvl}</span><div class="bar xp" title="Erfahrung ${S.xp}/${need}"><i style="width:${100 * S.xp / need}%"></i></div></div>
      <div class="hud-row">
        <span class="stat hp" title="HP">${ICON.heart}<b>${S.hp}</b>/${S.maxHp}</span>
        <span class="stat ar" title="Rüstung schützt deine HP">${ICON.shield}<b>${S.armor}</b></span>
        <span class="stat pt" title="Sternenstaub (Punkte)">${ICON.coin}<b>${S.points}</b></span>
        <span class="stat st" title="Richtig in Folge">${ICON.bolt}<b>${S.streak}</b></span>
      </div>
      <div class="bar hpbar"><i style="width:${100 * S.hp / S.maxHp}%"></i><s style="width:${Math.min(100, 100 * S.armor / S.maxHp)}%"></s></div>
    </div>
    <div class="boost ${b ? 'on' : ''}" aria-live="polite">${b ? `${ICON.bolt}<span>×2</span><em>${Math.ceil(b / 1000)}s</em><i style="width:${100 * b / G.BOOST_MS}%"></i>` : ''}</div>`;
}
G.onHud(renderHud);
setInterval(() => { if (G.boostLeft() > 0 || $('#hud .boost.on')) renderHud(); }, 250);
setInterval(() => { if (document.visibilityState === 'visible') { S.seconds += 15; save(); } }, 15000);

// ---------- Globale Klicks: Abspielen, Lese-Lupe, Navigation ----------
document.addEventListener('click', e => {
  const say = e.target.closest('[data-say]');
  if (say) { e.preventDefault(); e.stopPropagation(); playBtn(say, say.dataset.say, +(say.dataset.rate || 1)); return; }
  const syl = e.target.closest('[data-syl]');
  if (syl) { e.preventDefault(); speech.sequence(syl.dataset.syl.split('·'), { rate: 0.65 }); return; }
  const w = e.target.closest('.w');
  if (w && !w.closest('.no-lupe')) { e.preventDefault(); openLupe(w.dataset.w); return; }
  const go = e.target.closest('[data-go]');
  if (go) { e.preventDefault(); location.hash = go.dataset.go; }
});

function playBtn(btn, text, rate = 1) {
  if (S.settings.source === 'device' && !speech.hasDutch()) noVoiceHint();
  btn.classList.add('playing');
  speech.say(text, { rate }).then(() => btn.classList.remove('playing'));
}

let warnedVoice = false;
function noVoiceHint() {
  if (warnedVoice) return;
  warnedVoice = true;
  toast(`Keine niederländische Stimme gefunden – es klingt evtl. falsch. <a href="#/kater">So installierst du eine</a>`, 'warn');
}

const MIC_TIP = 'Zuverlässig klappt das Nachsprechen in Safari auf iPhone/iPad/Mac (Diktierfunktion an), in Google Chrome auf Android und in Google Chrome oder Microsoft Edge am Computer – jeweils online.';

// ---------- Lese-Lupe ----------
function openLupe(raw) {
  const a = analyzeWord(raw);
  if (!a) return;
  const word = a.word;
  const g = gloss(word);
  const sylText = a.syllables.map(s => `<span class="syl ${s.stressed && a.syllables.length > 1 ? 'stress' : ''}">${s.segs.map(g => `<span class="g k-${g.kind}" title="${attr(g.label)}">${esc(g.g)}</span>`).join('')}</span>`).join('<span class="dot">·</span>');
  const parts = a.syllables.map(s => s.text);
  const m = modal(`
    <div class="lupe">
      <p class="eyebrow">Lese-Lupe</p>
      <div class="lupe-word">${sylText}</div>
      <p class="lupe-syl">${esc(sylString(a))}</p>
      <div class="lupe-de">${g ? `<b>${esc(g.de)}</b>${g.note ? `<span class="muted tiny">${esc(g.note)}</span>` : ''}` : '<span class="muted">Keine Übersetzung hinterlegt (Name oder Sonderwort).</span>'}</div>
      ${g && g.verb ? `<div class="lupe-verb">${verbTable(g.verb, { mini: true })}<button class="btn sm" id="lupe-verb">Alle Formen von „${esc(g.verb.inf)}“</button></div>` : ''}
      <div class="lupe-btns">
        <button class="btn primary" data-say="${attr(word)}">${ICON.play} Normal</button>
        <button class="btn" data-say="${attr(word)}" data-rate="0.55">${ICON.slow} Langsam</button>
        ${parts.length > 1 ? `<button class="btn" data-syl="${attr(parts.join('·'))}">${ICON.syl} Silben</button>` : ''}
      </div>
      <ul class="lupe-hints">${a.hints.filter(h => h.hint).map(h => `<li><span class="g k-${h.kind}">${esc(h.g)}</span><span><b>${esc(h.label)}</b> ${esc(h.hint)}</span></li>`).join('') || '<li class="muted">Keine Besonderheiten – lies es einfach wie es dasteht.</li>'}</ul>
      <p class="legend"><span class="g k-long">lang</span><span class="g k-short">kurz</span><span class="g k-diph">Doppellaut</span><span class="g k-schwa">Murmel-e</span><span class="g k-cons">Konsonant</span> · Großbuchstaben = Betonung</p>
      <p class="tiny muted">Faustregel-Analyse: deckt die regelmäßigen Fälle ab. Im Zweifel gilt, was die Stimme sagt.</p>
      <button class="btn ghost" data-close>Schließen</button>
    </div>`, { cls: 'm-lupe' });
  const lv = $('#lupe-verb', m.el);
  if (lv) lv.onclick = () => { m.close(); openVerb(g.verb); };
  speech.say(word);
}

// Wortschatz-Stand pro Sektor (auf der Karte)
function vocabLine(levelId) {
  const p = vocabProgress();
  const l = p.perLevel.find(x => x.lv === levelId);
  if (!l) return '';
  const goal = levelId === 'B1' ? ` · Ziel bis B1: <b>${p.sure}/${GOAL_B1}</b>` : '';
  return `<p class="vocab-line"><a href="#/karten">${ICON.book} Wortschatz ${esc(levelId)}: <b>${l.sure}/${l.total}</b> sicher${goal}</a></p>`;
}

// Fortschrittsbalken: jede Kernlektion zählt 4 Schritte (Lernen, Training, Quest, Prüfung), jeder Drache 4
function levelProgress(lv) {
  const core = lv.workshop ? lv.lessons : lv.lessons.filter(l => !l.extra);
  const boss = lv.workshop ? 0 : 4;
  const done = core.reduce((n, l) => n + G.stepsDone(l.id), 0) + (S.bosses[lv.id] ? boss : 0);
  const max = core.length * 4 + boss;
  return { done, max, pct: Math.round(100 * done / max), planets: core.filter(l => lessonState(l.id).passed).length, total: core.length };
}
function progressBars(levelId) {
  const lv = LEVEL[levelId];
  const here = levelProgress(lv);
  const JOURNEY = LEVELS.filter(l => !l.workshop);
  const all = JOURNEY.map(levelProgress).reduce((a, p) => ({ done: a.done + p.done, max: a.max + p.max, planets: a.planets + p.planets, total: a.total + p.total }), { done: 0, max: 0, planets: 0, total: 0 });
  const allPct = Math.round(100 * all.done / all.max);
  const dragons = JOURNEY.filter(l => S.bosses[l.id]).length;
  const ex = LESSONS.filter(l => l.extra && !LEVEL[l.level].workshop), exDone = ex.filter(l => lessonState(l.id).passed).length;
  const bar = (label, pct, sub, hue) => `<div class="pbar"><div class="pbar-top"><span>${label}</span><b>${pct} %</b></div>
    <div class="pbar-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="width:${pct}%;${hue ? `background:${hue}` : ''}"></i></div>
    <p class="pbar-sub">${sub}</p></div>`;
  return `<div class="pbars">
    ${bar(lv.workshop ? 'Werkstatt' : `Sektor ${esc(lv.id)}`, here.pct, `${here.planets}/${here.total} Planeten erobert${lv.workshop ? '' : S.bosses[lv.id] ? ' · Drache besiegt' : ' · Drache offen'}`, lv.hue)}
    ${bar('Gesamte Reise', allPct, `${all.planets}/${all.total} Planeten · ${dragons}/${JOURNEY.length} Drachen${ex.length ? ` · Extra-Planeten ${exDone}/${ex.length}` : ''}`)}
  </div>`;
}

// ---------- Router ----------
let current = null; // laufende Übung / Quest
window.addEventListener('hashchange', route);

function route() {
  speech.stop();
  const [, page, arg, sub] = (location.hash || '#/karte').split('/');
  $$('#nav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === `#/${page}`));
  document.body.dataset.page = page || 'karte';
  window.scrollTo(0, 0);
  view.onclick = null;
  if (page !== 'spiel' && current) current = null;
  switch (page) {
    case 'lektion': return lessonView(arg);
    case 'lernen': return learnView(arg);
    case 'quest': return questView(arg);
    case 'spiel': return current ? current.render() : (location.hash = '#/karte');
    case 'atlas': return atlasView(arg);
    case 'karten': return kartenView(view, arg);
    case 'kit': return arg ? kitGameView(view, arg, sub) : kitView();
    case 'shop': return shopView(arg);
    case 'kater': return katerView();
    default: return mapView(arg);
  }
}

// ---------- Karte ----------
// Extra-Planeten sind immer offen – Schnellzugriff von jeder Karte aus
function extraLine(here) {
  const ex = LESSONS.filter(l => l.extra && l.level !== here && !LEVEL[l.level].workshop);
  const ws = here === 'GW' ? '' : `<button class="btn sm primary" data-go="#/karte/GW">Grammatik-Werkstatt</button>`;
  if (!ex.length) return '';
  return `<div class="notice info extra-line"><span>${ICON.star} Extra-Planeten, jederzeit offen:</span> ${ex.map(l => `<button class="btn sm" data-go="#/lektion/${l.id}">${esc(l.planet)} <small>${l.level}</small></button>`).join(' ')} ${ws}</div>`;
}
function mapView(levelArg) {
  const lv = LEVEL[levelArg] || LEVEL[S.tab] || LEVELS[0];
  S.tab = lv.id; save();
  const open = G.levelUnlocked(lv.id);
  const lessons = lv.lessons;
  const core = lessons.filter(l => !l.extra || lv.workshop), passed = core.filter(l => lessonState(l.id).passed).length;
  const nRev = Object.keys(S.review).length;

  const W = 360, rowH = 128, top = 70;
  const pos = lessons.map((l, i) => ({ x: [90, 270, 180, 80, 270][i % 5], y: top + i * rowH }));
  const boss = { x: 180, y: top + lessons.length * rowH + 20 };
  const H = lv.workshop ? top + (lessons.length - 1) * rowH + 90 : boss.y + 110;
  const pts = lv.workshop ? pos : [...pos, boss];
  const path = pts.map((p, i) => (i ? 'L' : 'M') + p.x + ' ' + p.y).join(' ');
  const stars = Array.from({ length: 60 }, (_, i) => `<circle cx="${(i * 97) % W}" cy="${(i * 211) % H}" r="${(i % 3) * .5 + .4}" fill="#fff" opacity="${.2 + (i % 5) * .12}"/>`).join('');

  const planets = lessons.map((l, i) => {
    const st = lessonState(l.id), un = G.lessonUnlocked(l.id), p = pos[i];
    const done = G.stepsDone(l.id), rev = G.revealedCount(l.id);
    const r = 34;
    const ring = `<circle cx="${p.x}" cy="${p.y}" r="${r + 8}" fill="none" stroke="${lv.hue}" stroke-opacity=".25" stroke-width="3" stroke-dasharray="${(2 * Math.PI * (r + 8)) * done / 4} 999" transform="rotate(-90 ${p.x} ${p.y})"/>`;
    const glints = Array.from({ length: rev }, (_, k) => { const ang = k / Math.max(1, l.summary.length) * Math.PI * 2; return `<path d="M${p.x + Math.cos(ang) * (r + 18)} ${p.y + Math.sin(ang) * (r + 18) - 4} l1.5 3 3 .5 -2.2 2 .6 3 -2.9 -1.5 -2.9 1.5 .6 -3 -2.2 -2 3 -.5z" fill="#fde68a"/>`; }).join('');
    return `<g class="planet ${un ? 'open' : 'locked'} ${st.passed ? 'passed' : ''}" ${un ? `data-go="#/lektion/${l.id}" tabindex="0" role="button"` : ''} aria-label="${attr(l.title)}">
      <circle cx="${p.x}" cy="${p.y}" r="${r}" fill="url(#pl-${i % 4})" />
      <circle cx="${p.x}" cy="${p.y}" r="${r}" fill="${lv.hue}" opacity="${st.passed ? .35 : un ? .18 : .04}"/>
      ${un ? '' : `<circle cx="${p.x}" cy="${p.y}" r="${r + 14}" fill="url(#fog)"/>`}
      ${ring}${glints}
      <text x="${p.x}" y="${p.y + 5}" text-anchor="middle" class="pl-n">${un ? (st.passed ? '✓' : i + 1) : '?'}</text>
      <text x="${p.x}" y="${p.y + r + 26}" text-anchor="middle" class="pl-t">${esc(un ? l.planet : 'Unentdeckt')}</text>${l.extra && !lv.workshop ? `<text x="${p.x}" y="${p.y - r - 12}" text-anchor="middle" class="pl-x">★ EXTRA</text>` : ''}
    </g>`;
  }).join('');
  const ready = G.bossReady(lv.id), beaten = !!S.bosses[lv.id];
  const bossG = lv.workshop ? '' : `<g class="planet boss ${ready ? 'open' : 'locked'} ${beaten ? 'passed' : ''}" ${ready ? `data-boss="${lv.id}" tabindex="0" role="button"` : ''}>
    <foreignObject x="${boss.x - 70}" y="${boss.y - 50}" width="140" height="110"><div xmlns="http://www.w3.org/1999/xhtml" class="fo-dragon ${ready ? '' : 'dim'}">${dragonSVG(lv.id, { size: 130 })}</div></foreignObject>
    <text x="${boss.x}" y="${boss.y + 76}" text-anchor="middle" class="pl-t">${beaten ? 'Besiegt: ' : ''}${esc(DRAGONS[lv.id].name)}</text>
  </g>`;

  view.innerHTML = `
    <section class="tabs" role="tablist">${LEVELS.map(l => `<button role="tab" class="tab ${l.id === lv.id ? 'on' : ''} ${G.levelUnlocked(l.id) ? '' : 'locked'}" data-go="#/karte/${l.id}">${G.levelUnlocked(l.id) ? '' : ICON.lock}${l.short || l.id}</button>`).join('')}</section>
    <header class="lv-head">
      <p class="eyebrow">${lv.workshop ? 'Werkstatt · immer offen' : `Sektor ${lv.id}${lv.bonus ? ' · Bonus' : ''}`}</p>
      <h1>${esc(lv.name)}</h1>
      <p class="muted">${esc(lv.sub)} · ${passed}/${core.length} Planeten erobert${lessons.length > core.length ? ` · + ${lessons.length - core.length} Extra-Planet${lessons.length - core.length > 1 ? 'en' : ''}` : ''}${S.bosses[lv.id] ? ' · Drache besiegt' : ''}</p>
      ${lv.workshop ? '<p class="muted tiny">Sieben Planeten für die Grammatik, die man beim freien Sprechen ständig braucht. Kein Drache – jeder Planet ist sofort offen.</p>' : vocabLine(lv.id)}
      ${progressBars(lv.id)}
    </header>
    ${beaten && nextLevel(lv.id) ? `<div class="notice next-sector"><span>${ICON.star} Sektor ${lv.id} ist geschafft! <b>Sektor ${nextLevel(lv.id).id}</b> ist offen.</span><button class="btn primary sm" data-go="#/karte/${nextLevel(lv.id).id}">Weiter zu ${nextLevel(lv.id).id}</button></div>` : ''}
    ${S.settings.source === 'device' && !speech.hasDutch() ? `<div class="notice warn"><b>Keine niederländische Stimme auf diesem Gerät.</b> ${esc(voiceHelp())}</div>` : ''}
    ${extraLine(lv.id)}
    <div class="quick">
      <button class="btn" id="q-review" ${nRev ? '' : 'disabled'}>${ICON.repeat} Fehler-Wiederholung <span class="pill">${nRev}</span></button>
      <button class="btn" id="q-flight">${ICON.plane} Flug-Training</button>
    </div>
    ${open ? '' : `<div class="notice">${ICON.lock} ${lv.bonus ? 'B2 und C1 werden freigeschaltet, sobald du den B1-Drachen besiegt hast.' : `Besiege zuerst den Drachen im Sektor ${LEVELS[LEVELS.indexOf(lv) - 1].id}.`}</div>`}
    <svg class="map" viewBox="0 0 ${W} ${H}" role="img" aria-label="Sternenkarte ${lv.id}">
      <defs>
        ${['#155e75', '#3f6212', '#7c2d12', '#4c1d95'].map((c, i) => `<radialGradient id="pl-${i}" cx="35%" cy="30%"><stop offset="0" stop-color="#e2e8f0" stop-opacity=".9"/><stop offset=".25" stop-color="${c}"/><stop offset="1" stop-color="#020617"/></radialGradient>`).join('')}
        <radialGradient id="fog"><stop offset="0" stop-color="#0f172a" stop-opacity=".9"/><stop offset="1" stop-color="#020617" stop-opacity="0"/></radialGradient>
      </defs>
      ${stars}
      <path d="${path}" stroke="${lv.hue}" stroke-opacity=".35" stroke-width="2" stroke-dasharray="4 8" fill="none"/>
      ${planets}${bossG}
    </svg>`;

  $('.tabs .tab.on')?.scrollIntoView({ inline: 'center', block: 'nearest' });
  $('#q-review').onclick = () => startSession({ title: 'Fehler-Wiederholung', items: G.reviewItems(), mode: 'review' });
  $('#q-flight').onclick = () => startSession({ title: 'Flug-Training', items: G.flightItems(), mode: 'flight' });
  const bossEl = $('[data-boss]');
  if (bossEl) bossEl.addEventListener('click', () => bossIntro(lv.id));
  $$('.planet[tabindex]').forEach(el => el.addEventListener('keydown', e => { if (e.key === 'Enter') el.dispatchEvent(new MouseEvent('click', { bubbles: true })); }));
}

// ---------- Lektion (Planet) ----------
function lessonView(id) {
  const L = LESSON[id];
  if (!L || !G.lessonUnlocked(id)) { location.hash = '#/karte'; return; }
  const st = lessonState(id);
  const canExam = st.learn && st.trainDone && st.questDone;
  const rev = G.revealedCount(id);
  const step = (n, title, desc, done, btn, enabled = true, extra = '') => `
    <li class="step ${done ? 'done' : ''} ${enabled ? '' : 'locked'}">
      <span class="step-n">${done ? ICON.check : n}</span>
      <div><b>${title}</b><p class="muted">${desc}${extra}</p></div>
      ${enabled ? btn : `<span class="lockico">${ICON.lock}</span>`}
    </li>`;
  view.innerHTML = `
    <button class="btn ghost back" data-go="#/karte/${L.level}">${ICON.back} Karte ${LEVEL[L.level].short || L.level}</button>
    <header class="lv-head">
      <p class="eyebrow">Planet ${esc(L.planet)} · ${LEVEL[L.level].short || L.level}</p>
      <h1>${esc(L.title)}</h1>
      <p class="lead">${esc(L.goal)}</p>
    </header>
    <ol class="steps">
      ${step(1, 'Lernstation', 'Regeln & Wörter mit Lese-Lupe', st.learn, `<button class="btn ${st.learn ? '' : 'primary'}" data-go="#/lernen/${id}">${st.learn ? 'Wiederholen' : 'Start'}</button>`)}
      ${step(2, 'Training', `${L.drills.length + 8} Aufgaben`, st.trainDone, `<button class="btn ${st.learn && !st.trainDone ? 'primary' : ''}" id="go-train">${st.trainDone ? 'Nochmal' : 'Start'}</button>`, true, st.trainDone ? ` · Bestwert ${st.train}%` : '')}
      ${step(3, 'Quest: ' + esc(L.quest.title), 'Text lesen, Lücken füllen', st.questDone, `<button class="btn ${st.trainDone && !st.questDone ? 'primary' : ''}" data-go="#/quest/${id}">${st.questDone ? 'Nochmal' : 'Start'}</button>`, true, st.questDone ? ` · Bestwert ${st.quest}%` : '')}
      ${step(4, 'Prüfung', '12 Fragen · ab 75 % bestanden', st.passed, `<button class="btn ${canExam && !st.passed ? 'primary' : ''}" id="go-exam">${st.passed ? 'Nochmal' : 'Start'}</button>`, canExam || st.passed, st.exam ? ` · Bestwert ${st.exam}%` : ' · erst nach Stationen 1–3')}
    </ol>
    <section class="frag">
      <div class="frag-head"><p class="eyebrow">Kartenfragment ${rev}/${L.summary.length}</p>${st.passed ? '<span class="tag ok">vollständig</span>' : ''}</div>
      <ul class="summary">${L.summary.map((s, i) => i < rev ? `<li>${md(s)}</li>` : '<li class="hidden">??? – schließe weitere Stationen ab</li>').join('')}</ul>
    </section>`;
  $('#go-train').onclick = () => startSession({ title: 'Training · ' + L.title, items: G.trainingItems(id), mode: 'train', lessonId: id });
  const ex = $('#go-exam');
  if (ex) ex.onclick = () => startSession({ title: 'Prüfung · ' + L.title, items: G.examItems(id), mode: 'exam', lessonId: id });
}

// ---------- Lernstation ----------
function learnView(id) {
  const L = LESSON[id];
  if (!L) { location.hash = '#/karte'; return; }
  view.innerHTML = `
    <button class="btn ghost back" data-go="#/lektion/${id}">${ICON.back} ${esc(L.planet)}</button>
    <header class="lv-head"><p class="eyebrow">Lernstation · ${LEVEL[L.level].short || L.level}</p><h1>${esc(L.title)}</h1>
    <p class="muted">Tippe auf ${ICON.play} zum Anhören und auf jedes niederländische Wort für die <b>Lese-Lupe</b> (Silben, Laute, Betonung).</p></header>
    ${L.concepts.map((c, i) => `
      <article class="card concept">
        <p class="eyebrow">Regel ${i + 1}</p>
        <h2>${esc(c.h)}</h2>
        <p>${md(c.p)}</p>
        ${c.ex && c.ex.length ? `<ul class="ex">${c.ex.map(([nl, de]) => `<li>${nlBlock(nl, { cls: 'sm' })}<span class="de">${esc(de)}</span></li>`).join('')}</ul>` : ''}
      </article>`).join('')}
    <article class="card">
      <p class="eyebrow">Wortschatz</p><h2>${L.vocab.length} Wörter</h2>
      <div class="vocab">${L.vocab.map(([nl, de]) => { const head = nl.replace(/^(de|het|een) /, ''); const a = head.includes(' ') ? null : analyzeWord(head); return `
        <div class="v-row"><button class="say" data-say="${attr(nl)}" aria-label="Abspielen">${ICON.play}</button>
        <div class="v-nl">${words(nl)}${a ? `<small class="v-syl">${esc(sylString(a))}</small>` : ''}</div>
        <div class="v-de">${esc(de)}</div>
        <button class="say slow" data-say="${attr(nl)}" data-rate="0.55" aria-label="Langsam">${ICON.slow}</button></div>`; }).join('')}</div>
      <button class="btn" id="play-all">${ICON.play} Alle Wörter nacheinander anhören</button>
    </article>
    <div class="finish"><button class="btn primary big" id="learn-done">${lessonState(id).learn ? 'Fertig – zurück zum Planeten' : 'Station abschließen (+20)'}</button></div>`;
  $('#play-all').onclick = async e => {
    const b = e.currentTarget; b.disabled = true;
    for (const [nl] of L.vocab) { if (!document.body.contains(b)) break; await speech.say(nl); await new Promise(r => setTimeout(r, 450)); }
    b.disabled = false;
  };
  $('#learn-done').onclick = () => {
    const st = lessonState(id);
    if (!st.learn) { st.learn = true; G.bonus(20, 'Lernstation'); fragmentToast(id); }
    save(); location.hash = '#/lektion/' + id;
  };
}

function fragmentToast(id) {
  const rev = G.revealedCount(id), n = LESSON[id].summary.length;
  toast(`${ICON.map} Kartenfragment entdeckt: ${rev}/${n} – ${esc(LESSON[id].planet)}`, 'map');
}

// ---------- Übungs-Sitzung ----------
function startSession(cfg) {
  if (!cfg.items.length) { toast('Keine Aufgaben verfügbar.'); return; }
  const sess = {
    ...cfg, i: 0, ok: 0, firstTry: 0, answered: 0, results: [], earned0: S.earned,
    dragonMax: cfg.mode === 'boss' ? 10 : 0, dragonHp: cfg.mode === 'boss' ? 10 : 0,
    render() { renderItem(sess); }
  };
  current = sess;
  if (location.hash === '#/spiel') route(); else location.hash = '#/spiel';
}

function sessHeader(s) {
  const pct = 100 * s.i / s.items.length;
  const boss = s.mode === 'boss' ? `<div class="boss-bar"><div class="boss-ava">${dragonSVG(s.level, { size: 84 })}</div><div><b>${esc(DRAGONS[s.level].name)}</b><div class="bar dragon"><i style="width:${100 * s.dragonHp / s.dragonMax}%"></i></div></div></div>` : '';
  return `<div class="sess-head">
    <button class="btn ghost" id="quit">${ICON.x}</button>
    <div class="sess-t"><p class="eyebrow">${esc(s.title)}</p><div class="bar prog"><i style="width:${pct}%"></i></div></div>
    <span class="readout">${s.i + 1}/${s.items.length}</span>
  </div>${boss}`;
}

function renderItem(s) {
  if (s.i >= s.items.length || (s.mode === 'boss' && s.dragonHp <= 0)) return finishSession(s);
  const it = s.items[s.i];
  const autoplay = S.settings.autoplay;
  let body = '';
  const qHtml = it.q ? `<p class="q">${md(it.q)}</p>` : '';
  if (it.t === 'mc' || it.t === 'listen' || it.t === 'gap') {
    const opts = shuffle(it.o);
    let prompt = '';
    if (it.t === 'listen') prompt = `<div class="listen-box"><button class="say huge" data-say="${attr(it.nl)}">${ICON.play}</button><button class="say big slow" data-say="${attr(it.nl)}" data-rate="0.55">${ICON.slow}</button></div>`;
    else if (it.t === 'gap') prompt = `<div class="nl-block gap-block"><div class="nl-btns"><button class="say big" data-say="${attr(it.nl.replace('___', '…'))}">${ICON.play}</button></div><div class="nl-text">${words(it.nl).replace('___', '<span class="blank">___</span>')}</div></div>${it.de ? `<p class="de-hint">${esc(it.de)}</p>` : ''}`;
    else if (it.nl && !(it.q || '').includes('[[')) prompt = nlBlock(it.nl);
    body = `${qHtml}${prompt}
      <div class="opts ${it.t === 'listen' ? 'hide-say' : ''}">${opts.map(o => `<div class="opt-row"><button class="opt" data-o="${attr(o)}">${esc(o)}</button>${it.oNl ? `<button class="say mini" data-say="${attr(o)}" aria-label="Abspielen">${ICON.play}</button>` : ''}</div>`).join('')}</div>
      ${S.inv.hint > 0 && opts.length >= 3 ? `<button class="btn ghost hintbtn" id="hint">${ICON.gem} Hinweis-Kristall (${S.inv.hint})</button>` : ''}`;
  } else if (it.t === 'order') {
    const toks = it.nl.replace(/([.,!?])/g, ' $1').split(/\s+/).filter(t => t && !/^[.,!?]$/.test(t));
    s.order = { target: toks, chosen: [] };
    body = `${qHtml}<p class="de-big">${esc(it.de)}</p>
      <div class="order-line" id="line" aria-live="polite"></div>
      <div class="tiles no-lupe" id="tiles">${shuffle(toks.map((t, i) => ({ t, i }))).map(o => `<button class="tile" data-i="${o.i}">${esc(o.t)}</button>`).join('')}</div>
      <button class="btn primary" id="check" disabled>Prüfen</button>`;
  } else if (it.t === 'speak') {
    const mic = listen.available();
    body = `${qHtml}${nlBlock(it.nl)}<p class="de-hint">${esc(it.de || '')}</p>
      <div class="speak-box">${mic ? `<button class="btn primary big" id="mic">${ICON.mic} Jetzt sprechen</button><p class="muted tiny">Erst anhören, dann aufs Mikrofon tippen und deutlich nachsprechen.</p>` : `<p class="muted">Hör gut zu und sprich laut mit.</p><div class="row"><button class="btn primary" id="self-ok">${ICON.check} Angehört – weiter</button><button class="btn" id="self-again">${ICON.slow} Langsam anhören</button></div>`}
      <div id="heard"></div></div>
      <button class="btn ghost" id="skip">Überspringen</button>`;
  }
  view.innerHTML = `${sessHeader(s)}<article class="card qcard t-${it.t}">${body}<div id="fb"></div></article>`;
  $('#quit').onclick = () => {
    const m = modal(`<h2>Übung abbrechen?</h2><p>Deine Punkte bleiben gespeichert, aber die Übung zählt nicht als abgeschlossen.</p><div class="row"><button class="btn primary" data-close>Weiter üben</button><button class="btn" id="really">Abbrechen</button></div>`);
    $('#really', m.el).onclick = () => { m.close(); current = null; location.hash = s.lessonId ? '#/lektion/' + s.lessonId : '#/karte'; };
  };
  if (autoplay && (it.t === 'listen' || it.t === 'speak' || (it.t === 'mc' && it.nl))) setTimeout(() => speech.say(it.nl), 250);

  const answer = (ok, given, btn) => {
    s.answered++;
    const first = !s.items[s.i]._tried;
    it._tried = true;
    if (ok) { s.ok++; if (first) s.firstTry++; }
    s.results.push({ it, ok, given });
    const dmg = s.mode === 'boss' ? 15 : 10;
    let dead = false;
    if (ok) {
      G.correct({ base: 10, anchor: btn, key: it.key });
      if (s.mode === 'boss') { const hit = G.dragonHit(); s.dragonHp = Math.max(0, s.dragonHp - hit); if (hit > 1) floatText('Kritisch! ×2', 'boost', $('.boss-ava')); fx('hit'); const d = $('.boss-ava'); if (d) { d.classList.add('hit'); } $('.bar.dragon i') && ($('.bar.dragon i').style.width = `${100 * s.dragonHp / s.dragonMax}%`); }
    } else dead = G.wrong({ dmg, anchor: btn, key: it.key });
    showFeedback(s, it, ok, dead);
  };

  // Auswahl
  $$('.opt').forEach(b => b.onclick = () => {
    if (b.closest('.opts').classList.contains('done')) return;
    const ok = b.dataset.o === it.a;
    $('.opts').classList.add('done', 'show-say');
    $$('.opt').forEach(x => { if (x.dataset.o === it.a) x.classList.add('right'); });
    if (!ok) b.classList.add('wrong');
    if (it.t === 'gap') { const bl = $('.blank'); if (bl) { bl.textContent = it.a; bl.classList.add(ok ? 'right' : 'wrong'); } }
    const hb = $('#hint'); if (hb) hb.remove();
    answer(ok, b.dataset.o, b);
  });
  const hb = $('#hint');
  if (hb) hb.onclick = () => {
    S.inv.hint--; save();
    const wrongs = shuffle($$('.opt').filter(x => x.dataset.o !== it.a)).slice(0, 2);
    wrongs.forEach(x => { x.disabled = true; x.classList.add('struck'); });
    hb.remove();
  };

  // Satzbau
  if (it.t === 'order') {
    const line = $('#line'), tiles = $('#tiles'), chk = $('#check');
    const sync = () => {
      line.innerHTML = s.order.chosen.map((i, n) => `<button class="tile in" data-n="${n}">${esc(s.order.target[i])}</button>`).join('') || '<span class="muted">Tippe die Wörter in der richtigen Reihenfolge an …</span>';
      $$('.tile', tiles).forEach(t => t.classList.toggle('used', s.order.chosen.includes(+t.dataset.i)));
      chk.disabled = s.order.chosen.length !== s.order.target.length;
    };
    tiles.onclick = e => { const t = e.target.closest('.tile'); if (!t || t.classList.contains('used') || line.classList.contains('done')) return; s.order.chosen.push(+t.dataset.i); sync(); };
    line.onclick = e => { const t = e.target.closest('.tile'); if (!t || line.classList.contains('done')) return; s.order.chosen.splice(+t.dataset.n, 1); sync(); };
    sync();
    chk.onclick = () => {
      const given = s.order.chosen.map(i => s.order.target[i]);
      const norm = a => a.join(' ').toLowerCase();
      const ok = norm(given) === norm(s.order.target);
      line.classList.add('done', ok ? 'right' : 'wrong');
      chk.remove();
      answer(ok, given.join(' '), line);
    };
  }

  // Sprechen
  if (it.t === 'speak') {
    const done = (ok, msg) => {
      $('#heard').innerHTML = msg;
      $$('#mic, #self-ok, #self-again, #skip').forEach(b => b && b.remove());
      if (ok === null) { s.results.push({ it, ok: true, given: '', practice: true }); G.bonus(5, 'Nachgesprochen'); showFeedback(s, it, true, false, true); return; }
      answer(ok, '', $('#heard'));
    };
    const mic = $('#mic');
    if (mic) mic.onclick = async () => {
      mic.disabled = true; mic.classList.add('rec'); mic.innerHTML = `${ICON.mic} Ich höre zu …`;
      speech.stop();
      try {
        const alts = await listen.once('nl-NL');
        const best = alts.reduce((m, a) => Math.max(m, similarity(it.nl, a)), 0);
        const heard = alts[0] || '';
        const ok = best >= 0.72;
        const pct = Math.round(best * 100);
        if (!heard) { mic.disabled = false; mic.classList.remove('rec'); mic.innerHTML = `${ICON.mic} Nochmal sprechen`; $('#heard').innerHTML = '<p class="muted">Nichts gehört – nochmal versuchen.</p>'; return; }
        done(ok, `<p>Gehört: <b>${esc(heard)}</b> · Übereinstimmung ${pct}%</p>`);
      } catch (err) {
        $('#heard').innerHTML = `<div class="notice warn"><b>Mikrofon-Prüfung nicht möglich (${esc(err.message)}).</b> ${esc(micReason(err.message))} ${MIC_TIP}</div><p>Sprich den Satz trotzdem laut nach und bewerte dich selbst:</p><div class="row"><button class="btn primary" id="self-ok2">${ICON.check} Klang gut</button><button class="btn" id="self-again2">Nochmal anhören</button></div>`;
        $('#self-again2').onclick = () => speech.say(it.nl, { rate: 0.7 });
        mic.remove();
        $('#self-ok2').onclick = () => done(null, '');
      }
    };
    const so = $('#self-ok'); if (so) so.onclick = () => done(null, '');
    const sa = $('#self-again'); if (sa) sa.onclick = () => speech.say(it.nl, { rate: 0.7 });
    $('#skip').onclick = () => { s.i++; renderItem(s); };
  }
}

function showFeedback(s, it, ok, dead, practice = false) {
  const sentence = it.t === 'gap' ? it.nl.replace('___', it.a) : it.t === 'order' ? it.nl : it.t === 'speak' ? it.nl : null;
  const right = it.t === 'order' ? '' : it.a;
  const rightNl = it.oNl || it.t === 'listen';
  $('#fb').innerHTML = `
    <div class="fb ${ok ? 'ok' : 'bad'}">
      <p class="fb-t">${practice ? 'Gut geübt!' : ok ? 'Richtig!' : 'Leider falsch.'}</p>
      ${!ok && right ? `<p>Richtig ist: ${rightNl ? chip(right) : `<b>${esc(right)}</b>`}</p>` : ''}
      ${sentence ? nlBlock(sentence, { cls: 'sm' }) : ''}
      ${it.t === 'mc' && it.nl && !rightNl ? `<p>${chip(it.nl)} = <b>${esc(it.a)}</b></p>` : ''}
      ${it.t === 'listen' ? `<p class="muted">Gehört hast du: ${chip(it.nl)} – tippe darauf für die Lese-Lupe.</p>` : ''}
      ${it.why ? `<p class="why">${md(it.why)}</p>` : ''}
      ${it.de && it.t !== 'order' && it.t !== 'gap' && it.t !== 'speak' ? `<p class="muted">${esc(it.de)}</p>` : ''}
      <button class="btn primary big" id="next">${dead ? 'Notlandung …' : 'Weiter'}</button>
    </div>`;
  if (!ok && sentence) setTimeout(() => speech.say(sentence), 300);
  if (ok && (it.t === 'gap' || it.t === 'order')) setTimeout(() => speech.say(sentence), 200);
  const next = $('#next');
  next.focus({ preventScroll: true });
  next.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  next.onclick = () => {
    if (dead) return emergency(() => { s.i++; renderItem(s); });
    s.i++; renderItem(s);
  };
}

// HP auf 0: Notlandung – der Fortschritt bleibt komplett erhalten, die Übung geht weiter.
function emergency(cont) {
  const r = G.emergencyHeal();
  modal(`<div class="center">${avatarSVG(S.inv.eq, { size: 110, mood: 'hurt' })}
    <h2>Notlandung!</h2>
    <p>Deine HP sind auf 0 gefallen. ${r.capsule ? `Deine <b>Rettungskapsel</b> hat dich vollständig geheilt (HP ${S.hp}/${S.maxHp}) – ohne Kosten.` : `Das Raumschiff wurde repariert: HP ${S.hp}/${S.maxHp}${r.lost ? `, Reparaturkosten ${r.lost} Sternenstaub` : ''}.`}</p>
    <p><b>Dein Fortschritt bleibt erhalten:</b> Level, Erfahrung, Lektionen, Karteikarten, Antworten dieser Übung und alles Gekaufte.</p>
    <p class="muted">Tipp: Rüstungsteile und Rettungskapseln aus dem Shop schützen dich. Jede richtige Antwort heilt +2 HP.</p>
    <button class="btn primary" data-close>Weiterfliegen</button></div>`, { onClose: () => { renderHud(); if (cont) cont(); } });
}

function finishSession(s) {
  const graded = s.results.filter(r => !r.practice);
  const pct = graded.length ? Math.round(100 * graded.filter(r => r.ok).length / graded.length) : 100;
  const earned = S.earned - s.earned0;
  let title = 'Übung abgeschlossen', extra = '';
  if (s.mode === 'train' && s.lessonId) {
    const st = lessonState(s.lessonId);
    const firstTime = !st.trainDone;
    st.trainDone = true; st.train = Math.max(st.train, pct);
    if (pct >= 80) G.bonus(30, 'Training ≥ 80 %');
    if (firstTime) fragmentToast(s.lessonId);
  }
  if (s.mode === 'exam' && s.lessonId) {
    const st = lessonState(s.lessonId);
    st.exam = Math.max(st.exam, pct);
    if (pct >= 75) {
      const firstPass = !st.passed;
      st.passed = true;
      title = 'Prüfung bestanden!';
      if (firstPass) {
        G.bonus(100, 'Prüfung bestanden');
        S.armor = Math.min(G.armorCap(), S.armor + 10);
        toast(`${ICON.shield} +10 Rüstung für die bestandene Prüfung`, 'armor');
        extra = summaryCard(s.lessonId, true);
      }
    } else { title = 'Prüfung nicht bestanden'; extra = `<p class="notice">Du brauchst 75 %. Wiederhole die Lernstation oder nutze die Fehler-Wiederholung – dann nochmal!</p>`; }
  }
  if (s.mode === 'boss') {
    if (s.dragonHp <= 0) {
      const first = !S.bosses[s.level];
      S.bosses[s.level] = true;
      title = `${DRAGONS[s.level].name} besiegt!`;
      if (first) {
        G.bonus(300, 'Drache besiegt');
        S.armor = Math.min(G.armorCap(), S.armor + 25); S.inv.hint++; S.inv.boost++;
        toast(`${ICON.gem} +25 Rüstung, +1 Hinweis-Kristall, +1 Booster-Zünder`, 'armor');
      }
      extra = levelCard(s.level);
    } else { title = 'Der Drache ist entkommen …'; extra = `<p class="notice">Du musst ihn ${s.dragonMax}-mal treffen. Trainiere die Planeten dieses Sektors und versuche es erneut.</p>`; }
  }
  save(); renderHud();
  const mistakes = s.results.filter(r => !r.ok);
  view.innerHTML = `
    <article class="card result">
      <p class="eyebrow">${esc(s.title)}</p>
      <h1>${esc(title)}</h1>
      <div class="big-stats"><div><b>${pct}%</b><span>richtig</span></div><div><b>+${earned}</b><span>Sternenstaub</span></div><div><b>${S.best}</b><span>Bestserie</span></div></div>
      ${extra}
      ${mistakes.length ? `<h2>Das solltest du dir merken</h2><ul class="mistakes">${mistakes.map(r => `<li>${r.it.t === 'order' || r.it.t === 'gap' || r.it.oNl || r.it.t === 'listen' ? chip(r.it.t === 'order' ? r.it.nl : r.it.t === 'gap' ? r.it.nl.replace('___', r.it.a) : r.it.a) : `${r.it.nl ? chip(r.it.nl) + ' = ' : ''}<b>${esc(r.it.a)}</b>`}${r.it.why ? `<p class="muted">${md(r.it.why)}</p>` : ''}</li>`).join('')}</ul><p class="muted tiny">Diese Aufgaben landen in deiner Fehler-Wiederholung.</p>` : '<p class="muted">Keine Fehler – stark!</p>'}
      <div class="row">${s.lessonId ? `<button class="btn primary" data-go="#/lektion/${s.lessonId}">Zum Planeten</button>` : ''}${nextSectorBtn(s)}<button class="btn ${s.lessonId || nextSectorBtn(s) ? '' : 'primary'}" data-go="#/karte/${s.level || LESSON[s.lessonId]?.level || S.tab}">Zur Karte</button></div>
    </article>`;
  current = null;
}

function summaryCard(id, fresh = false) {
  const L = LESSON[id];
  return `<section class="frag reveal ${fresh ? 'fresh' : ''}"><div class="frag-head"><p class="eyebrow">Sternkarte entdeckt · ${esc(L.planet)}</p></div>
    <h2>Die wichtigsten Konzepte</h2><ul class="summary">${L.summary.map(s => `<li>${md(s)}</li>`).join('')}</ul></section>`;
}
// Nach dem Drachen: direkt in den nächsten Sektor
function nextLevel(levelId) {
  const i = LEVELS.findIndex(l => l.id === levelId);
  const n = LEVELS[i + 1];
  return n && !n.workshop && G.levelUnlocked(n.id) ? n : null;
}
function nextSectorBtn(s) {
  if (s.mode !== 'boss' || !S.bosses[s.level]) return '';
  const n = nextLevel(s.level);
  return n ? `<button class="btn primary" data-go="#/karte/${n.id}">${ICON.plane} Weiter zu Sektor ${n.id}</button>` : '';
}

function levelCard(levelId) {
  const lv = LEVEL[levelId];
  return `<section class="frag reveal fresh"><p class="eyebrow">${esc(lv.overview.title)}</p><h2>Sektor ${levelId} kartiert</h2>
    <ul class="summary">${lv.overview.points.map(p => `<li>${md(p)}</li>`).join('')}</ul></section>`;
}

function bossIntro(levelId) {
  const lv = LEVEL[levelId];
  const m = modal(`<div class="center">${dragonSVG(levelId, { size: 170 })}
    <p class="eyebrow">Drachenprüfung · ${levelId}</p><h2>${esc(DRAGONS[levelId].name)}</h2>
    <p>Fragen aus allen Planeten von ${esc(lv.name)}. Triff den Drachen <b>10-mal</b> mit richtigen Antworten. Jeder Fehler kostet dich <b>15 HP</b>.</p>
    <p class="muted">Deine HP: ${S.hp}/${S.maxHp} · Rüstung ${S.armor}</p>
    <div class="row"><button class="btn primary" id="fight">Angreifen!</button><button class="btn" data-close>Später</button></div></div>`);
  $('#fight', m.el).onclick = () => { m.close(); startSession({ title: 'Drachenprüfung · ' + DRAGONS[levelId].name, items: G.bossItems(levelId), mode: 'boss', level: levelId }); };
}

// ---------- Quest ----------
function questView(id) {
  const L = LESSON[id];
  if (!L) { location.hash = '#/karte'; return; }
  const Q = L.quest;
  let gapN = 0;
  const gaps = [];
  const paras = Q.text.map((p, pi) => {
    const html = p.split(/(\{\{.+?\}\})/).map(part => {
      const m = part.match(/^\{\{(.+)\}\}$/);
      if (!m) return words(part);
      const opts = m[1].split('|');
      const gi = gapN++;
      gaps.push({ a: opts[0], tried: 0, solved: false, p: pi });
      return `<span class="qgap" data-g="${gi}"><span class="qopts no-lupe">${shuffle(opts).map(o => `<button class="qopt" data-o="${attr(o)}">${esc(o)}</button>`).join('')}</span></span>`;
    }).join('');
    return `<p class="qpara" data-p="${pi}"><button class="say" data-qp="${pi}" aria-label="Absatz abspielen">${ICON.play}</button><span>${html}</span></p>`;
  }).join('');
  view.innerHTML = `
    <button class="btn ghost back" data-go="#/lektion/${id}">${ICON.back} ${esc(L.planet)}</button>
    <header class="lv-head"><p class="eyebrow">Quest · ${LEVEL[L.level].short || L.level}</p><h1>${esc(Q.title)}</h1><p class="lead">${esc(Q.intro)}</p>
    <p class="muted tiny">Richtig: +15 · Falsch: −5 Sternenstaub und −5 HP. Absätze mit ${ICON.play} anhören (Lücken werden übersprungen, bis du sie gelöst hast). Jedes Wort antippen = Lese-Lupe.</p></header>
    <article class="card quest">${paras}</article>
    <div id="quest-end"></div>`;
  const paraText = pi => {
    const el = $(`.qpara[data-p="${pi}"] > span`);
    let t = '';
    el.childNodes.forEach(n => { if (n.nodeType === 3) t += n.textContent; else if (n.classList.contains('w')) t += n.textContent; else if (n.classList.contains('qgap')) t += n.classList.contains('solved') ? n.textContent : ' … '; else t += n.textContent; });
    return t.replace(/\s+/g, ' ').trim();
  };
  $$('[data-qp]').forEach(b => b.onclick = e => { e.stopPropagation(); playBtn(b, paraText(+b.dataset.qp)); });
  view.querySelector('.quest').addEventListener('click', e => {
    const b = e.target.closest('.qopt');
    if (!b) return;
    const gEl = b.closest('.qgap');
    const g = gaps[+gEl.dataset.g];
    if (g.solved || b.disabled) return;
    if (b.dataset.o === g.a) {
      g.solved = true;
      gEl.classList.add('solved', g.tried ? 'late' : 'first');
      gEl.innerHTML = words(g.a);
      G.correct({ base: 15, anchor: gEl });
      speech.say(g.a);
      if (gaps.every(x => x.solved)) questDone(id, gaps);
    } else {
      g.tried++;
      b.disabled = true; b.classList.add('wrong');
      const dead = G.wrong({ dmg: 5, penalty: 5, anchor: b });
      if (dead) emergency();
    }
  });
}

function questDone(id, gaps) {
  const L = LESSON[id];
  const st = lessonState(id);
  const pct = Math.round(100 * gaps.filter(g => !g.tried).length / gaps.length);
  const first = !st.questDone;
  st.questDone = true; st.quest = Math.max(st.quest, pct);
  if (pct === 100) G.bonus(40, 'Quest ohne Fehler');
  if (first) fragmentToast(id);
  save();
  const full = L.quest.text.map(p => p.replace(/\{\{(.+?)\}\}/g, (_, m) => m.split('|')[0])).join(' ');
  $('#quest-end').innerHTML = `<article class="card result">
    <p class="eyebrow">Quest erfüllt</p><h2>${pct}% beim ersten Versuch</h2>
    ${nlBlock(full, { cls: 'sm' })}
    <details open><summary>Übersetzung</summary><p>${esc(L.quest.de)}</p></details>
    <div class="row"><button class="btn primary" data-go="#/lektion/${id}">Zum Planeten</button><button class="btn" id="redo">Quest wiederholen</button></div></article>`;
  $('#redo').onclick = () => questView(id);
  $('#quest-end').scrollIntoView({ behavior: 'smooth' });
}

// ---------- Sternatlas ----------
function atlasView() {
  view.innerHTML = `
    <header class="lv-head"><p class="eyebrow">Sternatlas</p><h1>Deine entdeckten Karten</h1>
    ${(() => { const all = LEVELS.filter(l => !l.workshop).map(levelProgress).reduce((a, p) => ({ d: a.d + p.done, m: a.m + p.max }), { d: 0, m: 0 }); const pct = Math.round(100 * all.d / all.m); return `<div class="pbar"><div class="pbar-top"><span>Gesamte Reise</span><b>${pct} %</b></div><div class="pbar-track" role="progressbar" aria-valuenow="${pct}"><i style="width:${pct}%"></i></div></div>`; })()}
    <p class="muted">Jede abgeschlossene Station deckt ein Stück der Zusammenfassung auf. Bestandene Prüfungen zeigen die ganze Sternkarte, besiegte Drachen die Übersicht des Sektors. Perfekt zum Wiederholen im Flugzeug.</p></header>
    ${LEVELS.map(lv => {
      const unlocked = G.levelUnlocked(lv.id);
      return `<section class="atlas-lv ${unlocked ? '' : 'locked'}">
        <h2><span class="lvdot" style="background:${lv.hue}"></span>${lv.id} · ${esc(lv.name)}</h2>
        ${(() => { const pr = levelProgress(lv); return `<div class="pbar mini"><div class="pbar-track" role="progressbar" aria-valuenow="${pr.pct}"><i style="width:${pr.pct}%;background:${lv.hue}"></i></div><p class="pbar-sub">${pr.pct} % · ${pr.planets}/${pr.total} Planeten${S.bosses[lv.id] ? ' · Drache besiegt' : ''}</p></div>`; })()}
        ${S.bosses[lv.id] || (lv.workshop && lv.lessons.every(l => lessonState(l.id).passed)) ? `<div class="frag reveal"><p class="eyebrow">${esc(lv.overview.title)}</p><ul class="summary">${lv.overview.points.map(p => `<li>${md(p)}</li>`).join('')}</ul></div>` : `<p class="muted tiny">${ICON.lock} ${lv.workshop ? 'Übersicht, sobald alle Werkstatt-Planeten bestanden sind.' : `Sektor-Übersicht nach dem Sieg über ${esc(DRAGONS[lv.id].name)}.`}</p>`}
        ${lv.lessons.map(L => {
          const rev = G.revealedCount(L.id);
          if (!rev) return `<details class="atlas-l dim"><summary>${esc(L.planet)} · ${esc(L.title)} <span class="tag">0/${L.summary.length}</span></summary><p class="muted">Noch unentdeckt.</p></details>`;
          return `<details class="atlas-l"><summary>${esc(L.planet)} · ${esc(L.title)} <span class="tag ${rev === L.summary.length ? 'ok' : ''}">${rev}/${L.summary.length}</span></summary><ul class="summary">${L.summary.map((s, i) => i < rev ? `<li>${md(s)}</li>` : '<li class="hidden">???</li>').join('')}</ul></details>`;
        }).join('')}
      </section>`;
    }).join('')}`;
}

// ---------- Überlebens-Kit ----------
function kitView() {
  view.innerHTML = `
    <header class="lv-head"><p class="eyebrow">Überlebens-Kit</p><h1>Sätze für den Besuch</h1>
    <p class="muted">Immer verfügbar. ${ICON.play} normal, ${ICON.slow} langsam, Wort antippen = Lese-Lupe.</p></header>
    ${kitTabs('')}
    ${missionCard()}
    <input class="search" id="kit-q" type="search" placeholder="Suchen (deutsch oder niederländisch) …" aria-label="Sätze durchsuchen">
    <div class="kit-chips" role="tablist"><button class="chip-btn on" data-cat="">Alle</button>${PHRASES.map((k, i) => `<button class="chip-btn" data-cat="${i}">${esc(k.cat)}</button>`).join('')}</div>
    <div id="kit">${PHRASES.map((c, i) => `<section class="kit-cat" data-cat="${i}"><h2>${esc(c.cat)}</h2>${c.items.map(([nl, de]) => `
      <div class="kit-row" data-s="${attr((nl + ' ' + de).toLowerCase())}">${nlBlock(nl, { cls: 'sm' })}<p class="de">${esc(de)}</p></div>`).join('')}</section>`).join('')}</div>`;
  let cat = '';
  const filter = () => {
    const q = $('#kit-q').value.toLowerCase().trim();
    $$('.kit-row').forEach(r => r.hidden = q && !r.dataset.s.includes(q));
    $$('.kit-cat').forEach(c => c.hidden = (cat !== '' && c.dataset.cat !== cat) || !$$('.kit-row', c).some(r => !r.hidden));
  };
  $('#kit-q').oninput = filter;
  $$('.kit-chips .chip-btn').forEach(b => b.onclick = () => { cat = b.dataset.cat; $$('.kit-chips .chip-btn').forEach(x => x.classList.toggle('on', x === b)); filter(); });
}

// ---------- Shop ----------
const SHOP_TABS = [['look', 'Aussehen'], ['weapon', 'Waffen'], ['armor', 'Rüstung'], ['gear', 'Vorräte']];
function shopItemCount() { return Object.keys(FUR).length + Object.values(SHOP).reduce((n, c) => n + Object.keys(c.items).length, 0); }
function shopView(tab = 'look') {
  if (!SHOP_TABS.some(([t]) => t === tab)) tab = 'look';
  const eq = S.inv.eq;
  const owned = (slot, id, it) => it.price === 0 || S.inv.owned.includes(`${slot}:${id}`);
  const st = G.stats();
  const badge = it => [it.def ? `${ICON.shield} +${it.def}` : '', it.crit ? `Krit ${it.crit} %` : '', it.pts ? `+${it.pts} ${ICON.coin}` : ''].filter(Boolean).join(' · ');
  const preview = (slot, id) => {
    const e = { ...eq, [slot]: id };
    const ex = slot !== 'fur' && SHOP[slot].excludes; if (ex) e[ex] = null;
    return avatarSVG(e, { size: 74 });
  };
  const item = (slot, id, it) => {
    const has = owned(slot, id, it), on = (eq[slot] || (slot === 'weapon' ? 'lance' : null)) === id;
    const must = slot === 'fur' || SHOP[slot]?.must;
    const b = badge(it);
    return `<div class="shop-item ${on ? 'on' : ''}">
      <div class="prev">${preview(slot, id)}</div>
      <b>${esc(it.name)}</b>${b ? `<span class="stat-badge">${b}</span>` : ''}
      ${has ? `<button class="btn sm ${on ? '' : 'primary'}" data-eq="${slot}|${id}" ${on && must ? 'disabled' : ''}>${on ? (must ? 'Ausgerüstet' : 'Ablegen') : 'Anlegen'}</button>`
        : `<button class="btn sm" data-buy="${slot}|${id}" ${S.points < it.price ? 'disabled' : ''}>${ICON.coin} ${it.price}</button>`}
    </div>`;
  };
  const section = slot => { const cat = SHOP[slot];
    const n = Object.entries(cat.items).filter(([id, it]) => owned(slot, id, it)).length;
    return `<section><h2>${esc(cat.label)} <span class="muted tiny">${n}/${Object.keys(cat.items).length} im Besitz</span></h2>
      ${cat.excludes ? `<p class="muted tiny">${slot === 'helm' ? 'Ein Helm ersetzt den Hut.' : 'Ein Hut ersetzt den Helm.'}</p>` : ''}
      <div class="shop-grid">${Object.entries(cat.items).map(([id, it]) => item(slot, id, it)).join('')}</div></section>`; };
  const slotsOf = kind => Object.keys(SHOP).filter(k => SHOP[k].kind === kind);
  const stock = { hint: S.inv.hint, hint3: S.inv.hint, boost: S.inv.boost, boost3: S.inv.boost, revive: S.inv.revive || 0 };
  const body = {
    look: `<section><h2>Fell</h2><div class="shop-grid">${Object.entries(FUR).map(([id, f]) => item('fur', id, f)).join('')}</div></section>${slotsOf('look').map(section).join('')}`,
    weapon: `<p class="notice info">Waffen wirken im Kampf: <b>Krit-Chance</b> = Chance auf doppelten Treffer gegen den Drachen, <b>+${ICON.coin}</b> = mehr Sternenstaub pro richtiger Antwort.</p>${section('weapon')}`,
    armor: `<p class="notice info">Jedes Rüstungsteil erhöht deine <b>maximale Rüstung</b>, solange es angelegt ist. Rüstung fängt Schaden ab, bevor HP verloren gehen. Beim Kauf wird die neue Rüstung sofort aufgeladen.</p>${slotsOf('armor').map(section).join('')}`,
    gear: `<div class="gear-list">${Object.entries(GEAR).map(([id, g]) => `
      <div class="gear"><div><b>${esc(g.name)}</b><p class="muted">${esc(g.desc)}${id in stock ? ` · Vorrat: ${stock[id]}` : ''}</p></div>
      <button class="btn" data-gear="${id}" ${S.points < g.price ? 'disabled' : ''}>${ICON.coin} ${g.price}</button></div>`).join('')}
      ${S.inv.boost > 0 ? `<div class="gear use"><div><b>Booster-Zünder benutzen</b><p class="muted">15 s doppelte Punkte, jetzt sofort (Vorrat ${S.inv.boost})</p></div><button class="btn primary" id="use-boost">${ICON.bolt} Zünden</button></div>` : ''}</div>`
  }[tab];
  view.innerHTML = `
    <header class="lv-head shop-head"><div>${avatarSVG(eq, { size: 120 })}</div><div><p class="eyebrow">Raumhafen-Shop · ${shopItemCount() + Object.keys(GEAR).length} Angebote</p><h1>${ICON.coin} ${S.points}</h1>
      <div class="stat-panel">
        <span>${ICON.heart} HP <b>${S.hp}/${S.maxHp}</b></span>
        <span>${ICON.shield} Rüstung <b>${S.armor}/${G.armorCap()}</b>${st.def ? ` <small>(+${st.def} durch Teile)</small>` : ''}</span>
        <span>Krit <b>${st.crit} %</b></span>
        <span>${ICON.coin} pro Antwort <b>+${10 + st.pts}</b></span>
        <span>Rettungskapseln <b>${S.inv.revive || 0}</b></span>
      </div></div></header>
    <div class="tabs">${SHOP_TABS.map(([t, l]) => `<button class="tab ${tab === t ? 'on' : ''}" data-go="#/shop/${t}">${l}</button>`).join('')}</div>
    ${body}`;
  const done = msg => { if (msg) { fx('coin'); toast(msg, 'coin'); } save(); renderHud(); const y = scrollY; shopView(tab); scrollTo(0, y); };
  const wear = (slot, id) => {
    S.inv.eq[slot] = id;
    const ex = slot !== 'fur' && SHOP[slot].excludes; if (ex) S.inv.eq[ex] = null;
    G.clampArmor();
  };
  view.onclick = e => {
    const buy = e.target.closest('[data-buy]'), eqb = e.target.closest('[data-eq]'), gb = e.target.closest('[data-gear]');
    if (buy) {
      const [slot, id] = buy.dataset.buy.split('|');
      const it = slot === 'fur' ? FUR[id] : SHOP[slot].items[id];
      if (S.points < it.price || S.inv.owned.includes(`${slot}:${id}`)) return;
      S.points -= it.price; S.inv.owned.push(`${slot}:${id}`); wear(slot, id);
      if (it.def) S.armor = Math.min(G.armorCap(), S.armor + it.def);
      done(`Gekauft und angelegt: ${esc(it.name)}`);
    } else if (eqb) {
      const [slot, id] = eqb.dataset.eq.split('|');
      const must = slot === 'fur' || SHOP[slot].must;
      if (S.inv.eq[slot] === id) { if (!must) { S.inv.eq[slot] = null; G.clampArmor(); } }
      else wear(slot, id);
      done();
    } else if (gb) {
      const id = gb.dataset.gear, g = GEAR[id];
      if (S.points < g.price) return;
      const cap = G.armorCap();
      const full = { shieldcell: S.armor >= cap, armor20: S.armor >= cap, armor50: S.armor >= cap, medkit: S.hp >= S.maxHp, repair: S.hp >= S.maxHp, fullrepair: S.hp >= S.maxHp }[id];
      if (full) { toast('Schon voll – spar dir den Sternenstaub!'); return; }
      S.points -= g.price;
      const addArmor = n => { S.armor = Math.min(G.armorCap(), S.armor + n); };
      const addHp = n => { S.hp = Math.min(S.maxHp, S.hp + n); };
      ({
        shieldcell: () => addArmor(10), armor20: () => addArmor(20), armor50: () => addArmor(50),
        medkit: () => addHp(25), repair: () => addHp(50), fullrepair: () => { S.hp = S.maxHp; },
        revive: () => { S.inv.revive = (S.inv.revive || 0) + 1; },
        hint: () => { S.inv.hint++; }, hint3: () => { S.inv.hint += 3; },
        boost: () => { S.inv.boost++; }, boost3: () => { S.inv.boost += 3; },
        maxhp: () => { S.maxHp += 10; S.hp += 10; }, maxarmor: () => { S.maxArmor += 25; },
        xpchip: () => G.addXp(50)
      })[id]?.();
      done(`${esc(g.name)} gekauft`);
    } else if (e.target.closest('#use-boost')) {
      S.inv.boost--; save(); G.startBoost(true); shopView(tab);
    }
  };
}

// ---------- Profil & Einstellungen ----------
function katerView() {
  const vs = speech.voices();
  const h = Math.floor(S.seconds / 3600), mi = Math.floor(S.seconds / 60) % 60;
  const passed = LESSONS.filter(l => !l.extra && LEVELS.find(v => v.id === l.level && !v.bonus) && lessonState(l.id).passed).length;
  view.innerHTML = `
    <header class="lv-head shop-head"><div>${avatarSVG(S.inv.eq, { size: 130 })}</div><div><p class="eyebrow">Drachenjäger-Kater</p>
      <h1><input class="name" id="name" value="${attr(S.name)}" maxlength="24" aria-label="Name"></h1>
      <p class="muted">Level ${S.lvl} · ${S.correct} richtig · ${S.wrong} falsch · Bestserie ${S.best} · Lernzeit ${h} h ${mi} min · ${passed}/${CORE_COUNT} Kernlektionen</p></div></header>

    <article class="card"><p class="eyebrow">Aussprache</p><h2>Stimme</h2>
      <label class="field">Tonquelle
        <select id="source"><option value="auto" ${S.settings.source !== 'device' ? 'selected' : ''}>Eingebaute Aufnahmen (empfohlen – klingt auf jedem Gerät)</option><option value="device" ${S.settings.source === 'device' ? 'selected' : ''}>Stimme des Geräts</option></select></label>
      <p class="muted tiny">Alle Wörter und Sätze der App sind als Aufnahme eingebaut. Die Gerätestimme springt nur ein, wenn etwas nicht aufgenommen ist.</p>
      <div class="row"><button class="btn" id="dl-audio">${ICON.plane} Aufnahmen für den Flug speichern</button> <span class="muted tiny" id="dl-audio-st"></span></div>
      ${!speech.deviceSupported ? '<p class="notice warn">Dieser Browser hat keine eigene Sprachausgabe – die eingebauten Aufnahmen funktionieren trotzdem.</p>' : vs.length ? `
      <label class="field">Niederländische Stimme
        <select id="voice">${vs.map(v => `<option value="${attr(v.voiceURI)}" ${speech.voice() && speech.voice().voiceURI === v.voiceURI ? 'selected' : ''}>${esc(v.name)} (${esc(v.lang)})${v.localService ? ' · offline' : ' · nur online'}</option>`).join('')}</select></label>
      <p class="muted tiny">Gilt für die Gerätestimme. Für den Flug eine Stimme mit „offline“ wählen.</p>` : `<p class="muted tiny">Das Gerät hat keine niederländische Stimme – kein Problem, die eingebauten Aufnahmen übernehmen.</p>`}
      <label class="field">Sprechtempo: <b id="rate-v">${S.settings.rate.toFixed(2)}</b><input type="range" id="rate" min="0.5" max="1.2" step="0.05" value="${S.settings.rate}"></label>
      <button class="btn" data-say="Goedemorgen! Ik ben een drakenjager en ik leer Nederlands. Het is heel gezellig!">${ICON.play} Stimme testen</button>
      <details class="diag"><summary>Kein Ton? Diagnose</summary>${speechDiag()}
        <button class="btn" id="say-default">${ICON.play} Test mit Standardstimme des Geräts</button></details>
    </article>

    <article class="card"><p class="eyebrow">Spiel</p><h2>Einstellungen</h2>
      <label class="switch"><input type="checkbox" id="s-auto" ${S.settings.autoplay ? 'checked' : ''}> Niederländisch automatisch vorlesen</label>
      <label class="switch"><input type="checkbox" id="s-fx" ${S.settings.fx ? 'checked' : ''}> Sound-Effekte</label>
      <label class="switch"><input type="checkbox" id="s-buddy" ${S.settings.buddy !== false ? 'checked' : ''}> Begleiter-Kater mit Jetpack am Bildschirm</label>
      <p class="muted tiny">Den Begleiter kannst du mit Maus oder Finger überall hinziehen. <button class="btn ghost sm" id="buddy-home">Zurück in die Ecke</button></p>
      <label class="switch"><input type="checkbox" id="s-free" ${S.settings.free ? 'checked' : ''}> Freier Flug: alle Lektionen A1.0–B1 offen (B2/C1 bleiben bis zum B1-Drachen gesperrt)</label>
    </article>

    <article class="card" id="konto">${kontoCard()}</article>

    <article class="card"><p class="eyebrow">Spielstand</p><h2>Speichern & Umziehen</h2>
      <p class="muted">Dein Fortschritt wird nach jeder Antwort automatisch auf diesem Gerät gespeichert – auch offline. Mit Konto wandert er von selbst mit. Ohne Konto: Code bzw. Datei kopieren und auf dem anderen Gerät importieren.</p>
      <div class="row"><button class="btn primary" id="copy">Spielstand-Code kopieren</button><button class="btn" id="file">Als Datei sichern</button></div>
      <label class="field">Code oder Datei-Inhalt einfügen<textarea id="imp" rows="3" placeholder="DJ1.…"></textarea></label>
      <div class="row"><button class="btn" id="do-imp">Importieren</button><label class="btn">Datei wählen<input type="file" id="imp-file" accept=".json,application/json" hidden></label></div>
      <p class="muted tiny" id="sw-state"></p>
      <button class="btn ghost danger" id="reset">Alles zurücksetzen</button>
    </article>

    <article class="card"><p class="eyebrow">Spielregeln</p><h2>So funktioniert’s</h2>
      <ul class="rules">
        <li>${ICON.coin}<span>Richtig: <b>+10</b> Sternenstaub (Quest-Lücke +15) und gleich viele XP. Falsch: <b>−5</b>.</span></li>
        <li>${ICON.bolt}<span><b>3 richtige in Folge</b> zünden den Booster: 15 Sekunden doppelte Punkte und XP. Jede weitere 3er-Serie verlängert ihn.</span></li>
        <li>${ICON.heart}<span>Fehler kosten HP (10, beim Drachen 15). Richtige Antworten heilen +2. Bei 0 HP: Notlandung – HP wieder auf 50 % (höchstens 25 Sternenstaub Reparatur, mit Rettungskapsel gratis und voll). Level, Lektionen, Karten und Gekauftes bleiben immer erhalten, die Übung geht weiter.</span></li>
        <li>${ICON.shield}<span>Rüstung fängt Schaden ab, bevor HP verloren gehen. Du bekommst sie für 10er-Serien, Level-ups, bestandene Prüfungen, Drachensiege – oder im Shop.</span></li>
        <li>${ICON.map}<span>Jede Station deckt ein Kartenfragment auf. Bestandene Prüfung = ganze Sternkarte im Atlas.</span></li>
        <li>${ICON.flag}<span>Alle Planeten eines Sektors erobert → Drachenprüfung. Sieg schaltet den nächsten Sektor frei. B2 und C1 öffnen nach dem B1-Drachen.</span></li>
      </ul>
    </article>`;
  const mr = $('#mic-retry'); if (mr) mr.onclick = () => { listen.unblock(); katerView(); toast('Mikrofon wird bei der nächsten Sprechübung wieder angeboten.'); };
  bindKonto();
  katerBindDiag();
  $('#name').onchange = e => { S.name = e.target.value.trim() || 'Kater'; save(); };
  $('#source').onchange = e => { S.settings.source = e.target.value; speech.setPrefs({ source: e.target.value }); save(); speech.say('Hallo, ik ben je nieuwe stem.'); };
  const dl = $('#dl-audio'), dst = $('#dl-audio-st');
  if (dl) {
    cachedCount().then(n => { if (n && dst) dst.textContent = `${n} Aufnahmen offline gespeichert`; });
    dl.onclick = async () => {
      if (!navigator.onLine) { toast('Dafür brauchst du Internet.', 'warn'); return; }
      dl.disabled = true;
      const r = await cacheAll((d, t) => { dst.textContent = `${d}/${t} gespeichert …`; });
      dst.textContent = r.failed ? `${r.total - r.failed}/${r.total} gespeichert – bitte nochmal tippen` : `Alle ${r.total} Aufnahmen offline gespeichert ✓`;
      dl.disabled = false;
    };
  }
  const vsel = $('#voice');
  if (vsel) vsel.onchange = e => { S.settings.voiceURI = e.target.value; speech.setPrefs({ voiceURI: e.target.value }); save(); speech.say('Hallo, ik ben je nieuwe stem.'); };
  $('#rate').oninput = e => { S.settings.rate = +e.target.value; $('#rate-v').textContent = S.settings.rate.toFixed(2); speech.setPrefs({ rate: S.settings.rate }); save(); };
  $('#s-auto').onchange = e => { S.settings.autoplay = e.target.checked; save(); };
  $('#s-fx').onchange = e => { S.settings.fx = e.target.checked; save(); };
  $('#s-buddy').onchange = e => setBuddy(e.target.checked);
  $('#buddy-home').onclick = () => resetBuddyPos();
  $('#s-free').onchange = e => { S.settings.free = e.target.checked; save(); };
  $('#copy').onclick = async () => {
    const code = exportCode();
    try { await navigator.clipboard.writeText(code); toast('Code kopiert – füge ihn auf dem anderen Gerät ein.'); }
    catch (_) { $('#imp').value = code; $('#imp').select(); toast('Code steht im Feld – bitte manuell kopieren.'); }
  };
  $('#file').onclick = () => exportFile();
  const doImport = txt => {
    try { importCode(txt); speech.setPrefs({ voiceURI: S.settings.voiceURI, rate: S.settings.rate, source: S.settings.source || 'auto' }); toast('Spielstand importiert!'); renderHud(); katerView(); }
    catch (err) { toast('Import fehlgeschlagen: ' + esc(err.message), 'warn'); }
  };
  $('#do-imp').onclick = () => doImport($('#imp').value);
  $('#imp-file').onchange = e => { const f = e.target.files[0]; if (f) f.text().then(doImport); };
  $('#reset').onclick = () => {
    const m = modal(`<h2>Wirklich alles zurücksetzen?</h2><p>Level, Punkte, Fortschritt und gekaufte Sachen werden gelöscht. Tipp: vorher „Als Datei sichern“.</p><div class="row"><button class="btn" data-close>Abbrechen</button><button class="btn danger" id="yes">Zurücksetzen</button></div>`);
    $('#yes', m.el).onclick = () => { resetAll(); if (sync.user) forcePush(); m.close(); renderHud(); location.hash = '#/karte'; };
  };
  if ('serviceWorker' in navigator) navigator.serviceWorker.getRegistration().then(r => {
    const el = $('#sw-state'); if (el) el.textContent = r && r.active ? 'Offline-Modus aktiv: Die App funktioniert auch ohne Internet (Flugmodus).' : 'Offline-Modus wird beim ersten Laden eingerichtet …';
  });
}

// ---------- Diagnose Sprachausgabe ----------
function speechDiag() {
  const d = speech.diag();
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const tips = [];
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  if (ios && standalone && !d.lastOk) tips.push('Als Home-Bildschirm-App bleibt die Stimme auf manchen iOS-Versionen stumm. Öffne <b>fraustrohbach.de/drakenjager</b> testweise direkt in <b>Safari</b> – dein Spielstand ist mit Konto auch dort.');
  if (!speech.deviceSupported) tips.push('Dieser Browser hat keine Sprachausgabe. Nimm Safari (iPhone) oder Chrome (Android).');
  if (ios) tips.push('<b>iPhone/iPad:</b> Ist der <b>Stumm-Schalter</b> an der Seite aktiv (orange), bleibt die Sprachausgabe im Browser still – Schalter umlegen und Lautstärke hoch.');
  if (ios && !/Safari/.test(ua)) tips.push('In manchen Apps (z. B. Instagram-/Mail-Vorschau) fehlt die Sprachausgabe – Seite in Safari öffnen.');
  if (/Android/.test(ua)) tips.push('<b>Android:</b> Einstellungen → System → Sprachen → Text-in-Sprache: „Sprachdienst von Google“ wählen und dort <b>Niederländisch</b> herunterladen. Firefox auf Android spricht oft gar nicht – Chrome nehmen.');
  if (speech.deviceSupported && !d.dutch.length) tips.push(esc(voiceHelp()));
  if (d.lastError) tips.push(`Letzter Fehler der Sprachausgabe: <code>${esc(d.lastError)}</code>${d.lastError === 'not-allowed' ? ' – der Browser wollte ohne Fingertipp nicht sprechen. Einmal irgendwo tippen, dann ▶ drücken.' : ''}`);
  return `<ul class="diag-list">
    <li>Eingebaute Aufnahmen: <b>${d.clips.count ? d.clips.count + ' geladen' : 'noch nicht geladen'}</b>${d.clips.lastOk ? ' · zuletzt erfolgreich abgespielt ✓' : ''}${d.clips.lastError ? ` · Fehler: <code>${esc(d.clips.lastError)}</code>` : ''} · Tonquelle: <b>${d.source === 'device' ? 'Gerätestimme' : 'Aufnahmen'}</b></li>
    <li>Sprachausgabe des Geräts: <b>${speech.deviceSupported ? 'vorhanden' : 'fehlt'}</b> · Stimmen gesamt: <b>${d.all}</b></li>
    <li>Niederländisch: <b>${d.dutch.length ? esc(d.dutch.join(', ')) : 'keine'}</b></li>
    <li>Gewählt: <b>${esc(d.chosen || '– (Gerät entscheidet)')}</b>${d.lastOk ? ' · zuletzt erfolgreich gesprochen ✓' : ''}</li>
    <li>Audio: <b>${esc(audioState())}</b> · Modus: <b>${standalone ? 'App (Home-Bildschirm)' : 'Browser'}</b>${navigator.audioSession ? ` · Audio-Sitzung: <b>${esc(navigator.audioSession.type)}</b>` : ''}</li>
  </ul>
  <div class="row"><button class="btn" id="beep">Piepton testen</button></div>
  <p class="muted tiny">Hörst du den <b>Piepton</b> nicht, ist das Handy stumm (Stumm-Schalter / Lautstärke / Bluetooth-Kopfhörer). Hörst du den Piepton, aber keine Stimme, liegt es an der Sprachausgabe – siehe Hinweise.</p>${tips.map(t => `<p class="notice">${t}</p>`).join('')}`;
}
function katerBindDiag() {
  const bp = $('#beep'); if (bp) bp.onclick = () => fx('level', true);
  const sd = $('#say-default');
  if (sd) sd.onclick = async () => {
    await speech.say('Hallo! Kun je mij horen?', { voice: false, device: true });
    const d = $('.diag');
    if (d) { d.innerHTML = `<summary>Kein Ton? Diagnose</summary>${speechDiag()}<button class="btn" id="say-default">${ICON.play} Test mit Standardstimme des Geräts</button>`; katerBindDiag(); }
  };
}

// ---------- Konto ----------
function kontoCard() {
  const when = sync.lastSync ? new Date(sync.lastSync).toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short' }) : '–';
  const st = { offline: 'offline – wird abgeglichen, sobald du wieder online bist', loading: 'verbinde …', 'signed-out': 'nicht angemeldet', syncing: 'gleiche ab …', synced: 'synchron ✓', error: 'Fehler' }[sync.status] || sync.status;
  if (sync.user) return `<p class="eyebrow">Konto</p><h2>Mit Konto verbunden</h2>
    <p>Angemeldet als <b>${esc(sync.user.name)}</b>. Dein Fortschritt wird nach jeder Antwort ins Konto geschrieben und auf allen Geräten zusammengeführt.</p>
    <p class="muted tiny">Status: ${esc(st)}${sync.error ? ` – ${esc(sync.error)}` : ''} · zuletzt: ${esc(when)}</p>
    <div class="row"><button class="btn primary" id="k-sync">Jetzt synchronisieren</button><button class="btn ghost" id="k-out">Abmelden</button></div>`;
  return `<p class="eyebrow">Konto</p><h2>Fortschritt ans Konto binden</h2>
    <p class="muted">Melde dich mit deinem Konto von fraustrohbach.de an (Rufname oder E-Mail, 2FA wird unterstützt). Danach ist dein Spielstand auf Handy und Laptop derselbe – offline wird weiter lokal gespeichert und später abgeglichen.</p>
    ${sync.status === 'offline' ? '<p class="notice">Gerade offline – Anmeldung geht nur mit Internet.</p>' : ''}
    ${sync.error ? `<p class="notice warn">${esc(sync.error)}</p>` : ''}
    <form id="k-form" class="k-form">
      <label class="field">Rufname oder E-Mail<input id="k-id" autocomplete="username" required></label>
      <label class="field">Passwort<input id="k-pw" type="password" autocomplete="current-password" required></label>
      <div class="row"><button class="btn primary" type="submit" id="k-in">Anmelden</button><a class="btn ghost" href="../planer/" target="_blank" rel="noopener">Konto anlegen</a></div>
    </form>`;
}
function rerenderKonto() { const el = $('#konto'); if (el && !(sync.user === null && el.contains(document.activeElement) && $('#k-form', el))) { el.innerHTML = kontoCard(); bindKonto(); } }
function bindKonto() {
  const f = $('#k-form');
  if (f) f.onsubmit = async e => {
    e.preventDefault();
    const b = $('#k-in'); b.disabled = true; b.textContent = 'Melde an …';
    try { await signIn($('#k-id').value.trim(), $('#k-pw').value); toast('Angemeldet – Spielstand wird abgeglichen.'); }
    catch (err) {
      const msg = err.code === 'invalid' ? 'Rufname/E-Mail oder Passwort stimmt nicht.' : err.code === 'cancelled' ? 'Anmeldung abgebrochen.' : (err.message || 'Anmeldung fehlgeschlagen.');
      toast(esc(msg), 'warn'); b.disabled = false; b.textContent = 'Anmelden';
    }
  };
  const ks = $('#k-sync'); if (ks) ks.onclick = async () => { ks.disabled = true; await syncNow(); rerenderKonto(); toast(sync.status === 'synced' ? 'Synchronisiert.' : 'Abgleich fehlgeschlagen: ' + esc(sync.error), sync.status === 'synced' ? '' : 'warn'); };
  const ko = $('#k-out'); if (ko) ko.onclick = async () => { await signOut(); toast('Abgemeldet. Der Spielstand bleibt auf diesem Gerät.'); rerenderKonto(); };
}
onSaved(schedulePush);
let failShown = false;
speech.onFail(code => {
  if (failShown) return; failShown = true;
  toast(`Die Sprachausgabe startet nicht (${esc(code)}). <a href="#/kater">Diagnose öffnen</a>`, 'warn');
});
sync.onChange(rerenderKonto);
window.addEventListener('dj-sync-loaded', e => {
  renderHud();
  if (current) return; // laufende Übung nicht unterbrechen
  const page = (location.hash || '#/karte').split('/')[1];
  // Nur reine Übersichtsseiten neu zeichnen – nie mitten in Karte, Quest, Übung oder Spiel
  const [, , sub] = (location.hash || '#/karte').split('/');
  const safe = ['karte', 'atlas', 'shop', 'lektion', ''].includes(page) || (page === 'karten' && (!sub || sub === 'verben'));
  if (safe) route();
  if (!(e.detail && e.detail.quiet)) toast('Spielstand vom Konto geladen und zusammengeführt.');
});

// ---------- Start ----------
function intro() {
  if (S.seenIntro) return;
  modal(`<div class="center">${avatarSVG(S.inv.eq, { size: 120 })}
    <p class="eyebrow">Mission Nederland</p><h2>Willkommen, Drachenjäger-Kater!</h2>
    <p>In drei Tagen eroberst du die Sektoren <b>A1.0 → A1 → A2 → B1</b>. Jeder Planet ist eine Lektion mit Lernstation, Training, Quest und Prüfung. Am Ende jedes Sektors wartet ein Drache.</p>
    <p>Alles Niederländische kannst du mit ${ICON.play} anhören – und jedes Wort antippen: Die <b>Lese-Lupe</b> zeigt Silben, lange/kurze Vokale und Betonung.</p>
    <p class="muted">Tipp: 6 Stunden pro Tag = ca. 5 Planeten pro Tag. Dein Spielstand wird automatisch gespeichert.</p>
    <button class="btn primary big" data-close data-say="Welkom! Veel succes, drakenjager!">Los geht’s!</button></div>`, { onClose: () => { S.seenIntro = true; save(); } });
}

renderHud();
route();
intro();
startSync();
startBuddy();
if (speech.supported) speech.onChange(() => { if ((location.hash || '#/karte').startsWith('#/karte') || location.hash === '') { /* Hinweis aktualisieren */ const n = document.querySelector('.notice.warn'); if (n && speech.hasDutch()) n.remove(); } });

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => {
    // beim Zurückkehren in die App nach einer neuen Version schauen
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') r.update().catch(() => {}); });
  }).catch(err => console.warn('SW', err));
  // Neue Version aktiv → einmal neu laden, damit alle Dateien zusammenpassen
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || reloaded) return;
    reloaded = true;
    if (performance.now() < 15000) return location.reload(); // gerade erst geöffnet → sofort
    // mitten in einer Übung nicht unterbrechen: Hinweis zum Antippen
    const bar = document.createElement('button');
    bar.className = 'btn primary update-bar'; bar.textContent = 'Neue Version da – tippen zum Laden';
    bar.onclick = () => location.reload();
    document.body.appendChild(bar);
  });
}
