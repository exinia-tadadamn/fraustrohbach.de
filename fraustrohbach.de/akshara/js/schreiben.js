// Schreib-Oberfläche: eine Aufgabe mit Tafel und Knöpfen, die Schreibwerkstatt und der Schreiben-Reiter.
import { S, save, lessonState } from './state.js';
import { LESSONS } from './content.js';
import { ZEICHEN } from './data/zeichen.js';
import { $, $$, esc, ICON, dv, ia, sayBtn, toast, fx, modal } from './ui.js';
import { toDeva } from './sanskrit.js';
import { signPad, wordPad, chunks, signSVG, strokesOf, Pad, classify, loadFonts } from './schrift.js';
import { speech } from './speech.js';
import { input } from './buecher.js';
import * as G from './game.js';

const T = z => G.Z_BY_(z).t;
const tool = (id, ic, l) => `<button class="btn sm" data-tool="${id}">${ic} ${l}</button>`;
// task: { sign, phase } oder { word, deva?, guide }. done({ ok, skipped }) nach gelungener oder aufgelöster Aufgabe
export function writeTask(host, task, { done, strict = false } = {}) {
  const z = task.sign; let ph = z ? task.phase || 'kopf' : null; const parts = z ? [z] : (task.deva ? [{ i: task.word, d: task.deva }] : chunks(task.word).map(i => ({ i, d: toDeva(i) })));
  let i = 0, bad = 0, allOk = true, P = null, over = false;
  const msg = (t, c = '') => { const m = $('.pad-msg', host); if (m) { m.innerHTML = t; m.className = 'pad-msg ' + c; } };
  const finish = (ok, x = {}) => { if (over) return; over = true; const tl = $('.pad-tools', host); if (tl && !x.shown) tl.innerHTML = ''; done && done({ ok, ...x }); };
  function part() {
    bad = 0; const p = parts[i];
    host.innerHTML = `${parts.length > 1 ? `<p class="pad-parts">${parts.map((q, n) => `<span class="${n < i ? 'ok' : n === i ? 'on' : ''}">${n < i || task.guide ? dv(q.d) : esc(q.i)}</span>`).join('')}</p>` : ''}<div class="pad"></div><p class="pad-msg" aria-live="polite"></p><div class="pad-tools"></div>`;
    const box = $('.pad', host), tl = $('.pad-tools', host);
    if (z) {
      P = signPad(box, z, ph, { onSwitch: () => { ph = 'nachziehen'; tl.innerHTML = tool('hint', ICON.eye, 'Strich zeigen'); msg('Folge der violetten Spur.'); }, onMsg: (t, ok) => { msg(esc(t), ok ? 'gut' : 'schlecht'); if (!ok) fx('bad'); }, onDone: r => { if (ph === 'zeigen') { tl.innerHTML = tool('re', ICON.repeat, 'Nochmal zeigen') + `<button class="btn primary" data-tool="ok">Jetzt du</button>`; } else { fx('ok'); G.wrote(z, true, 'nachziehen'); finish(true, { tries: r.tries }); } } });
      tl.innerHTML = ph === 'zeigen' ? tool('re', ICON.repeat, 'Nochmal zeigen') + `<button class="btn primary" data-tool="ok">Jetzt du</button>` : ph === 'nachziehen' ? tool('hint', ICON.eye, 'Strich zeigen') : tool('undo', ICON.undo, 'Strich zurück') + tool('clear', ICON.x, 'Leeren') + tool('hint', ICON.eye, 'Kurz zeigen') + `<button class="btn primary" data-tool="check">Prüfen</button>`;
      msg(ph === 'zeigen' ? `${strokesOf(z).length} ${strokesOf(z).length === 1 ? 'Strich' : 'Striche'}. Schau zu, oder schreib gleich los.` : ph === 'nachziehen' ? 'Fahre beim violetten Punkt los und folge der Spur.' : 'Schreibe frei. Die gestrichelte Linie ist die Kopflinie.');
    } else {
      P = wordPad(box, p.d, { guide: !!task.guide });
      tl.innerHTML = tool('undo', ICON.undo, 'Strich zurück') + tool('clear', ICON.x, 'Leeren') + tool('guide', ICON.eye, 'Vorlage') + `<button class="btn primary" data-tool="check">Prüfen</button>`;
      msg(task.guide ? 'Schreibe über die Vorlage. Kopflinie zuletzt, über das ganze Wort.' : `Schreibe „${esc(p.i)}“ aus dem Kopf.`);
    }
    tl.onclick = e => {
      const b = e.target.closest('[data-tool]'); if (!b) return; const t = b.dataset.tool;
      if (t === 're') P.replay(); if (t === 'ok') finish(true, { shown: true }); if (t === 'undo') P.undo(); if (t === 'clear') P.clear(); if (t === 'hint') P.hint(); if (t === 'guide') { P.guide(); if (strict) allOk = false; }
      if (t === 'yes') { G.wrote(z, true); nextPart(true); } if (t === 'no') nextPart(false);
      if (t === 'check') {
        const r = z ? P.check() : P.check(G.lookalikes(p.i, 3).map(x => toDeva(x)).filter(x => x !== p.d));
        if (!r) return msg('Die Tafel ist noch leer.');
        if (r.ok) { fx('ok'); G.wrote(z, true); msg(`${r.s > .92 ? 'Wunderschön!' : 'Gut lesbar!'} ${esc(r.tip)}`, 'gut'); P.solve(); setTimeout(() => nextPart(true), r.tip ? 1500 : 750); tl.innerHTML = ''; return; }
        bad++; fx('bad'); const w = r.other ? `Das sieht eher aus wie ${dv(r.other)} (${esc(z ? T(r.other) : '')}${z ? '' : ia(r.other, 'force')}).` : esc(r.tip);
        if (bad < 2) { msg(`${w} Versuch es nochmal.`, 'schlecht'); P.clear(); return; }
        P.solve(); msg(`${w} Violett siehst du das Muster.`, 'schlecht'); tl.innerHTML = (r.s >= (z ? .5 : .64) ? tool('yes', ICON.check, 'Meins stimmt') : '') + `<button class="btn primary" data-tool="no">Weiter</button>`;
      }
    };
  }
  function nextPart(ok) { if (!host.isConnected || over) return; if (!ok) { allOk = false; if (z) G.wrote(z, false); } i++; if (i < parts.length) part(); else finish(allOk); }
  part(); return { finish };
}

// ---------- Schreibwerkstatt: Folge von Aufgaben ----------
// Bei diesen Zeichen hat die Prüfung der Aufnahme (tools/akshara/stimme.py) den Laut nicht erkannt
const UNSICHER = new Set(["अ", "ई", "उ", "ऊ", "ऋ", "ॠ", "ऌ", "औ", "ङ", "ञ", "ट", "ड", "ढ", "ण", "म", "र", "ळ", "कू", "कृ"]);
let job = null;
// Angefangene Werkstatt merken (je Gerät), damit man Pausen machen kann
const REST = 'akshara.werkstatt', rest = () => { try { return JSON.parse(localStorage.getItem(REST) || '{}'); } catch (_) { return {}; } };
const keep = (key, v) => { if (!key) return; const r = rest(); if (v) r[key] = v; else delete r[key]; try { localStorage.setItem(REST, JSON.stringify(r)); } catch (_) {} };
export const pausedAt = key => { const r = rest()[key]; return r && r.i > 0 ? `${r.i + 1}/${r.tasks.length}` : ''; };
export function startWriting(cfg) { const r = cfg.key && rest()[cfg.key]; job = { i: 0, ok: 0, ...cfg, ...(r ? { tasks: r.tasks, i: r.i, ok: r.ok } : {}) }; if (location.hash === '#/schreibstation') stationView($('#view')); else location.hash = '#/schreibstation'; }
export function stationView(view) {
  const j = job; if (!j) { location.hash = '#/schreiben'; return; }
  if (j.i >= j.tasks.length) { job = null; keep(j.key); save(); G.hud(); view.innerHTML = `<article class="card result center"><p class="eyebrow">${esc(j.title)}</p><h1>Geschrieben</h1><p class="lead">${j.ok} von ${j.tasks.filter(t => t.phase !== 'zeigen').length} beim ersten Anlauf.</p><p class="muted">Insgesamt hast du ${S.written} Zeichen und Wörter von Hand geschrieben.</p><div class="row" style="justify-content:center"><button class="btn primary" data-go="${j.back}">Weiter</button><button class="btn" id="re">Nochmal</button></div></article>`; $('#re').onclick = () => startWriting({ ...j, key: null, i: 0, ok: 0, onDone: null }); if (j.onDone) j.onDone(); return; }
  const t = j.tasks[j.i], Z = t.sign && G.Z_BY_(t.sign);
  const lab = t.sign ? { zeigen: 'Zuschauen', nachziehen: 'Nachziehen', kopf: 'Aus dem Kopf' }[t.phase] + (t.of > 1 ? ` · ${t.n} von ${t.of}` : t.mix ? ' · Gemischt' : '') : t.guide ? 'Mit Vorlage' : 'Aus dem Kopf';
  view.innerHTML = `<div class="sess-head"><button class="btn ghost" id="quit" aria-label="Beenden">${ICON.x}</button><div class="sess-t"><p class="eyebrow">${esc(j.title)}</p><div class="bar prog"><i style="width:${100 * j.i / j.tasks.length}%"></i></div></div><span class="readout">${j.i + 1}/${j.tasks.length}</span></div>
    <article class="card wcard"><div class="w-head"><div><p class="eyebrow">${lab}</p><h2>${t.sign ? esc(Z.t) : esc(t.word)}</h2><p class="muted">${esc(t.sign ? Z.h : t.de || '')}</p></div>${sayBtn(t.sign ? Z.a : t.word, 'big')}</div>${t.sign && t.phase !== 'kopf' ? `<p class="merk">${esc(Z.m)}</p>` : ''}<div id="wt"></div></article>
    <button class="btn ghost" id="skip">Überspringen</button>`;
  $('#quit').onclick = () => { job = null; location.hash = j.back; }; const next = () => { if (job !== j || !view.isConnected || location.hash !== '#/schreibstation') return; j.i++; keep(j.key, { tasks: j.tasks, i: j.i, ok: j.ok }); stationView(view); };
  $('#skip').onclick = next; if (S.settings.autoplay && (!t.sign || t.phase !== 'kopf' || j.i === 0) && !(t.n > 1)) speech.say(t.sign ? Z.a : t.word); else if (t.sign && t.phase === 'kopf') speech.say(Z.a);
  writeTask($('#wt'), t, { done: r => { if (!r.shown) { if (!r.ok && t.sign && !t.again) j.tasks.splice(Math.min(j.i + 3, j.tasks.length), 0, { sign: t.sign, phase: 'nachziehen' }, { sign: t.sign, phase: 'kopf', again: true }); if (r.ok) { j.ok++; G.gain(t.phase === 'nachziehen' ? 3 : 6, $('#wt')); } save(); G.hud(); } setTimeout(next, r.shown ? 0 : t.phase === 'nachziehen' ? 650 : 100); } });
}
export const textTasks = (text, guide = true) => chunks(text.replace(/\|/g, ' ')).map(w => ({ word: w, guide }));

// ---------- Reiter „Schreiben“ ----------
export function schreibenView(view, arg) {
  if (arg) return signView(view, decodeURIComponent(arg));
  const kn = new Set(LESSONS.filter(l => l.signs && lessonState(l.id).learn).flatMap(l => l.signs)), g = {}; ZEICHEN.forEach(z => (g[z.g] ||= []).push(z));
  const weak = [...kn].sort((a, b) => ((S.signs[a] || {}).m || 0) - ((S.signs[b] || {}).m || 0)).slice(0, 8), done = ZEICHEN.filter(z => (S.signs[z.d] || {}).m >= 5).length;
  view.innerHTML = `<header class="lv-head"><p class="eyebrow">Schreibtafel</p><h1>Von Hand gelernt</h1><p class="muted">${S.written} Mal geschrieben · ${done} von ${ZEICHEN.length} Zeichen gemeistert</p></header>
    <div class="quick"><button class="btn primary" id="ub" ${weak.length ? '' : 'disabled'}>${ICON.pen} Schwächste üben</button><button class="btn" data-go="#/regen">${ICON.plane} Zeichenregen</button><button class="btn" id="fb">${ICON.eye} Freie Tafel</button><button class="btn" id="wo">${ICON.book} Eigenes Wort</button></div>
    ${Object.entries(g).map(([n, zs]) => `<div class="gr-h"><h2>${esc(n)}</h2><button class="btn sm" data-reihe="${esc(n)}">${ICON.pen} Alle ${zs.length} üben</button></div><div class="zgrid">${zs.map(z => { const m = (S.signs[z.d] || {}).m || 0; return `<button class="zk ${m >= 5 ? 'gold' : kn.has(z.d) ? '' : 'neu'}" data-go="#/schreiben/${encodeURIComponent(z.d)}"><span class="dv">${esc(z.d)}</span><b>${esc(z.t)}</b><i>${[0, 1, 2, 3, 4].map(k => `<s class="${k < m ? 'on' : ''}"></s>`).join('')}</i></button>`; }).join('')}</div>`).join('')}`;
  $('#ub').onclick = () => startWriting({ title: 'Schwächste Zeichen', tasks: G.signTasks(weak), back: '#/schreiben' });
  $$('[data-reihe]').forEach(b => b.onclick = () => startWriting({ title: b.dataset.reihe, key: 'reihe:' + b.dataset.reihe, tasks: G.signTasks(g[b.dataset.reihe].map(z => z.d)), back: '#/schreiben' }));
  $('#fb').onclick = () => freeBoard();
  $('#wo').onclick = () => { const m = modal(`<h2>Was willst du schreiben?</h2><label class="field">Umschrift oder Devanāgarī<input class="search" id="ow" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="namaste, dein Name, ein Mantra …"></label><p class="m-big dv" id="ov"></p><div class="row"><button class="btn primary" id="og">Mit Vorlage</button><button class="btn" id="oh">Aus dem Kopf</button></div>`); const v = () => input($('#ow', m.el).value).trim().slice(0, 200); $('#ow', m.el).oninput = () => { $('#ov', m.el).textContent = toDeva(v()); }; const go = gd => { const t = textTasks(v(), gd); if (!t.length) return; m.close(); startWriting({ title: 'Eigenes Wort', tasks: t, back: '#/schreiben' }); }; $('#og', m.el).onclick = () => go(true); $('#oh', m.el).onclick = () => go(false); };
}
function signView(view, z) {
  const Z = G.Z_BY_(z); if (!Z) { location.hash = '#/schreiben'; return; } const i = ZEICHEN.indexOf(Z), nb = [ZEICHEN[i - 1], ZEICHEN[i + 1]]; let ph = 'zeigen', runde = 1; const R = G.reps();
  const run = () => { view.innerHTML = `<button class="btn ghost back" data-go="#/schreiben">${ICON.back} Alle Zeichen</button><article class="card wcard"><div class="w-head"><div><p class="eyebrow">${esc(Z.g)}</p><h2>${esc(Z.t)} <span class="dv" style="font-size:1.5em">${esc(z)}</span></h2><p class="muted">${esc(Z.h)}</p></div>${sayBtn(Z.a, 'big')}</div><p class="merk">${esc(Z.m)}</p>${UNSICHER.has(z) ? `<p class="muted tiny">Diesen Laut trifft die künstliche Stimme allein nicht sicher. Verlass dich auf die Beschreibung: ${esc(Z.h)}</p>` : ''}<div class="tabs">${[['zeigen', 'Zuschauen'], ['nachziehen', 'Nachziehen'], ['kopf', 'Aus dem Kopf']].map(([k, l]) => `<button class="tab ${k === ph ? 'on' : ''}" data-ph="${k}">${l}${k === ph && k !== 'zeigen' ? ` <small>${Math.min(runde, R)}/${R}</small>` : ''}</button>`).join('')}</div><div id="wt"></div></article>
    <div class="folge">${signSVG(z, { size: 120, numbers: true, color: '#94a3b8' })}<p class="muted tiny">Zahlen = Reihenfolge und Startpunkt der Striche</p></div><div class="quick">${nb.map((n, k) => n ? `<button class="btn" data-go="#/schreiben/${encodeURIComponent(n.d)}">${k ? 'Nächstes' : 'Voriges'}: ${esc(n.t)}</button>` : '<span></span>').join('')}</div>`;
    $$('[data-ph]').forEach(b => b.onclick = () => { ph = b.dataset.ph; runde = 1; run(); });
    writeTask($('#wt'), { sign: z, phase: ph }, { done: r => { save(); if (r.shown) { ph = 'nachziehen'; return run(); } if (r.ok) G.gain(2, $('#wt')); G.hud(); const m = (S.signs[z] || {}).m || 0; const war = ph === 'zeigen' ? 'nachziehen' : ph; if (r.ok) runde++; if (runde > R && war === 'kopf') { toast(`${esc(Z.t)}: Stufe ${m} von 5, schon ${S.signs[z].n} Mal geschrieben`); runde = 1; } setTimeout(() => { if (!location.hash.includes(encodeURIComponent(z)) ) return; if (war === 'nachziehen' && runde > R) { ph = 'kopf'; runde = 1; } else ph = war; run(); }, 700); } }); };
  run(); speech.say(Z.a);
}
function freeBoard() {
  const m = modal(`<div class="center"><h2>Freie Tafel</h2><p class="muted tiny">Schreibe ein einzelnes Zeichen. Die App rät, welches es ist.</p><div class="pad" id="fp"></div><div id="fr" class="rate"></div><div class="row"><button class="btn" id="fc">Leeren</button><button class="btn" data-close>Schließen</button></div></div>`);
  let t; const p = new Pad($('#fp', m.el), { ratio: .8, onStart: () => clearTimeout(t), onStroke: () => { t = setTimeout(() => { const r = classify(p.strokes).slice(0, 4); $('#fr', m.el).innerHTML = r[0].s < .5 ? '<p class="muted">Noch nicht erkennbar.</p>' : r.map((x, i) => `<button class="lt ${i ? '' : 'on'}" data-say="${esc(G.Z_BY_(x.z).a)}"><span class="dv">${esc(x.z)}</span><b>${esc(T(x.z))}</b><small>${Math.round(x.s * 100)} %</small></button>`).join(''); }, 500); } });
  $('#fc', m.el).onclick = () => { p.clear(); $('#fr', m.el).innerHTML = ''; };
}
loadFonts();
