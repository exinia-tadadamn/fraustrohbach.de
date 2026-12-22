// Wort-Lupe: Silben, Aussprache, Grundform und Bestimmung eines angetippten Wortes.
import { esc, modal, ICON, dv, sayBtn, attr } from './ui.js';
import { syllables, stressIndex, lautschrift, aksharas, toDeva } from './sanskrit.js';
import { find } from './woerter.js';
import { speech } from './speech.js';
export const DICT = w => `https://www.sanskrit-lexicon.uni-koeln.de/scans/MWScan/2020/web/webtc/indexcaller.php?input=roman&transLit=roman&key=${encodeURIComponent(w)}`;
export const clean = w => String(w).replace(/[|,.;:!?()„“"‿–…]/g, '').trim();
export function weightRow(text, cls = '') {
  const s = syllables(text), st = stressIndex(s);
  return `<span class="takt ${cls}">${s.map((x, i) => `<span class="${x.heavy ? 'gu' : 'la'} ${i === st && s.length > 1 && !/\s/.test(text) ? 'ton' : ''}"><b>${esc(x.text)}</b><i></i></span>`).join('')}</span>`;
}
export function openLupe(raw) {
  const w = clean(raw); if (!w) return;
  const r = find(w), lemma = r && r.length === 1 && r[0].hits.find(h => h.kind === 'n' || h.kind === 'v');
  const parts = r ? r.map(p => `<li>${r.length > 1 || p.form !== w ? `<p class="lu-f">${dv(p.form)} <i class="ia force">${esc(p.form)}</i>${p.form !== w && r.length === 1 ? ' <small class="muted">ohne Sandhi</small>' : ''}</p>` : ''}
    ${p.hits.slice(0, 4).map(h => `<p><b>${esc(h.de)}</b>${h.info ? `<small>${esc(h.info)}${h.lemma !== p.form ? ` · ${h.kind === 'v' ? 'Wurzel' : 'Stamm'} <i class="ia force">${esc(h.lemma)}</i>` : ''}</small>` : ''}</p>`).join('')}</li>`).join('') : '';
  const m = modal(`<div class="lupe sk"><p class="eyebrow">Wort-Lupe</p>
    <div class="lupe-word">${dv(w)}</div><p class="lupe-ia">${esc(w)}</p>${weightRow(w)}
    <p class="muted tiny">Sprich: <b>${esc(lautschrift(w))}</b></p>
    <div class="lupe-btns"><button class="btn primary" data-say="${attr(w)}">${ICON.play} Hören</button><button class="btn" data-say="${attr(w)}" data-rate="0.6">${ICON.slow} Langsam</button><button class="btn" id="lu-w">${ICON.pen} Schreiben</button></div>
    ${r ? `<ul class="lu-an">${parts}</ul>${r.length > 1 ? '<p class="tiny muted">Zerlegt in Einzelwörter. Bei langen Komposita ist das ein Vorschlag.</p>' : ''}` : '<p class="notice">Dieses Wort kennt die Lupe nicht. Schlag es im großen Wörterbuch nach, am besten als Stamm ohne Endung.</p>'}
    <div class="lu-ak">${aksharas(w).map(a => `<span>${dv(a)}<small>${esc(a)}</small></span>`).join('')}</div>
    <div class="row"><a class="btn sm" target="_blank" rel="noopener" href="${DICT(lemma ? lemma.lemma : w)}">Monier-Williams öffnen</a><button class="btn ghost" data-close>Schließen</button></div></div>`, { cls: 'm-lupe' });
  m.el.querySelector('#lu-w').onclick = () => { m.close(); window.dispatchEvent(new CustomEvent('ak-write', { detail: { text: w } })); };
  speech.say(w);
}
export { toDeva };
