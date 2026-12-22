// Ansicht „Wörter“: Synonyme und Reime auf Deutsch, Englisch und Niederländisch.
import { synonyme, reime, putzen, ohneKlammer } from './woerterbuch.js';

const h = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const SPRACHEN = { de: 'Deutsch', en: 'Englisch', nl: 'Niederländisch' };
const ART = { synonyme: 'Synonyme', reime: 'Reime' };
let art = 'synonyme', lang = '', wort = '', lauf = 0, zahl = 20;
const merke = k => { try { return localStorage.getItem('schreibcafe.' + k); } catch (_) { return null; } };
const adresse = (a, l, w) => `#/woerter/${a}/${l}${w ? '/' + encodeURIComponent(w) : ''}`;

// teile: [art, sprache, wort] aus der Adresse; ideen: Hauptwörter des aktuellen Blatts
export function woerterZeigen(ziel, teile, { ideen = [], sprache = 'de', toast }) {
  const vorher = wort;
  if (ART[teile[0]]) art = teile[0];
  lang = SPRACHEN[teile[1]] ? teile[1] : lang || merke('nachschlagen') || (sprache === 'gb' ? 'en' : sprache);
  if (!SPRACHEN[lang]) lang = 'de';
  if (teile[0]) { try { wort = putzen(decodeURIComponent(teile[2] || '')); } catch (_) { wort = ''; } }
  if (vorher !== wort) zahl = 20;
  try { localStorage.setItem('schreibcafe.nachschlagen', lang); } catch (_) { /* nur Komfort */ }
  ziel.innerHTML = `<div class="lkopf"><div><h2>Wörter</h2><p class="leise">Synonyme mit Erklärung und Reime nach Klang. Ein Klick auf ein Wort kopiert es.</p></div>
    <div class="reihe schalter" role="group" aria-label="Was suchst du?">${Object.entries(ART).map(([k, n]) => `<button type="button" class="btn" data-suchart="${k}" aria-pressed="${k === art}">${n}</button>`).join('')}</div></div>
  <form class="reihe nachschlagen" id="nachschlagen"><input class="feld" id="suchwort" type="search" placeholder="Ein Wort, zum Beispiel ${{ de: 'leuchten', en: 'whisper', nl: 'liefde' }[lang]}" aria-label="Wort" value="${h(wort)}" maxlength="60" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search">
    <select id="suchsprache" aria-label="Sprache">${Object.entries(SPRACHEN).map(([k, n]) => `<option value="${k}" ${k === lang ? 'selected' : ''}>${n}</option>`).join('')}</select>
    <button class="btn haupt" type="submit">Suchen</button></form>
  <div id="fund" aria-live="polite"></div>`;
  const $ = s => ziel.querySelector(s), geh = (a, l, w) => { const z = adresse(a, l, w); if (location.hash === z) woerterZeigen(ziel, [a, l, encodeURIComponent(w)], { ideen, sprache, toast }); else location.hash = z; };
  $('#nachschlagen').onsubmit = e => { e.preventDefault(); $('#suchwort').blur(); geh(art, lang, putzen($('#suchwort').value)); };
  $('#suchsprache').onchange = e => geh(art, e.target.value, putzen($('#suchwort').value));
  ziel.querySelectorAll('[data-suchart]').forEach(b => { b.onclick = () => geh(b.dataset.suchart, lang, putzen($('#suchwort').value)); });
  $('#fund').onclick = async e => {
    const k = e.target.closest('button'); if (!k) return;
    if (k.dataset.kopie) { try { await navigator.clipboard.writeText(k.dataset.kopie); toast(`„${k.dataset.kopie}“ kopiert.`); } catch (_) { toast('Kopieren hat nicht geklappt. Markiere das Wort und kopiere es von Hand.'); } }
    else if (k.dataset.such) geh(k.dataset.zu || art, k.dataset.zu ? lang : 'de', k.dataset.such);
    else if (k.id === 'mehr') { zahl += 20; const y = scrollY; await finden($('#fund'), ideen); scrollTo(0, y); }
    else if (k.id === 'nochmal') finden($('#fund'), ideen);
  };
  return finden($('#fund'), ideen);
}

const wortknopf = w => `<button type="button" class="wort" data-kopie="${h(w)}" title="Kopieren">${h(w)}</button>`;
async function finden(ziel, ideen) {
  const nr = ++lauf;
  if (!wort) { ziel.innerHTML = ideen.length ? `<p class="leise ideen">Oder nimm ein Hauptwort von deinem Blatt:</p><div class="filter">${ideen.map(w => `<button type="button" class="vorschlag" data-such="${h(w)}">${h(w)}</button>`).join('')}</div>` : ''; return; }
  const warte = setTimeout(() => { if (nr === lauf) ziel.innerHTML = '<p class="leer">Wörterbuch wird geholt. Beim ersten Mal dauert das einen Moment.</p>'; }, 250);
  let r;
  try { r = await (art === 'reime' ? reime(lang, wort) : synonyme(lang, wort, zahl)); }
  catch (_) { clearTimeout(warte); if (nr === lauf) ziel.innerHTML = '<p class="leer">Das Wörterbuch ließ sich nicht laden. Für die erste Suche in einer Sprache brauchst du Internet.<br><button class="btn" id="nochmal" type="button">Noch einmal versuchen</button></p>'; return; }
  clearTimeout(warte); if (nr !== lauf || !ziel.isConnected) return;
  ziel.innerHTML = art === 'reime' ? reimHtml(r) : synHtml(r);
}

function synHtml(r) {
  if (!r || !r.anzahl) return `<p class="leer">Zu „${h(wort)}“ steht hier kein Synonym auf ${SPRACHEN[lang]}. Prüfe die Schreibweise und die Sprache, oder probier ein verwandtes Wort.</p>`;
  return `<p class="leise zahl">${r.anzahl} ${r.anzahl === 1 ? 'Wort' : 'Wörter'} für „${h(r.wort)}“${r.wort.toLowerCase() !== wort.toLowerCase() ? ` (Grundform von „${h(wort)}“)` : ''}, nach Bedeutung sortiert</p>`
    + r.sinne.map(s => `<section class="sinn"><h3>${s.kopf ? h(s.kopf) : 'Weitere Verwendung'}</h3>${s.art || s.fremd ? `<p class="leise">${[s.art, s.fremd ? `Definition nur auf ${SPRACHEN[lang]} vorhanden` : ''].filter(Boolean).join(' · ')}</p>` : ''}<ul>${s.woerter.map(x => `<li class="${x.nah ? 'nah' : ''}">${wortknopf(x.wort)}<p>${h(x.warum)}</p><button type="button" class="btn still" data-zu="reime" data-such="${h(ohneKlammer(x.wort))}" aria-label="Reime auf ${h(x.wort)}">Reime</button></li>`).join('')}</ul></section>`).join('')
    + (r.mehr ? '<p class="mehr"><button class="btn" id="mehr" type="button">20 weitere zeigen</button></p>' : '');
}

const SILBEN = ['', 'Einsilbig', 'Zweisilbig', 'Dreisilbig', 'Vier Silben und mehr'];
function reimHtml(r) {
  const nichts = `<p class="leer">Auf „${h(wort)}“ findet sich kein Reim auf ${SPRACHEN[lang]}. Stell das Wort in die Zeilenmitte und lass die Zeile auf ein anderes enden.</p>`;
  if (!r) return nichts;
  const block = (titel, info, l, max) => l.length ? `<section class="sinn"><h3>${titel}</h3><p class="leise">${info}</p>${[1, 2, 3, 4].map(n => [n, l.slice(0, max).filter(x => Math.min(x.silben, 4) === n)]).filter(x => x[1].length).map(([n, ws]) => `<div class="silben"><span>${SILBEN[n]}</span><div>${ws.map(x => wortknopf(x.wort)).join('')}</div></div>`).join('')}</section>` : '';
  return (r.ueber ? `<p class="leise zahl">„${h(r.wort)}“ steht nicht im Wörterbuch. Gesucht nach dem Klang von „${h(r.ueber)}“.</p>` : '')
    + (block('Reine Reime', 'Ab dem letzten betonten Vokal gleich, mit anderem Anlaut.', r.rein, 80)
    + block('Gleicher Schluss', 'Nur die letzten Silben klingen gleich, die Betonung liegt woanders.', r.end, 40)
    + block('Unreine Reime', 'Ähnlicher Klang, weicher und moderner.', r.unrein, 40)
    + block('Rührende Reime', 'Auch der Anlaut ist gleich. Das wirkt schnell wie eine Wiederholung.', r.gleich, 20) || nichts);
}
