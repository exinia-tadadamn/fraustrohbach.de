// Konto-Anbindung: Spielstand im Exinia-Konto (Firebase, gleiches Konto wie fraustrohbach.de
// und der Gegenwartsplaner). Das Gerät speichert immer zuerst lokal – so geht offline nichts
// verloren. Sobald man online und angemeldet ist, wird mit dem Konto abgeglichen:
// Fortschritt beider Seiten wird zusammengeführt, nie einfach überschrieben.
import { S, save, replaceState } from './state.js';

const FIREBASE = '10.13.0';
const SCRIPTS = [
  `https://www.gstatic.com/firebasejs/${FIREBASE}/firebase-app-compat.js`,
  `https://www.gstatic.com/firebasejs/${FIREBASE}/firebase-auth-compat.js`,
  `https://www.gstatic.com/firebasejs/${FIREBASE}/firebase-firestore-compat.js`,
  `https://www.gstatic.com/firebasejs/${FIREBASE}/firebase-functions-compat.js`,
  'https://unpkg.com/@simplewebauthn/browser@13.2.2/dist/bundle/index.umd.min.js',
  '../js/exinia-auth.js'
];
const CONFIG = {
  apiKey: 'AIzaSyCzS5TxVpbnxOruWWIVpxnz9SPQ1uZ0B2w',
  authDomain: 'website-7c871.firebaseapp.com',
  projectId: 'website-7c871',
  storageBucket: 'website-7c871.firebasestorage.app',
  messagingSenderId: '371207772629',
  appId: '1:371207772629:web:b1b7782d37df9b72a3055c'
};

let auth = null, db = null, functions = null;
let loading = null;
let pushTimer = null;
let lastPull = 0;
const listeners = new Set();

export const sync = {
  user: null,
  status: 'offline',   // offline | loading | signed-out | syncing | synced | error
  lastSync: 0,
  error: '',
  onChange(fn) { listeners.add(fn); },
  ready() { return !!auth; }
};
function emit() { listeners.forEach(fn => fn()); }
function set(status, error = '') { sync.status = status; sync.error = error; emit(); }

function loadScript(src) {
  return new Promise((resolve, reject) => {
    // The website's admin check already loaded some of these (index.html)
    if ([...document.scripts].some(x => x.src === new URL(src, location.href).href)) return resolve();
    const s = document.createElement('script');
    s.src = src; s.async = false;
    s.onload = resolve; s.onerror = () => reject(new Error('Laden fehlgeschlagen: ' + src));
    document.head.appendChild(s);
  });
}

// Firebase erst nachladen, wenn wir online sind – offline startet die App ohne Konto.
export function start() {
  if (loading) return loading;
  if (navigator.onLine === false) { set('offline'); return Promise.resolve(); }
  set('loading');
  loading = (async () => {
    for (const src of SCRIPTS) {
      // Die Admin-Sperre der Seite hat Firebase evtl. schon geladen – nicht doppelt laden
      const fb = window.firebase;
      if (fb && /firebase-app-compat/.test(src)) continue;
      if (fb && fb.auth && /firebase-auth-compat/.test(src)) continue;
      if (fb && fb.firestore && /firebase-firestore-compat/.test(src)) continue;
      if (fb && fb.functions && /firebase-functions-compat/.test(src)) continue;
      if (window.ExiniaAuth && /exinia-auth/.test(src)) continue;
      await loadScript(src);
    }
    const fb = window.firebase;
    const app = fb.apps.length ? fb.app() : fb.initializeApp(CONFIG);
    auth = fb.auth(app); db = fb.firestore(app); functions = fb.functions(app);
    window.ExiniaAuth.init({ auth, functions, lang: () => 'de' });
    auth.onAuthStateChanged(user => {
      sync.user = user ? { uid: user.uid, name: user.displayName || user.email || 'Konto', email: user.email } : null;
      if (user) pull(true); else set('signed-out');
    });
  })().catch(err => { loading = null; set('error', err.message); });
  return loading;
}

// Die 2FA-Dialoge von ExiniaAuth nutzen Tailwind-Klassen. Tailwind wird nur für die
// Anmeldung geladen, ohne „Preflight“, damit das App-Design unberührt bleibt.
let twLoaded = false;
async function loadAuthStyles() {
  if (twLoaded) return;
  twLoaded = true;
  const ph = document.createElement('link');
  ph.rel = 'stylesheet'; ph.href = 'https://unpkg.com/@phosphor-icons/web@2.1.1/src/regular/style.css';
  document.head.appendChild(ph);
  await loadScript('https://cdn.tailwindcss.com/3.4.17').catch(() => {});
  if (window.tailwind) window.tailwind.config = { corePlugins: { preflight: false } };
}

export async function signIn(identifier, password) {
  await start();
  if (!auth) throw new Error(sync.error || 'Keine Verbindung');
  await loadAuthStyles();
  await window.ExiniaAuth.signIn(identifier, password);
}

export async function signOut() {
  await pushNow();
  if (auth) await auth.signOut();
}

function docRef() { return db.collection('akshara').doc(auth.currentUser.uid); }

const answers = s => (s.correct || 0) + (s.wrong || 0);

// Zwei Spielstände zusammenführen: der mit mehr beantworteten Fragen ist die Basis,
// Lektionen, Knoten, gekaufte Sachen und Fehlerliste werden vereinigt.
export function mergeSaves(a, b) {
  if ((a.epoch || 0) !== (b.epoch || 0)) return (a.epoch || 0) > (b.epoch || 0) ? a : b; // nach „Zurücksetzen“ gilt der neuere Neustart
  const [base, other] = answers(a) >= answers(b) ? [a, b] : [b, a];
  const out = JSON.parse(JSON.stringify(base));
  for (const [id, o] of Object.entries(other.lessons || {})) {
    const m = out.lessons[id] || (out.lessons[id] = { ...o });
    for (const f of ['learn', 'write', 'trainDone', 'questDone', 'passed']) m[f] = !!(m[f] || o[f]);
    for (const f of ['train', 'quest', 'exam']) m[f] = Math.max(m[f] || 0, o[f] || 0);
  }
  out.bosses = { ...(other.bosses || {}), ...(out.bosses || {}) };
  out.inv.owned = [...new Set([...(out.inv.owned || []), ...((other.inv && other.inv.owned) || [])])];
  out.review = { ...(other.review || {}), ...(out.review || {}) };
  out.signs = { ...(out.signs || {}) };
  for (const [z, o] of Object.entries(other.signs || {})) { const m = out.signs[z] || { n: 0, m: 0 }; out.signs[z] = { n: Math.max(m.n, o.n || 0), m: Math.max(m.m, o.m || 0), t: Math.max(m.t || 0, o.t || 0) }; }
  out.written = Math.max(out.written || 0, other.written || 0);
  out.regen = { best: Math.max((out.regen || {}).best || 0, (other.regen || {}).best || 0), runs: Math.max((out.regen || {}).runs || 0, (other.regen || {}).runs || 0) };
  out.gone = [...new Set([...(out.gone || []), ...(other.gone || [])])].slice(-200);
  for (const k of ['mantras', 'texts']) { const m = new Map([...(other[k] || []), ...(out[k] || [])].map(x => [x.id, x])); out[k] = [...m.values()].filter(x => !out.gone.includes(x.id)).slice(-100); }
  out.read = { ...(other.read || {}), ...(out.read || {}) };
  for (const [id, n] of Object.entries(other.read || {})) out.read[id] = Math.max(out.read[id] || 0, n);
  out.cards = { ...(out.cards || {}) };
  for (const [id, c] of Object.entries(other.cards || {})) {
    const m = out.cards[id];
    if (!m || (c.box || 0) > (m.box || 0)) out.cards[id] = c;
  }
  out.best = Math.max(out.best || 0, other.best || 0);
  out.seconds = Math.max(out.seconds || 0, other.seconds || 0);
  out.seenIntro = !!(out.seenIntro || other.seenIntro);
  out.settings = a.settings; // Geräte-Einstellungen (Stimme!) bleiben lokal
  out.updated = Math.max(a.updated || 0, b.updated || 0);
  return out;
}

const write = () => docRef().set({ save: JSON.stringify(S), updated: Date.now(), updatedAt: window.firebase.firestore.FieldValue.serverTimestamp() });
const fingerprint = s => JSON.stringify({ ...s, settings: null, updated: 0, tab: null });

async function pull(initial = false) {
  if (!auth || !auth.currentUser) return;
  set('syncing');
  try {
    const snap = await docRef().get();
    lastPull = Date.now();
    const local = JSON.parse(JSON.stringify(S));
    if (snap.exists) {
      const remote = JSON.parse(snap.data().save);
      const merged = mergeSaves(local, remote);
      if (fingerprint(merged) !== fingerprint(local)) {
        replaceState(merged);
        window.dispatchEvent(new CustomEvent('ak-sync-loaded', { detail: { quiet: !initial } }));
      }
      if (fingerprint(merged) !== fingerprint(remote)) await write();
    } else {
      await write();
    }
    sync.lastSync = Date.now();
    set('synced');
  } catch (err) {
    set('error', /permission/i.test(err.message) ? 'Keine Berechtigung (Regeln noch nicht veröffentlicht?)' : err.message);
  }
}

// Schreiben heißt immer: erst den Stand im Konto lesen und zusammenführen, damit ein
// zweites Gerät (z. B. Laptop) nie Fortschritt vom Handy überschreibt.
export async function pushNow() {
  clearTimeout(pushTimer);
  if (!auth || !auth.currentUser || navigator.onLine === false) return;
  try {
    const snap = await docRef().get();
    if (snap.exists) {
      const local = JSON.parse(JSON.stringify(S));
      const merged = mergeSaves(local, JSON.parse(snap.data().save));
      if (fingerprint(merged) !== fingerprint(local)) {
        replaceState(merged);
        window.dispatchEvent(new CustomEvent('ak-sync-loaded', { detail: { quiet: true } }));
      }
    }
    await write();
    sync.lastSync = Date.now();
    set('synced');
  } catch (err) {
    set('error', /permission/i.test(err.message) ? 'Keine Berechtigung (Regeln noch nicht veröffentlicht?)' : err.message);
  }
}

// Nach jeder Änderung (gebündelt) ins Konto schreiben
export function schedulePush() {
  if (!auth || !auth.currentUser) return;
  clearTimeout(pushTimer);
  pushTimer = setTimeout(pushNow, 4000);
}

// Nach „Zurücksetzen“: Konto direkt überschreiben (neue Epoche)
export const forcePush = pushNow;
export function syncNow() { return pull(); }

window.addEventListener('online', () => { start().then(() => pull()); });
window.addEventListener('offline', () => set(auth && auth.currentUser ? 'offline' : 'offline'));
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') pushNow();
  else if (auth && auth.currentUser && Date.now() - lastPull > 60_000) pull();
});
