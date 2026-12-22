// Karteikarten nach Leitner: lesen, übersetzen und jede dritte Karte von Hand schreiben.
import { S, save, lessonState } from './state.js';
import { LESSONS } from './content.js';
import { $, $$, esc, ICON, dv, ia, sayBtn, shuffle } from './ui.js';
import { aksharas, toDeva } from './sanskrit.js';
import * as G from './game.js';
import { speech } from './speech.js';
import { wordPad } from './schrift.js';
const H = 3600e3, WAIT = [0, 8 * H, 24 * H, 72 * H, 168 * H, 400 * H];
const all = () => LESSONS.filter(l => lessonState(l.id).learn).flatMap(l => l.vocab.map((v, i) => ({ id: `${l.id}:${i}`, w: v[0], de: v[1] })));
const st = c => S.cards[c.id] || { box: 0, t: 0 };
const due = c => { const s = st(c); return !s.t || Date.now() - s.t > WAIT[s.box]; };
export function kartenView(view) {
  const cs = all(), d = cs.filter(due), n = [0, 1, 2, 3, 4, 5].map(b => cs.filter(c => S.cards[c.id] && st(c).box === b).length), neu = cs.filter(c => !S.cards[c.id]).length;
  view.innerHTML = `<header class="lv-head"><p class="eyebrow">Karteikarten</p><h1>Gedächtnis-Orbit</h1><p class="muted">Gewusst: Die Karte wandert eine Umlaufbahn weiter und kommt später wieder. Vergessen: zurück an den Anfang. Jede dritte Karte schreibst du von Hand.</p></header>
    <div class="boxes">${n.map((x, b) => `<div class="box b${b}"><i style="height:${cs.length ? Math.round(80 * x / cs.length) : 0}%"></i><b>${x}</b><span>${['Übt', '8 Std.', '1 Tag', '3 Tage', '7 Tage', 'Sicher'][b]}</span></div>`).join('')}</div>
    ${cs.length ? `<article class="card center"><p class="lead"><b>${d.length}</b> Karten sind dran${neu ? `, davon ${neu} neue` : ''}.</p><button class="btn primary big" id="go" ${d.length ? '' : 'disabled'}>${d.length ? 'Runde mit ' + Math.min(15, d.length) + ' Karten' : 'Alles wiederholt'}</button>${d.length ? '' : '<p class="muted tiny">Nächste Karten kommen später. Bis dahin: schreiben!</p>'}</article>
    <details><summary>Alle ${cs.length} Karten</summary><div class="card-list">${cs.map(c => `<div class="card-row">${sayBtn(c.w)}<span class="nl">${dv(c.w)} ${ia(c.w)}</span><span class="de">${esc(c.de)}</span><span class="pip b${st(c).box}">${S.cards[c.id] ? st(c).box : '·'}</span></div>`).join('')}</div></details>`
    : `<p class="notice">Noch keine Karten. Sobald du eine Lernstation abschließt, landen ihre Wörter hier.</p>`}`;
  const go = $('#go'); if (go) go.onclick = () => round(view, shuffle(d).sort((a, b) => st(b).box - st(a).box).slice(0, 15));
}
function round(view, q) {
  let i = 0, ok = 0; const total = q.length, again = new Set();
  const next = () => {
    if (!document.body.contains(view) || !location.hash.startsWith('#/karten')) return;
    if (i >= q.length) { G.bonus(10 + ok * 2, 'Kartenrunde'); view.innerHTML = `<article class="card result center"><h1>${ok} von ${total}</h1><p class="muted">beim ersten Mal gewusst</p><button class="btn primary" id="b">Zurück zu den Karten</button></article>`; $('#b').onclick = () => kartenView(view); return; }
    const c = q[i], mode = aksharas(c.w).length <= 5 && !/\s/.test(c.w) && i % 3 === 2 ? 'schreib' : (i % 2 ? 'de' : 'sa');
    view.innerHTML = `<div class="sess-head"><button class="btn ghost" id="quit" aria-label="Beenden">${ICON.x}</button><div class="sess-t"><div class="bar prog"><i style="width:${100 * i / q.length}%"></i></div></div><span class="readout">${i + 1}/${q.length}</span></div>
      <div class="flip"><div class="flip-in"><article class="card face front"><p class="eyebrow">${{ sa: 'Was heißt das?', de: 'Sag es auf Sanskrit', schreib: 'Schreibe es' }[mode]}</p><p class="fc-word ${mode === 'sa' ? 'dv' : 'de'}">${mode === 'sa' ? esc(toDeva(c.w)) : esc(c.de)}</p>${mode === 'schreib' ? `<div class="center">${sayBtn(c.w, 'big')}</div>` : ''}</article>
      <article class="card face back"><p class="fc-word dv">${esc(toDeva(c.w))}</p><p class="fc-sub">${sayBtn(c.w)} <i class="ia force">${esc(c.w)}</i></p><p class="center lead">${esc(c.de)}</p></article></div></div>
      ${mode === 'schreib' ? '<div class="pad" id="pad"></div>' : ''}<div id="act"><button class="btn primary big" id="show">${mode === 'schreib' ? 'Prüfen' : 'Umdrehen'}</button></div>`;
    $('#quit').onclick = () => kartenView(view);
    let wp = null; if (mode === 'schreib') { wp = wordPad($('#pad'), toDeva(c.w), { guide: false }); speech.say(c.w); } else if (mode === 'sa' && S.settings.autoplay && i > 0) speech.say(c.w);
    $('#show').onclick = () => {
      let r = null; if (wp) { r = wp.check(); wp.solve(); }
      $('.flip').classList.add('flipped'); speech.say(c.w);
      $('#act').innerHTML = `${wp ? `<p class="notice">${r && r.ok ? 'Gut geschrieben!' : 'Vergleiche mit der violetten Vorlage.'}</p>` : ''}<div class="quick"><button class="btn" id="no">${ICON.repeat} Nochmal</button><button class="btn primary" id="yes">${ICON.check} Gewusst</button></div>`;
      const rate = good => { const s = st(c); if (good) { if (!again.has(c.id)) { S.cards[c.id] = { box: Math.min(5, s.box + 1), t: Date.now() }; ok++; } else S.cards[c.id] = { box: Math.max(1, s.box), t: Date.now() }; G.gain(5, $('#yes')); if (wp) G.wrote(null, true); } else { again.add(c.id); S.cards[c.id] = { box: 0, t: Date.now() }; q.push(c); } save(); G.hud(); i++; next(); };
      $('#yes').onclick = () => rate(true); $('#no').onclick = () => rate(false);
    };
  };
  next();
}
