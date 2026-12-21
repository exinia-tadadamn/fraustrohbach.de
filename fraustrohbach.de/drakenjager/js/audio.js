// Eingebaute Aufnahmen: jedes Wort und jeder Satz der App liegt als kleine MP3 unter audio/.
// So gibt es Ton, auch wenn das Handy keine niederländische Stimme hat
// (oder die Sprachausgabe stumm bleibt, z. B. am iPhone im Lautlos-Modus).
// Text → Schlüssel → Hash = Dateiname. Muss zum Erzeuger-Skript passen.

export function audioKey(t) {
  return String(t).normalize('NFC').toLowerCase().replace(/[’‘`]/g, "'").replace(/[„“"«»()]/g, '')
    .replace(/\s*(→|–|\/)\s*/g, ', ').replace(/\.\.\./g, '…').replace(/\s+/g, ' ').trim()
    .replace(/^[\s,.;:!]+|[\s,.;:!…]+$/g, '');
}

export function audioHash(str) {
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < str.length; i++) { const ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

const BASE = new URL('../audio/', import.meta.url).href;
let have = null, loading = null, lastError = null, lastOk = 0;

export function loadIndex() {
  if (have) return Promise.resolve(have);
  if (!loading) loading = fetch(BASE + 'index.json').then(r => r.ok ? r.json() : []).then(list => (have = new Set(list)))
    .catch(() => { loading = null; return new Set(); });
  return loading;
}
loadIndex();

const idOf = text => { const k = audioKey(text); return k && have && have.has(audioHash(k)) ? audioHash(k) : null; };
const TOKEN = /[A-Za-zÀ-ÖØ-öø-ÿ][A-Za-zÀ-ÖØ-öø-ÿ’'-]*/g;

// Liefert die abzuspielenden Dateien: der ganze Satz, sonst Wort für Wort; null = keine Aufnahme
export function clipsFor(text) {
  if (!have) return null;
  const whole = idOf(text);
  if (whole) return [whole];
  const ids = (String(text).match(TOKEN) || []).map(idOf);
  return ids.length && ids.every(Boolean) ? ids : null;
}
export function ready() { return !!have && have.size > 0; }
export function count() { return have ? have.size : 0; }

// Ein einziges Audio-Element, beim ersten Fingertipp entsperrt (iPhone/Android)
const el = typeof Audio !== 'undefined' ? new Audio() : null;
if (el) { el.preload = 'auto'; el.setAttribute('playsinline', ''); }
const SILENT = 'data:audio/mpeg;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjYwLjE2LjEwMAAAAAAAAAAAAAAA//NwwAAAAAAAAAAAAEluZm8AAAAPAAAABgAAAowAZmZmZmZmZmZmZmZmZmZmZoWFhYWFhYWFhYWFhYWFhYWFo6Ojo6Ojo6Ojo6Ojo6Ojo8LCwsLCwsLCwsLCwsLCwsLC4eHh4eHh4eHh4eHh4eHh4eH/////////////////////AAAAAExhdmM2MC4zMQAAAAAAAAAAAAAAACQCowAAAAAAAAKMPp3BgAAAAAAAAAAAAAAAAAD/8zDEAAAAA0gAAAAATEFNRVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/8zLEQQAAA0gAAAAAVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//MwxIMAAANIAAAAAFVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//MyxL0AAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/zMMS+AAADSAAAAABVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/zMMS+AAADSAAAAABVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVQ==';
let unlocked = false;
function unlock() {
  if (unlocked || !el) return;
  unlocked = true;
  try {
    el.src = SILENT; el.muted = true;
    const p = el.play();
    if (p && p.then) p.then(() => { el.pause(); el.muted = false; }).catch(() => { el.muted = false; unlocked = false; });
    else { el.muted = false; }
  } catch (_) { unlocked = false; }
}
if (typeof window !== 'undefined') ['pointerdown', 'touchend', 'keydown'].forEach(ev => window.addEventListener(ev, unlock, { capture: true, passive: true }));

// Dateien als Blob laden (geht über den Service Worker → offline verfügbar; vermeidet Range-Probleme in Safari)
const blobs = new Map();
async function blobUrl(id) {
  if (blobs.has(id)) return blobs.get(id);
  const r = await fetch(BASE + id + '.mp3');
  if (!r.ok) throw new Error('http ' + r.status);
  const url = URL.createObjectURL(await r.blob());
  blobs.set(id, url);
  if (blobs.size > 120) { const [k, u] = blobs.entries().next().value; URL.revokeObjectURL(u); blobs.delete(k); }
  return url;
}

let token = 0;
export function stopClip() { token++; if (el) { try { el.pause(); } catch (_) {} } }

function playOne(url, rate, my) {
  return new Promise((resolve, reject) => {
    if (my !== token) return resolve();
    el.onended = () => resolve();
    el.onerror = () => reject(new Error('media'));
    // Sicherheitsnetz, falls „ended“ nie kommt
    el.onloadedmetadata = () => { const d = el.duration; if (isFinite(d)) setTimeout(resolve, (d / rate) * 1000 + 1500); };
    el.src = url;
    el.muted = false; el.volume = 1;
    el.playbackRate = rate;
    if ('preservesPitch' in el) el.preservesPitch = true; else if ('webkitPreservesPitch' in el) el.webkitPreservesPitch = true;
    const p = el.play();
    if (p && p.catch) p.catch(reject);
  });
}

// Spielt die Aufnahme(n) ab. Gibt false zurück, wenn es keine gibt oder das Abspielen scheitert.
export async function playText(text, rate = 1) {
  if (!el) return false;
  await loadIndex();
  const ids = clipsFor(text);
  if (!ids) return false;
  stopClip();
  const my = token;
  const r = Math.max(0.5, Math.min(1.6, rate));
  try {
    for (const id of ids) {
      if (my !== token) return true;
      await playOne(await blobUrl(id), r, my);
      if (ids.length > 1) await new Promise(res => setTimeout(res, 60));
    }
    lastOk = Date.now(); lastError = null;
    return true;
  } catch (e) {
    lastError = e && e.name === 'NotAllowedError' ? 'blockiert (erst auf den Bildschirm tippen)' : (e && e.message) || 'Fehler';
    return false;
  }
}

export function audioDiag() { return { count: count(), unlocked, lastOk, lastError }; }

// Alle Aufnahmen für den Flugmodus speichern
export async function cacheAll(onProgress) {
  const ids = [...(await loadIndex())];
  const cache = await caches.open('drakenjager-audio');
  let done = 0, failed = 0;
  const queue = ids.slice();
  async function worker() {
    while (queue.length) {
      const id = queue.pop(), url = BASE + id + '.mp3';
      try { if (!(await cache.match(url))) { const r = await fetch(url); if (r.ok) await cache.put(url, r); else failed++; } } catch (_) { failed++; }
      done++; if (done % 50 === 0 || done === ids.length) onProgress && onProgress(done, ids.length);
    }
  }
  await Promise.all(Array.from({ length: 6 }, worker));
  return { total: ids.length, failed };
}
export async function cachedCount() {
  if (!('caches' in window)) return 0;
  try { return (await (await caches.open('drakenjager-audio')).keys()).length; } catch (_) { return 0; }
}
