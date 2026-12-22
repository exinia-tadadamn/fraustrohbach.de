// Spielstand: wird nach jeder Antwort lokal gespeichert (localStorage),
// mit Sicherungskopie und Export/Import als Code oder Datei.

const KEY = 'drakenjager.save.v1';
const BACKUP = 'drakenjager.save.backup';

export function fresh() {
  return {
    v: 1, created: Date.now(), updated: Date.now(), epoch: 0,
    name: 'Kater',
    xp: 0, lvl: 1, hp: 100, maxHp: 100, armor: 0, maxArmor: 50,
    points: 0, earned: 0, streak: 0, best: 0, correct: 0, wrong: 0, seconds: 0,
    inv: {
      owned: ['fur:orange', 'outfit:suit'],
      eq: { fur: 'orange', outfit: 'suit', hat: null, glasses: null, wig: null, cape: null, weapon: 'lance', helm: null, chest: null, shoulders: null, gloves: null, boots: null, shield: null, pet: null, aura: null },
      hint: 2, boost: 1, revive: 0
    },
    lessons: {},
    bosses: {},
    review: {},
    cards: {},
    kit: {},                    // Satz-Schmiede: Fach pro Kit-Satz
    kitDay: { day: '', n: 0, streak: 0, best: 0, last: '' },
    talks: {},
    media: { day: '', done: [], log: {} }, // Medien: heute gehört + Zähler
    mine: [],                   // eigene Sätze für die Satz-Schmiede                  // Gesprächs-Simulator: beste Runde
    cardDeck: 'frei',
    conj: {},
    strong: {},                 // Jetpack-Flug: richtig/falsch pro starkem Verb
    jetpack: { best: 0, runs: 0 },
    checks: [],
    verbLevel: 'alle',
    checkScope: 'frei',
    settings: { voiceURI: null, rate: 0.9, source: 'auto', fx: true, autoplay: true, free: false },
    tab: 'A1.0',
    seenIntro: false
  };
}

function merge(base, data) {
  // fehlende Felder aus neueren Versionen ergänzen
  for (const k in base) {
    if (!(k in data)) data[k] = base[k];
    else if (base[k] && typeof base[k] === 'object' && !Array.isArray(base[k]) && data[k] && typeof data[k] === 'object') merge(base[k], data[k]);
  }
  return data;
}

function read(key) {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : null; } catch (_) { return null; }
}

export function load() {
  const data = read(KEY) || read(BACKUP);
  return data && data.v ? merge(fresh(), data) : fresh();
}

export const S = load();
let saveTimer = null;
const savedHooks = new Set();
export function onSaved(fn) { savedHooks.add(fn); }
let lastBackup = 0;

export function save(now = false) {
  S.updated = Date.now();
  const write = () => {
    try {
      const json = JSON.stringify(S);
      localStorage.setItem(KEY, json);
      if (Date.now() - lastBackup > 60_000) { localStorage.setItem(BACKUP, json); lastBackup = Date.now(); }
    } catch (e) { console.warn('Speichern fehlgeschlagen', e); }
    savedHooks.forEach(fn => fn());
  };
  clearTimeout(saveTimer);
  if (now) write(); else saveTimer = setTimeout(write, 120);
}

window.addEventListener('pagehide', () => save(true));
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') save(true); });

// Browser bitten, den Speicher nicht automatisch zu löschen
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

export function lessonState(id) {
  if (!S.lessons[id]) S.lessons[id] = { learn: false, train: 0, trainDone: false, quest: 0, questDone: false, exam: 0, passed: false };
  return S.lessons[id];
}

// ---- Export / Import ----
function b64encode(str) { return btoa(unescape(encodeURIComponent(str))); }
function b64decode(str) { return decodeURIComponent(escape(atob(str))); }

export function exportCode() { return 'DJ1.' + b64encode(JSON.stringify(S)); }

export function importCode(code) {
  const c = code.trim();
  let data;
  if (c.startsWith('{')) data = JSON.parse(c);
  else data = JSON.parse(b64decode(c.replace(/^DJ1\./, '').replace(/\s+/g, '')));
  if (!data || data.v !== 1) throw new Error('Kein gültiger Spielstand');
  const merged = merge(fresh(), data);
  for (const k of Object.keys(S)) delete S[k];
  Object.assign(S, merged);
  save(true);
}

// Ganzen Spielstand ersetzen (z. B. nach Abgleich mit dem Konto)
export function replaceState(data) {
  const merged = merge(fresh(), data);
  for (const k of Object.keys(S)) delete S[k];
  Object.assign(S, merged);
  save(true);
}

export function exportFile() {
  const blob = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  const d = new Date();
  a.download = `drakenjager-spielstand-${d.toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

export function resetAll() {
  const keepSettings = S.settings;
  const f = fresh();
  for (const k of Object.keys(S)) delete S[k];
  Object.assign(S, f, { settings: keepSettings, epoch: Date.now() });
  save(true);
}
