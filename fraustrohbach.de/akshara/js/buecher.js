// Bücher: Bibliothek, Mantra-Werkstatt, freies Lesen, Nachschlagen.
import { S, save } from './state.js';
import { LEVELS } from './content.js';
import { BUECHER } from './data/buecher.js';
import { GOTT, KRAFT, DUNKEL, SEGEN, form } from './data/gottheiten.js';
import { NOMEN, VERBEN } from './data/lexikon.js';
import { ZEICHEN } from './data/zeichen.js';
import { $, $$, esc, attr, ICON, dv, ia, words, sayBtn, skBlock, md, modal, toast } from './ui.js';
import { normalize, toDeva, syllables, metre, lautschrift, joinAll, sandhi } from './sanskrit.js';
import { CASES, NUMS, TYPE_NAME, PRON, TENSES, decline, conjugate } from './grammatik.js';
import { find } from './woerter.js';
import { clean, DICT } from './lupe.js';
import { speech } from './speech.js';
import * as G from './game.js';

const TABS = [['bibliothek', 'Bibliothek'], ['werkstatt', 'Mantra-Werkstatt'], ['frei', 'Frei lesen'], ['tafeln', 'Tafeln'], ['atlas', 'Atlas']];
const tabs = on => `<div class="tabs" role="tablist">${TABS.map(([t, l]) => `<button role="tab" class="tab ${t === on ? 'on' : ''}" data-go="#/buecher/${t}">${l}</button>`).join('')}</div>`;
const head = (e, h, p) => `<header class="lv-head"><p class="eyebrow">${e}</p><h1>${h}</h1><p class="muted">${p}</p></header>`;
// Eingabe glätten: Devanāgarī, IAST oder Harvard-Kyoto. Bei IAST sind Großbuchstaben nur Satzanfänge.
export const input = t => { t = String(t).replace(/[\u0951\u0952]/g, ''); return normalize(/[āīūṛṝṃṁḥṅñṭḍṇśṣ]/i.test(t) && !/[\u0900-\u097F]/.test(t) ? t.toLowerCase() : t); };

export function buecherView(view, tab = 'bibliothek', arg) {
  if (tab === 'buch') return buch(view, arg);
  ({ werkstatt, frei, tafeln, atlas }[tab] || bibliothek)(view, arg);
}
// ---------- Bibliothek ----------
function bibliothek(view) {
  view.innerHTML = tabs('bibliothek') + head('Bibliothek', 'Echte Texte lesen', 'Zeile für Zeile mit Aufnahme, Wort-für-Wort-Schlüssel und Übersetzung. Alle Bücher sind immer offen; die Sektor-Angabe sagt, ab wann es leicht wird.') +
    `<div class="regal">${BUECHER.map(b => { const n = S.read[b.id] || 0; return `<button class="buch" data-go="#/buecher/buch/${b.id}" style="--h:${LEVELS.find(l => l.id === b.level).hue}"><span class="dv">${esc(toDeva(b.title))}</span><b>${esc(b.de)}</b><small>${esc(b.art)} · ab ${b.level} · ${b.lines.length} Zeilen</small><span class="bar"><i style="width:${100 * n / b.lines.length}%"></i></span></button>`; }).join('')}</div>`;
}
function buch(view, id) {
  const b = BUECHER.find(x => x.id === id); if (!b) return bibliothek(view); let open = new Set();
  view.innerHTML = `<button class="btn ghost back" data-go="#/buecher">${ICON.back} Bibliothek</button><header class="lv-head"><p class="eyebrow">${esc(b.art)} · ${b.level}</p><h1 class="dv">${esc(toDeva(b.title))}</h1><p class="lead">${esc(b.de)}</p><p class="muted tiny">${esc(b.src)}</p></header>
    <p class="notice">Lies jede Zeile zuerst laut. Tippe dann auf „Schlüssel“, um sie aufzulösen, oder auf ein Wort für die Lupe.</p>
    <article class="card text">${b.lines.map((z, i) => `<section class="zeile" data-i="${i}"><div class="z-t">${sayBtn(z[0].replace(/\|/g, ''))}<p class="dv" lang="sa">${words(z[0])}</p></div>${`<p class="z-ia">${ia(z[0].replace(/\|/g, ''))}</p>`}
      <button class="btn ghost sm z-k">${ICON.eye} Schlüssel</button><div class="z-g" hidden><div class="gloss">${z[1].map(w => `<span>${dv(w[0])}<i class="ia force">${esc(w[0])}</i><small>${esc(w[1])}</small></span>`).join('')}</div><p class="z-de">${esc(z[2])}</p></div></section>`).join('')}</article>
    <div class="row"><button class="btn primary" id="all">${ICON.play} Alles vorlesen</button><button class="btn" id="wr">${ICON.pen} Abschreiben</button></div>`;
  view.querySelectorAll('.z-k').forEach(k => k.onclick = () => { const s = k.closest('.zeile'), g = $('.z-g', s), i = +s.dataset.i; g.hidden = !g.hidden; if (!open.has(i)) { open.add(i); if (i + 1 > (S.read[id] || 0) && open.size > (S.read[id] || 0)) { S.read[id] = open.size; G.gain(3, k); save(); G.hud(); if (open.size === b.lines.length) G.bonus(60, `„${esc(b.de)}“ gelesen`); } } });
  $('#all').onclick = async () => { for (const [i, z] of b.lines.entries()) { const s = $(`.zeile[data-i="${i}"]`); if (!s) return; $$('.zeile').forEach(x => x.classList.toggle('jetzt', x === s)); s.scrollIntoView({ block: 'center', behavior: 'smooth' }); await speech.say(z[0].replace(/\|/g, '')); await new Promise(r => setTimeout(r, 650)); } $$('.zeile').forEach(x => x.classList.remove('jetzt')); };
  $('#wr').onclick = () => write(b.lines.map(z => z[0].replace(/\|/g, '')).slice(0, 4).join(' '), b.de);
}
const write = (text, title) => window.dispatchEvent(new CustomEvent('ak-write', { detail: { text, title } }));

// ---------- Werkstatt ----------
const opt = (l, i) => l.map((w, n) => `<option value="${n}" ${n === i ? 'selected' : ''}>${esc(w[0] + ' – ' + w[2])}</option>`).join('');
const ALLE = [...GOTT, ...KRAFT], de = w => w[2].split(',')[0].replace(/ \(.*/, '');
const MUSTER = {
  namah: { n: 'Verneigung', f: 'oṃ + Dativ + namaḥ', s: [['Wem?', ALLE, 0]], b: true, m: ([x], bija) => [`oṃ ${bija && x[3] ? x[3] + ' ' : ''}${form(x, 'dat')} namaḥ`, `Om, Verneigung: ${de(x)}`] },
  vande: { n: 'Verehrung', f: 'vande + Akkusativ', s: [['Wen?', ALLE, 25]], m: ([x]) => [`vande ${form(x, 'acc')}`, `Ich verehre: ${de(x)}`] },
  sharanam: { n: 'Zuflucht', f: 'Akkusativ + śaraṇaṃ gacchāmi', s: [['Wozu?', ALLE, 29]], m: ([x]) => [joinAll([form(x, 'acc'), 'śaraṇaṃ', 'gacchāmi']), `Ich nehme Zuflucht: ${de(x)}`] },
  weg: { n: 'Weg-Mantra', f: 'Ablativ + mā + Akkusativ + gamaya', s: [['Weg von', DUNKEL, 0], ['Hin zu', KRAFT, 0]], m: ([x, y]) => [joinAll([form(x, 'abl'), 'mā', form(y, 'acc'), 'gamaya']), `Führe mich. Weg von: ${de(x)}. Hin zu: ${de(y)}`] },
  segen: { n: 'Segen', f: 'sarve bhavantu + Plural', s: [['Alle mögen sein', SEGEN.map(s => [s[0], '', s[1]]), 0], ['… und', SEGEN.map(s => [s[0], '', s[1]]), 3]], m: ([x, y]) => [`sarve bhavantu ${x[0]} | sarve santu ${y[0]} ||`, `Alle mögen ${x[2]} sein, alle mögen ${y[2]} sein.`] },
  soham: { n: 'Ich-bin-Mantra', f: 'Nominativ + aham', s: [['Was bist du?', ALLE, 31]], m: ([x]) => [joinAll([form(x, 'nom'), 'aham']), `Ich bin: ${de(x)}`] },
  gayatri: { n: 'Gāyatrī', f: 'Dativ vidmahe · Dativ dhīmahi · tan no Nominativ pracodayāt', s: [['Erkennen', ALLE, 8], ['Meditieren über', ALLE, 0], ['Möge antreiben', ALLE, 9]], m: ([x, y, z]) => [`oṃ ${form(x, 'dat')} vidmahe ${form(y, 'dat')} dhīmahi | tan no ${form(z, 'nom')} pracodayāt ||`, `Erkennen mögen wir: ${de(x)}. Wir meditieren über: ${de(y)}. Uns antreiben möge: ${de(z)}.`] }
};
let W = { text: '', de: '', src: 'bau' };
const KEYS = 'ā ī ū ṛ ṃ ḥ ṅ ñ ṭ ḍ ṇ ś ṣ'.split(' ');
export function taktText(t) { // Zeilen an | trennen
  return t.split(/\s*\|+\s*/).filter(x => x.trim()).map(z => { const m = metre(z), s = syllables(z); return `<div class="tz"><span class="takt">${s.map(x => `<span class="${x.heavy ? 'gu' : 'la'}"><b>${esc(x.text)}</b><i></i></span>`).join('')}</span><small>${m.n} Silben · ${s.reduce((n, x) => n + (x.heavy ? 2 : 1), 0)} Schläge${m.name ? ' · ' + esc(m.name) : ''}</small></div>`; }).join('');
}
// Schreibfehler, die im Sanskrit nicht vorkommen
export function spellcheck(t) { const bad = [...new Set(t.replace(/[a-zāīūṛṝḷṃḥṅñṭḍṇśṣ'\s|,.\-m̐\d]/g, ''))].join(' '), f = (t.match(/[fqwxz]/g) || []).length; return bad || f ? 'Nicht erkannte Zeichen: ' + [...new Set((bad + ' ' + (t.match(/[fqwxz]/g) || []).join(' ')).trim().split(/\s+/))].join(' ') : ''; }
function werkstatt(view) {
  let mu = 'namah';
  view.innerHTML = tabs('werkstatt') + head('Mantra-Werkstatt', 'Baue dein Mantra', 'Wähle ein Muster, die App setzt alle Endungen und den Sandhi. Oder schreibe frei in Umschrift, sie wird sofort zu Devanāgarī.') +
    `<article class="card"><div class="kit-chips">${Object.entries(MUSTER).map(([k, m]) => `<button class="chip-btn ${k === mu ? 'on' : ''}" data-mu="${k}">${m.n}</button>`).join('')}</div><p class="muted tiny" id="mu-f"></p><div id="mu-s"></div></article>
    <article class="card mantra" id="aus"></article>
    <article class="card"><p class="eyebrow">Frei schreiben</p><label class="field">Umschrift (auch „shivaaya“, „zivAya“) oder Devanāgarī<textarea id="fr" rows="2" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="oṃ śāntiḥ śāntiḥ śāntiḥ"></textarea></label><div class="keys">${KEYS.map(k => `<button data-k="${k}">${k}</button>`).join('')}<button data-k=" | ">।</button><button data-k="'">ऽ</button></div><label class="field">Bedeutung (für dich)<input id="fr-de" class="search" maxlength="160"></label><p class="tiny muted">Die App prüft Schrift, Silben und bekannte Wörter, nicht die Grammatik freier Sätze.</p></article>
    <section id="eigene"></section>`;
  const vals = () => $$('#mu-s select').map((s, i) => MUSTER[mu].s[i][1][+s.value]);
  const bau = () => { [W.text, W.de] = MUSTER[mu].m(vals(), $('#bija') && $('#bija').checked); W.src = 'bau'; show(); };
  const setup = () => { const m = MUSTER[mu]; $('#mu-f').textContent = m.f; $('#mu-s').innerHTML = m.s.map(([l, list, d]) => `<label class="field">${l}<select>${opt(list, d)}</select></label>`).join('') + (m.b ? '<label class="switch"><input type="checkbox" id="bija" checked> mit Keimsilbe, wenn es eine gibt</label>' : ''); $$('#mu-s select, #bija').forEach(s => s.onchange = bau); bau(); };
  $$('[data-mu]').forEach(b => b.onclick = () => { mu = b.dataset.mu; $$('[data-mu]').forEach(x => x.classList.toggle('on', x === b)); setup(); });
  const free = () => { const t = input($('#fr').value).trim(); if (!t) return bau(); W.text = t; W.de = $('#fr-de').value.trim(); W.src = 'frei'; show(); };
  $('#fr').oninput = $('#fr-de').oninput = free;
  $$('.keys [data-k]').forEach(b => b.onclick = () => { const f = $('#fr'), a = f.selectionStart, k = b.dataset.k; f.value = f.value.slice(0, a) + k + f.value.slice(f.selectionEnd); f.focus(); f.setSelectionRange(a + k.length, a + k.length); free(); });
  function show() { mantraCard($('#aus'), W, () => liste()); }
  function liste() { $('#eigene').innerHTML = S.mantras.length ? `<h2>Deine Mantras</h2>${S.mantras.slice().reverse().map(m => `<article class="card mini-m"><div class="z-t">${sayBtn(m.t)}<p class="dv">${words(m.t)}</p></div><p>${ia(m.t, 'force')}</p>${m.de ? `<p class="muted">${esc(m.de)}</p>` : ''}<div class="row"><button class="btn sm" data-japa="${m.id}">${ICON.repeat} Japa</button><button class="btn sm" data-wr="${m.id}">${ICON.pen} Schreiben</button><button class="btn ghost sm" data-del="${m.id}">Löschen</button></div></article>`).join('')}` : ''; }
  $('#eigene').onclick = e => { const q = k => { const b = e.target.closest(`[data-${k}]`); return b && S.mantras.find(m => m.id === b.dataset[k]); }; let m; if ((m = q('del'))) { S.mantras = S.mantras.filter(x => x !== m); S.gone.push(m.id); save(); liste(); } else if ((m = q('wr'))) write(m.t, 'Dein Mantra'); else if ((m = q('japa'))) japa(m.t); };
  setup(); liste();
}
function mantraCard(el, w, saved) {
  const t = w.text, warn = spellcheck(t), unk = t.replace(/\|/g, ' ').split(/\s+/).map(clean).filter(x => x && !find(x));
  el.innerHTML = `<p class="eyebrow">Dein Mantra</p><p class="m-big dv" lang="sa">${words(t)}</p><p class="m-ia">${esc(t)}</p><p class="muted">Sprich: ${esc(t.replace(/\|+/g, ' ').trim().split(/\s+/).map(lautschrift).join(' '))}</p>${w.de ? `<p class="lead">${esc(w.de)}</p>` : ''}${taktText(t)}
    ${warn ? `<p class="notice warn">${esc(warn)}</p>` : ''}${w.src === 'frei' && unk.length ? `<p class="tiny muted">Der Lupe unbekannt: ${unk.slice(0, 8).map(x => `<a href="${DICT(x)}" target="_blank" rel="noopener">${esc(x)}</a>`).join(', ')}. Das kann trotzdem richtig sein.</p>` : ''}
    <div class="row"><button class="btn primary" data-say="${attr(t)}">${ICON.play} Hören</button><button class="btn" data-say="${attr(t)}" data-rate="0.65">${ICON.slow} Langsam</button><button class="btn" id="m-j">${ICON.repeat} Japa</button><button class="btn" id="m-w">${ICON.pen} Schreiben</button><button class="btn" id="m-s">${ICON.star} Speichern</button><button class="btn" id="m-p">Als Bild</button></div>`;
  $('#m-j', el).onclick = () => japa(t); $('#m-w', el).onclick = () => write(t, 'Dein Mantra'); $('#m-p', el).onclick = () => bild(t, w.de);
  $('#m-s', el).onclick = () => { if (S.mantras.some(m => m.t === t)) return toast('Schon in deiner Sammlung.'); if (!S.mantras.length) G.bonus(50, 'Dein erstes eigenes Mantra'); S.mantras.push({ id: Date.now().toString(36), t, de: w.de }); save(); toast('Gespeichert.'); saved && saved(); };
}
function japa(t) {
  let n = 0, goal = 9, run = false;
  const m = modal(`<div class="center"><p class="eyebrow">Japa</p><p class="m-big dv">${esc(toDeva(t))}</p><div class="japa" id="jp"></div><p class="lead"><b id="jn">0</b> / <span id="jg">9</span></p><p class="muted tiny">Die Stimme spricht vor, in der Pause sprichst du nach.</p><div class="kit-chips" style="justify-content:center">${[3, 9, 27, 108].map(x => `<button class="chip-btn ${x === 9 ? 'on' : ''}" data-g="${x}">${x}×</button>`).join('')}</div><div class="row"><button class="btn primary" id="js">${ICON.play} Start</button><button class="btn" data-close>Fertig</button></div></div>`, { onClose: () => { run = false; speech.stop(); } });
  const dots = () => { $('#jp', m.el).innerHTML = Array.from({ length: Math.min(goal, 27) }, (_, i) => `<i class="${i < n % 27 || n >= goal || (n && n % 27 === 0 && goal <= 27) ? 'on' : ''}" style="--a:${360 * i / Math.min(goal, 27)}deg"></i>`).join(''); $('#jn', m.el).textContent = n; $('#jg', m.el).textContent = goal; };
  dots(); $$('[data-g]', m.el).forEach(b => b.onclick = () => { goal = +b.dataset.g; n = 0; $$('[data-g]', m.el).forEach(x => x.classList.toggle('on', x === b)); dots(); });
  $('#js', m.el).onclick = async e => { const b = e.currentTarget; if (run) { run = false; speech.stop(); b.innerHTML = `${ICON.play} Weiter`; return; } run = true; b.textContent = 'Pause'; if (n >= goal) n = 0; while (run && n < goal && m.el.isConnected) { const s = Date.now(); await speech.say(t); if (!run) break; await new Promise(r => setTimeout(r, Math.min(9000, (Date.now() - s) * 1.1 + 500))); if (!run) break; n++; dots(); } if (n >= goal && run) G.bonus(Math.min(40, goal), 'Japa'); run = false; if (m.el.isConnected) b.innerHTML = `${ICON.play} Nochmal`; };
}
function bild(t, deT) {
  const c = document.createElement('canvas'), W0 = c.width = 1080, x = c.getContext('2d'); c.height = 1080; x.fillStyle = '#020617'; x.fillRect(0, 0, W0, W0);
  const g = x.createRadialGradient(540, 540, 60, 540, 540, 620); g.addColorStop(0, 'rgba(6,182,212,.22)'); g.addColorStop(1, 'rgba(167,139,250,0)'); x.fillStyle = g; x.fillRect(0, 0, W0, W0);
  const a = syllables(t).length; for (let r = 0; r < 3; r++) { x.beginPath(); const k = Math.max(5, Math.min(24, a)) + r; for (let i = 0; i <= 1500; i++) { const q = i / 1500 * Math.PI * 2, R = 470 - r * 18, X = 540 + R * .8 * Math.cos(q) + R * .2 * Math.cos((k - 1) * q), Y = 540 + R * .8 * Math.sin(q) - R * .2 * Math.sin((k - 1) * q); i ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.strokeStyle = ['#22d3ee', '#a78bfa', '#f472b6'][r]; x.globalAlpha = .55; x.lineWidth = 2; x.stroke(); } x.globalAlpha = 1;
  x.textAlign = 'center'; const wrap = (s, f, size, max) => { let z = size; for (;;) { x.font = f.replace('$', z); const L = ['']; for (const w of s.split(' ')) { const p = (L[L.length - 1] + ' ' + w).trim(); if (x.measureText(p).width > max && L[L.length - 1]) L.push(w); else L[L.length - 1] = p; } if ((L.length <= 4 && L.every(l => x.measureText(l).width <= max)) || z < 24) return { L, z }; z -= 6; } };
  const d = wrap(toDeva(t), '400 $px "Tiro Deva"', 110, 640), i2 = wrap(t, 'italic 400 $px Inter,sans-serif', 34, 600); let y = 540 - (d.L.length * d.z * 1.35 + i2.L.length * i2.z * 1.4) / 2 + d.z;
  x.fillStyle = '#fff'; x.font = `400 ${d.z}px "Tiro Deva"`; for (const l of d.L) { x.fillText(l, 540, y); y += d.z * 1.35; } x.fillStyle = '#22d3ee'; x.font = `italic 400 ${i2.z}px Inter,sans-serif`; for (const l of i2.L) { x.fillText(l, 540, y); y += i2.z * 1.4; }
  if (deT) { x.fillStyle = '#94a3b8'; const q = wrap(deT, '300 $px Inter,sans-serif', 26, 540); x.font = `300 ${q.z}px Inter,sans-serif`; y += 14; for (const l of q.L.slice(0, 3)) { x.fillText(l, 540, y); y += q.z * 1.4; } }
  c.toBlob(b => { const l = document.createElement('a'); l.href = URL.createObjectURL(b); l.download = 'mantra.png'; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 3000); });
}

// ---------- Frei lesen ----------
function frei(view, id) {
  const cur = S.texts.find(t => t.id === id);
  if (cur) return lesen(view, cur);
  view.innerHTML = tabs('frei') + head('Frei lesen', 'Dein Text, dein Tempo', 'Füge einen beliebigen Sanskrit-Text ein, in Devanāgarī oder Umschrift. Jedes Wort wird antippbar, vorlesbar und schreibbar.') +
    `<article class="card"><label class="field">Titel<input id="ti" class="search" maxlength="60" placeholder="z. B. Gītā 2.48"></label><label class="field">Text<textarea id="tx" rows="6" lang="sa" autocapitalize="off" spellcheck="false" placeholder="योगस्थः कुरु कर्माणि …"></textarea></label><button class="btn primary" id="go">Lesen</button></article>
    ${S.texts.length ? `<h2>Deine Texte</h2>${S.texts.slice().reverse().map(t => `<div class="gear"><div><b>${esc(t.title)}</b><p class="muted dv">${esc(toDeva(t.t.slice(0, 50)))}…</p></div><div class="row"><button class="btn sm primary" data-go="#/buecher/frei/${t.id}">Lesen</button><button class="btn sm ghost" data-del="${t.id}">Löschen</button></div></div>`).join('')}` : ''}
    <p class="muted tiny">Freie Texte findest du zum Beispiel bei GRETIL (Göttingen, in Umschrift) oder auf der Sanskrit-Wikisource (in Devanāgarī).</p>`;
  $('#go').onclick = () => { const t = input($('#tx').value).trim().slice(0, 6000); if (!t) return toast('Füge zuerst einen Text ein.'); const n = { id: Date.now().toString(36), title: $('#ti').value.trim() || 'Mein Text', t }; S.texts.push(n); save(); location.hash = '#/buecher/frei/' + n.id; };
  $$('[data-del]').forEach(b => b.onclick = () => { S.texts = S.texts.filter(t => t.id !== b.dataset.del); S.gone.push(b.dataset.del); save(); frei(view); });
}
function lesen(view, T) {
  const lines = T.t.split(/\n+|(?<=\|)\s+/).map(x => x.trim()).filter(Boolean), ws = T.t.split(/\s+/).map(clean).filter(x => /[a-zāīūṛ]/.test(x)), kn = ws.filter(x => find(x)).length;
  view.innerHTML = `<button class="btn ghost back" data-go="#/buecher/frei">${ICON.back} Deine Texte</button><header class="lv-head"><h1>${esc(T.title)}</h1><p class="muted">${ws.length} Wörter, davon erkennt die Lupe ${kn}. Unbekannte sind gestrichelt.</p></header>
    <article class="card text">${lines.map(l => `<section class="zeile"><div class="z-t">${sayBtn(l.replace(/\|/g, ''))}<p class="dv" lang="sa">${words(l)}</p></div><p class="z-ia">${ia(l)}</p></section>`).join('')}</article><button class="btn" id="wr">${ICON.pen} Anfang abschreiben</button>`;
  $$('.text .w').forEach(w => { if (!find(clean(w.dataset.w))) w.classList.add('unb'); });
  $('#wr').onclick = () => write(lines.slice(0, 3).join(' ').replace(/\|/g, ''), T.title);
}

// ---------- Tafeln ----------
const T4 = { st: ['nomen', 0, 0] };
export function nounTable(stem, type) { const t = decline(stem, type); return `<div class="tw"><table class="tafel"><tr><th></th>${NUMS.map(n => `<th>${n}</th>`).join('')}</tr>${t.map((r, c) => `<tr><th>${CASES[c][0]}<small>${CASES[c][1]}</small></th>${r.map(f => cell(f)).join('')}</tr>`).join('')}</table></div>`; }
const cell = f => `<td><span class="dv">${words(f)}</span><i class="ia force">${esc(f)}</i></td>`;
function tafeln(view) {
  view.innerHTML = tabs('tafeln') + head('Tafeln', 'Nachschlagen', 'Alle Formen zu jedem Wort des Kurses, der Sandhi-Rechner und die Lauttafel.') +
    `<div class="kit-chips">${[['nomen', 'Nomen'], ['pron', 'Pronomen'], ['verb', 'Verben'], ['sandhi', 'Sandhi-Rechner'], ['laute', 'Lauttafel']].map(([k, l]) => `<button class="chip-btn ${T4.st[0] === k ? 'on' : ''}" data-t="${k}">${l}</button>`).join('')}</div><div id="tf"></div>`;
  $$('[data-t]').forEach(b => b.onclick = () => { T4.st[0] = b.dataset.t; tafeln(view); });
  const el = $('#tf'), k = T4.st[0];
  if (k === 'nomen') { const N = NOMEN.slice().sort((a, b) => a.stem.localeCompare(b.stem, 'de')); el.innerHTML = `<label class="field">Wort<select id="s">${N.map((n, i) => `<option value="${i}" ${n.stem === 'deva' ? 'selected' : ''}>${esc(n.stem)} – ${esc(n.de)}</option>`).join('')}</select></label><div id="o"></div>`; const f = () => { const n = N[+$('#s').value]; $('#o').innerHTML = `<p class="muted">${esc(TYPE_NAME[n.type])}</p>${nounTable(n.stem, n.type)}`; }; $('#s').onchange = f; f(); }
  if (k === 'pron') el.innerHTML = Object.entries(PRON).map(([p, o]) => `<h2>${esc(o.de)}</h2><div class="tw"><table class="tafel"><tr><th></th>${NUMS.map(n => `<th>${n}</th>`).join('')}</tr>${o.tab.map((r, c) => `<tr><th>${CASES[c][0]}</th>${r.map(cell).join('')}</tr>`).join('')}</table></div>`).join('');
  if (k === 'verb') { el.innerHTML = `<label class="field">Verb<select id="s">${VERBEN.map((v, i) => `<option value="${i}">${esc(v.root)} – ${esc(v.de)}</option>`).join('')}</select></label><div id="o"></div>`; const f = () => { const t = conjugate(VERBEN[+$('#s').value]); $('#o').innerHTML = Object.entries(t).map(([z, r]) => `<h2>${TENSES[z]}</h2><div class="tw"><table class="tafel"><tr><th></th>${NUMS.map(n => `<th>${n}</th>`).join('')}</tr>${r.map((x, i) => `<tr><th>${['ich, wir', 'du, ihr', 'er/sie/es, sie'][i]}</th>${x.map(cell).join('')}</tr>`).join('')}</table></div>`).join(''); }; $('#s').onchange = f; $('#s').value = 2; f(); }
  if (k === 'sandhi') { el.innerHTML = `<article class="card"><p class="muted">Zwei Wörter eingeben, die Regel erscheint.</p><div class="quick"><label class="field">Erstes<input class="search" id="a" value="namaḥ" autocapitalize="off"></label><label class="field">Zweites<input class="search" id="b" value="nārāyaṇāya" autocapitalize="off"></label></div><div id="o"></div></article>`; const f = () => { const a = input($('#a').value).trim(), b = input($('#b').value).trim(); if (!a || !b) return; const r = sandhi(a, b); $('#o').innerHTML = `${skBlock(r.out, { force: true })}<p>${esc(r.rule)}</p>`; }; $('#a').oninput = $('#b').oninput = f; f(); }
  if (k === 'laute') { const g = {}; ZEICHEN.forEach(z => (g[z.g] ||= []).push(z)); el.innerHTML = Object.entries(g).map(([n, zs]) => `<h2>${esc(n)}</h2><div class="lauttafel">${zs.map(z => `<button class="lt" data-say="${attr(z.a)}"><span class="dv">${esc(z.d)}</span><b>${esc(z.t)}</b><small>${esc(z.h)}</small></button>`).join('')}</div>`).join(''); }
}
// ---------- Atlas ----------
function atlas(view) {
  view.innerHTML = tabs('atlas') + head('Sternatlas', 'Deine entdeckten Karten', 'Jede abgeschlossene Station deckt ein Stück der Zusammenfassung auf.') + LEVELS.map(lv => `<section class="atlas-lv ${G.levelUnlocked(lv.id) ? '' : 'locked'}"><h2><span class="lvdot" style="background:${lv.hue}"></span>${esc(lv.name)}</h2>${S.bosses[lv.id] ? `<div class="frag reveal"><p class="eyebrow">${esc(lv.overview.title)}</p><ul class="summary">${lv.overview.points.map(p => `<li>${md(p)}</li>`).join('')}</ul></div>` : ''}${lv.lessons.map(L => { const r = G.revealedCount(L.id); return `<details class="atlas-l ${r ? '' : 'dim'}"><summary>${esc(L.planet)} · ${esc(L.title)} <span class="tag ${r === L.summary.length ? 'ok' : ''}">${r}/${L.summary.length}</span></summary><ul class="summary">${L.summary.map((s, i) => i < r ? `<li>${md(s)}</li>` : '<li class="hidden">noch verdeckt</li>').join('')}</ul></details>`; }).join('')}</section>`).join('');
}
