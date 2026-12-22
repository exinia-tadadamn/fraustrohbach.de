/* Klangdrift – rechnet Klang abseits der Oberfläche: live in Häppchen, für den Export am Stück. */
'use strict';
importScripts('engine.js');
let live = null;

onmessage = async ({ data: d }) => {
  if (d.cmd === 'live') { live = new Klang.Engine(d.sr, d.settings); setInterval(() => postMessage({ type: 'tick' }), 100); } // Worker-Uhr läuft auch bei verdecktem Tab
  else if (d.cmd === 'set') live.set(d.settings);
  else if (d.cmd === 'pull') { const at = live.time, r = live.render(d.n); postMessage({ type: 'chunk', at, ...r }, [r.L.buffer, r.R.buffer]); }
  else if (d.cmd === 'fx') { // Effekt auf Knopfdruck, eigener Klangfaden über der Musik
    const e = new Klang.Engine(d.sr, { ...d.settings, seed: d.settings.seed + Math.random() }, d.kind), n = Math.round(d.sr * .5);
    for (let t = 0; t < Klang.FXLEN[d.kind] + 3; t += .5) { const at = e.time, r = e.render(n); postMessage({ type: 'fx', id: d.id, at, ...r }, [r.L.buffer, r.R.buffer]); }
  }
  else if (d.cmd === 'encoder') encoder(d.port, d.kbps);
  else if (d.cmd === 'export') { try { await exportFile(d); } catch (e) { postMessage({ type: 'error', message: String(e && e.message || e) }); } }
};

// MP3 entsteht in einem zweiten Worker, parallel zum Klang: halbe Wartezeit
function encoder(port, kbps) {
  importScripts('lib/lamejs.iife.js'); const enc = new lamejs.Mp3Encoder(2, 48000, kbps), parts = [], add = m => { if (m.length) parts.push(new Uint8Array(m)); };
  port.onmessage = ({ data: d }) => { if (d.end) { add(enc.flush()); postMessage({ type: 'done', blob: new Blob(parts, { type: 'audio/mpeg' }) }); } else { add(enc.encodeBuffer(d.a, d.b)); port.postMessage(1); } };
}

async function exportFile({ settings, seconds, format, loop, port }) {
  const sr = 48000, total = Math.round(seconds * sr), eng = new Klang.Engine(sr, settings), CH = 1152 * 40;
  const parts = [], mp3 = format === 'mp3'; let open = 0, wake = null;
  if (mp3) port.onmessage = () => { open--; if (wake) wake(); };
  else parts.push(wavHeader(total, sr));
  // Nahtlose Schleife: Der Anfang (X) wird aufgehoben und am Ende in den Schluss eingeblendet.
  // Die Datei beginnt bei X und endet genau dort, wo X wieder beginnt.
  const X = loop ? Math.min(Math.round(8 * sr), total >> 1) : 0, head = X ? eng.render(X) : null;
  const inF = loop ? 0 : Math.min(3 * sr, total / 4), outF = loop ? 0 : Math.min(8 * sr, total / 3);
  let done = 0, last = 0; const events = [];
  while (done < total) {
    const n = Math.min(CH, total - done), { L, R, events: ev } = eng.render(n), a = new Int16Array(n), b = new Int16Array(n);
    for (let i = 0; i < n; i++) {
      const t = done + i; let l = L[i], r = R[i];
      if (X && t >= total - X) { const j = t - (total - X), u = j / X * Math.PI / 2, c = Math.cos(u), s = Math.sin(u); l = l * c + head.L[j] * s; r = r * c + head.R[j] * s; }
      let g = 1; if (t < inF) g = Math.sin(t / inF * Math.PI / 2); if (total - t < outF) g *= Math.sin((total - t) / outF * Math.PI / 2) ** 2;
      const dith = Math.random() - Math.random(); // Dither gegen Rauheit beim Ausklingen
      a[i] = Math.max(-32768, Math.min(32767, Math.round(l * g * 32600 + dith))); b[i] = Math.max(-32768, Math.min(32767, Math.round(r * g * 32600 + dith)));
    }
    if (mp3) { open++; port.postMessage({ a, b }, [a.buffer, b.buffer]); while (open > 6) await new Promise(r => { wake = r; }); }
    else { const w = new Int16Array(n * 2); for (let i = 0; i < n; i++) { w[2 * i] = a[i]; w[2 * i + 1] = b[i]; } parts.push(new Blob([w])); }
    for (const e of ev) events.push({ ...e, t: e.t / sr });
    done += n;
    const now = Date.now(); if (now - last > 150) { last = now; postMessage({ type: 'progress', done: done / total }); }
  }
  postMessage({ type: 'events', events });
  if (mp3) port.postMessage({ end: true });
  else postMessage({ type: 'done', blob: new Blob(parts, { type: 'audio/wav' }) });
}
function wavHeader(frames, sr) {
  const v = new DataView(new ArrayBuffer(44)), s = (o, t) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); }, n = frames * 4;
  s(0, 'RIFF'); v.setUint32(4, 36 + n, true); s(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true);
  v.setUint32(24, sr, true); v.setUint32(28, sr * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true); s(36, 'data'); v.setUint32(40, n, true);
  return v.buffer;
}
