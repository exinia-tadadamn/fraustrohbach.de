// Speicher: Jeder Eintrag liegt zuerst auf dem Gerät (ein localStorage-Schlüssel je Eintrag)
// und dann im Exinia-Konto: Firestore schreibcafe/{uid}/eintraege/{id}, nur für das eigene
// Admin-Konto lesbar (firestore.rules). Bei Konflikten zwischen zwei Geräten geht nie Text
// verloren: Die andere Fassung bleibt als Kopie erhalten.
const KONTO = 'schreibcafe.uid';
const FELDER = ['kat', 'titel', 'text', 'tags', 'prompt', 'form', 'zutat', 'woerter', 'felder', 'erstellt', 'geaendert', 'geloescht', 'sprache'];
const alle = new Map();
const hoerer = new Set();
let uid = null, db = null, abmelden = null, nurLesen = false, timer = null, laeuft = false, nochmal = false;

export const status = { art: 'laden', text: 'Lädt …' };
export const beiAenderung = fn => hoerer.add(fn);
const melde = (id = null, fremd = false) => hoerer.forEach(fn => fn({ id, fremd }));
function setze(art, text) { status.art = art; status.text = text; melde(); }

const schluessel = id => `schreibcafe.${uid}.e.${id}`;
function ablegen(e) {
  alle.set(e.id, e);
  try { localStorage.setItem(schluessel(e.id), JSON.stringify(e)); return true; }
  catch (_) { return false; }
}
function lade() {
  alle.clear();
  const pre = `schreibcafe.${uid}.e.`;
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k.startsWith(pre)) try { const e = JSON.parse(localStorage.getItem(k)); alle.set(e.id, e); } catch (_) { /* defekt: Konto hat die Fassung */ }
  }
}

export const hole = id => { const e = alle.get(id); return e && !e.geloescht ? e : null; };
export const liste = () => [...alle.values()].filter(e => !e.geloescht).sort((a, b) => b.geaendert - a.geaendert);
export const alleTags = () => {
  const n = new Map();
  for (const e of liste()) for (const t of e.tags) n.set(t, (n.get(t) || 0) + 1);
  return [...n].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'de')).map(x => x[0]);
};
export const neueId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

export function sichern(e) {
  const alt = alle.get(e.id);
  const neu = {
    erstellt: Date.now(), titel: '', text: '', tags: [], prompt: '', form: '', zutat: '', woerter: [], felder: [], ...alt, ...e,
    // Abgleichsstand kommt immer aus dem Speicher, nie aus der (älteren) Kopie im Schreibfenster
    basis: alt ? alt.basis : 0, gesendet: alt ? alt.gesendet : 0,
    geloescht: !!e.geloescht, geaendert: Math.max(Date.now(), (alt ? alt.geaendert : 0) + 1), offen: true
  };
  const ok = ablegen(neu);
  if (!ok) setze('fehler', db ? 'Gerätespeicher voll, sichere nur ins Konto' : 'Gerätespeicher voll, nicht gesichert');
  else setze(db ? 'offen' : 'lokal', db ? 'Speichert …' : 'Auf diesem Gerät gespeichert');
  melde(neu.id);
  planen();
  return neu;
}
export function loeschen(id) { const e = alle.get(id); if (e) sichern({ ...e, geloescht: true }); return e; }
export function zurueckholen(e) { return sichern({ ...e, geloescht: false }); }

function planen(ms = 1500) { if (!db || nurLesen) return; clearTimeout(timer); timer = setTimeout(hochladen, ms); }

const inhalt = e => JSON.stringify([e.titel, e.text, e.tags, e.kat, !!e.geloescht]);
const fuersKonto = e => { const o = {}; for (const k of FELDER) if (e[k] !== undefined) o[k] = e[k]; if (e.geloescht) { o.text = ''; o.titel = ''; o.prompt = ''; } return o; };

export async function hochladen() {
  clearTimeout(timer);
  if (!db || nurLesen) return;
  if (laeuft) { nochmal = true; return; }
  const offen = [...alle.values()].filter(e => e.offen);
  if (!offen.length) { setze('konto', 'Im Konto gespeichert'); return; }
  if (navigator.onLine === false) { setze('lokal', 'Offline: auf diesem Gerät gespeichert'); return; }
  laeuft = true;
  const konto = uid, sammlung = db.collection('schreibcafe').doc(uid).collection('eintraege');
  try {
    for (const { id } of offen) {
      const e = alle.get(id), sende = e.geaendert, eigene = [e.basis, e.gesendet];
      ablegen({ ...e, gesendet: sende });
      let andere = null;
      await db.runTransaction(async tx => {
        const ref = sammlung.doc(id), snap = await tx.get(ref), d = snap.exists ? snap.data() : null;
        andere = d && !d.geloescht && !eigene.includes(d.geaendert) && inhalt(d) !== inhalt(e) ? d : null;
        if (andere) tx.set(sammlung.doc(id + '-' + d.geaendert.toString(36)), { ...fuersKonto(andere), titel: ((andere.titel || 'Ohne Titel') + ' (Kopie vom anderen Gerät)').slice(0, 300) });
        tx.set(ref, fuersKonto(e));
      });
      if (uid !== konto) return;
      const jetzt = alle.get(id);
      const fertig = jetzt.geaendert === sende;
      if (fertig && jetzt.geloescht) { alle.set(id, { ...jetzt, offen: false, basis: sende }); localStorage.removeItem(schluessel(id)); }
      else ablegen({ ...jetzt, basis: sende, offen: !fertig });
    }
    if ([...alle.values()].some(e => e.offen)) nochmal = true;
    else setze('konto', 'Im Konto gespeichert');
  } catch (err) {
    setze('fehler', err.code === 'permission-denied' ? 'Nur auf diesem Gerät: Konto verweigert den Zugriff' : 'Nur auf diesem Gerät, neuer Versuch folgt');
    planen(20000);
  } finally {
    laeuft = false;
    if (nochmal) { nochmal = false; planen(300); }
  }
}

// Eigenes Wörterbuch der Rechtschreibprüfung: gleiches Prinzip, erst Gerät, dann Konto.
let wb = new Set();
const wbKey = () => `schreibcafe.${uid}.wb`, wbDoc = () => db.collection('schreibcafe').doc(uid).collection('einstellungen').doc('woerterbuch');
function wbLaden() { try { wb = new Set(JSON.parse(localStorage.getItem(wbKey())) || []); } catch (_) { wb = new Set(); } }
function wbAblegen() { try { localStorage.setItem(wbKey(), JSON.stringify([...wb])); } catch (_) { /* bleibt im Konto */ } }
function wbSenden(art, woerter) {
  if (db && !nurLesen) wbDoc().set({ woerter: window.firebase.firestore.FieldValue[art](...woerter) }, { merge: true }).catch(err => console.warn('Wörterbuch', err));
}
function wbAbgleich(konto) {
  const fehlt = [...wb].filter(w => !konto.includes(w)); konto.forEach(w => wb.add(w)); wbAblegen();
  if (fehlt.length) wbSenden('arrayUnion', fehlt);
  hoerer.forEach(fn => fn({ woerterbuch: true }));
}
export const imWoerterbuch = w => wb.has(w) || wb.has(w.toLocaleLowerCase('de'));
export function wortDazu(w) { wb.add(w); wbAblegen(); wbSenden('arrayUnion', [w]); }
export function wortWeg(w) { wb.delete(w); wbAblegen(); wbSenden('arrayRemove', [w]); }

function lauschen() {
  if (abmelden) abmelden();
  const wbAus = wbDoc().onSnapshot(s => wbAbgleich((s.exists && s.data().woerter) || []), () => {});
  const aus = db.collection('schreibcafe').doc(uid).collection('eintraege').onSnapshot(snap => {
    snap.docChanges().forEach(c => {
      if (c.type === 'removed') return;
      const id = c.doc.id, d = c.doc.data(), hier = alle.get(id);
      if (hier && (hier.offen || hier.geaendert === d.geaendert)) return;   // eigene offene Fassung klärt hochladen()
      const e = { ...d, id, basis: d.geaendert, gesendet: 0, offen: false };
      if (d.geloescht) { alle.delete(id); localStorage.removeItem(schluessel(id)); } else ablegen(e);
      melde(id, true);
    });
    if ([...alle.values()].some(e => e.offen)) planen(300); else setze('konto', 'Im Konto gespeichert');
  }, err => {
    setze('fehler', err.code === 'permission-denied' ? 'Nur auf diesem Gerät: Konto verweigert den Zugriff' : 'Keine Verbindung zum Konto');
    if (abmelden) abmelden(); abmelden = null; setTimeout(() => { if (db && !abmelden) lauschen(); }, 30000);
  });
  abmelden = () => { wbAus(); aus(); };
}

function betreten(neueUid, bereit) {
  uid = neueUid; lade(); wbLaden(); bereit(); melde();
}

// bereit() läuft, sobald feststeht, wessen Einträge geladen sind (auch bei Kontowechsel).
export function start({ bereit, lesen = false }) {
  nurLesen = lesen;
  const fb = window.firebase, letzte = localStorage.getItem(KONTO);
  if (!fb || !fb.auth || !fb.firestore) {
    if (letzte) { betreten(letzte, bereit); setze('lokal', 'Offline: auf diesem Gerät gespeichert'); }
    return;
  }
  const store = fb.firestore();
  try {
    if (['localhost', '127.0.0.1'].includes(location.hostname) && sessionStorage.getItem('gp_emulator') === '1') store.useEmulator('127.0.0.1', 8080);
  } catch (_) { /* nur für Tests */ }
  fb.auth().onAuthStateChanged(user => {
    if (abmelden) { abmelden(); abmelden = null; }
    db = null; clearTimeout(timer);
    if (!user) { if (navigator.onLine === false && letzte) { betreten(letzte, bereit); setze('lokal', 'Offline: auf diesem Gerät gespeichert'); } return; }
    localStorage.setItem(KONTO, user.uid);
    betreten(user.uid, bereit);
    setze('laden', 'Verbinde mit dem Konto …');
    db = store; lauschen();
  });
}

// Andere Fenster (Schreibfenster ↔ Baumfenster) teilen sich denselben Gerätespeicher.
window.addEventListener('storage', ev => {
  const pre = `schreibcafe.${uid}.e.`;
  if (!uid || !ev.key || !ev.key.startsWith(pre)) return;
  const id = ev.key.slice(pre.length);
  if (ev.newValue) { try { alle.set(id, JSON.parse(ev.newValue)); } catch (_) { return; } } else alle.delete(id);
  melde(id, true);
});
window.addEventListener('online', () => planen(200));
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') hochladen(); });
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
