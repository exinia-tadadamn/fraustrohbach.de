// Eingebaute Aufnahmen: alle Clips liegen gebündelt in audio/p-*.bin, audio/index.json nennt je Clip Paket, Anfang, Länge.
// Schlüssel = geglättete IAST-Umschrift → Hash. Muss zum Erzeuger (tools/akshara/) passen.
import { syllables, aksharas } from './sanskrit.js';

export function audioKey(t) {
  return String(t).normalize('NFC').toLowerCase().replace(/[’‘`]/g, "'").replace(/[„“"«»()|‿–\d]/g, ' ').replace(/[-]/g, '')
    .replace(/\s*[,.;:!?…]\s*/g, ' ').replace(/\s+/g, ' ').replace(/ '/g, " '").trim();
}
export function audioHash(str) {
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < str.length; i++) { const ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

const BASE = new URL('../audio/', import.meta.url).href;
let idx = null, loading = null, lastError = null, lastOk = 0;
export function loadIndex() {
  if (idx) return Promise.resolve(idx);
  if (!loading) loading = fetch(BASE + 'index.json').then(r => r.ok ? r.json() : Promise.reject(new Error('http ' + r.status)))
    .then(j => (idx = j)).catch(e => { loading = null; lastError = e.message; return { packs: [], clips: {} }; });
  return loading;
}
loadIndex();
const has = t => { const k = audioKey(t); if (!k || !idx) return null; const h = audioHash(k); return idx.clips[h] ? h : null; };

// Was gespielt wird: der ganze Text, sonst Wort für Wort, unbekannte Wörter Silbe für Silbe
export function clipsFor(text) {
  if (!idx) return null;
  const whole = has(text); if (whole) return [whole];
  const out = [];
  for (const w of audioKey(text).split(' ').filter(Boolean)) {
    const h = has(w); if (h) { out.push(h, 0); continue; }
    for (const s of syllables(w)) {
      const c = has(s.text); if (c) { out.push(c); continue; }
      const parts = aksharas(s.text).map(a => has(a) || has(a + 'a')); 
      if (parts.length && parts.every(Boolean)) out.push(...parts); else { const v = has(s.v); if (v) out.push(v); }
    }
    out.push(0);
  }
  return out.some(Boolean) ? out : null;
}
export const exact = text => !!has(text);
export function ready() { return !!idx && Object.keys(idx.clips).length > 0; }
export function count() { return idx ? Object.keys(idx.clips).length : 0; }

const el = typeof Audio !== 'undefined' ? new Audio() : null;
if (el) { el.preload = 'auto'; el.setAttribute('playsinline', ''); }
// iPhone/Android: das eine Audio-Element beim ersten Fingertipp entsperren
let unlocked = false;
function silentWav() { const n = 400, b = new Uint8Array(44 + n), d = new DataView(b.buffer), s = (o, t) => [...t].forEach((c, i) => b[o + i] = c.charCodeAt(0)); s(0, 'RIFF'); d.setUint32(4, 36 + n, true); s(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, 8000, true); d.setUint32(28, 8000, true); d.setUint16(32, 1, true); d.setUint16(34, 8, true); s(36, 'data'); d.setUint32(40, n, true); b.fill(128, 44); return URL.createObjectURL(new Blob([b], { type: 'audio/wav' })); }
function unlock() {
  if (unlocked || !el) return; unlocked = true;
  try { el.src = silentWav(); const p = el.play(); if (p && p.catch) p.catch(() => { unlocked = false; }); } catch (_) { unlocked = false; }
}
if (typeof window !== 'undefined') ['pointerdown', 'touchend', 'keydown'].forEach(ev => window.addEventListener(ev, unlock, { capture: true, passive: true }));

const packs = new Map(), blobs = new Map();
function pack(i) {
  if (!packs.has(i)) packs.set(i, fetch(BASE + idx.packs[i]).then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.arrayBuffer(); }).catch(e => { packs.delete(i); throw e; }));
  return packs.get(i);
}
async function blobUrl(id) {
  if (blobs.has(id)) return blobs.get(id);
  const [p, o, n] = idx.clips[id], buf = await pack(p);
  const url = URL.createObjectURL(new Blob([buf.slice(o, o + n)], { type: 'audio/mpeg' }));
  blobs.set(id, url);
  if (blobs.size > 200) { const [k, u] = blobs.entries().next().value; URL.revokeObjectURL(u); blobs.delete(k); }
  return url;
}

let token = 0, release = null;
export function stopClip() { token++; if (el) { try { el.pause(); } catch (_) {} } if (release) { release(); release = null; } }
function playOne(url, rate, my) {
  return new Promise((resolve, reject) => {
    if (my !== token) return resolve();
    release = resolve;
    el.onended = () => resolve();
    el.onerror = () => reject(new Error('media'));
    el.onloadedmetadata = () => { const d = el.duration; if (isFinite(d)) setTimeout(resolve, (d / rate) * 1000 + 900); };
    el.src = url; el.muted = false; el.volume = 1;
    el.defaultPlaybackRate = rate; el.playbackRate = rate;
    if ('preservesPitch' in el) el.preservesPitch = true; else if ('webkitPreservesPitch' in el) el.webkitPreservesPitch = true;
    const p = el.play(); if (p && p.catch) p.catch(e => my !== token || e.name === 'AbortError' ? resolve() : reject(e));
  });
}
export async function playText(text, rate = 1) {
  if (!el) return false;
  await loadIndex();
  const ids = clipsFor(text); if (!ids) return false;
  stopClip();
  const my = token, r = Math.max(0.5, Math.min(1.6, rate));
  try {
    for (const id of ids) {
      if (my !== token) return true;
      if (!id) { await new Promise(res => setTimeout(res, 90)); continue; }
      const u = await blobUrl(id); await playOne(u, r, my);
    }
    lastOk = Date.now(); lastError = null; return true;
  } catch (e) { lastError = e && e.name === 'NotAllowedError' ? 'blockiert (erst auf den Bildschirm tippen)' : (e && e.message) || 'Fehler'; return false; }
}
export function audioDiag() { return { count: count(), unlocked, lastOk, lastError }; }

// alles für den Offline-Betrieb laden
export const CACHE_NAME = 'akshara-audio';
export async function cacheAll(onProgress) {
  const { packs: list } = await loadIndex(), cache = await caches.open(CACHE_NAME); let failed = 0;
  for (let i = 0; i < list.length; i++) {
    try { const u = BASE + list[i]; if (!(await cache.match(u))) { const r = await fetch(u); if (r.ok) await cache.put(u, r); else failed++; } } catch (_) { failed++; }
    onProgress && onProgress(i + 1, list.length);
  }
  return { total: list.length, failed };
}
