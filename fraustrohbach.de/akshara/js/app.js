// Akṣara: Weltraum-Lernspiel für Sanskrit. Karte, Lektionen, Übungen, Shop, Profil.
import { S, save, lessonState, exportCode, importCode, exportFile, resetAll, onSaved } from './state.js';
import { sync, start as startSync, signIn, signOut, schedulePush, forcePush, syncNow } from './sync.js';
import { LEVELS, LESSONS, lessonById, levelById } from './content.js';
import { speech } from './speech.js';
import { wesenSVG, granthiSVG, GRANTHI, SHOP, GEAR, FORM } from './wesen.js';
import { $, $$, esc, attr, ICON, words, dv, ia, sayBtn, skBlock, md, shuffle, fx, toast, floatText, modal, audioState } from './ui.js';
import { toDeva, aksharas, lautschrift } from './sanskrit.js';
import * as G from './game.js';
import { cacheAll } from './audio.js';
import { startBuddy, setBuddy, resetBuddyPos } from './buddy.js';
import { openLupe, weightRow } from './lupe.js';
import { kartenView } from './karten.js';
import { regenView } from './regen.js';
import { buecherView } from './buecher.js';
import { schreibenView, stationView, startWriting, textTasks, writeTask, pausedAt } from './schreiben.js';
import { signSVG } from './schrift.js';

const view = $('#view');
speech.setPrefs({ voiceURI: S.settings.voiceURI, rate: S.settings.rate, source: S.settings.source || 'auto' });

// ---------- HUD ----------
let hudEq = '';
function renderHud() {
  const need = G.xpNeed(S.lvl), b = G.boostLeft(), eq = JSON.stringify(S.inv.eq), H = $('#hud');
  if (!H.firstChild || eq !== hudEq) { hudEq = eq; H.innerHTML = `<button class="hud-ava" data-go="#/wesen" aria-label="Dein Wesen">${wesenSVG(S.inv.eq, { size: 40 })}</button><div class="hud-main"></div><div class="boost"></div>`; }
  $('.hud-main', H).innerHTML = `<div class="hud-row"><span class="hud-lvl">LVL ${S.lvl}</span><div class="bar xp" title="Erfahrung ${S.xp}/${need}"><i style="width:${100 * S.xp / need}%"></i></div></div>
    <div class="hud-row"><span class="stat hp" title="HP">${ICON.heart}<b>${S.hp}</b>/${S.maxHp}</span><span class="stat ar" title="Rüstung schützt deine HP">${ICON.shield}<b>${S.armor}</b></span><span class="stat pt" title="Sternenstaub">${ICON.coin}<b>${S.points}</b></span><span class="stat st" title="Richtig in Folge">${ICON.bolt}<b>${S.streak}</b></span></div>`;
  const bo = $('.boost', H); bo.className = 'boost ' + (b ? 'on' : ''); bo.innerHTML = b ? `${ICON.bolt}<span>×2</span><em>${Math.ceil(b / 1000)} s</em><i style="width:${100 * b / G.BOOST_MS}%"></i>` : '';
}
G.onHud(renderHud);
setInterval(() => { if (G.boosted() || $('.boost.on')) renderHud(); }, 500);
setInterval(() => { if (!document.hidden) { S.seconds += 15; save(); } }, 15000);

// ---------- Klicks ----------
document.addEventListener('click', e => {
  const s = e.target.closest('[data-say]');
  if (s) { e.preventDefault(); s.classList.add('playing'); speech.say(s.dataset.say, { rate: +s.dataset.rate || 1 }).then(() => { s.classList.remove('playing'); const f = speech.diag().lastError; if (f) toast('Kein Ton: ' + esc(f), 'warn'); }); return; }
  const w = e.target.closest('.w'); if (w && !w.closest('.no-lupe')) { e.preventDefault(); openLupe(w.dataset.w); return; }
  const i = e.target.closest('.ia:not(.force)'); if (i) i.classList.toggle('auf');
  const go = e.target.closest('[data-go]'); if (go) { e.preventDefault(); location.hash = go.dataset.go; }
});
window.addEventListener('ak-write', e => { const t = textTasks(e.detail.text); if (t.length) startWriting({ title: e.detail.title || 'Schreiben', tasks: t, back: /schreibstation|spiel/.test(location.hash) ? '#/schreiben' : location.hash || '#/karte' }); });

// Umschrift: in den ersten beiden Sektoren sichtbar, danach verdeckt (antippen deckt auf)
function setIa(level) {
  const m = S.settings.iast, i = level ? LEVELS.findIndex(l => l.id === level) : 0;
  document.body.classList.remove('ia-blur', 'ia-off'); if (m === 'off') document.body.classList.add('ia-off'); else if (m === 'blur' || (m === 'auto' && i >= 2)) document.body.classList.add('ia-blur');
}

// ---------- Router ----------
let current = null;
window.addEventListener('hashchange', route);
function route() {
  speech.stop(); $$('.modal-wrap').forEach(m => m.remove());
  const [, page = 'karte', arg, sub] = (location.hash || '#/karte').split('/');
  const nav = { lektion: 'karte', lernen: 'karte', quest: 'karte', regen: 'schreiben', schreibstation: 'schreiben' }[page] || page;
  $$('#nav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === `#/${nav}`));
  setTimeout(() => $$('.tabs .tab.on').forEach(t => { const b = t.parentElement; b.scrollLeft = t.offsetLeft - b.offsetLeft - (b.clientWidth - t.offsetWidth) / 2; }), 0);
  document.body.dataset.page = page; window.scrollTo(0, 0); view.onclick = null;
  if (page !== 'spiel') current = null;
  const L = page === 'lernen' ? null : lessonById(arg); setIa(L ? L.level : page === 'spiel' && current ? current.level : page === 'buecher' && arg === 'buch' ? 'S7' : null);
  switch (page) {
    case 'lektion': return lessonView(arg);
    case 'lernen': return learnView(arg);
    case 'quest': return questView(arg);
    case 'spiel': return current ? renderItem(current) : (location.hash = '#/karte');
    case 'schreiben': return schreibenView(view, arg);
    case 'schreibstation': return stationView(view);
    case 'regen': return regenView(view);
    case 'karten': return kartenView(view);
    case 'buecher': return buecherView(view, arg, sub);
    case 'shop': return shopView(arg);
    case 'wesen': return profilView();
    default: return mapView(arg);
  }
}

// ---------- Karte ----------
function progress(lv) { const n = lv.lessons.reduce((a, l) => a + G.stepsDone(l.id), 0) + (S.bosses[lv.id] ? 5 : 0), m = lv.lessons.length * 5 + 5; return { n, m, pct: Math.round(100 * n / m), p: lv.lessons.filter(l => lessonState(l.id).passed).length }; }
const pbar = (l, pct, sub, c) => `<div class="pbar"><div class="pbar-top"><span>${l}</span><b>${pct} %</b></div><div class="pbar-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="width:${pct}%;${c ? `background:${c}` : ''}"></i></div><p class="pbar-sub">${sub}</p></div>`;
function mapView(arg) {
  const lv = levelById(arg) || levelById(S.tab) || LEVELS[0]; S.tab = lv.id; save();
  const open = G.levelUnlocked(lv.id), pr = progress(lv), all = LEVELS.map(progress), aN = all.reduce((a, p) => a + p.n, 0), aM = all.reduce((a, p) => a + p.m, 0), nRev = Object.keys(S.review).length, idx = LEVELS.indexOf(lv), nx = LEVELS[idx + 1];
  const Wd = 360, row = 124, top = 74, pos = lv.lessons.map((l, i) => ({ x: [92, 268, 180, 84, 272][i % 5], y: top + i * row })), boss = { x: 180, y: top + lv.lessons.length * row + 24 }, H = boss.y + 116;
  const P = [...pos, boss]; let path = `M${P[0].x} ${P[0].y}`; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], m = (a.y + b.y) / 2; path += `C${a.x} ${m} ${b.x} ${m} ${b.x} ${b.y}`; }
  const stars = Array.from({ length: 70 }, (_, i) => `<circle cx="${(i * 97) % Wd}" cy="${(i * 211) % H}" r="${(i % 3) * .5 + .4}" fill="#fff" opacity="${.2 + (i % 5) * .12}"/>`).join('');
  const planets = lv.lessons.map((l, i) => {
    const st = lessonState(l.id), un = G.lessonUnlocked(l.id), p = pos[i], r = 34, done = G.stepsDone(l.id), c = 2 * Math.PI * (r + 9);
    // jeder Planet ist ein Schleifenornament mit seiner eigenen Zahl von Schlaufen
    const k = 5 + (i * 3 + idx) % 8; let o = ''; for (let q = 0; q <= 160; q++) { const t = q / 160 * Math.PI * 2, R = r * .92; o += (q ? 'L' : 'M') + (p.x + R * .74 * Math.cos(t) + R * .26 * Math.cos((k - 1) * t)).toFixed(1) + ' ' + (p.y + R * .74 * Math.sin(t) - R * .26 * Math.sin((k - 1) * t)).toFixed(1); }
    const lab = l.signs && l.signs.length ? l.signs.slice(0, 1)[0] : toDeva(l.planet.toLowerCase()).slice(0, 2);
    return `<g class="planet ${un ? 'open' : 'locked'} ${st.passed ? 'passed' : ''}" ${un ? `data-go="#/lektion/${l.id}" tabindex="0" role="button"` : ''} aria-label="${attr(l.title)}">
      <circle cx="${p.x}" cy="${p.y}" r="${r}" fill="url(#pl)" /><path d="${o}Z" fill="${lv.hue}" fill-opacity="${st.passed ? .28 : un ? .1 : .02}" stroke="${lv.hue}" stroke-opacity="${un ? .85 : .25}" stroke-width="1.2"/>
      <circle cx="${p.x}" cy="${p.y}" r="${r + 9}" fill="none" stroke="${lv.hue}" stroke-opacity=".16" stroke-width="3"/><circle cx="${p.x}" cy="${p.y}" r="${r + 9}" fill="none" stroke="${lv.hue}" stroke-width="3" stroke-dasharray="${c * done / 5} 999" transform="rotate(-90 ${p.x} ${p.y})"/>
      <text x="${p.x}" y="${p.y + 10}" text-anchor="middle" class="pl-d">${un ? esc(lab) : '·'}</text>
      <text x="${p.x}" y="${p.y + r + 27}" text-anchor="middle" class="pl-t">${i + 1} ${esc(l.planet)}${st.passed ? ' ✓' : ''}</text></g>`; }).join('');
  const ready = G.bossReady(lv.id), beaten = !!S.bosses[lv.id], g = GRANTHI[lv.id];
  view.innerHTML = `<section class="tabs" role="tablist">${LEVELS.map((l, i) => `<button role="tab" class="tab ${l === lv ? 'on' : ''} ${G.levelUnlocked(l.id) ? '' : 'locked'}" data-go="#/karte/${l.id}">${G.levelUnlocked(l.id) ? '' : ICON.lock}${i + 1} ${esc(l.name.split('-')[0])}</button>`).join('')}</section>
    <header class="lv-head"><p class="eyebrow">Sektor ${idx + 1} von ${LEVELS.length}</p><h1>${esc(lv.name)}</h1><p class="muted">${esc(lv.sub)}</p>
      <div class="pbars">${pbar('Dieser Sektor', pr.pct, `${pr.p}/${lv.lessons.length} Planeten · Knoten ${beaten ? 'gelöst' : 'noch fest'}`, lv.hue)}${pbar('Ganze Reise', Math.round(100 * aN / aM), `${all.reduce((a, p) => a + p.p, 0)}/${LESSONS.length} Planeten · ${LEVELS.filter(l => S.bosses[l.id]).length}/${LEVELS.length} Knoten`)}</div></header>
    ${beaten && nx ? `<div class="notice next-sector"><span>${ICON.star} Der Knoten ist gelöst, <b>${esc(nx.name)}</b> ist offen.</span><button class="btn primary sm" data-go="#/karte/${nx.id}">Weiter</button></div>` : ''}
    <div class="quick"><button class="btn" id="q-rev" ${nRev ? '' : 'disabled'}>${ICON.repeat} Fehler wiederholen <span class="pill">${nRev}</span></button><button class="btn" id="q-mix">${ICON.plane} Gemischtes Training</button></div>
    ${open ? '' : `<div class="notice">${ICON.lock} Löse zuerst den Knoten im ${esc(LEVELS[idx - 1].name)}. Wer schon Vorwissen hat, öffnet unter „Wesen“ den freien Flug.</div>`}
    <svg class="map" viewBox="0 0 ${Wd} ${H}" role="group" aria-label="Sternenkarte ${attr(lv.name)}"><defs><radialGradient id="pl" cx="35%" cy="30%"><stop offset="0" stop-color="#334155"/><stop offset=".5" stop-color="#0f172a"/><stop offset="1" stop-color="#020617"/></radialGradient></defs>${stars}
      <path d="${path}" stroke="${lv.hue}" stroke-opacity=".4" stroke-width="2" stroke-dasharray="3 7" fill="none"/>${planets}
      <g class="planet boss ${ready ? 'open' : 'locked'} ${beaten ? 'passed' : ''}" ${ready ? `data-boss="1" tabindex="0" role="button"` : ''} aria-label="${attr(g.name)}"><circle cx="${boss.x}" cy="${boss.y}" r="60" fill="transparent"/><svg x="${boss.x - 62}" y="${boss.y - 62}" width="124" height="124" viewBox="0 0 124 124">${granthiSVG(lv.id, { size: 124, loose: beaten ? 1 : 0 })}</svg><text x="${boss.x}" y="${boss.y + 84}" text-anchor="middle" class="pl-t">${beaten ? 'Gelöst: ' : ''}${esc(g.name)}</text></g></svg>`;
  $('#q-rev').onclick = () => startSession({ title: 'Fehler wiederholen', items: G.reviewItems(), mode: 'review' });
  $('#q-mix').onclick = () => startSession({ title: 'Gemischtes Training', items: G.mixItems(), mode: 'mix' });
  const be = $('[data-boss]'); if (be) be.addEventListener('click', () => bossIntro(lv.id));
  $$('.planet[tabindex]').forEach(el => el.addEventListener('keydown', e => { if (e.key === 'Enter') el.dispatchEvent(new MouseEvent('click', { bubbles: true })); }));
}
function bossIntro(id) {
  const g = GRANTHI[id];
  const m = modal(`<div class="center">${granthiSVG(id, { size: 170 })}<p class="eyebrow">Knotenprobe</p><h2>${esc(g.name)}</h2><p class="muted">${esc(g.de)}. <i>Granthi</i> heißt Knoten, <i>grantha</i> das Buch: zusammengebundene Palmblätter.</p><p>Aufgaben aus allen Planeten dieses Sektors. Jede richtige Antwort lockert eine Schlinge, nach <b>10</b> ist er offen. Ein Fehler kostet <b>15 HP</b>.</p><p class="muted">HP ${S.hp}/${S.maxHp} · Rüstung ${S.armor}</p><div class="row"><button class="btn primary" id="fight">Knoten lösen</button><button class="btn" data-close>Später</button></div></div>`);
  $('#fight', m.el).onclick = () => { m.close(); startSession({ title: g.name, items: G.bossItems(id), mode: 'boss', level: id }); };
}

// ---------- Lektion ----------
function lessonView(id) {
  const L = lessonById(id); if (!L || !G.lessonUnlocked(id)) { location.hash = '#/karte'; return; }
  const st = lessonState(id), can = st.learn && st.write && st.trainDone && st.questDone, rev = G.revealedCount(id), nextStep = ['learn', 'write', 'trainDone', 'questDone', 'passed'].findIndex(k => !st[k]), qt = L.quest ? L.quest.title : 'Inschrift entziffern';
  const step = (n, t, d, ok, b, en = true) => `<li class="step ${ok ? 'done' : ''} ${en ? '' : 'locked'}"><span class="step-n">${ok ? ICON.check : n}</span><div><b>${t}</b><p class="muted">${d}</p></div>${en ? `<button class="btn ${nextStep === n - 1 ? 'primary' : ''}" ${b}>${ok ? 'Nochmal' : 'Start'}</button>` : `<span class="lockico">${ICON.lock}</span>`}</li>`;
  view.innerHTML = `<button class="btn ghost back" data-go="#/karte/${L.level}">${ICON.back} Karte</button><header class="lv-head"><p class="eyebrow">Planet ${esc(L.planet)}</p><h1>${esc(L.title)}</h1><p class="lead">${esc(L.goal)}</p></header>
    ${L.signs && L.signs.length ? `<div class="vorschau">${L.signs.map(z => `<button data-go="#/schreiben/${encodeURIComponent(z)}"><span class="dv">${esc(z)}</span><small>${esc(G.Z_BY_(z).t)}</small></button>`).join('')}</div>` : ''}
    <ol class="steps">${step(1, 'Lernstation', 'Zeichen, Regeln, Wörter', st.learn, `data-go="#/lernen/${id}"`)}${step(2, 'Schreibwerkstatt', (L.signs && L.signs.length ? 'Jedes Zeichen mehrmals: nachziehen, aus dem Kopf, gemischt' : 'Wörter von Hand schreiben') + (pausedAt('lektion:' + id) ? ` · weiter bei ${pausedAt('lektion:' + id)}` : ''), st.write, 'id="go-w"')}${step(3, 'Training', `Lesen, hören, bauen${st.trainDone ? ` · Bestwert ${st.train} %` : ''}`, st.trainDone, 'id="go-t"')}${step(4, 'Quest: ' + esc(qt), `Text lesen, Lücken füllen${st.questDone ? ` · Bestwert ${st.quest} %` : ''}`, st.questDone, `data-go="#/quest/${id}"`)}${step(5, 'Prüfung', can || st.passed ? `14 Aufgaben, ab 75 % bestanden${st.exam ? ` · Bestwert ${st.exam} %` : ''}` : 'Öffnet sich nach den Stationen 1 bis 4', st.passed, 'id="go-e"', can || st.passed)}</ol>
    <section class="frag"><div class="frag-head"><p class="eyebrow">Kartenfragment ${rev}/${L.summary.length}</p>${st.passed ? '<span class="tag ok">vollständig</span>' : ''}</div><ul class="summary">${L.summary.map((s, i) => i < rev ? `<li>${md(s)}</li>` : '<li class="hidden">noch verdeckt</li>').join('')}</ul></section>`;
  $('#go-w').onclick = () => startWriting({ title: 'Schreibwerkstatt · ' + L.planet, key: 'lektion:' + id, tasks: G.writingTasks(id), back: '#/lektion/' + id, onDone: () => { if (!st.write) { st.write = true; G.bonus(30, 'Schreibwerkstatt'); fragToast(id); save(); } } });
  $('#go-t').onclick = () => startSession({ title: 'Training · ' + L.planet, items: G.trainingItems(id), mode: 'train', lessonId: id, level: L.level });
  const e = $('#go-e'); if (e) e.onclick = () => startSession({ title: 'Prüfung · ' + L.planet, items: G.examItems(id), mode: 'exam', lessonId: id, level: L.level });
}
const fragToast = id => { const r = G.revealedCount(id), L = lessonById(id); if (r) toast(`${ICON.map} Kartenfragment ${r}/${L.summary.length} aufgedeckt`, 'map'); };

// ---------- Lernstation ----------
const exRow = ([a, de]) => /→/.test(a) ? `<li><div class="nl-block sm formel">${a.split(/\s*([+→])\s*/).map(p => /^[+→]$/.test(p) ? `<b>${p}</b>` : `<span>${sayBtn(p)}<span class="dv">${words(p)}</span>${ia(p, 'force')}</span>`).join('')}</div><span class="de">${esc(de)}</span></li>` : `<li>${skBlock(a, { cls: 'sm' })}<span class="de">${esc(de)}</span></li>`;
function learnView(id) {
  const L = lessonById(id); if (!L || !G.lessonUnlocked(id)) { location.hash = '#/karte'; return; } const st = lessonState(id);
  view.innerHTML = `<button class="btn ghost back" data-go="#/lektion/${id}">${ICON.back} ${esc(L.planet)}</button><header class="lv-head"><p class="eyebrow">Lernstation</p><h1>${esc(L.title)}</h1><p class="muted">${ICON.play} spielt vor. Tippe auf jedes Devanāgarī-Wort für die Wort-Lupe.</p></header>
    ${L.signs && L.signs.length ? `<article class="card"><p class="eyebrow">Neue Zeichen</p><div class="zneu">${L.signs.map(z => { const Z = G.Z_BY_(z); return `<div class="zn"><button class="zn-g" data-say="${attr(Z.a)}" aria-label="${attr(Z.t)} abspielen">${signSVG(z, { size: 92, numbers: true })}</button><div><h3>${esc(Z.t)} ${sayBtn(Z.a)}</h3><p>${esc(Z.h)}</p><p class="merk">${esc(Z.m)}</p></div></div>`; }).join('')}</div></article>` : ''}
    ${L.concepts.map(c => `<article class="card concept"><h2>${esc(c.h)}</h2><p>${md(c.p)}</p>${c.ex && c.ex.length ? `<ul class="ex">${c.ex.map(exRow).join('')}</ul>` : ''}</article>`).join('')}
    ${L.combos ? `<article class="card"><p class="eyebrow">Verbindungen</p><div class="combos">${L.combos.map(c => `<button data-say="${attr(c[1])}"><span class="dv">${esc(c[0])}</span><b>${esc(c[1])}</b><small>${esc(c[2])}</small></button>`).join('')}</div></article>` : ''}
    ${L.vocab.length ? `<article class="card"><p class="eyebrow">Wortschatz</p><h2>${L.vocab.length} ${L.vocab.length === 1 ? 'Wort' : 'Wörter'}</h2><div class="vocab">${L.vocab.map(([w, de]) => `<div class="v-row">${sayBtn(w)}<div class="v-nl"><span class="dv">${words(w)}</span><small class="v-syl"><i class="ia">${esc(w)}</i></small></div><div class="v-de">${esc(de)}${/\s/.test(w) ? '' : `<small class="v-syl">${esc(lautschrift(w))}</small>`}</div>${sayBtn(w, 'slow', .6)}</div>`).join('')}</div><button class="btn" id="all">${ICON.play} Alle anhören und nachsprechen</button></article>` : ''}
    <div class="finish"><button class="btn primary big" id="done">${st.learn ? 'Zurück zum Planeten' : 'Station abschließen'}</button></div>`;
  const a = $('#all'); if (a) a.onclick = async () => { a.disabled = true; for (const [w] of L.vocab) { if (!a.isConnected) return; const t = Date.now(); await speech.say(w); await new Promise(r => setTimeout(r, Math.min(3000, (Date.now() - t) + 350))); } a.disabled = false; };
  $('#done').onclick = () => { if (!st.learn) { st.learn = true; G.bonus(20, 'Lernstation'); fragToast(id); } save(); location.hash = '#/lektion/' + id; };
}

// ---------- Übungen ----------
function startSession(cfg) {
  if (!cfg.items.length) { toast('Hier gibt es gerade nichts zu üben.'); return; }
  current = { ...cfg, i: 0, results: [], earned0: S.earned, hpMax: cfg.mode === 'boss' ? 10 : 0, knot: cfg.mode === 'boss' ? 10 : 0 };
  const c = current; if (location.hash === '#/spiel') renderItem(c); else { location.hash = '#/spiel'; }
}
const optHtml = (v, h) => h === 'sk' ? `${dv(v)} ${ia(v)}` : h === 'dv' ? dv(v) : h === 'ia' ? `<i class="ia force">${esc(v)}</i>` : h === 'md' ? md(v, true) : esc(v);
function renderItem(s) {
  if (s.i >= s.items.length || (s.mode === 'boss' && s.knot <= 0)) return finishSession(s);
  const it = s.items[s.i], lv = lessonById(it.lid).level; setIa(lv); let body = `<p class="q">${md(it.q)}</p>`;
  if (it.t === 'mc' || it.t === 'gap') {
    if (it.listen) body += `<div class="listen-box">${sayBtn(it.listen, 'huge')}${sayBtn(it.listen, 'big slow', .6)}</div>`;
    if (it.glyph) body += `<p class="glyph dv no-lupe ${it.word ? 'wort' : ''}" lang="sa">${esc(it.glyph)}</p>`;
    if (it.show) body += skBlock(it.show);
    if (it.t === 'gap') body += `<div class="nl-block gap-block"><div class="nl-text dv" lang="sa">${it.sk.split('___').map(words).join('<span class="blank">___</span>')}</div></div>${ia(it.sk.replace('___', '…'))}<p class="de-hint">${esc(it.de)}</p>`;
    const o = shuffle(it.o); body += `<div class="opts ${it.big ? 'gross' : ''}">${o.map(v => `<button class="opt" data-o="${attr(v)}">${optHtml(v, it.h)}</button>`).join('')}</div>${S.inv.hint > 0 && o.length > 2 ? `<button class="btn ghost hintbtn" id="hint">${ICON.gem} Hinweis-Kristall (${S.inv.hint})</button>` : ''}`;
  } else if (it.t === 'build') {
    body += `<p class="de-big">${esc(it.de)}</p>${it.letters ? `<p class="center">${sayBtn(it.sk, 'big')}</p>` : ''}<div class="order-line" id="line" aria-live="polite"></div><div class="tiles no-lupe" id="tiles">${shuffle([...it.parts, ...it.extra].map((t, i) => ({ t, i }))).map(o => `<button class="tile" data-i="${o.i}">${it.letters ? dv(o.t) : `${dv(o.t)} ${ia(o.t)}`}</button>`).join('')}</div><button class="btn primary" id="check" disabled>Prüfen</button>`;
  } else if (it.t === 'echo') {
    body += `${skBlock(it.sk)}<p class="de-hint">${esc(it.de)}</p>${weightRow(it.sk)}<div class="speak-box"><p class="lead" id="ph">Die Stimme spricht vor, dann hast du zweimal Zeit.</p><div class="puls" id="puls">${wesenSVG(S.inv.eq, { size: 90, level: S.lvl })}</div><button class="btn primary" id="echo">${ICON.play} Echo starten</button></div>`;
  } else if (it.t === 'write') body += `${it.sign ? `<p class="de-big">${esc(G.Z_BY_(it.sign).t)} ${sayBtn(it.sk)}</p>` : `<p class="de-big"><i class="ia force">${esc(it.sk)}</i> ${sayBtn(it.sk)}</p>`}<p class="de-hint">${esc(it.de)}</p><div id="wt"></div>`;
  const bossH = s.mode === 'boss' ? `<div class="boss-bar"><div class="boss-ava">${granthiSVG(s.level, { size: 84, loose: 1 - s.knot / s.hpMax })}</div><div><b>${esc(GRANTHI[s.level].name)}</b><div class="bar dragon"><i style="width:${100 * s.knot / s.hpMax}%"></i></div></div></div>` : '';
  view.innerHTML = `<div class="sess-head"><button class="btn ghost" id="quit" aria-label="Abbrechen">${ICON.x}</button><div class="sess-t"><p class="eyebrow">${esc(s.title)}</p><div class="bar prog"><i style="width:${100 * s.i / s.items.length}%"></i></div></div><span class="readout">${s.i + 1}/${s.items.length}</span></div>${bossH}<article class="card qcard t-${it.t}">${body}<div id="fb"></div></article>`;
  $('#quit').onclick = () => { const m = modal(`<h2>Übung abbrechen?</h2><p>Deine Punkte bleiben, die Übung zählt aber nicht als abgeschlossen.</p><div class="row"><button class="btn primary" data-close>Weiter üben</button><button class="btn" id="really">Abbrechen</button></div>`); $('#really', m.el).onclick = () => { m.close(); location.hash = s.lessonId ? '#/lektion/' + s.lessonId : '#/karte'; }; };
  if (S.settings.autoplay) { const t = it.listen || it.show || (it.t === 'build' && it.letters ? it.sk : null) || (it.t === 'write' ? it.sk : null); if (t) setTimeout(() => { if (current === s && s.items[s.i] === it) speech.say(t); }, 250); }
  let answered = false;
  const answer = (ok, anchor) => {
    if (answered) return; answered = true; s.results.push({ it, ok }); let dead = false;
    if (ok) { G.correct({ base: 10, anchor, key: it.key }); if (s.mode === 'boss') { const h = G.knotHit(); s.knot = Math.max(0, s.knot - h); fx('hit'); if (h > 1) floatText('Doppelgriff!', 'boost', $('.boss-ava')); $('.boss-ava').innerHTML = granthiSVG(s.level, { size: 84, loose: 1 - s.knot / s.hpMax }); $('.bar.dragon i').style.width = 100 * s.knot / s.hpMax + '%'; } }
    else dead = G.wrong({ dmg: s.mode === 'boss' ? 15 : 10, anchor, key: it.key });
    feedback(s, it, ok, dead);
  };
  $$('.opt').forEach(b => b.onclick = () => { if (answered) return; const ok = b.dataset.o === it.a; $('.opts').classList.add('done'); $$('.opt').forEach(x => x.dataset.o === it.a && x.classList.add('right')); if (!ok) b.classList.add('wrong'); if (it.t === 'gap') { const g = $('.blank'); g.innerHTML = words(it.a); g.classList.add(ok ? 'right' : 'wrong'); } const h = $('#hint'); if (h) h.remove(); answer(ok, b); });
  const hb = $('#hint'); if (hb) hb.onclick = () => { S.inv.hint--; save(); shuffle($$('.opt').filter(x => x.dataset.o !== it.a)).slice(0, 2).forEach(x => { x.disabled = true; x.classList.add('struck'); }); hb.remove(); };
  if (it.t === 'build') {
    const line = $('#line'), tiles = $('#tiles'), chk = $('#check'), all = [...it.parts, ...it.extra], ch = [];
    const syn = () => { line.innerHTML = ch.map((i, n) => `<button class="tile in" data-n="${n}">${dv(all[i])}</button>`).join('') || '<span class="muted">Tippe die Kacheln an …</span>'; $$('.tile', tiles).forEach(t => t.classList.toggle('used', ch.includes(+t.dataset.i))); chk.disabled = !ch.length; };
    tiles.onclick = e => { const t = e.target.closest('.tile'); if (!t || answered || ch.includes(+t.dataset.i)) return; ch.push(+t.dataset.i); syn(); };
    line.onclick = e => { const t = e.target.closest('.tile'); if (!t || answered) return; ch.splice(+t.dataset.n, 1); syn(); }; syn();
    chk.onclick = () => { const g = ch.map(i => all[i]), k = a => (it.free ? a.slice().sort() : a).join(' '), ok = k(g) === k(it.parts); line.classList.add(ok ? 'right' : 'wrong'); chk.remove(); answer(ok, line); };
  }
  if (it.t === 'echo') $('#echo').onclick = async e => {
    const b = e.currentTarget, ph = $('#ph'), pu = $('#puls'); b.disabled = true; const live = () => ph.isConnected && current === s;
    ph.textContent = 'Hör zu …'; const t0 = Date.now(); await speech.say(it.sk); const d = Math.max(1300, Math.min(9000, (Date.now() - t0) * 1.25));
    for (const n of ['Jetzt du!', 'Und noch einmal!']) { if (!live()) return; ph.textContent = n; pu.style.setProperty('--d', d + 'ms'); pu.classList.remove('an'); void pu.offsetWidth; pu.classList.add('an'); await new Promise(r => setTimeout(r, d)); }
    if (!live()) return; pu.classList.remove('an'); ph.textContent = 'Wie war es?'; b.outerHTML = `<div class="row" style="justify-content:center"><button class="btn primary" id="e1">${ICON.check} Klang gut</button><button class="btn" id="e2">${ICON.repeat} Nochmal</button></div>`;
    $('#e1').onclick = () => { if (answered) return; answered = true; s.results.push({ it, ok: true, practice: true }); G.bonus(5, 'Nachgesprochen'); s.i++; renderItem(s); }; $('#e2').onclick = () => renderItem(s);
  };
  if (it.t === 'write') writeTask($('#wt'), it.sign ? { sign: it.sign, phase: 'kopf' } : { word: it.sk, guide: false }, { strict: s.mode === 'exam' || s.mode === 'boss', done: r => answer(r.ok, $('#wt')) });
}
function feedback(s, it, ok, dead) {
  const sen = it.full && it.t !== 'mc' ? it.full : null, f = $('#fb');
  f.innerHTML = `<div class="fb ${ok ? 'ok' : 'bad'}"><p class="fb-t">${ok ? 'Richtig!' : 'Noch nicht.'}</p>${!ok && it.t === 'mc' ? `<p>Richtig ist: ${it.h === 'text' ? `<b>${esc(it.a)}</b>` : optHtml(it.a, it.h)}</p>` : ''}${sen ? skBlock(sen, { cls: 'sm', force: true }) : ''}${it.sign ? `<div class="folge">${signSVG(it.sign, { size: 96, numbers: true, color: '#e2e8f0' })}</div>` : ''}${it.t === 'mc' && (it.word || it.show || it.listen) && !sen ? `<p>${md('[[' + (it.listen || it.show || it.a) + ']]')}${it.de ? ` = ${esc(it.de)}` : ''}</p>` : ''}${it.why ? `<p class="why">${md(it.why)}</p>` : ''}<button class="btn primary big" id="next">Weiter</button></div>`;
  const sp = sen || (it.sayAfter && it.say); if (sp) setTimeout(() => speech.say(sp), 200);
  const n = $('#next'); n.focus({ preventScroll: true }); n.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  n.onclick = () => { const go = () => { s.i++; renderItem(s); }; dead ? emergency(go) : go(); };
}
// HP auf 0: Notlandung – der Fortschritt bleibt komplett erhalten, die Übung geht weiter.
function emergency(cont) {
  const r = G.emergencyHeal();
  modal(`<div class="center">${wesenSVG(S.inv.eq, { size: 110, mood: 'hurt', level: S.lvl })}
    <h2>Stille …</h2>
    <p>Deine HP sind auf 0 gefallen. ${r.capsule ? `Deine <b>Rettungskapsel</b> hat dich vollständig geheilt (HP ${S.hp}/${S.maxHp}) – ohne Kosten.` : `Dein Wesen hat sich neu gesammelt: HP ${S.hp}/${S.maxHp}${r.lost ? `, das kostete ${r.lost} Sternenstaub` : ''}.`}</p>
    <p><b>Dein Fortschritt bleibt erhalten:</b> Level, Erfahrung, Lektionen, Karteikarten, Antworten dieser Übung und alles Gekaufte.</p>
    <p class="muted">Tipp: Rüstungsteile und Rettungskapseln aus dem Shop schützen dich. Jede richtige Antwort heilt +2 HP.</p>
    <button class="btn primary" data-close>Weiterschwingen</button></div>`, { onClose: () => { renderHud(); if (cont) cont(); } });
}


function finishSession(s) {
  const gr = s.results.filter(r => !r.practice), pct = gr.length ? Math.round(100 * gr.filter(r => r.ok).length / gr.length) : 100, st = s.lessonId && lessonState(s.lessonId); let title = 'Übung abgeschlossen', extra = '';
  if (s.mode === 'train') { const f = !st.trainDone; st.trainDone = true; st.train = Math.max(st.train, pct); if (pct >= 80) G.bonus(30, 'Training ab 80 %'); if (f) fragToast(s.lessonId); }
  if (s.mode === 'exam') { st.exam = Math.max(st.exam, pct); if (pct >= 75) { const f = !st.passed; st.passed = true; title = 'Prüfung bestanden!'; if (f) { G.bonus(100, 'Prüfung bestanden'); S.armor = Math.min(G.armorCap(), S.armor + 10); extra = card(lessonById(s.lessonId).planet, lessonById(s.lessonId).summary); } } else { title = 'Prüfung nicht bestanden'; extra = '<p class="notice">Ab 75 % ist sie geschafft. Geh nochmal in die Schreibwerkstatt oder wiederhole deine Fehler.</p>'; } }
  if (s.mode === 'boss') { const lv = levelById(s.level); if (s.knot <= 0) { const f = !S.bosses[s.level]; S.bosses[s.level] = true; title = `${GRANTHI[s.level].name} ist gelöst!`; if (f) { G.bonus(300, 'Knoten gelöst'); S.armor = Math.min(G.armorCap(), S.armor + 25); S.inv.hint++; S.inv.boost++; } extra = `<div class="center">${granthiSVG(s.level, { size: 130, loose: 1 })}</div>` + card(lv.overview.title, lv.overview.points); if (s.level === 'S7') extra += '<p class="lead">Du bist hinübergegangen: Du kannst Devanāgarī schreiben, Texte aufschlüsseln und eigene Mantras bauen. Die Bibliothek und die Werkstatt bleiben offen.</p>'; } else { title = 'Der Knoten hält noch'; extra = '<p class="notice">Zehn richtige Antworten lösen ihn. Übe die Planeten dieses Sektors und versuche es erneut.</p>'; } }
  save(); renderHud(); const mis = s.results.filter(r => !r.ok), nx = s.mode === 'boss' && S.bosses[s.level] && LEVELS[LEVELS.findIndex(l => l.id === s.level) + 1];
  const sol = it => it.sign ? `${dv(it.sign)} <b>${esc(G.Z_BY_(it.sign).t)}</b>` : it.full ? md(`[[${it.full}]]`) : it.glyph ? `${dv(it.glyph)} <b>${esc(it.a)}</b>` : it.show ? `${md(`[[${it.show}]]`)} = <b>${esc(it.a)}</b>` : optHtml(it.a, it.h);
  view.innerHTML = `<article class="card result"><p class="eyebrow">${esc(s.title)}</p><h1>${esc(title)}</h1><div class="big-stats"><div><b>${pct}%</b><span>richtig</span></div><div><b>+${S.earned - s.earned0}</b><span>Sternenstaub</span></div><div><b>${S.best}</b><span>Bestserie</span></div></div>${extra}
    ${mis.length ? `<h2>Das merkst du dir</h2><ul class="mistakes">${mis.map(r => `<li>${sol(r.it)}${r.it.why ? `<p class="muted">${md(r.it.why, true)}</p>` : ''}</li>`).join('')}</ul><p class="muted tiny">Diese Aufgaben liegen jetzt unter „Fehler wiederholen“.</p>` : '<p class="muted">Kein einziger Fehler.</p>'}
    <div class="row">${s.lessonId ? `<button class="btn primary" data-go="#/lektion/${s.lessonId}">Zum Planeten</button>` : ''}${nx ? `<button class="btn primary" data-go="#/karte/${nx.id}">Weiter: ${esc(nx.name)}</button>` : ''}<button class="btn" data-go="#/karte/${s.level || S.tab}">Zur Karte</button></div></article>`;
  current = null; window.scrollTo(0, 0);
}
const card = (t, pts) => `<section class="frag reveal fresh"><p class="eyebrow">Sternkarte entdeckt</p><h2>${esc(t)}</h2><ul class="summary">${pts.map(p => `<li>${md(p)}</li>`).join('')}</ul></section>`;

// ---------- Quest ----------
function questView(id) {
  const L = lessonById(id); if (!L || !G.lessonUnlocked(id)) { location.hash = '#/karte'; return; } const Q = L.quest, gaps = [], ins = !Q;
  const lines = Q ? Q.lines : G.inscription(id);
  const gap = (o, a, h) => { gaps.push({ a, h, tried: 0, ok: false }); return `<span class="qgap no-lupe" data-g="${gaps.length - 1}"><span class="qopts">${shuffle(o).map(x => `<button class="qopt" data-o="${attr(x)}">${optHtml(x, h)}</button>`).join('')}</span></span>`; };
  const rows = lines.map((q, i) => { if (ins) return `<div class="qpara ins" data-p="${i}"><span class="q-big dv">${esc(q.z || toDeva(q.sk))}</span><span>${gap(q.o, q.a, 'ia')}<small class="muted q-de" hidden>${esc(q.de)}</small></span></div>`; const h = q[0].split(/(\{\{.+?\}\})/).map(p => { const m = p.match(/^\{\{(.+)\}\}$/); if (!m) return words(p); const o = m[1].split('|'); return gap(o, o[0], 'sk'); }).join(''); return `<div class="qpara" data-p="${i}">${sayBtn(q[0].replace(/\{\{.+?\}\}/g, ' '))}<span><span class="dv">${h}</span><small class="q-t">${esc(q[1])}</small></span></div>`; }).join('');
  view.innerHTML = `<button class="btn ghost back" data-go="#/lektion/${id}">${ICON.back} ${esc(L.planet)}</button><header class="lv-head"><p class="eyebrow">Quest</p><h1>${esc(Q ? Q.title : 'Die Inschrift')}</h1><p class="lead">${esc(Q ? Q.intro : 'Auf einem schwebenden Stein stehen alte Zeichen. Lies jedes laut und wähle die richtige Umschrift.')}</p></header><article class="card quest">${rows}</article><div id="qe"></div>`;
  $('.quest').addEventListener('click', e => {
    const b = e.target.closest('.qopt'); if (!b) return; e.stopPropagation(); const el = b.closest('.qgap'), g = gaps[+el.dataset.g]; if (g.ok || b.disabled) return;
    if (b.dataset.o === g.a) { g.ok = true; el.classList.add('solved', g.tried ? 'late' : 'first'); el.innerHTML = g.h === 'ia' ? `<b>${esc(g.a)}</b>` : words(g.a); const row = el.closest('.qpara'), d = $('.q-de', row); if (d) d.hidden = false; G.correct({ base: 15, anchor: el }); const pi = +row.dataset.p; const full = ins ? lines[pi].z ? G.Z_BY_(lines[pi].z).a : lines[pi].sk : lines[pi][0].replace(/\{\{(.+?)\}\}/g, (_, x) => x.split('|')[0]); const done = !row.querySelector('.qopts'); if (done) { const sb = $('.say', row); if (sb) sb.dataset.say = full; } speech.say(done ? full : g.a); if (gaps.every(x => x.ok)) qDone(); }
    else { g.tried++; b.disabled = true; b.classList.add('wrong'); if (G.wrong({ dmg: 5, anchor: b })) emergency(); }
  });
  function qDone() { const st = lessonState(id), pct = Math.round(100 * gaps.filter(g => !g.tried).length / gaps.length), f = !st.questDone; st.questDone = true; st.quest = Math.max(st.quest, pct); if (pct === 100) G.bonus(40, 'Quest ohne Fehler'); if (f) fragToast(id); save();
    $('#qe').innerHTML = `<article class="card result"><p class="eyebrow">Quest erfüllt</p><h2>${pct} % beim ersten Versuch</h2><div class="row"><button class="btn primary" data-go="#/lektion/${id}">Zum Planeten</button>${ins ? '' : `<button class="btn" id="qw">${ICON.pen} Text abschreiben</button>`}</div></article>`; const w = $('#qw'); if (w) w.onclick = () => startWriting({ title: Q.title, tasks: textTasks(lines.slice(0, 3).map(l => l[0].replace(/\{\{(.+?)\}\}/g, (_, x) => x.split('|')[0])).join(' ')), back: '#/lektion/' + id }); $('#qe').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
}

// ---------- Shop ----------
const SHOP_TABS = [['look', 'Aussehen'], ['weapon', 'Werkzeuge'], ['armor', 'Rüstung'], ['gear', 'Vorräte']];
function shopItemCount() { return Object.keys(FORM).length + Object.values(SHOP).reduce((n, c) => n + Object.keys(c.items).length, 0); }
function shopView(tab = 'look') {
  if (!SHOP_TABS.some(([t]) => t === tab)) tab = 'look';
  const eq = S.inv.eq;
  const owned = (slot, id, it) => it.price === 0 || S.inv.owned.includes(`${slot}:${id}`);
  const st = G.stats();
  const badge = it => [it.def ? `${ICON.shield} +${it.def}` : '', it.crit ? `Krit ${it.crit} %` : '', it.pts ? `+${it.pts} ${ICON.coin}` : ''].filter(Boolean).join(' · ');
  const preview = (slot, id) => {
    const e = { ...eq, [slot]: id };
    const ex = slot !== 'form' && SHOP[slot].excludes; if (ex) e[ex] = null;
    return wesenSVG(e, { size: 74, level: S.lvl });
  };
  const item = (slot, id, it) => {
    const has = owned(slot, id, it), on = (eq[slot] || (slot === 'werkzeug' ? 'feder' : null)) === id;
    const must = slot === 'form' || SHOP[slot]?.must;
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
      ${cat.excludes ? `<p class="muted tiny">${slot === 'helm' ? 'Ein Helm ersetzt die Krone.' : 'Eine Krone ersetzt den Helm.'}</p>` : ''}
      <div class="shop-grid">${Object.entries(cat.items).map(([id, it]) => item(slot, id, it)).join('')}</div></section>`; };
  const slotsOf = kind => Object.keys(SHOP).filter(k => SHOP[k].kind === kind);
  const stock = { hint: S.inv.hint, hint3: S.inv.hint, boost: S.inv.boost, boost3: S.inv.boost, revive: S.inv.revive || 0 };
  const body = {
    look: `<section><h2>Gestalt</h2><div class="shop-grid">${Object.entries(FORM).map(([id, f]) => item('form', id, f)).join('')}</div></section>${slotsOf('look').map(section).join('')}`,
    weapon: `<p class="notice info">Werkzeuge wirken beim Lösen der Knoten: <b>Krit-Chance</b> = Chance auf doppelten Griff am Knoten, <b>+${ICON.coin}</b> = mehr Sternenstaub pro richtiger Antwort.</p>${section('werkzeug')}`,
    armor: `<p class="notice info">Jedes Rüstungsteil erhöht deine <b>maximale Rüstung</b>, solange es angelegt ist. Rüstung fängt Schaden ab, bevor HP verloren gehen. Beim Kauf wird die neue Rüstung sofort aufgeladen.</p>${slotsOf('armor').map(section).join('')}`,
    gear: `<div class="gear-list">${Object.entries(GEAR).map(([id, g]) => `
      <div class="gear"><div><b>${esc(g.name)}</b><p class="muted">${esc(g.desc)}${id in stock ? ` · Vorrat: ${stock[id]}` : ''}</p></div>
      <button class="btn" data-gear="${id}" ${S.points < g.price ? 'disabled' : ''}>${ICON.coin} ${g.price}</button></div>`).join('')}
      ${S.inv.boost > 0 ? `<div class="gear use"><div><b>Resonanz-Zünder benutzen</b><p class="muted">15 s doppelte Punkte, jetzt sofort (Vorrat ${S.inv.boost})</p></div><button class="btn primary" id="use-boost">${ICON.bolt} Zünden</button></div>` : ''}</div>`
  }[tab];
  view.innerHTML = `
    <header class="lv-head shop-head"><div>${wesenSVG(eq, { size: 120, level: S.lvl })}</div><div><p class="eyebrow">Sternenbasar · ${shopItemCount() + Object.keys(GEAR).length} Angebote</p><h1>${ICON.coin} ${S.points}</h1>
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
    const ex = slot !== 'form' && SHOP[slot].excludes; if (ex) S.inv.eq[ex] = null;
    G.clampArmor();
  };
  view.onclick = e => {
    const buy = e.target.closest('[data-buy]'), eqb = e.target.closest('[data-eq]'), gb = e.target.closest('[data-gear]');
    if (buy) {
      const [slot, id] = buy.dataset.buy.split('|');
      const it = slot === 'form' ? FORM[id] : SHOP[slot].items[id];
      if (S.points < it.price || S.inv.owned.includes(`${slot}:${id}`)) return;
      S.points -= it.price; S.inv.owned.push(`${slot}:${id}`); wear(slot, id);
      if (it.def) S.armor = Math.min(G.armorCap(), S.armor + it.def);
      done(`Gekauft und angelegt: ${esc(it.name)}`);
    } else if (eqb) {
      const [slot, id] = eqb.dataset.eq.split('|');
      const must = slot === 'form' || SHOP[slot].must;
      if (S.inv.eq[slot] === id) { if (!must) { S.inv.eq[slot] = null; G.clampArmor(); } }
      else wear(slot, id);
      done();
    } else if (gb) {
      const id = gb.dataset.gear, g = GEAR[id];
      if (S.points < g.price) return;
      const cap = G.armorCap();
      const full = { shieldcell: S.armor >= cap, armor20: S.armor >= cap, armor50: S.armor >= cap, medkit: S.hp >= S.maxHp, repair: S.hp >= S.maxHp, fullrepair: S.hp >= S.maxHp }[id];
      if (full) { toast('Schon voll – der Sternenstaub bleibt bei dir.'); return; }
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


// ---------- Wesen: Profil & Einstellungen ----------
function profilView() {
  const vs = speech.voices(), h = Math.floor(S.seconds / 3600), mi = Math.floor(S.seconds / 60) % 60, d = speech.diag(), t = S.settings;
  view.innerHTML = `<header class="lv-head shop-head"><div>${wesenSVG(S.inv.eq, { size: 140, level: S.lvl })}</div><div><p class="eyebrow">Dein Schleifenwesen</p><h1><input class="name" id="name" value="${attr(S.name)}" maxlength="24" aria-label="Name"></h1><p class="muted">Level ${S.lvl} · ${S.correct} richtig · ${S.wrong} falsch · ${S.written} Mal geschrieben · ${h} h ${mi} min · ${LESSONS.filter(l => lessonState(l.id).passed).length}/${LESSONS.length} Planeten</p><p class="muted tiny"><i>Spanda</i> heißt „Schwingung“: In der Śaiva-Philosophie Kaschmirs ist sie das erste Pulsieren, aus dem alles entsteht. Ab Level 12 bekommt dein Wesen eine weitere Fraktal-Ebene.</p><button class="btn sm" data-go="#/shop">${ICON.bag} Einkleiden</button></div></header>
    <article class="card"><p class="eyebrow">Lernen</p><h2>Einstellungen</h2>
      <label class="field">Umschrift unter Devanāgarī<select id="s-ia">${[['auto', 'Automatisch: in Sektor 1 und 2 sichtbar, danach verdeckt'], ['on', 'Immer sichtbar'], ['blur', 'Immer verdeckt, Antippen deckt auf'], ['off', 'Nie']].map(([v, l]) => `<option value="${v}" ${t.iast === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      <label class="field">Wiederholungen je Zeichen<select id="s-re">${[[2, '2 Mal'], [3, '3 Mal'], [5, '5 Mal'], [8, '8 Mal']].map(([v, l]) => `<option value="${v}" ${G.reps() === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      ${[['autoplay', 'Sanskrit automatisch vorsprechen', t.autoplay], ['fx', 'Sound-Effekte', t.fx], ['nib', 'Rohrfeder-Strich (breite Spitze)', t.nib !== false], ['buddy', 'Dein Wesen begleitet dich am Bildschirm', t.buddy !== false], ['free', 'Freier Flug: alle Sektoren sofort offen', t.free]].map(([k, l, v]) => `<label class="switch"><input type="checkbox" data-set="${k}" ${v ? 'checked' : ''}> ${l}</label>`).join('')}
      <p class="tiny"><button class="btn ghost sm" id="bh">Begleiter zurück in die Ecke</button></p></article>
    <article class="card"><p class="eyebrow">Aussprache</p><h2>Stimme</h2><p class="muted">Eingebaut sind synthetische Aufnahmen: eine Hindi-Stimme, der Lautschrift für Sanskrit vorgegeben wurde. Jede Aufnahme wurde mit einer Sanskrit-Spracherkennung geprüft, ganz fehlerfrei ist die Stimme trotzdem nicht. Für Melodie und vedische Akzente hör zusätzlich echten Rezitationen zu.</p>
      <label class="field">Tonquelle<select id="src"><option value="auto">Eingebaute Aufnahmen</option><option value="device" ${t.source === 'device' ? 'selected' : ''} ${vs.length ? '' : 'disabled'}>Hindi-Stimme des Geräts${vs.length ? '' : ' (keine gefunden)'}</option></select></label>
      ${vs.length > 1 ? `<label class="field">Gerätestimme<select id="voice">${vs.map(v => `<option value="${attr(v.voiceURI)}" ${speech.voice() === v ? 'selected' : ''}>${esc(v.name)} (${esc(v.lang)})</option>`).join('')}</select></label>` : ''}
      <label class="field">Sprechtempo: <b id="rv">${t.rate.toFixed(2)}</b><input type="range" id="rate" min="0.5" max="1.2" step="0.05" value="${t.rate}"></label>
      <div class="row"><button class="btn" data-say="oṃ namaḥ śivāya">${ICON.play} Testen</button><button class="btn" id="dl">Alles offline speichern</button><span class="muted tiny" id="dls"></span></div>
      <details class="diag"><summary>Kein Ton?</summary><ul class="diag-list"><li>Aufnahmen: <b>${d.count || 'nicht geladen'}</b>${d.lastError ? ` · Fehler: <code>${esc(d.lastError)}</code>` : d.lastOk ? ` · zuletzt gespielt ✓ (${esc(d.route)})` : ''}</li><li>Audio: <b>${esc(audioState())}</b></li></ul><button class="btn sm" id="beep">Piepton testen</button><p class="tiny muted">Hörst du auch den Piepton nicht: Lautstärke, Stummmodus im Kontrollzentrum und verbundene Kopfhörer prüfen.</p></details></article>
    <article class="card" id="konto">${kontoCard()}</article>
    <article class="card"><p class="eyebrow">Spielstand</p><h2>Sichern und umziehen</h2><p class="muted">Dein Fortschritt wird nach jeder Antwort auf diesem Gerät gespeichert, auch offline. Mit Konto wandert er von selbst mit.</p><div class="row"><button class="btn primary" id="copy">Code kopieren</button><button class="btn" id="file">Als Datei sichern</button></div><label class="field">Code oder Datei-Inhalt einfügen<textarea id="imp" rows="3" placeholder="AK1.…"></textarea></label><div class="row"><button class="btn" id="di">Importieren</button><label class="btn">Datei wählen<input type="file" id="if" accept=".json,application/json" hidden></label></div><button class="btn ghost danger" id="reset">Alles zurücksetzen</button></article>
    <article class="card"><p class="eyebrow">Spielregeln</p><ul class="rules"><li>${ICON.coin}<span>Richtig: <b>+10</b> Sternenstaub, Quest-Lücke +15. Falsch: <b>−5</b>.</span></li><li>${ICON.bolt}<span><b>3 richtige in Folge</b>: 15 Sekunden Resonanz mit doppelten Punkten.</span></li><li>${ICON.heart}<span>Fehler kosten 10 HP, am Knoten 15. Richtige Antworten heilen +2. Bei 0 HP sammelt sich dein Wesen neu, der Fortschritt bleibt.</span></li><li>${ICON.pen}<span>Zeichen steigen mit jedem gelungenen Schreiben eine Stufe, ab Stufe 5 sind sie gemeistert. Stufe 4 und 5 gibt es erst an einem neuen Tag.</span></li><li>${ICON.pen}<span>Mit Apple Pencil oder anderem Stift darfst du die <b>Hand ablegen</b>. „Stift · Hand frei“ auf der Tafel antippen schaltet zurück zum Finger.</span></li><li>${ICON.knot}<span>Alle Planeten eines Sektors geschafft: Der Knoten wartet. Gelöst öffnet er den nächsten Sektor.</span></li></ul></article>
    <p class="muted tiny">Schriften: Tiro Devanagari Sanskrit und Noto Sans Devanagari (SIL OFL). Stimme: Piper „pratham“ (hi_IN), Datensatz CC BY-NC-SA 4.0. Klassische Texte: gemeinfrei, abgeglichen unter anderem mit GRETIL.</p>`;
  bindKonto();
  $('#name').onchange = e => { S.name = e.target.value.trim() || 'Spanda'; save(); };
  $('#s-ia').onchange = e => { t.iast = e.target.value; save(); setIa(); };
  $('#s-re').onchange = e => { t.reps = +e.target.value; save(); };
  $$('[data-set]').forEach(c => c.onchange = () => { const k = c.dataset.set; if (k === 'buddy') setBuddy(c.checked); else { t[k] = c.checked; save(); } }); $('#bh').onclick = resetBuddyPos;
  $('#src').onchange = e => { t.source = e.target.value; speech.setPrefs({ source: t.source }); save(); speech.say('namaste'); };
  const v = $('#voice'); if (v) v.onchange = () => { t.voiceURI = v.value; speech.setPrefs({ voiceURI: v.value }); save(); };
  $('#rate').oninput = e => { t.rate = +e.target.value; $('#rv').textContent = t.rate.toFixed(2); speech.setPrefs({ rate: t.rate }); save(); };
  $('#beep').onclick = () => fx('level', true);
  $('#dl').onclick = async e => { const b = e.currentTarget; if (!('caches' in window)) return toast('Dieser Browser kann nichts offline speichern.', 'warn'); b.disabled = true; const r = await cacheAll((x, n) => { const q = $('#dls'); if (q) q.textContent = `${x}/${n} Pakete`; }); const q = $('#dls'); if (q) q.textContent = r.failed ? `${r.failed} Pakete fehlen, bitte nochmal` : 'Alle Aufnahmen gespeichert ✓'; b.disabled = false; };
  $('#copy').onclick = async () => { const c = exportCode(); try { await navigator.clipboard.writeText(c); toast('Code kopiert.'); } catch (_) { $('#imp').value = c; $('#imp').select(); toast('Code steht im Feld, bitte von Hand kopieren.'); } };
  $('#file').onclick = exportFile;
  const imp = x => { try { importCode(x); speech.setPrefs(S.settings); toast('Spielstand importiert.'); renderHud(); profilView(); } catch (err) { toast('Import fehlgeschlagen: ' + esc(err.message), 'warn'); } };
  $('#di').onclick = () => imp($('#imp').value); $('#if').onchange = e => { const f = e.target.files[0]; if (f) f.text().then(imp); };
  $('#reset').onclick = () => { const m = modal(`<h2>Wirklich alles zurücksetzen?</h2><p>Fortschritt, Punkte, Einkäufe und eigene Mantras werden gelöscht.</p><div class="row"><button class="btn" data-close>Abbrechen</button><button class="btn danger" id="yes">Zurücksetzen</button></div>`); $('#yes', m.el).onclick = () => { resetAll(); if (sync.user) forcePush(); m.close(); renderHud(); location.hash = '#/karte'; }; };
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
sync.onChange(rerenderKonto);
window.addEventListener('ak-sync-loaded', e => { renderHud(); if (current) return; const p = (location.hash || '#/karte').split('/')[1]; if (['karte', 'shop', 'lektion', ''].includes(p)) route(); if (!(e.detail && e.detail.quiet)) toast('Spielstand vom Konto geladen und zusammengeführt.'); });

function intro() {
  if (S.seenIntro) return;
  modal(`<div class="center">${wesenSVG(S.inv.eq, { size: 150, level: 12 })}<p class="eyebrow">Am Anfang war der Klang</p><h2>${dv('namaste')}</h2><p>Das ist <b>Spanda</b>, ein Wesen aus Schleifen und Fraktalen. Gemeinsam reist ihr durch sieben Nebel: erst die <b>Schrift</b>, dann Klang und Grammatik, am Ende <b>Mantras und Bücher</b>.</p><p>Du schreibst viel von Hand, mit Finger, Stift oder Maus. So prägen sich die Zeichen ein.</p><button class="btn primary big" data-close data-say="namaste">Los geht’s</button></div>`, { onClose: () => { S.seenIntro = true; save(); } });
}
renderHud(); route(); intro(); startSync(); startBuddy();
try {
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    const hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => {
      // beim Zurückkehren in die App nach einer neuen Version schauen
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') r.update().catch(() => {}); });
    }).catch(() => {});
    // Neue Version aktiv → einmal neu laden, damit alle Dateien zusammenpassen
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || reloaded) return;
      reloaded = true;
      if (performance.now() < 15000) return location.reload(); // gerade erst geöffnet → sofort
      const bar = document.createElement('button');
      bar.className = 'btn primary update-bar'; bar.textContent = 'Neue Version da – tippen zum Laden';
      bar.onclick = () => location.reload();
      document.body.appendChild(bar);
    });
  }
} catch (_) { /* in abgeschotteten Rahmen nicht erlaubt */ }
