import { KATEGORIEN, FORMEN, bestellen, formVon, silben, woerterIn } from './prompts.js';
import { fuenfzehn, benutzt } from './woerter.js';
import { TIPPS, QUELLEN } from './tipps.js';
import { katzenSetzen } from './katzen.js';
import { baumZeigen, baumAuffrischen } from './baum.js';
import { woerterZeigen } from './nachschlagen.js';
import * as Sp from './speicher.js';
import * as Rs from './rechtschreibung.js';

const $ = (s, el = document) => el.querySelector(s);
const h = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const ansicht = $('#ansicht'), F = k => `--f:var(--${k})`;
const datum = ms => new Date(ms).toLocaleDateString('de-DE', { day: 'numeric', month: 'short', year: 'numeric' });
const ENTWURF = 'schreibcafe.entwurf';      // letzte Bestellung, auch wenn noch nichts geschrieben ist

let blatt = null;                           // { id, kat, prompt, form, zutat, woerter, felder, titel, text, tags }
let kat = 'gedicht', formWahl = '', suche = '', tagFilter = '', tippFilter = '', uhr = null, bereit = false;

const leeresBlatt = b => ({ id: Sp.neueId(), titel: '', text: '', tags: [], sprache: localStorage.getItem('schreibcafe.sprache') || 'de', ...b });
const merken = () => { try { localStorage.setItem(ENTWURF, JSON.stringify(blatt)); } catch (_) { /* nur Komfort */ } };

/* ---------- Meldungen ---------- */
let toastZeit;
function toast(text, knopf, fn) {
  const t = $('#toast'); t.textContent = text;
  if (knopf) { const b = document.createElement('button'); b.textContent = knopf; b.onclick = () => { t.hidden = true; fn(); }; t.append(b); }
  t.hidden = false; clearTimeout(toastZeit); toastZeit = setTimeout(() => { t.hidden = true; }, knopf ? 9000 : 4500);
}

/* ---------- Schreiben ---------- */
function bestelle() {
  const alt = blatt && Sp.hole(blatt.id);
  blatt = leeresBlatt(bestellen(kat, formWahl)); merken();
  if (location.hash.startsWith('#/blatt/')) history.replaceState(null, '', '#/');
  schreiben();
  if (alt) toast(`„${alt.titel || 'Ohne Titel'}“ liegt bei deinen Einträgen.`, 'Zurück dorthin', () => { location.hash = '#/blatt/' + alt.id; });
}

function schreiben() {
  const b = blatt, fo = formVon(b.kat, b.form);
  ansicht.innerHTML = `
  <div class="karte" role="group" aria-label="Was möchtest du schreiben?">${Object.entries(KATEGORIEN).map(([k, v]) => `<button type="button" data-kat="${k}" style="${F(k)}" aria-pressed="${k === kat}"><b>${v.name}</b><span class="g">${v.getraenk}</span><span>${v.info}</span></button>`).join('')}</div>
  <div class="reihe bestell">
    ${kat === 'frei' ? '' : `<select id="form" aria-label="Form"><option value="">Form: überrasch mich</option>${FORMEN[kat].map(x => `<option value="${x.id}" ${x.id === formWahl ? 'selected' : ''}>${x.name}</option>`).join('')}</select>`}
    <button class="btn haupt" id="bestellen" type="button">${kat === 'frei' ? 'Leeres Blatt nehmen' : 'Impuls bestellen'}</button>
  </div>
  <div class="platz" style="${F(b.kat)}">
    <section class="bon" aria-label="Schreibimpuls">
      <p class="eyebrow" style="color:var(--f)">${KATEGORIEN[b.kat].name}</p>
      <p class="impuls">${b.prompt ? h(b.prompt) : 'Kein Impuls, keine Regeln. Die Tasse ist leer, das Blatt gehört dir.'}</p>
      ${fo || b.zutat ? `<dl>${fo ? `<div><dt>Form: ${h(fo.name)}</dt><dd>${h(fo.info)}</dd></div>` : ''}${b.zutat ? `<div><dt>Geheimzutat</dt><dd>${h(b.zutat)}</dd></div>` : ''}</dl>` : ''}
      <div class="wkopf"><h3 id="wzahl"></h3><button class="btn still" id="mischen" type="button">Neu mischen</button></div>
      <ol class="woerter" id="woerter"></ol>
    </section>
    <section aria-label="Schreibfenster">
      <div class="fenster">
        <svg class="ohren" viewBox="0 0 96 26" aria-hidden="true"><path d="M1 26Q3 9 9 1Q22 7 32 26M64 26Q74 7 87 1Q93 9 95 26" fill="currentColor" stroke-width="1"/></svg>
        <input class="titel" id="titel" placeholder="Titel" aria-label="Titel" maxlength="200" autocomplete="off" value="${h(b.titel)}">
        <div class="textfeld"><div class="marken" id="marken" aria-hidden="true"></div><textarea id="text" placeholder="Schreib los …" aria-label="Dein Text" maxlength="200000"></textarea></div>
        <div class="messer"><span id="zaehler"></span><span id="mass"></span><span id="stand" role="status"></span></div>
        <div class="messer pruefung"><select id="sprache" aria-label="Sprache der Rechtschreibprüfung">${Object.entries(Rs.SPRACHEN).map(([k, n]) => `<option value="${k}" ${k === (b.sprache || 'de') ? 'selected' : ''}>${n}</option>`).join('')}</select><button type="button" id="fehler"></button><button type="button" class="art" id="artikel"></button><button type="button" class="schalt" id="artikelschalter">Grammatikprüfung</button></div>
        <div class="tagzeile">
          <div class="tags" id="tags"></div>
          <p class="pfad" id="pfad"></p>
        </div>
      </div>
      <div class="reihe unter">
        <div class="reihe"><select id="dauer" aria-label="Schreibzeit"><option value="5">Espresso, 5 min</option><option value="10">Cappuccino, 10 min</option><option value="20">Kanne Tee, 20 min</option></select><button class="btn" id="uhr" type="button">Uhr starten</button></div>
        <div class="reihe"><button class="btn still" id="kopieren" type="button">Kopieren</button><button class="btn still weg" id="weg" type="button">Löschen</button></div>
      </div>
    </section>
  </div>`;
  $('#text').value = b.text;
  zeichneWoerter(); zeichneTags(); messen(); standZeigen(); uhrZeigen(); pruefungAn();
}

const pruefungAn = () => Rs.anschliessen({ text: $('#text'), marken: $('#marken'), status: $('#fehler'), artikel: $('#artikel'), artikelschalter: $('#artikelschalter'), lang: blatt.sprache || 'de', woerter: blatt.woerter });

function hoehe() { const t = $('#text'), y = scrollY; t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; if (scrollY !== y) scrollTo(0, y); }

function zeichneWoerter() {
  const da = benutzt(blatt.woerter, blatt.titel + '\n' + blatt.text);
  $('#wzahl').textContent = da.size ? `15 Hauptwörter · ${da.size} im Text` : '15 Hauptwörter';
  $('#woerter').innerHTML = blatt.woerter.map((x, i) => `<li><button type="button" data-wort="${h(x)}" class="${da.has(x) ? 'da' : ''}" title="In den Text setzen"><small>${i + 1}</small><span>${h(x)}</span></button></li>`).join('');
}

function messen() {
  hoehe();
  const zeilen = blatt.text.split('\n').filter(z => z.trim()), n = woerterIn(blatt.text), fo = formVon(blatt.kat, blatt.form);
  $('#zaehler').textContent = `${n} ${n === 1 ? 'Wort' : 'Wörter'} · ${zeilen.length} ${zeilen.length === 1 ? 'Zeile' : 'Zeilen'}`;
  const m = $('#mass'); m.innerHTML = '';
  if (!fo) return;
  if (fo.mass) {
    const ist = zeilen.map(fo.mass === 'silben' ? silben : woerterIn);
    m.innerHTML = `${fo.mass === 'silben' ? 'Silben (ungefähr)' : 'Wörter je Zeile'}: ` + fo.soll.map((s, i) => `<span class="${ist[i] === s ? 'gut' : ''}">${ist[i] ?? 0}/${s}</span>`).join(' ') + (ist.length > fo.soll.length ? ` +${ist.length - fo.soll.length} Zeilen` : '');
  } else if (fo.zeilen) m.innerHTML = `<span class="${zeilen.length === fo.zeilen ? 'gut' : ''}">${fo.name}: ${zeilen.length}/${fo.zeilen} Zeilen</span>`;
  else if (fo.maxWoerter) m.innerHTML = `<span class="${n && n <= fo.maxWoerter ? 'gut' : ''}">${n}/${fo.maxWoerter} Wörter</span>`;
}

function zeichneTags(fokus) {
  const b = blatt, fo = formVon(b.kat, b.form), ideen = [...new Set([...(fo && fo.id !== 'frei' ? [fo.name.toLocaleLowerCase('de')] : []), ...Sp.alleTags()])].filter(t => !b.tags.includes(t)).slice(0, 6);
  $('#tags').innerHTML = b.tags.map((t, i) => `<span class="tag"><span>${h(t)}</span>${i ? `<button type="button" data-vor="${i}" aria-label="${h(t)} weiter nach vorn">←</button>` : ''}<button type="button" data-ab="${i}" aria-label="${h(t)} entfernen">×</button></span>`).join('')
    + `<input class="feld" id="tag" placeholder="${b.tags.length ? 'Weiterer Tag, Enter' : 'Tag eingeben, Enter'}" aria-label="Tag hinzufügen" maxlength="40" autocomplete="off" autocapitalize="none" enterkeyhint="done">`
    + ideen.map(t => `<button type="button" class="vorschlag" data-idee="${h(t)}">+ ${h(t)}</button>`).join('');
  $('#pfad').innerHTML = `Ast im Baum: <b>${[KATEGORIEN[b.kat].name, ...b.tags].map(h).join(' › ')}</b>`;
  if (fokus) $('#tag').focus();
}
function tagDazu(roh) {
  const neu = roh.split(',').map(t => t.trim().replace(/^#+/, '').replace(/\s+/g, ' ').toLocaleLowerCase('de').slice(0, 40)).filter(Boolean);
  const vorher = blatt.tags.length;
  blatt.tags = [...new Set([...blatt.tags, ...neu])].slice(0, 12);
  if (blatt.tags.length !== vorher) sichern();
}

// Erst wenn wirklich etwas dasteht, wird aus der Bestellung ein Eintrag.
function sichern() {
  merken();
  const da = Sp.hole(blatt.id);
  if (!da && !blatt.text.trim() && !blatt.titel.trim()) return;
  blatt = { ...Sp.sichern(blatt) };
  const ziel = '#/blatt/' + blatt.id;
  if (location.hash !== ziel) history.replaceState(null, '', ziel);
}
function standZeigen() {
  const s = $('#stand'); if (!s) return;
  s.className = 'art-' + Sp.status.art;
  s.textContent = Sp.status.art !== 'fehler' && !Sp.hole(blatt.id) ? 'Speichert automatisch' : Sp.status.text;
}

/* ---------- Schreibuhr ---------- */
function uhrZeigen() {
  const k = $('#uhr'); if (!k) return;
  if (!uhr) { k.textContent = 'Uhr starten'; return; }
  const s = Math.max(0, Math.ceil((uhr.ende - Date.now()) / 1000));
  k.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} · Stopp`;
  if (!s) { clearInterval(uhr.takt); uhr = null; uhrZeigen(); toast('Die Tasse ist leer. Schreib den Satz noch zu Ende.'); }
}

/* ---------- Einträge ---------- */
function eintraege() {
  ansicht.innerHTML = `<div class="lkopf"><div><h2>Einträge</h2><p class="leise" id="anzahl"></p></div><div class="reihe"><input class="feld" id="suche" type="search" placeholder="Suchen" aria-label="Einträge durchsuchen" value="${h(suche)}"><button class="btn" id="export" type="button">Alles als Textdatei</button></div></div><div class="filter" id="filter"></div><div id="liste"></div>`;
  listeZeichnen();
}
function listeZeichnen() {
  const alle = Sp.liste(), tags = Sp.alleTags(), q = suche.trim().toLocaleLowerCase('de');
  if (tagFilter && !tags.includes(tagFilter)) tagFilter = '';
  $('#filter').innerHTML = tags.map(t => `<button type="button" class="vorschlag" data-filter="${h(t)}" aria-pressed="${t === tagFilter}">${h(t)}</button>`).join('');
  const l = alle.filter(e => (!tagFilter || e.tags.includes(tagFilter)) && (!q || [e.titel, e.text, KATEGORIEN[e.kat].name, ...e.tags].join('\n').toLocaleLowerCase('de').includes(q)));
  $('#anzahl').textContent = `${l.length === alle.length ? '' : l.length + ' von '}${alle.length} ${alle.length === 1 ? 'Text' : 'Texte'}`;
  $('#liste').innerHTML = l.length ? `<ul class="eintraege">${l.map(e => `<li><a href="#/blatt/${h(e.id)}" style="${F(e.kat)}"><h3>${h(e.titel || 'Ohne Titel')}</h3><time>${datum(e.geaendert)}</time><p>${h(e.text.replace(/\s*\n\s*/g, ' / ').slice(0, 180))}</p><small><b>${[KATEGORIEN[e.kat].name, ...e.tags].map(h).join(' › ')}</b></small></a></li>`).join('')}</ul>`
    : `<div class="leer"><p>${alle.length ? 'Dazu gibt es keinen Text.' : 'Noch kein Text. Der erste darf schlecht sein.'}</p>${alle.length ? '' : '<a class="btn haupt" href="#/">Schreiben</a>'}</div>`;
}
function exportieren() {
  const txt = Sp.liste().map(e => `${e.titel || 'Ohne Titel'}\n${datum(e.erstellt)} · ${[KATEGORIEN[e.kat].name, ...e.tags].join(' › ')}\n\n${e.text}\n${e.prompt ? `\n(Impuls: ${e.prompt})\n` : ''}`).join('\n* * *\n\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/plain;charset=utf-8' }));
  a.download = `cafe-katzmos-${new Date().toISOString().slice(0, 10)}.txt`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

/* ---------- Tipps ---------- */
const TNAME = { '': 'Alle', gedicht: 'Gedicht', journal: 'Journaling', fiktion: 'Fiction', alle: 'Handwerk' };
function tipps() {
  ansicht.innerHTML = `<div class="lkopf"><div><h2>Schreibtipps</h2><p class="leise">Oder tippe eine Katze an, sie verrät dir einen.</p></div></div>
  <div class="filter">${Object.entries(TNAME).map(([k, n]) => `<button type="button" class="vorschlag" data-tk="${k}" aria-pressed="${k === tippFilter}">${n}</button>`).join('')}</div>
  <div class="tipps">${TIPPS.filter(t => !tippFilter || t.k === tippFilter).map(t => `<article style="${F(t.k === 'alle' ? 'frei' : t.k)}"><small>${TNAME[t.k]}</small><h3>${h(t.titel)}</h3><p>${h(t.text)}</p>${t.bsp ? `<p class="b-bsp">${h(t.bsp)}</p>` : ''}</article>`).join('')}</div>
  <div class="quellen leise">Zum Weiterlesen<ul>${QUELLEN.map(([n, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${h(n)}</a></li>`).join('')}</ul></div>`;
}

/* ---------- Wegweiser ---------- */
ansicht.addEventListener('wort-gelernt', e => toast(`„${e.detail}“ steht jetzt in deinem Wörterbuch.`, 'Rückgängig', () => { Sp.wortWeg(e.detail); Rs.auffrischen(); }));

let ort = '';
function route() {
  if (!bereit) return;
  Rs.schliessen();
  const [, seite = '', id, ...weiter] = location.hash.split('/');
  ort = ['eintraege', 'baum', 'woerter', 'tipps'].includes(seite) ? seite : 'schreiben';
  if (ort === 'schreiben') {
    const e = id && Sp.hole(decodeURIComponent(id));
    if (e) { blatt = { ...e }; kat = e.kat; formWahl = ''; merken(); }
    schreiben();
  } else if (ort === 'eintraege') eintraege(); else if (ort === 'baum') baumZeigen(ansicht); else if (ort === 'woerter') woerterZeigen(ansicht, [id, ...weiter], { ideen: blatt.woerter, sprache: blatt.sprache || 'de', toast }); else tipps();
  document.querySelectorAll('[data-nav]').forEach(a => a.dataset.nav === ort ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
}
addEventListener('hashchange', () => { route(); scrollTo(0, 0); });
addEventListener('resize', () => { if (bereit && ort === 'schreiben') hoehe(); });

ansicht.addEventListener('input', e => {
  const { id, value } = e.target;
  if (id === 'titel' || id === 'text') { blatt[id] = value; sichern(); if (id === 'text') { messen(); Rs.pruefen(); } zeichneWoerter(); standZeigen(); }
  if (id === 'suche') { suche = value; listeZeichnen(); }
});
ansicht.addEventListener('change', e => {
  if (e.target.id === 'form') formWahl = e.target.value;
  if (e.target.id === 'sprache') { blatt.sprache = e.target.value; localStorage.setItem('schreibcafe.sprache', blatt.sprache); sichern(); schreiben(); $('#sprache').focus({ preventScroll: true }); }
  if (e.target.id === 'tag' && e.target.value.trim()) { tagDazu(e.target.value); zeichneTags(); }
});
ansicht.addEventListener('keydown', e => {
  if (e.isComposing) return;
  if (e.target.id === 'titel' && e.key === 'Enter') { e.preventDefault(); $('#text').focus(); }
  if (e.target.id !== 'tag') return;
  if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); const v = e.target.value; e.target.value = ''; tagDazu(v); zeichneTags(true); }
  else if (e.key === 'Backspace' && !e.target.value && blatt.tags.length) { blatt.tags = blatt.tags.slice(0, -1); sichern(); zeichneTags(true); }
});
ansicht.addEventListener('mousedown', e => { if (e.target.closest('[data-wort]')) e.preventDefault(); });   // Cursor im Text lassen
ansicht.addEventListener('click', async e => {
  const k = e.target.closest('button'); if (!k) return;
  const d = k.dataset;
  if (d.kat) { if (d.kat !== kat) { kat = d.kat; formWahl = ''; } bestelle(); $(`[data-kat=${kat}]`).focus({ preventScroll: true }); }
  else if (k.id === 'bestellen') { bestelle(); $('#bestellen').focus({ preventScroll: true }); }
  else if (k.id === 'mischen') { blatt.woerter = fuenfzehn(blatt.felder, [...benutzt(blatt.woerter, blatt.titel + '\n' + blatt.text)]); sichern(); zeichneWoerter(); }
  else if (d.wort) {
    const t = $('#text'), a = t.selectionStart, vor = t.value.slice(0, a), nach = t.value.slice(t.selectionEnd);
    const w = (vor && !/[\s(„]$/.test(vor) ? ' ' : '') + d.wort + (nach && !/^[\s.,;:!?)“]/.test(nach) ? ' ' : '');
    t.focus({ preventScroll: true }); t.setRangeText(w, a, t.selectionEnd, 'end'); t.dispatchEvent(new Event('input', { bubbles: true }));
  }
  else if (d.idee) { tagDazu(d.idee); zeichneTags(); }
  else if (d.ab) { blatt.tags = blatt.tags.filter((_, i) => i !== +d.ab); sichern(); zeichneTags(); }
  else if (d.vor) { const t = [...blatt.tags], i = +d.vor; [t[i - 1], t[i]] = [t[i], t[i - 1]]; blatt.tags = t; sichern(); zeichneTags(); }
  else if (k.id === 'uhr') { if (uhr) { clearInterval(uhr.takt); uhr = null; } else { uhr = { ende: Date.now() + $('#dauer').value * 60000, takt: setInterval(uhrZeigen, 500) }; $('#text').focus(); } uhrZeigen(); }
  else if (k.id === 'kopieren') { try { await navigator.clipboard.writeText([blatt.titel, blatt.text].filter(Boolean).join('\n\n')); toast('Kopiert.'); } catch (_) { toast('Kopieren hat nicht geklappt. Markiere den Text und kopiere ihn von Hand.'); } }
  else if (k.id === 'weg') {
    const alt = Sp.hole(blatt.id);
    if (alt && !k.classList.contains('sicher')) { k.classList.add('sicher'); k.textContent = 'Wirklich löschen?'; setTimeout(() => { if (k.isConnected) { k.classList.remove('sicher'); k.textContent = 'Löschen'; } }, 4000); return; }
    if (alt) Sp.loeschen(alt.id);
    blatt = leeresBlatt({ ...blatt, id: Sp.neueId(), titel: '', text: '', tags: [], erstellt: Date.now() }); merken();
    history.replaceState(null, '', '#/'); schreiben();
    if (alt) toast('Gelöscht.', 'Rückgängig', () => { Sp.zurueckholen(alt); location.hash = '#/blatt/' + alt.id; });
  }
  else if ('filter' in d) { tagFilter = tagFilter === d.filter ? '' : d.filter; listeZeichnen(); }
  else if (k.id === 'export') exportieren();
  else if ('tk' in d) { tippFilter = d.tk; tipps(); }
});

Sp.beiAenderung(({ id, fremd, woerterbuch }) => {
  if (!bereit) return;
  if (woerterbuch) return Rs.auffrischen();
  if (ort === 'eintraege' && id) listeZeichnen();
  if (ort === 'baum' && id) baumAuffrischen();
  if (ort !== 'schreiben' || !blatt) return;
  if (fremd && id === blatt.id) {             // Anderes Gerät oder Fenster hat genau dieses Blatt geändert
    const e = Sp.hole(id);
    if (e && (e.text !== blatt.text || e.titel !== blatt.titel || e.tags.join() !== blatt.tags.join())) { blatt = { ...e }; schreiben(); toast('Neuere Fassung von einem anderen Fenster oder Gerät geladen.'); }
    else if (!e) { blatt = leeresBlatt({ ...blatt, id: Sp.neueId(), erstellt: Date.now() }); toast('Dieser Eintrag wurde woanders gelöscht. Schreibst du weiter, wird er neu angelegt.'); }
  }
  standZeigen();
});

katzenSetzen();
Sp.start({ bereit: () => {
  if (!blatt) {
    try { blatt = JSON.parse(localStorage.getItem(ENTWURF)); } catch (_) { /* neue Bestellung */ }
    if (blatt && KATEGORIEN[blatt.kat] && Array.isArray(blatt.woerter)) { kat = blatt.kat; blatt = { ...blatt, ...Sp.hole(blatt.id) }; }
    else blatt = leeresBlatt(bestellen(kat));
  }
  bereit = true; route();
} });
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
