// Spielstand und Werke. Lokal (localStorage, Bilder in IndexedDB) und, wenn
// vorhanden, im Konto (window.claude: im Artefakt direkt, auf der Website über
// js/claude-shim.js). Ohne Konto läuft alles nur auf diesem Gerät.

const KEY = 'skizzonaut.v1', WKEY = 'skizzonaut.werke.v1';

export function frisch() {
  return {
    v: 1, updated: 0, start: null, synchron: false,
    verdient: 0, ausgegeben: 0, // Sternenstaub: Guthaben = verdient − ausgegeben, Level aus verdient
    fertig: {},                 // '3-1' Mission, '3-boss', '3-mal', 'kapsel-1'
    labor: {},                  // Übung → [[Zeit, Ergebnis], …]
    tage: {},                   // 'JJJJ-MM-TT' → 1
    wochen: {},                 // Wochenbonus schon bekommen
    besitz: ['fur:orange', 'outfit:suit', 'weapon:bleistift'],
    eq: { fur: 'orange', outfit: 'suit', weapon: 'bleistift' },
    set: { ton: true, frei: false, kater: true, stimme: true }
  };
}
const lies = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (_) { return null; } };
const schreib = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) { /* voll oder gesperrt */ } };
function ergaenze(d) {
  const f = frisch();
  for (const k in f) if (d[k] === undefined) d[k] = f[k];
  d.set = { ...f.set, ...d.set };
  return d;
}

export const S = ergaenze(lies(KEY) || {});
export let werke = lies(WKEY) || [];
export const cloud = { status: 'suche', assets: null, sample: null };

const hoerer = new Set();
export const beiAenderung = f => hoerer.add(f);
const melde = () => hoerer.forEach(f => f());

let db = null, basis = '', kontoGelesen = false, timer = null, kette = Promise.resolve();
const kopie = o => JSON.parse(JSON.stringify(o));
const nacheinander = f => { kette = kette.then(f).catch(e => { console.warn('Speichern:', e); cloud.status = 'fehler'; melde(); }); return kette; };

export function speichern() {
  S.updated = Date.now();
  schreib(KEY, S);
  if (!kontoGelesen) return;
  clearTimeout(timer);
  timer = setTimeout(schreibeStand, 900);
}
function schreibeStand() {
  clearTimeout(timer); timer = null;
  return nacheinander(async () => { await db.doc(basis + '/stand').set(packe(S)); if (cloud.status === 'fehler') { cloud.status = 'konto'; melde(); } });
}

// Zwei Stände zusammenführen: Erreichtes geht nie verloren, Rest vom neueren
// a = dieses Gerät, b = Konto. Ein Gerät, das noch nie verbunden war, überschreibt keine Einstellungen.
function mische(a, b) {
  const neu = a.synchron && a.updated >= b.updated ? a : b, alt = neu === a ? b : a;
  const r = kopie(neu);
  for (const k of ['fertig', 'tage', 'wochen']) r[k] = { ...alt[k], ...neu[k] };
  for (const k of ['verdient', 'ausgegeben']) r[k] = Math.max(a[k], b[k]);
  r.besitz = [...new Set([...alt.besitz, ...neu.besitz])];
  if (alt.start && (!r.start || alt.start < r.start)) r.start = alt.start;
  for (const d in alt.labor) {
    const m = new Map([...(alt.labor[d] || []), ...(r.labor[d] || [])].map(x => [x[0], x]));
    r.labor[d] = [...m.values()].sort((x, y) => x[0] - y[0]).slice(-200);
  }
  return r;
}

// Firestore und das Artefakt speichern keine Listen in Listen, darum als Text
const packe = s => ({ json: JSON.stringify(s), updated: s.updated });
const auspacken = d => ergaenze(JSON.parse(d.json));

const warte = (p, ms) => Promise.race([p, new Promise(r => setTimeout(() => r(null), ms))]);

export async function verbinde() {
  const c = window.claude;
  if (!c || !c.use) { cloud.status = 'lokal'; melde(); return; }
  c.use('assets').then(a => { cloud.assets = a; melde(); }).catch(() => {});
  c.use('sample').then(a => { cloud.sample = a; melde(); }).catch(() => {});
  try {
    const [d, u] = await Promise.all([c.use('db'), c.use('user')]);
    const id = u && await u.id();
    if (!d || !id) { cloud.status = 'lokal'; melde(); return; }
    db = d; basis = 'data/users/' + id;
    await leseKonto();
  } catch (e) { console.warn('Konto:', e); cloud.status = 'lokal'; melde(); }
}

async function leseKonto() {
  if (!db) return;
  const [st, col] = await Promise.all([db.doc(basis + '/stand').get(), db.collection(basis).limit(1000).get()]);
  if ((st.metadata && st.metadata.fromCache) || (col.metadata && col.metadata.fromCache)) { setTimeout(() => leseKonto().catch(() => {}), 15000); return; }
  if (st.exists) uebernimm(mische(S, auspacken(st.data())));
  S.synchron = true;
  const dort = [];
  col.docs.forEach(x => { if (x.id.startsWith('werk-')) dort.push(x.data()); });
  const ids = new Set(dort.map(w => w.id));
  const nurHier = werke.filter(w => w.lokal && !ids.has(w.id));
  werke = [...dort, ...nurHier].sort((a, b) => b.zeit - a.zeit);
  schreib(WKEY, werke);
  kontoGelesen = true;
  cloud.status = 'konto';
  for (const w of nurHier) schreibeWerk(w);
  schreibeStand();
  melde();
}
function uebernimm(d) { for (const k of Object.keys(S)) delete S[k]; Object.assign(S, d); schreib(KEY, S); }

// Beim Zurückkommen (zum Beispiel vom iPad aufs Handy) neu lesen, beim Weggehen sichern
document.addEventListener('visibilitychange', () => {
  if (!kontoGelesen) return;
  if (document.hidden) { if (timer) schreibeStand(); }
  else if (!timer) nacheinander(leseKonto);
});

// ---- Bilder ----
let idb = null;
const speicherImKopf = new Map();
function oeffneIdb() {
  if (!idb) idb = new Promise((res, rej) => {
    const r = indexedDB.open('skizzonaut', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('bilder');
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
  return idb;
}
async function idbTu(art, id, wert) {
  try {
    const d = await oeffneIdb();
    return await new Promise((res, rej) => {
      const st = d.transaction('bilder', art === 'get' ? 'readonly' : 'readwrite').objectStore('bilder');
      const q = art === 'get' ? st.get(id) : art === 'put' ? st.put(wert, id) : st.delete(id);
      q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error);
    });
  } catch (e) {
    if (art === 'get') return speicherImKopf.get(id);
    if (art === 'put') { speicherImKopf.set(id, wert); return 'kopf'; }
    speicherImKopf.delete(id);
  }
}
const urls = new Map();
export async function bildUrl(w) {
  if (w.asset) return window.exBlob ? window.exBlob(w.asset) : '/_blob/' + encodeURIComponent(w.asset);
  if (urls.has(w.id)) return urls.get(w.id);
  const b = await idbTu('get', w.id);
  if (!b) return '';
  const u = URL.createObjectURL(b); urls.set(w.id, u); return u;
}
export async function bildBlob(w) {
  if (!w.asset) return idbTu('get', w.id);
  const r = await fetch(await bildUrl(w));
  if (!r.ok) throw new Error('Bild nicht ladbar');
  return r.blob();
}

// Foto verkleinern und als JPEG ausgeben
export async function verkleinere(datei, max = 1600) {
  const url = URL.createObjectURL(datei);
  try {
    const im = new Image(); im.src = url; await im.decode();
    const f = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.round(im.naturalWidth * f); c.height = Math.round(im.naturalHeight * f);
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .86));
    if (!blob) throw new Error('leer');
    return { blob, w: c.width, h: c.height };
  } finally { URL.revokeObjectURL(url); }
}

// ---- Werke ----
const schreibeWerk = w => nacheinander(async () => {
  if (w.lokal && !w.asset && cloud.assets) {
    const b = await idbTu('get', w.id);
    if (b) w.asset = (await cloud.assets.upload(b)).id;
  }
  const d = kopie(w); delete d.lokal;
  await db.doc(basis + '/werk-' + w.id).set(d);
  delete w.lokal; schreib(WKEY, werke);
});

export async function neuesWerk(daten, blob) {
  const w = { ...daten, id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), zeit: Date.now(), lokal: true };
  let hinweis = '';
  if (cloud.assets && kontoGelesen) {
    try { w.asset = (await cloud.assets.upload(blob)).id; }
    catch (e) { console.warn(e); hinweis = 'Das Bild liegt vorerst nur auf diesem Gerät, der Upload ins Konto hat nicht geklappt.'; }
  }
  if (!w.asset && await idbTu('put', w.id, blob) === 'kopf') hinweis = 'Dieser Browser speichert keine Bilder. Nach dem Schließen ist das Foto weg.';
  werke.unshift(w); schreib(WKEY, werke);
  if (kontoGelesen) await schreibeWerk(w);
  return { w, hinweis };
}
export function aendereWerk(w, neu) { Object.assign(w, neu); schreib(WKEY, werke); if (kontoGelesen) schreibeWerk(w); }
export async function loescheWerk(w) {
  if (kontoGelesen) {
    await db.doc(basis + '/werk-' + w.id).delete();
    if (w.asset && cloud.assets) await cloud.assets.delete(w.asset).catch(e => console.warn(e));
  }
  if (!w.asset) await idbTu('delete', w.id);
  werke = werke.filter(x => x.id !== w.id); schreib(WKEY, werke);
}
