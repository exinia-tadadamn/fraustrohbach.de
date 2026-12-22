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

// Zwei Wege zum Ton: Web-Audio zuerst (einmal per Tipp gestartet, spielt es danach frei), sonst ein <audio>-Element.
// iPad/iPhone: Beides darf nur in touchend/click beginnen, nicht schon in pointerdown.
const iOS = typeof navigator !== 'undefined' && navigator.maxTouchPoints > 1 && /iPad|iPhone|iPod|Macintosh/.test(navigator.userAgent);
const el = typeof Audio !== 'undefined' ? new Audio() : null, still = iOS ? new Audio() : null;
for (const x of [el, still]) if (x) { x.preload = 'auto'; x.setAttribute('playsinline', ''); }
let ac = null, unlocked = false, route = '', stillT = 0, taps = 0;
function silentWav(sec) { const n = 8000 * sec, b = new Uint8Array(44 + n), d = new DataView(b.buffer), s = (o, t) => [...t].forEach((c, i) => b[o + i] = c.charCodeAt(0)); s(0, 'RIFF'); d.setUint32(4, 36 + n, true); s(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, 8000, true); d.setUint32(28, 8000, true); d.setUint16(32, 1, true); d.setUint16(34, 8, true); s(36, 'data'); d.setUint32(40, n, true); b.fill(128, 44); return URL.createObjectURL(new Blob([b], { type: 'audio/wav' })); }
export function context() {
  try { if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; } catch (_) {}
  try { if (!ac || ac.state === 'closed') { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; ac = new AC(); } if (ac.state !== 'running') ac.resume().catch(() => {}); } catch (_) {}
  return ac;
}
// Stummer Modus am iPad schaltet Web-Audio ab, solange kein <audio>-Element läuft. Darum läuft beim Sprechen ein stilles mit.
function carry(on) { if (!still) return; clearTimeout(stillT); if (on) { if (!still.src) { still.src = silentWav(1); still.loop = true; } if (still.paused) { const p = still.play(); p && p.catch && p.catch(() => {}); } } else stillT = setTimeout(() => { try { still.pause(); } catch (_) {} }, 1500); }
function unlock(e) {
  if (e.type !== 'pointerdown') { // ein hängen gebliebener Kontext wird durch einen neuen ersetzt
    if (ac && ac.state !== 'running') { if (++taps > 3) { taps = 0; try { ac.close(); } catch (_) {} ac = null; } } else taps = 0;
  }
  const fresh = !ac, c = context();
  if (c && (fresh || c.state !== 'running')) try { const s = c.createBufferSource(); s.buffer = c.createBuffer(1, 1, 22050); s.connect(c.destination); s.start(0); } catch (_) {}
  if (e.type === 'pointerdown' || unlocked || !el || !el.paused) return;
  carry(true); carry(false);
  try { el.src = silentWav(.05); const p = el.play(); if (p && p.then) p.then(() => { unlocked = true; }, () => {}); else unlocked = true; } catch (_) {}
}
if (typeof window !== 'undefined') ['pointerdown', 'touchend', 'keydown', 'click'].forEach(ev => window.addEventListener(ev, unlock, { capture: true, passive: true }));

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

// Tempo ändern, ohne die Tonhöhe zu ändern (überlappende Fenster, jeweils an der ähnlichsten Stelle angesetzt)
export function stretch(x, sr, rate) {
  if (Math.abs(rate - 1) < .02) return x;
  const N = Math.round(sr * .032) & ~1, H = N / 2, R = Math.round(sr * .008), st = 4;
  if (x.length < N * 3) return x;
  const out = new Float32Array(Math.ceil(x.length / rate) + N), win = new Float32Array(N); for (let i = 0; i < N; i++) win[i] = .5 - .5 * Math.cos(2 * Math.PI * i / N);
  for (let i = 0; i < N; i++) out[i] = i < H ? x[i] : x[i] * win[i];
  let prev = 0, o = H;
  for (; ; o += H) {
    const want = Math.round(o * rate), ref = prev + H; if (want + R + N >= x.length || ref + N >= x.length) break;
    let best = want, top = -Infinity;
    for (let k = Math.max(0, want - R); k <= want + R; k += st) { let c = 0, e = 1e-6; for (let i = 0; i < H; i += st) { const v = x[k + i]; c += v * x[ref + i]; e += v * v; } c /= Math.sqrt(e); if (c > top) { top = c; best = k; } }
    for (let i = 0; i < N; i++) out[o + i] += x[best + i] * win[i];
    prev = best;
  }
  // Rest unverändert anhängen
  let p = prev + H; for (let i = 0; p < x.length && o + i < out.length; i++, p++) out[o + i] = i < H ? out[o + i] + x[p] * win[i] : x[p];
  return out;
}
const bufs = new Map();
async function buffer(id, rate) {
  const k = id + rate; if (bufs.has(k)) return bufs.get(k);
  const [p, o, n] = idx.clips[id], raw = (await pack(p)).slice(o, o + n);
  const b = await new Promise((res, rej) => { const q = ac.decodeAudioData(raw, res, rej); if (q && q.catch) q.catch(rej); });
  const y = stretch(b.getChannelData(0), b.sampleRate, rate), out = ac.createBuffer(1, y.length, b.sampleRate); out.getChannelData(0).set(y);
  bufs.set(k, out); if (bufs.size > 60) bufs.delete(bufs.keys().next().value);
  return out;
}
const running = async () => { const c = context(); if (!c) return false; for (let i = 0; i < 10 && ac && ac.state !== 'running'; i++) await new Promise(r => setTimeout(r, 50)); return !!ac && ac.state === 'running'; };

let token = 0, release = null, node = null;
export function stopClip() { token++; if (node) { try { node.stop(); } catch (_) {} node = null; } if (el) { try { el.pause(); } catch (_) {} } if (release) { release(); release = null; } }
function playBuffer(b, my) {
  return new Promise((resolve, reject) => {
    if (my !== token) return resolve(); release = resolve;
    const s = node = ac.createBufferSource(), t0 = ac.currentTime; s.buffer = b; s.connect(ac.destination); s.onended = () => resolve(); s.start();
    setTimeout(() => my === token && ac.currentTime === t0 ? reject(new Error('Ausgabe steht')) : 0, 700);
    setTimeout(resolve, b.duration * 1000 + 900);
  });
}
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
  const live = running(); // sofort anstoßen, solange der Fingertipp noch gilt
  await loadIndex();
  const ids = clipsFor(text); if (!ids) return false;
  stopClip();
  const my = token, r = Math.max(0.5, Math.min(1.6, rate)); let web = await live;
  if (my !== token) return true;
  carry(true);
  try {
    for (const id of ids) {
      if (my !== token) return true;
      if (!id) { await new Promise(res => setTimeout(res, 90)); continue; }
      if (web) try { await playBuffer(await buffer(id, r), my); route = 'Web-Audio'; continue; } catch (e) { if (/^http|fetch/i.test(e.message || '')) throw e; web = false; }
      if (!el) throw new Error('kein Audio');
      const u = await blobUrl(id); await playOne(u, r, my); route = 'Audio-Element';
    }
    lastOk = Date.now(); lastError = null; return true;
  } catch (e) { lastError = e && e.name === 'NotAllowedError' ? 'vom Browser blockiert, bitte nochmal tippen' : (e && e.message) || 'Fehler'; return false; }
  finally { if (my === token) carry(false); }
}
export function audioDiag() { return { count: count(), unlocked, lastOk, lastError, route, state: ac ? ac.state : 'noch nicht gestartet' }; }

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
