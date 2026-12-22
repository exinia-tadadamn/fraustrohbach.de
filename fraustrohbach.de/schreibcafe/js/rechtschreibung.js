// Verbindet das Schreibfenster mit der Prüfung: Wellenlinien liegen in einer Ebene hinter dem Text,
// ein Klick auf ein markiertes Wort öffnet Vorschläge.
import * as Sp from './speicher.js';
import { pruefen as artikelPruefen } from './artikel.js';
import { daten as grammatikdaten, pruefen as grammatikPruefen } from './grammatik.js';

export const SPRACHEN = { de: 'Deutsch', en: 'English', nl: 'Nederlands', alle: 'Alle drei gemischt', aus: 'Prüfung aus' };
const h = s => s.replace(/[&<>]/g, c => `&#${c.charCodeAt(0)};`);
const ids = s => s === 'alle' ? ['de', 'en', 'nl'] : [s];
const WORT = /\p{L}[\p{L}\p{M}]*(?:['’-][\p{L}\p{M}]+)*/gu;
const glatt = w => w.normalize('NFC').replace(/’/g, "'");

let worker = null, nr = 0, defekt = false;
const wartend = new Map(), wissen = {}, ignoriert = new Set();   // wissen[sprache]: Map Wort → stimmt?
function frage(msg) {
  if (!worker) {
    worker = new Worker(new URL('./spell-worker.js', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }) => { const p = wartend.get(data.nr); wartend.delete(data.nr); if (p) data.fehler ? p[1](new Error(data.fehler)) : p[0](data.antwort); };
    worker.onerror = e => { e.preventDefault(); for (const p of wartend.values()) p[1](new Error('Prüfung startet nicht')); wartend.clear(); worker = null; };
  }
  return new Promise((ja, nein) => { const n = ++nr; wartend.set(n, [ja, nein]); worker.postMessage({ nr: n, ...msg }); });
}

let feld, ebene, knopf, aknopf, schalter, sprache = 'aus', erlaubt = new Set(), fehler = [], takt, menue, menueFuer = 0;

// Grammatik (Artikel, Endungen, Verbformen, Wortstellung): nur für deutschen Text, abschaltbar, „Passt so“ merkt sich das Gerät
const AN = 'schreibcafe.artikel', OK = 'schreibcafe.artikelok';
let artikelAn = true, D = null, gewollt = new Set(), hinweise = [];
try { artikelAn = localStorage.getItem(AN) !== 'aus'; gewollt = new Set(JSON.parse(localStorage.getItem(OK) || '[]')); } catch (_) { /* Standard */ }
const deutsch = () => sprache === 'de' || sprache === 'alle';
const kennung = f => `${f.art}:${f.art === 'fehlt' ? '' : feld.value.slice(f.a, f.e).toLowerCase() + ' '}${f.wort}`;
let zuletzt = {};
function artikelHinweise(t) {
  if (!artikelAn || !D || !deutsch()) return [];
  if (zuletzt.t !== t) { const l = artikelPruefen(t, D.W); zuletzt = { t, l: [...l, ...grammatikPruefen(t, D.W, D.V).filter(f => !l.some(x => x.a < f.bis && f.a < x.bis))].sort((x, y) => x.a - y.a) }; }
  return zuletzt.l.filter(f => !gewollt.has(kennung(f)));
}

const kennt = w => ignoriert.has(w) || erlaubt.has(w) || Sp.imWoerterbuch(w);

// Nach jedem Neuzeichnen des Schreibfensters aufrufen
export function anschliessen({ text, marken, status, artikel, artikelschalter, lang, woerter }) {
  feld = text; ebene = marken; knopf = status; aknopf = artikel; schalter = artikelschalter; erlaubt = new Set(woerter.map(glatt));
  schliessen(); sprache = SPRACHEN[lang] ? lang : 'de'; defekt = false;
  feld.lang = sprache === 'alle' || sprache === 'aus' ? 'de' : sprache; feld.spellcheck = false;
  feld.addEventListener('click', () => { if (feld.selectionStart !== feld.selectionEnd) return; const f = [...fehler, ...hinweise].find(f => feld.selectionStart >= f.a && feld.selectionStart <= f.e); f ? oeffnen(f) : schliessen(); });
  feld.addEventListener('blur', () => setTimeout(() => { if (feld.isConnected) malen(); }, 0));
  const springen = l => { if (!l.length) return; const f = l.find(f => f.a > feld.selectionStart) || l[0]; feld.focus({ preventScroll: true }); feld.setSelectionRange(f.a, f.e); malen(); oeffnen(f); };
  knopf.onclick = () => springen(fehler); aknopf.onclick = () => springen(hinweise);
  schalter.hidden = aknopf.hidden = !deutsch(); schalter.setAttribute('aria-pressed', artikelAn);
  schalter.onclick = () => { artikelAn = !artikelAn; try { localStorage.setItem(AN, artikelAn ? 'an' : 'aus'); } catch (_) { /* gilt dann nur jetzt */ } schalter.setAttribute('aria-pressed', artikelAn); schliessen(); artikelHolen(); malen(); };
  artikelHolen(); pruefen(0);
}

let aDefekt = false;
function artikelHolen() { if (D || !artikelAn || !deutsch()) return; aDefekt = false; grammatikdaten().then(d => { D = d; }, err => { console.warn(err); aDefekt = true; }).then(() => { if (feld.isConnected) malen(); }); }

export function pruefen(ms = 350) {
  schliessen(); malen(); clearTimeout(takt);
  if (sprache === 'aus') return;
  takt = setTimeout(async () => {
    const s = sprache, w = wissen[s] ||= new Map();
    const neu = [...new Set((feld.value.match(WORT) || []).map(glatt))].filter(x => x.length > 1 && !w.has(x));
    if (neu.length) {
      try { const falsch = new Set(await frage({ art: 'pruefen', sprachen: ids(s), woerter: neu })); neu.forEach(x => w.set(x, !falsch.has(x))); defekt = false; }
      catch (err) { console.warn(err); defekt = true; feld.spellcheck = true; }
    } else if (!feld.value.trim()) frage({ art: 'pruefen', sprachen: ids(s), woerter: [] }).catch(() => {});   // Wörterbuch vorwärmen
    if (s === sprache) malen();
  }, ms);
}

function malen() {
  const t = feld.value, w = wissen[sprache], hier = document.activeElement === feld && feld.selectionStart === feld.selectionEnd ? feld.selectionStart : -1;
  fehler = []; let offen = false;
  if (sprache !== 'aus' && !defekt) for (const m of t.matchAll(WORT)) {
    const x = glatt(m[0]), a = m.index, e = a + m[0].length;
    if (x.length < 2 || kennt(x)) continue;
    if (!w || !w.has(x)) { offen = true; continue; }
    if (!w.get(x) && !(hier === e && e === t.length)) fehler.push({ a, e, x });   // das Wort, das gerade entsteht, bleibt in Ruhe
  }
  // Beim Tippen am Textende abwarten, bis das Hauptwort fertig ist; ein Tippfehler geht vor
  hinweise = artikelHinweise(t).filter(f => !(hier === f.bis && hier === t.length) && !fehler.some(x => x.a < f.bis && f.a < x.e));
  let p = 0, html = '';
  for (const f of [...fehler, ...hinweise].sort((x, y) => x.a - y.a)) { html += h(t.slice(p, f.a)) + `<mark data-a="${f.a}" class="${f.art || 'wort'}">${h(t.slice(f.a, f.e))}</mark>`; p = f.e; }
  ebene.innerHTML = html + h(t.slice(p)) + '\n';
  knopf.disabled = !fehler.length;
  knopf.textContent = sprache === 'aus' ? '' : defekt ? 'Browser prüft mit' : fehler.length ? `${fehler.length} ${fehler.length === 1 ? 'Wort' : 'Wörter'} prüfen` : offen ? 'Prüft …' : t.trim() ? 'Keine Tippfehler' : '';
  aknopf.disabled = !hinweise.length;
  aknopf.textContent = !artikelAn || !deutsch() ? '' : hinweise.length ? `${hinweise.length} ${hinweise.length === 1 ? 'Hinweis' : 'Hinweise'} zur Grammatik` : aDefekt ? 'Grammatikprüfung nicht geladen' : D && t.trim() ? 'Keine Grammatikhinweise' : '';
}

function ersetzen(f, neu) {
  schliessen(); feld.focus({ preventScroll: true }); feld.setSelectionRange(f.a, f.e);
  if (!document.execCommand(neu ? 'insertText' : 'delete', false, neu)) { feld.setRangeText(neu, f.a, f.e, 'end'); feld.dispatchEvent(new Event('input', { bubbles: true })); }
}
function anlegen(m, f) {
  const k = ebene.querySelector(`mark[data-a="${f.a}"]`); if (!k) return;
  let r = k.getBoundingClientRect(); if (r.top < 60 || r.bottom > innerHeight - 200) { scrollBy(0, r.top - innerHeight / 3); r = k.getBoundingClientRect(); }
  m.style.left = Math.max(12, Math.min(document.documentElement.clientWidth - m.offsetWidth - 12, r.left)) + scrollX + 'px'; m.style.top = r.bottom + 6 + scrollY + 'px';
}
function artikelOeffnen(f) {
  const m = menue = document.createElement('div'); m.className = 'korrektur artikel'; m.setAttribute('role', 'group'); m.setAttribute('aria-label', `Grammatik bei ${f.wort}`);
  m.addEventListener('mousedown', e => e.preventDefault());
  m.innerHTML = `<p>${h(f.text)}</p><div class="vorschlaege"></div><div class="mehr"><button type="button">Passt so</button></div>`;
  for (const v of f.vorschlaege) { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = h(v.wort) + (v.info ? ` <small>${h(v.info)}</small>` : ''); b.onclick = () => ersetzen(v, v.neu); m.querySelector('.vorschlaege').append(b); }
  m.querySelector('.mehr button').onclick = () => { gewollt.add(kennung(f)); try { localStorage.setItem(OK, JSON.stringify([...gewollt].slice(-400))); } catch (_) { /* gilt dann nur jetzt */ } schliessen(); malen(); };
  document.body.append(m); anlegen(m, f);
}
async function oeffnen(f) {
  schliessen(); const n = ++menueFuer, s = sprache; if (f.art) return artikelOeffnen(f);
  const m = menue = document.createElement('div'); m.className = 'korrektur'; m.setAttribute('role', 'group'); m.setAttribute('aria-label', `Vorschläge für ${f.x}`);
  m.addEventListener('mousedown', e => e.preventDefault());      // Cursor im Text lassen
  m.innerHTML = '<div class="vorschlaege"><span class="leise">Sucht …</span></div><div class="mehr"><button type="button">Ins Wörterbuch</button><button type="button">Ignorieren</button></div>';
  const [dazu, egal] = m.querySelectorAll('.mehr button');
  dazu.onclick = () => { schliessen(); Sp.wortDazu(f.x); malen(); feld.dispatchEvent(new CustomEvent('wort-gelernt', { bubbles: true, detail: f.x })); };
  egal.onclick = () => { schliessen(); ignoriert.add(f.x); malen(); };
  document.body.append(m);
  const legen = () => anlegen(m, f);
  legen();
  let v = []; try { v = await frage({ art: 'vorschlagen', sprachen: ids(s), wort: f.x }); } catch (_) { /* dann ohne */ }
  if (n !== menueFuer || !menue) return;
  const box = m.querySelector('.vorschlaege'); box.innerHTML = v.length ? '' : '<span class="leise">Keine Vorschläge</span>';
  for (const x of v) { const b = document.createElement('button'); b.type = 'button'; b.textContent = x; b.onclick = () => ersetzen(f, x); box.append(b); }
  legen();
}
export function schliessen() { menueFuer++; if (menue) menue.remove(); menue = null; }
export const auffrischen = () => { if (feld && feld.isConnected) malen(); };
document.addEventListener('keydown', e => { if (e.key === 'Escape') schliessen(); });
document.addEventListener('click', e => { if (menue && !menue.contains(e.target) && e.target !== feld && e.target !== knopf && e.target !== aknopf) schliessen(); });
