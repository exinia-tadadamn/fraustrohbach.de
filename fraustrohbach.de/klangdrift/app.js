/* Klangdrift – Oberfläche, Wiedergabe und Export */
{
'use strict';
const $ = id => document.getElementById(id), { SCENES, DEFAULTS } = Klang, KEY = 'klangdrift.v1';
const WORLDS = [
  ['orbit', 'Orbit', 'weit und schwerelos, zum Staunen'], ['pulsar', 'Pulsar', 'ein Takt, der trägt, zum Arbeiten'],
  ['neon', 'Neonregen', 'Synthesizer über nasser Stadt'], ['moos', 'Moosplanet', 'warm, klein, tropfend, zum Schreiben'],
  ['resonator', 'Resonator', 'Chor und Herzschlag, feierlich'], ['archiv', 'Archiv', 'Datenfunk und Glas, konzentriert'],
  ['void', 'Void', 'dunkel und tief, für Spannung'], ['kryo', 'Kryoschlaf', 'atmend, fast still, zum Einschlafen']];
const NAME = Object.fromEntries(WORLDS.map(w => [w[0], w[1]]));
const MIX = [['pad', 'Flächen'], ['bass', 'Tiefe'], ['mel', 'Melodie'], ['pulse', 'Puls'], ['air', 'Atmosphäre'], ['sig', 'Signale']];
const FINE = [['bright', 'Helligkeit', 0, 100, v => v + ' %'], ['room', 'Raum', 0, 100, v => v + ' %'], ['bpm', 'Tempo', 40, 84, v => v + ' bpm']];
const mixDef = () => ({ ...DEFAULTS.mix });
const code = () => { const a = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', r = crypto.getRandomValues(new Uint8Array(6)); return [...r].map(x => a[x % a.length]).join(''); };
const inFrame = window.claude && typeof claude.use === 'function';

/* ---------- Zustand ---------- */
let S = { ...DEFAULTS, seed: code(), mix: mixDef() }, X = { len: 5, format: 'mp3', loop: false }, vol = 80, log = [];
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o) { S = { ...S, ...o.S, mix: { ...S.mix, ...o.S?.mix } }; X = { ...X, ...o.X }; vol = o.vol ?? 80; log = Array.isArray(o.log) ? o.log : []; if (!SCENES[S.scene]) S.scene = 'orbit'; } } catch {}
if (inFrame) X.format = 'mp3';
let saveT; const persist = () => { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify({ S, X, vol, log })); } catch {} }, 250); };

/* ---------- Wiedergabe: Der Worker rechnet Häppchen voraus, Web-Audio reiht sie aneinander ---------- */
let ctx, gain, ana, worker, playing = false, nextAt = 0, pending = 0, played = 0, startedAt = 0, evq = [], sleepAt = 0, sleepMin = 0, suspendT;
const CHUNK = .2;
function boot() {
  ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'playback' });
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {} // iPhone: spielt auch bei Stummschalter
  gain = ctx.createGain(); gain.gain.value = 0; ana = ctx.createAnalyser(); ana.fftSize = 1024; gain.connect(ana); ana.connect(ctx.destination);
  worker = new Worker('worker.js');
  worker.onerror = () => { status('Störung'); say('Der Klang-Rechner konnte nicht starten. Bitte die Seite neu laden.', true); };
  worker.onmessage = ({ data: d }) => { if (d.type === 'tick') { fill(); clock(); } else if (d.type === 'chunk') queue(d); };
  worker.postMessage({ cmd: 'live', sr: ctx.sampleRate, settings: S });
}
function fill() {
  if (!playing || ctx.state !== 'running') return;
  const want = document.hidden ? 8 : 1; // verdeckt: großer Vorrat, sichtbar: Regler reagieren schnell
  let have = Math.max(0, nextAt - ctx.currentTime) + pending * CHUNK;
  while (have < want && pending < 12) { pending++; have += CHUNK; worker.postMessage({ cmd: 'pull', n: Math.round(CHUNK * ctx.sampleRate) }); }
}
function queue(d) {
  pending--; const sr = ctx.sampleRate, b = ctx.createBuffer(1 + 1, d.L.length, sr); b.copyToChannel(d.L, 0); b.copyToChannel(d.R, 1);
  if (nextAt < ctx.currentTime + .02) nextAt = Math.ceil((ctx.currentTime + .12) * sr) / sr;
  const n = ctx.createBufferSource(); n.buffer = b; n.connect(gain); n.start(nextAt);
  for (const e of d.events) evq.push({ ...e, at: nextAt + (e.t - d.at) / sr }); if (evq.length > 600) evq.splice(0, 300);
  nextAt = Math.round((nextAt + b.duration) * sr) / sr;
}
const level = () => (vol / 100) ** 2 * 1.4;
function ramp(v, s) { const g = gain.gain, t = ctx.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(v, t, s / 4); }
async function play() {
  if (!ctx) boot(); clearTimeout(suspendT); playing = true; ui();
  try { await ctx.resume(); } catch {} if (!playing) return; startedAt = ctx.currentTime; ramp(level(), 1.5); if (sleepMin) sleepAt = Date.now() + sleepMin * 6e4; fill(); draw();
  const m = navigator.mediaSession; if (m) try { m.metadata = new MediaMetadata({ title: 'Klangdrift · ' + NAME[S.scene], artist: 'EXINIA.' }); m.playbackState = 'playing'; m.setActionHandler('play', play); m.setActionHandler('pause', () => pause()); } catch {}
}
function pause(sec = 1) {
  if (!playing) return; played += ctx.currentTime - startedAt; playing = false; sleepAt = 0; ramp(0, sec); clearTimeout(suspendT); suspendT = setTimeout(() => { if (!playing) ctx.suspend(); }, sec * 1500);
  try { navigator.mediaSession.playbackState = 'paused'; } catch {} ui();
}
let fading = false;
function clock() {
  const s = Math.floor(played + (playing ? ctx.currentTime - startedAt : 0)), p = n => String(n).padStart(2, '0');
  $('ro-time').textContent = `REC // ${p(s / 3600 | 0)}:${p((s / 60 | 0) % 60)}:${p(s % 60)}`;
  if (playing && sleepAt) { const left = sleepAt - Date.now(); if (left < 20000 && !fading) { fading = true; ramp(0, 20); } if (left <= 0) { fading = false; sleepMin = 0; pause(.1); segs(); } }
  status(playing ? sleepAt ? `Noch ${Math.max(1, Math.ceil((sleepAt - Date.now()) / 6e4))} min` : 'Auf Sendung' : 'Standby');
}
const status = t => { if ($('status-text').textContent !== t) $('status-text').textContent = t; };
let sendT; function changed(now) { persist(); if (worker) { clearTimeout(sendT); sendT = setTimeout(() => worker.postMessage({ cmd: 'set', settings: S }), now ? 0 : 40); } }

/* ---------- Oberfläche ---------- */
const HINT = [[12, 'Nur Flächen, Tiefe und einzelne Töne.'], [40, 'Ruhig, mit etwas Bewegung in der Ferne.'], [62, 'Ein Arpeggio trägt, leiser Herzschlag darunter.'], [82, 'Deutlicher Puls, bleibt aber langsam.'], [101, 'Voller Antrieb mit Beat und dichtem Muster.']];
const fillTrack = i => i.style.setProperty('--p', (i.value - i.min) / (i.max - i.min) * 100 + '%');
const slider = (id, name, lo, hi) => `<label class="sl"><span>${name}</span><input type="range" id="${id}" min="${lo}" max="${hi}"><output id="${id}-o" for="${id}"></output></label>`;
$('fine').innerHTML = FINE.map(f => slider('f-' + f[0], f[1], f[2], f[3])).join('');
$('mix').innerHTML = MIX.map(m => slider('m-' + m[0], m[1], 0, 100)).join('');
$('worlds').innerHTML = WORLDS.map(w => `<button type="button" role="radio" data-w="${w[0]}"><b>${w[1]}</b>${w[2]}</button>`).join('');
const seg = (id, items, role = 'radio') => $(id).innerHTML = items.map(([v, t]) => `<button type="button" ${role ? `role="${role}"` : ''} data-v="${v}">${t}</button>`).join('');
seg('timer', [[0, 'Nie'], [15, '15'], [30, '30'], [60, '60'], [90, '90 min']]);
seg('quick', [[1, '1'], [3, '3'], [5, '5'], [10, '10'], [15, '15'], [20, '20 min']], '');
seg('ending', [['fade', 'Ausklingen'], ['loop', 'Nahtlose Schleife']]);
seg('format', [['mp3', 'MP3'], ['wav', 'WAV']]);
if (inFrame) $('fmt-wrap').hidden = true; // die Claude-Vorschau gibt keine WAV-Dateien heraus
const mark = (id, v, a = 'aria-checked') => { for (const b of $(id).children) b.setAttribute(a, String(b.dataset.v ?? b.dataset.w) === String(v)); };
const de = (n, d = 0) => n.toLocaleString('de-DE', { maximumFractionDigits: d });
function segs() {
  mark('timer', sleepMin); mark('quick', X.len, 'aria-pressed'); mark('ending', X.loop ? 'loop' : 'fade'); mark('format', X.format);
  $('len').value = X.len; fillTrack($('len')); $('len-out').textContent = de(X.len, 1) + ' min';
  const mb = X.len * (X.format === 'mp3' ? 2.4 : 11.52);
  $('exp-hint').textContent = `${X.format === 'mp3' ? 'MP3 mit 320 kbit/s' : 'WAV, 48 kHz'}, etwa ${de(mb)} MB. ` + (X.loop ? X.format === 'mp3' ? 'Ende und Anfang gehen ineinander über; manche Player lassen bei MP3 eine winzige Lücke.' : 'Ende und Anfang gehen lückenlos ineinander über.' : 'Beginnt weich und klingt am Ende aus.');
}
function ui() {
  $('energy').value = Math.round(S.energy * 100); $('energy-hint').textContent = HINT.find(h => S.energy * 100 < h[0])[1];
  for (const [k, , , , f] of FINE) { const v = k === 'bpm' ? S.bpm : Math.round(S[k] * 100); $('f-' + k).value = v; $(`f-${k}-o`).textContent = f(v); }
  for (const [k] of MIX) { const v = Math.round(S.mix[k] * 100); $('m-' + k).value = v; $(`m-${k}-o`).textContent = v + ' %'; }
  mark('worlds', S.scene); $('vol').value = vol; $('ro-scene').textContent = `${NAME[S.scene]} // ${S.seed}`; if (document.activeElement !== $('code')) $('code').value = S.seed;
  document.querySelectorAll('input[type=range]').forEach(fillTrack);
  $('frame').classList.toggle('playing', playing); $('status').classList.toggle('on', playing);
  $('play').setAttribute('aria-label', playing ? 'Pause' : 'Musik starten'); $('play').firstElementChild.className = 'ph ph-' + (playing ? 'pause' : 'play');
  $('play2').innerHTML = `<i class="ph ph-${playing ? 'pause' : 'play'}" aria-hidden="true"></i><span>${playing ? 'Pause' : 'Initiate'}</span>`; if (!playing) status('Standby');
}
const toggle = () => playing ? pause() : play();
$('play').onclick = $('play2').onclick = toggle;
$('vol').oninput = e => { vol = +e.target.value; fillTrack(e.target); if (playing && !fading) ramp(level(), .2); persist(); };
$('energy').oninput = e => { S.energy = e.target.value / 100; ui(); changed(); };
for (const [k] of FINE) $('f-' + k).oninput = e => { S[k] = k === 'bpm' ? +e.target.value : e.target.value / 100; ui(); changed(); };
for (const [k] of MIX) $('m-' + k).oninput = e => { S.mix = { ...S.mix, [k]: e.target.value / 100 }; ui(); changed(); };
$('worlds').onclick = e => { const w = e.target.closest('button')?.dataset.w; if (!w) return; S = { ...S, scene: w, energy: SCENES[w].energy, bpm: SCENES[w].bpm }; ui(); changed(1); if (!playing) play(); };
$('reseed').onclick = () => { S = { ...S, seed: code() }; ui(); changed(1); if (!playing) play(); };
$('timer').onclick = e => { const b = e.target.closest('button'); if (!b) return; sleepMin = +b.dataset.v; sleepAt = sleepMin && playing ? Date.now() + sleepMin * 6e4 : 0; if (fading) { fading = false; ramp(level(), 1); } segs(); };
$('mix-reset').onclick = () => { S = { ...S, mix: mixDef() }; ui(); changed(); };
$('voice').onclick = () => { S = { ...S, mix: { pad: .75, bass: .8, mel: .4, pulse: .6, air: .7, sig: .3 } }; ui(); changed(); };
$('code').onchange = e => { const v = e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, ''); if (v) S = { ...S, seed: v }; e.target.value = S.seed; ui(); changed(1); };
$('code').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); };
document.onkeydown = e => { if (e.code === 'Space' && (e.target === document.body)) { e.preventDefault(); toggle(); } };
document.addEventListener('visibilitychange', () => { if (!document.hidden && playing) { if (ctx.state !== 'running') ctx.resume(); draw(); } });

/* Logbuch */
function logUI() {
  $('log').innerHTML = log.map((_, i) => `<li><button type="button" class="go" data-i="${i}"><b></b><span></span></button><button type="button" class="rm" data-i="${i}" aria-label="Löschen"><i class="ph ph-x" aria-hidden="true"></i></button></li>`).join('');
  [...$('log').children].forEach((li, i) => { const s = log[i]; li.querySelector('b').textContent = `${NAME[s.scene]} · ${s.seed}`; li.querySelector('span').textContent = `${Math.round(s.energy * 100)} % lebendig, ${s.bpm} bpm`; });
}
$('keep').onclick = () => { $('code').blur(); log = [structuredClone(S), ...log.filter(l => JSON.stringify(l) !== JSON.stringify(S))].slice(0, 50); logUI(); persist(); };
$('log').onclick = e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i; if (b.className === 'rm') { log.splice(i, 1); logUI(); persist(); } else { S = structuredClone(log[i]); ui(); changed(1); if (!playing) play(); } };

/* ---------- Export ---------- */
let xw, ew, blob, url, fname, t0;
const say = (t, err) => { $('msg').textContent = t; $('msg').classList.toggle('err', !!err); };
$('len').oninput = e => { X.len = +e.target.value; segs(); persist(); };
$('quick').onclick = e => { const b = e.target.closest('button'); if (b) { X.len = +b.dataset.v; segs(); persist(); } };
$('ending').onclick = e => { const b = e.target.closest('button'); if (b) { X.loop = b.dataset.v === 'loop'; segs(); persist(); } };
$('format').onclick = e => { const b = e.target.closest('button'); if (b) { X.format = b.dataset.v; segs(); persist(); } };
function endExport() { xw?.terminate(); ew?.terminate(); xw = ew = null; $('prog').hidden = true; $('go').disabled = false; }
$('go').onclick = () => {
  $('player').pause(); $('ready').hidden = true; $('prog').hidden = false; $('go').disabled = true; $('bar').style.width = 0; $('prog-text').textContent = '0 %'; say(''); t0 = Date.now();
  if (url) { $('player').removeAttribute('src'); URL.revokeObjectURL(url); url = blob = null; }
  fname = `klangdrift-${NAME[S.scene].toLowerCase()}-${S.seed.toLowerCase()}-${String(X.len).replace('.', '-')}min${X.loop ? '-schleife' : ''}.${X.format}`;
  xw = new Worker('worker.js'); const ch = X.format === 'mp3' ? new MessageChannel() : null; xw.onerror = () => { endExport(); say('Die Aufzeichnung ist abgebrochen. Versuche es mit einer kürzeren Länge oder MP3.', true); };
  xw.onmessage = ({ data: d }) => {
    if (d.type === 'progress') { const s = (Date.now() - t0) / 1000, left = s / d.done - s; $('bar').style.width = d.done * 100 + '%'; $('prog-text').textContent = `${Math.round(d.done * 100)} %` + (s > 2 ? `, noch etwa ${left < 60 ? Math.ceil(left) + ' s' : Math.ceil(left / 60) + ' min'}` : ''); }
    else if (d.type === 'done') { endExport(); blob = d.blob; url = URL.createObjectURL(blob); $('player').src = url; $('file').textContent = `${fname} · ${de(blob.size / 1e6, 1)} MB`; $('ready').hidden = false; }
    else if (d.type === 'error') { endExport(); say('Die Aufzeichnung ist fehlgeschlagen: ' + d.message, true); }
  };
  if (ch) { ew = new Worker('worker.js'); ew.onmessage = xw.onmessage; ew.onerror = xw.onerror; ew.postMessage({ cmd: 'encoder', port: ch.port1 }, [ch.port1]); }
  xw.postMessage({ cmd: 'export', settings: S, seconds: X.len * 60, format: X.format, loop: X.loop, port: ch?.port2 }, ch ? [ch.port2] : []);
};
$('cancel').onclick = () => { endExport(); say('Abgebrochen.'); };
$('player').onplay = () => pause(); // nicht beides gleichzeitig
$('save').onclick = async () => {
  say('');
  if (inFrame) {
    const d = await claude.use('downloads'); if (!d) return say('Speichern geht in dieser Ansicht nicht. Öffne die Seite im Browser.', true);
    try { await d.save({ filename: fname, data: blob }); say('Gespeichert.'); } catch (e) { say(e.code === 'declined' ? 'Nicht gespeichert.' : e.code === 'host_unavailable' ? 'Diese App kann keine Dateien speichern. Öffne die Seite im Browser.' : 'Speichern hat nicht geklappt. Versuche es gleich noch einmal.', e.code !== 'declined'); }
  } else { const a = document.createElement('a'); a.href = url; a.download = fname; document.body.append(a); a.click(); a.remove(); }
};

/* ---------- Linse: Töne auf Umlaufbahnen ---------- */
const cv = $('lens'), g2 = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches; let W = 0, H = 0, dots = [], rings = [], raf = 0, wave = new Uint8Array(1024), pads = [];
const stars = Array.from({ length: 110 }, (_, i) => [Math.sin(i * 127.1) * 43758.5 % 1, Math.sin(i * 311.7) * 24634.6 % 1, .3 + Math.abs(Math.sin(i * 7)) * .9]);
const lensRO = new ResizeObserver(() => { const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; g2.setTransform(d, 0, 0, d, 0, 0); frame(0); }); lensRO.observe(cv);
const orbit = p => .3 + .68 * Math.min(1, Math.max(0, (p - 48) / 54));
function frame(now) {
  const t = now / 1000, cx = W / 2, cy = H / 2, R = Math.min(W, H) * .46, c = ctx ? ctx.currentTime : 0; g2.clearRect(0, 0, W, H);
  g2.fillStyle = '#94a3b8'; for (const [x, y, s] of stars) { g2.globalAlpha = .18 + .14 * Math.sin(t * .4 + x * 90); g2.fillRect((x + 1) / 2 * W, (y + 1) / 2 * H, s, s); } g2.globalAlpha = 1;
  const glow = g2.createRadialGradient(cx, cy, 0, cx, cy, R * 1.1); glow.addColorStop(0, `rgba(6,182,212,${.1 + .12 * S.bright})`); glow.addColorStop(1, 'rgba(6,182,212,0)'); g2.fillStyle = glow; g2.fillRect(0, 0, W, H);
  g2.lineWidth = 1; for (let i = 0; i < 7; i++) { g2.strokeStyle = `rgba(100,116,139,${.42 - i * .035})`; g2.beginPath(); g2.arc(cx, cy, R * (.3 + i * .113), 0, 7); g2.stroke(); }
  // fällige Töne holen
  if (playing) evq = evq.filter(e => { if (e.at > c) return true; if (c - e.at < .5) { if (e.k === 'kick') rings.push({ at: e.at, v: e.v }); else if (e.k === 'pad') pads.push({ at: e.at, len: e.v, p: e.p, a: e.p * 1.7 }); else dots.push({ ...e, a: (e.p * 137.5 % 360) * Math.PI / 180 + e.at * .4 }); } return false; });
  pads = pads.filter(p => c - p.at < p.len * 1.5).slice(-6); dots = dots.filter(d => c - d.at < 7).slice(-160); rings = rings.filter(r => c - r.at < 1.6);
  for (const p of pads) { const q = (c - p.at) / (p.len * 1.5), al = Math.sin(Math.PI * Math.min(1, q)) * .55; for (let i = 0; i < 3; i++) { const a = p.a + i * 2.1 + (c - p.at) * .05 * (i % 2 ? -1 : 1); g2.strokeStyle = `rgba(6,182,212,${al * (1 - i * .22)})`; g2.lineWidth = 7 - i * 2; g2.beginPath(); g2.arc(cx, cy, R * (.413 + i * .226), a, a + 1.5 - i * .3); g2.stroke(); } }
  for (const r of rings) { const q = (c - r.at) / 1.6; g2.strokeStyle = `rgba(34,211,238,${.4 * (1 - q) ** 2})`; g2.lineWidth = 2; g2.beginPath(); g2.arc(cx, cy, R * (.2 + .8 * Math.sqrt(q)), 0, 7); g2.stroke(); }
  for (const d of dots) { const age = c - d.at, life = d.k === 'arp' ? 1.4 : 6; if (age > life || age < 0) continue; const al = (1 - age / life) ** 1.6, a = d.a + age * .12, r = R * orbit(d.p), x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r, s = d.k === 'arp' ? 2.4 : d.k === 'lead' ? 8 : 4.6, col = d.k === 'sig' ? '111,191,115' : d.k === 'mel' || d.k === 'lead' ? '255,255,255' : '34,211,238';
    g2.fillStyle = `rgba(${col},${al * .16})`; g2.beginPath(); g2.arc(x, y, s * (2.2 + age), 0, 7); g2.fill(); g2.fillStyle = `rgba(${col},${al})`; g2.beginPath(); g2.arc(x, y, s, 0, 7); g2.fill();
    g2.strokeStyle = `rgba(${col},${al * .45})`; g2.lineWidth = 1.5; g2.beginPath(); g2.arc(cx, cy, r, a - .12 - age * .12, a); g2.stroke(); }
  if (ana) ana.getByteTimeDomainData(wave); else wave.fill(128); // Wellenform als innerster Ring
  g2.strokeStyle = '#22d3ee'; g2.lineWidth = 1.5; g2.beginPath(); for (let i = 0; i <= 256; i++) { const f = Math.min(1, Math.min(i, 256 - i) / 24), r = R * .22 * (1 + (wave[i * 2] - 128) / 128 * .9 * f), a = i / 256 * Math.PI * 2 - Math.PI / 2; g2[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g2.closePath(); g2.stroke();
}
let idle = 0, lastF = 0;
function loop(now) { raf = 0; if (document.hidden) return; if (now - lastF > (calm ? 500 : 15)) { lastF = now; frame(now); } if (playing) idle = now; if (playing || now - idle < 3000) raf = requestAnimationFrame(loop); }
function draw() { idle = performance.now(); if (!raf) raf = requestAnimationFrame(loop); }

ui(); segs(); logUI();
}
