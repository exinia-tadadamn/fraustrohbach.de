/* Klangdrift – Oberfläche, Wiedergabe und Export */
{
'use strict';
const $ = id => document.getElementById(id), { SCENES, DEFAULTS } = Klang, KEY = 'klangdrift.v1';
const WORLDS = [
  ['zeit', 'Zeitmaschine', 'das Original: Uhren, Strudel, Sprünge'], ['rueck', 'Rückreise', 'alles fällt zurück ins Gestern'],
  ['schleife', 'Zeitschleife', 'Motive kehren wieder, die Zeit hakt'], ['uhrwerk', 'Uhrwerk', 'vier Uhren, jede mit eigenem Takt'],
  ['strudel', 'Zeitstrudel', 'nur noch Sog, kaum Uhren'], ['paradox', 'Paradox', 'steigt und fällt zugleich'],
  ['riss', 'Zeitriss', 'dunkel, stotternd, bricht durch'], ['sturm', 'Zeitsturm', 'schnellster Strudel, voller Antrieb'],
  ['morgen', 'Fernes Morgen', 'hell, weit voraus'], ['urzeit', 'Urzeit', 'tief, langsam, sehr lange her'],
  ['stillstand', 'Stillstand', 'fast angehalten, zum Einschlafen'], ['ankunft', 'Ankunft', 'warm, die Reise geht gut aus']];
const OLD = { bruecke: 'Brücke', warp: 'Warpantrieb', gefecht: 'Raumgefecht', orbit: 'Orbit', pulsar: 'Pulsar', neon: 'Neonregen', archiv: 'Archiv', void: 'Void', resonator: 'Resonator', moos: 'Moosplanet', kryo: 'Kryoschlaf' }; // nur noch fürs Logbuch
const NAME = { ...OLD, ...Object.fromEntries(WORLDS.map(w => [w[0], w[1]])) };
const MIX = [['pad', 'Flächen'], ['bass', 'Tiefe'], ['mel', 'Melodie'], ['bell', 'Glocken'], ['pulse', 'Puls']];
const NOISE = [['ship', 'Schiff'], ['laser', 'Laser'], ['time', 'Zeitreise'], ['sig', 'Funk'], ['air', 'Atmosphäre']];
const FX = [['sprung', 'Zeitsprung', 'hourglass'], ['rueck', 'Rücksprung', 'clock-counter-clockwise'], ['riss', 'Zeitriss', 'lightning'], ['sanft', 'Landung', 'planet'], ['strudel', 'Strudel', 'spiral'], ['uhren', 'Uhren', 'clock'], ['sog', 'Sog', 'arrows-in'], ['warp', 'Warp', 'rocket-launch'], ['laser', 'Laser', 'crosshair'], ['salve', 'Salve', 'dots-three']];
const FINE = [['bright', 'Helligkeit', 0, 100, v => v + ' %'], ['room', 'Raum', 0, 100, v => v + ' %'], ['bpm', 'Tempo', 40, 84, v => v + ' bpm']];
const mixDef = () => ({ ...DEFAULTS.mix });
const code = () => { const a = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', r = crypto.getRandomValues(new Uint8Array(6)); return [...r].map(x => a[x % a.length]).join(''); };
const inFrame = window.claude && typeof claude.use === 'function';

/* ---------- Zustand ---------- */
let S = { ...DEFAULTS, seed: code(), mix: mixDef() }, X = { len: 5, format: 'mp3', loop: false }, vol = 80, log = [], bg = matchMedia('(pointer: coarse)').matches;
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o) { S = { ...S, ...o.S, mix: { ...S.mix, ...o.S?.mix } }; X = { ...X, ...o.X }; vol = o.vol ?? 80; log = Array.isArray(o.log) ? o.log : []; bg = o.bg ?? bg; if (!WORLDS.some(w => w[0] === S.scene)) S = { ...S, scene: 'zeit', energy: SCENES.zeit.energy, bpm: SCENES.zeit.bpm };
  log = log.filter(l => l && SCENES[l.scene]); } } catch {}
if (inFrame) X.format = 'mp3';
let saveT; const persist = () => { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify({ S, X, vol, log, bg })); } catch {} }, 250); };

/* ---------- Wiedergabe ----------
   live:  Der Worker rechnet Häppchen voraus, Web-Audio reiht sie aneinander. Regler wirken sofort.
   block: Handys halten Web-Audio bei gesperrtem Bildschirm an, ein <audio>-Element nicht. Darum wird
          im Hintergrund eine fertige Datei gerechnet und dorthin übergeblendet. Weitere, immer andere
          Dateien folgen; käme das Handy damit nicht nach, wiederholt sich die aktuelle. */
let ctx, gain, fxGain, ana, worker, playing = false, mode = 'live', nextAt = 0, pending = 0, played = 0, startedAt = 0, evq = [], sleepAt = 0, sleepMin = 0, suspendT, fading = false;
const CHUNK = .2, el = $('bg'), wall = () => performance.now() / 1000;
function boot() {
  ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'playback' });
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {} // iPhone: spielt auch bei Stummschalter
  gain = ctx.createGain(); gain.gain.value = 0; fxGain = ctx.createGain(); ana = ctx.createAnalyser(); ana.fftSize = 1024; gain.connect(ana); fxGain.connect(ana); ana.connect(ctx.destination);
  worker = new Worker('worker.js');
  worker.onerror = () => { status('Störung'); say('Der Klang-Rechner konnte nicht starten. Bitte die Seite neu laden.', true); };
  worker.onmessage = ({ data: d }) => { if (d.type === 'tick') { fill(); clock(); } else if (d.type === 'chunk') queue(d); else if (d.type === 'fx') queueFx(d); };
  worker.postMessage({ cmd: 'live', sr: ctx.sampleRate, settings: S });
}
function fill() {
  if (!playing || mode !== 'live' || ctx.state !== 'running') return;
  const want = document.hidden ? 8 : 1; // verdeckt: großer Vorrat, sichtbar: Regler reagieren schnell
  let have = Math.max(0, nextAt - ctx.currentTime) + pending * CHUNK;
  while (have < want && pending < 12) { pending++; have += CHUNK; worker.postMessage({ cmd: 'pull', n: Math.round(CHUNK * ctx.sampleRate) }); }
}
function buffer(d, to, at) { const b = ctx.createBuffer(2, d.L.length, ctx.sampleRate), n = ctx.createBufferSource(); b.copyToChannel(d.L, 0); b.copyToChannel(d.R, 1); n.buffer = b; n.connect(to); n.start(at); return b.duration; }
function enqueue(d, at) { const w = wall() - ctx.currentTime; for (const e of d.events) evq.push({ ...e, at: at + w + (e.t - d.at) / ctx.sampleRate }); if (evq.length > 900) evq.splice(0, 300); }
function queue(d) {
  pending--; const sr = ctx.sampleRate; if (nextAt < ctx.currentTime + .02) nextAt = Math.ceil((ctx.currentTime + .12) * sr) / sr;
  if (mode === 'live') enqueue(d, nextAt);
  nextAt = Math.round((nextAt + buffer(d, gain, nextAt)) * sr) / sr;
}
/* Effekte auf Knopfdruck laufen auf eigenem Weg, sofort und über der Musik */
let fxId = 0; const fxAt = new Map();
function queueFx(d) { let t = fxAt.get(d.id); if (t === undefined || t < ctx.currentTime + .01) t = ctx.currentTime + .06; enqueue(d, t); fxAt.set(d.id, t + buffer(d, fxGain, t)); }
async function fire(kind) {
  if (!ctx) boot(); clearTimeout(suspendT); try { await ctx.resume(); } catch {}
  fxGain.gain.value = level(); worker.postMessage({ cmd: 'fx', kind, id: ++fxId, sr: ctx.sampleRate, settings: S }); draw(); idleCtx(16);
  if (['sprung', 'rueck', 'riss', 'sanft'].includes(kind) && playing) { clearTimeout(jumpT); jumpT = setTimeout(() => { if (playing) { S = { ...S, seed: code() }; ui(); changed(1); } }, 3700); } // Ankunft in einer anderen Zeit: neues Stück
}
let jumpT;
const level = () => Math.min(1, (vol / 100) ** 2 * 1.4);
function ramp(v, s) { const g = gain.gain, t = ctx.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(v, t, s / 4); }
function idleCtx(sec) { clearTimeout(suspendT); suspendT = setTimeout(() => { if (!playing || mode === 'block') ctx.suspend(); }, sec * 1000); }
async function play() {
  if (playing) return; if (!ctx) boot(); clearTimeout(suspendT); playing = true; startedAt = Date.now(); if (sleepMin) sleepAt = Date.now() + sleepMin * 6e4;
  if (bg && cur) enterBlock(); else { mode = 'live'; if (bg) hush(); try { await ctx.resume(); } catch {} if (!playing) return; ramp(level(), 1.5); fill(); if (bg) prepare(300); }
  ui(); draw(); session();
}
function pause(sec = 1) {
  if (!playing) return; played += (Date.now() - startedAt) / 1000; playing = false; sleepAt = 0; fading = false; clearTimeout(prepT); clearTimeout(jumpT); el.pause(); ramp(0, sec); idleCtx(sec * 1.5); if (!cur) stopJob();
  try { navigator.mediaSession.playbackState = 'paused'; } catch {} ui(); bgUI();
}
function session() { const m = navigator.mediaSession; if (m) try { m.metadata = new MediaMetadata({ title: 'Klangdrift · ' + NAME[S.scene], artist: 'EXINIA.' }); m.playbackState = 'playing'; m.setActionHandler('play', () => play()); m.setActionHandler('pause', () => pause()); } catch {} }

/* Dateien für den gesperrten Bildschirm */
let cur = null, nxt = null, job = null, prepT, part = 0, swap = false, evI = 0, lastC = 0, bgP = 0, quiet;
function hush() { // stilles <audio> beim Antippen starten: Danach darf die Seite es auch ohne Tippen weiterspielen lassen
  if (!quiet) { const n = 24000, v = new DataView(new ArrayBuffer(44 + n)), w = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0))); w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 12000, true); v.setUint32(28, 24000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n, true); quiet = URL.createObjectURL(new Blob([v.buffer], { type: 'audio/wav' })); }
  swap = true; el.src = quiet; el.play().catch(() => {}).then(() => { swap = false; });
}
function stopJob() { job?.(); job = null; }
function dropBlocks() { stopJob(); for (const b of [cur, nxt]) if (b) URL.revokeObjectURL(b.url); cur = nxt = null; part = 0; }
function renderBlock(done) { // erste Datei kurz, damit sie schnell da ist; danach lange
  const n = part++, set = structuredClone(S); if (n) set.seed += '~' + n; bgP = 0; stopJob();
  job = record({ settings: set, seconds: n ? 900 : 150, format: 'mp3', kbps: 192, loop: false }, p => { bgP = p; bgUI(); }, (blob, events) => { job = null; done({ url: URL.createObjectURL(blob), events }); bgUI(); }, () => { job = null; bgErr = true; bgUI(); });
}
let bgErr = false;
function prepare(ms) { clearTimeout(prepT); dropBlocks(); bgErr = false; bgUI(); prepT = setTimeout(() => { if (bg && playing) renderBlock(b => { cur = b; if (playing && bg) enterBlock(); }); bgUI(); }, ms); }
async function enterBlock() {
  swap = true; const mine = cur; el.src = cur.url; el.volume = level();
  try { await el.play(); } catch { swap = false; if (cur === mine && playing) { bgErr = true; mode = 'live'; ctx.resume(); ramp(level(), 1); fill(); bgUI(); } return; }
  swap = false; if (cur !== mine || !playing) { if (!playing) el.pause(); return; }
  mode = 'block'; evq = []; evI = 0; lastC = 0; ramp(0, 3); idleCtx(6); if (!nxt && !job) renderBlock(b => { nxt = b; }); session(); bgUI();
}
function leaveBlock() { if (mode !== 'block') return; mode = 'live'; clearTimeout(suspendT); ctx.resume(); hush(); ramp(level(), .8); fill(); }
el.loop = true;
el.ontimeupdate = () => {
  if (mode !== 'block' || !playing) return; clock();
  if (nxt && !swap && el.duration - el.currentTime < .7) { URL.revokeObjectURL(cur.url); cur = nxt; nxt = null; enterBlock(); } // Stück ist hier schon ausgeklungen
};
el.onpause = () => { if (mode === 'block' && playing && !swap) pause(.1); }; // z. B. Anruf oder Kopfhörer abgezogen
function bgUI() {
  $('lock').setAttribute('aria-checked', String(bg)); $('lock').classList.toggle('ok', bg && mode === 'block' && playing);
  $('lock-text').textContent = !bg ? 'Aus. Am Handy hört die Musik auf, sobald du sperrst.' : bgErr ? 'Hat nicht geklappt. Einmal Pause und Start tippen.' : !playing ? 'An. Nach dem Start kurz warten, bis hier „Bereit“ steht.' : mode === 'block' ? 'Bereit. Du kannst den Bildschirm sperren.' : `Wird vorbereitet, ${Math.round(bgP * 100)} %. Bitte noch nicht sperren.`;
}
$('lock').onclick = () => { bg = !bg; persist(); if (!bg) { leaveBlock(); clearTimeout(prepT); dropBlocks(); el.pause(); } else if (playing) { hush(); prepare(100); } bgUI(); };

function clock() {
  const s = Math.floor(played + (playing ? (Date.now() - startedAt) / 1000 : 0)), p = n => String(n).padStart(2, '0');
  $('ro-time').textContent = `REC // ${p(s / 3600 | 0)}:${p((s / 60 | 0) % 60)}:${p(s % 60)}`;
  if (playing && sleepAt) { const left = sleepAt - Date.now(); if (left < 20000) { if (mode === 'block') el.volume = level() * Math.max(0, left / 20000); else if (!fading) ramp(0, 20); fading = true; } if (left <= 0) { sleepMin = 0; pause(.1); segs(); } }
  status(playing ? sleepAt ? `Noch ${Math.max(1, Math.ceil((sleepAt - Date.now()) / 6e4))} min` : 'Auf Sendung' : 'Standby');
}
const status = t => { if ($('status-text').textContent !== t) $('status-text').textContent = t; };
let sendT; function changed(now) { // jede Änderung: zurück auf live, Datei neu rechnen, sobald die Regler ruhen
  persist(); if (!worker) return; clearTimeout(sendT); sendT = setTimeout(() => worker.postMessage({ cmd: 'set', settings: S }), now ? 0 : 40);
  if (playing) leaveBlock(); if (bg && playing) prepare(2500); else dropBlocks();
}

/* ---------- Oberfläche ---------- */
const HINT = [[12, 'Nur Flächen, Tiefe und einzelne Töne.'], [40, 'Ruhig, mit etwas Bewegung in der Ferne.'], [62, 'Ein Arpeggio trägt, leiser Herzschlag darunter.'], [82, 'Deutlicher Puls, bleibt aber langsam.'], [101, 'Voller Antrieb mit Beat und dichtem Muster.']];
const fillTrack = i => i.style.setProperty('--p', (i.value - i.min) / (i.max - i.min) * 100 + '%');
const slider = (id, name, lo, hi) => `<label class="sl"><span>${name}</span><input type="range" id="${id}" min="${lo}" max="${hi}"><output id="${id}-o" for="${id}"></output></label>`;
$('fine').innerHTML = FINE.map(f => slider('f-' + f[0], f[1], f[2], f[3])).join('');
$('mix').innerHTML = MIX.map(m => slider('m-' + m[0], m[1], 0, 100)).join(''); $('noise').innerHTML = NOISE.map(m => slider('m-' + m[0], m[1], 0, 100)).join('');
$('fx').innerHTML = FX.map(f => `<button type="button" data-f="${f[0]}"><i class="ph ph-${f[2]}" aria-hidden="true"></i>${f[1]}</button>`).join(''); $('fx').onclick = e => { const b = e.target.closest('button'); if (b) fire(b.dataset.f); };
const ALL = [...MIX, ...NOISE];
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
  for (const [k] of ALL) { const v = Math.round(S.mix[k] * 100); $('m-' + k).value = v; $(`m-${k}-o`).textContent = v + ' %'; }
  mark('worlds', S.scene); $('vol').value = vol; $('ro-scene').textContent = `${NAME[S.scene]} // ${S.seed}`; if (document.activeElement !== $('code')) $('code').value = S.seed;
  document.querySelectorAll('input[type=range]').forEach(fillTrack);
  $('frame').classList.toggle('playing', playing); $('status').classList.toggle('on', playing);
  $('play').setAttribute('aria-label', playing ? 'Pause' : 'Musik starten'); $('play').firstElementChild.className = 'ph ph-' + (playing ? 'pause' : 'play');
  $('play2').innerHTML = `<i class="ph ph-${playing ? 'pause' : 'play'}" aria-hidden="true"></i><span>${playing ? 'Pause' : 'Initiate'}</span>`; if (!playing) status('Standby'); bgUI();
}
const toggle = () => playing ? pause() : play();
$('play').onclick = $('play2').onclick = toggle;
$('vol').oninput = e => { vol = +e.target.value; fillTrack(e.target); if (playing && !fading) { if (mode === 'block') el.volume = level(); else ramp(level(), .2); } persist(); };
$('energy').oninput = e => { S.energy = e.target.value / 100; ui(); changed(); };
for (const [k] of FINE) $('f-' + k).oninput = e => { S[k] = k === 'bpm' ? +e.target.value : e.target.value / 100; ui(); changed(); };
for (const [k] of ALL) $('m-' + k).oninput = e => { S.mix = { ...S.mix, [k]: e.target.value / 100 }; ui(); changed(); };
$('worlds').onclick = e => { const w = e.target.closest('button')?.dataset.w; if (!w) return; S = { ...S, scene: w, energy: SCENES[w].energy, bpm: SCENES[w].bpm }; ui(); changed(1); if (!playing) play(); };
$('reseed').onclick = () => { S = { ...S, seed: code() }; ui(); changed(1); if (!playing) play(); };
$('timer').onclick = e => { const b = e.target.closest('button'); if (!b) return; sleepMin = +b.dataset.v; sleepAt = sleepMin && playing ? Date.now() + sleepMin * 6e4 : 0; if (fading) { fading = false; if (mode === 'block') el.volume = level(); else ramp(level(), 1); } segs(); };
$('mix-reset').onclick = () => { S = { ...S, mix: mixDef() }; ui(); changed(); };
$('voice').onclick = () => { S = { ...S, mix: { pad: .75, bass: .8, mel: .4, bell: .2, pulse: .6, air: .7, ship: .55, sig: .25, laser: .35, time: .4 } }; ui(); changed(); };
$('code').onchange = e => { const v = e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, ''); if (v) S = { ...S, seed: v }; e.target.value = S.seed; ui(); changed(1); };
$('code').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); };
document.onkeydown = e => { if (e.code === 'Space' && (e.target === document.body)) { e.preventDefault(); toggle(); } };
document.addEventListener('visibilitychange', () => { if (!document.hidden && playing) { if (mode === 'live' && ctx.state !== 'running') ctx.resume(); draw(); } });

/* Logbuch */
function logUI() {
  $('log').innerHTML = log.map((_, i) => `<li><button type="button" class="go" data-i="${i}"><b></b><span></span></button><button type="button" class="rm" data-i="${i}" aria-label="Löschen"><i class="ph ph-x" aria-hidden="true"></i></button></li>`).join('');
  [...$('log').children].forEach((li, i) => { const s = log[i]; li.querySelector('b').textContent = `${NAME[s.scene]} · ${s.seed}`; li.querySelector('span').textContent = `${Math.round(s.energy * 100)} % lebendig, ${s.bpm} bpm`; });
}
$('keep').onclick = () => { $('code').blur(); log = [structuredClone(S), ...log.filter(l => JSON.stringify(l) !== JSON.stringify(S))].slice(0, 50); logUI(); persist(); };
$('log').onclick = e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i; if (b.className === 'rm') { log.splice(i, 1); logUI(); persist(); } else { S = { ...S, ...structuredClone(log[i]), mix: { ...mixDef(), ...log[i].mix } }; ui(); changed(1); if (!playing) play(); } };

/* ---------- Export ---------- */
let xjob, blob, url, fname, t0;
function record(o, onProgress, onDone, onError) { // rechnet eine Datei in eigenen Workern; gibt eine Abbruch-Funktion zurück
  const ch = o.format === 'mp3' ? new MessageChannel() : null, ws = [new Worker('worker.js')], stop = () => ws.forEach(w => w.terminate()); let events = [];
  const msg = ({ data: d }) => { if (d.type === 'progress') onProgress(d.done); else if (d.type === 'events') events = d.events; else if (d.type === 'done') { stop(); onDone(d.blob, events); } else if (d.type === 'error') { stop(); onError(d.message); } };
  if (ch) { ws.push(new Worker('worker.js')); ws[1].postMessage({ cmd: 'encoder', port: ch.port1, kbps: o.kbps || 320 }, [ch.port1]); }
  for (const w of ws) { w.onmessage = msg; w.onerror = () => { stop(); onError(''); }; }
  ws[0].postMessage({ cmd: 'export', ...o, port: ch?.port2 }, ch ? [ch.port2] : []); return stop;
}
const say = (t, err) => { $('msg').textContent = t; $('msg').classList.toggle('err', !!err); };
$('len').oninput = e => { X.len = +e.target.value; segs(); persist(); };
$('quick').onclick = e => { const b = e.target.closest('button'); if (b) { X.len = +b.dataset.v; segs(); persist(); } };
$('ending').onclick = e => { const b = e.target.closest('button'); if (b) { X.loop = b.dataset.v === 'loop'; segs(); persist(); } };
$('format').onclick = e => { const b = e.target.closest('button'); if (b) { X.format = b.dataset.v; segs(); persist(); } };
function endExport() { xjob?.(); xjob = null; $('prog').hidden = true; $('go').disabled = false; }
$('go').onclick = () => {
  $('player').pause(); $('ready').hidden = true; $('prog').hidden = false; $('go').disabled = true; $('bar').style.width = 0; $('prog-text').textContent = '0 %'; say(''); t0 = Date.now();
  if (url) { $('player').removeAttribute('src'); URL.revokeObjectURL(url); url = blob = null; }
  fname = `klangdrift-${NAME[S.scene].toLowerCase().replace(/ü/g, 'ue').replace(/ /g, '-')}-${S.seed.toLowerCase()}-${String(X.len).replace('.', '-')}min${X.loop ? '-schleife' : ''}.${X.format}`;
  xjob = record({ settings: S, seconds: X.len * 60, format: X.format, loop: X.loop },
    p => { const s = (Date.now() - t0) / 1000, left = s / p - s; $('bar').style.width = p * 100 + '%'; $('prog-text').textContent = `${Math.round(p * 100)} %` + (s > 2 ? `, noch etwa ${left < 60 ? Math.ceil(left) + ' s' : Math.ceil(left / 60) + ' min'}` : ''); },
    b => { endExport(); blob = b; url = URL.createObjectURL(blob); $('player').src = url; $('file').textContent = `${fname} · ${de(blob.size / 1e6, 1)} MB`; $('ready').hidden = false; },
    () => { endExport(); say('Die Aufzeichnung ist abgebrochen. Versuche es mit einer kürzeren Länge oder MP3.', true); });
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
const cv = $('lens'), g2 = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches; let W = 0, H = 0, dots = [], rings = [], beams = [], jumps = [], raf = 0, wave = new Uint8Array(1024), pads = [];
const stars = Array.from({ length: 110 }, (_, i) => [Math.sin(i * 127.1) * 43758.5 % 1, Math.sin(i * 311.7) * 24634.6 % 1, .3 + Math.abs(Math.sin(i * 7)) * .9]);
const lensRO = new ResizeObserver(() => { const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; g2.setTransform(d, 0, 0, d, 0, 0); frame(0); }); lensRO.observe(cv);
const orbit = p => .3 + .68 * Math.min(1, Math.max(0, (p - 48) / 54));
function frame(now) {
  const t = now / 1000, cx = W / 2, cy = H / 2, R = Math.min(W, H) * .46, c = wall(); g2.clearRect(0, 0, W, H);
  g2.fillStyle = '#94a3b8'; for (const [x, y, s] of stars) { g2.globalAlpha = .18 + .14 * Math.sin(t * .4 + x * 90); g2.fillRect((x + 1) / 2 * W, (y + 1) / 2 * H, s, s); } g2.globalAlpha = 1;
  const glow = g2.createRadialGradient(cx, cy, 0, cx, cy, R * 1.1); glow.addColorStop(0, `rgba(6,182,212,${.1 + .12 * S.bright})`); glow.addColorStop(1, 'rgba(6,182,212,0)'); g2.fillStyle = glow; g2.fillRect(0, 0, W, H);
  g2.lineWidth = 1; for (let i = 0; i < 7; i++) { g2.strokeStyle = `rgba(100,116,139,${.42 - i * .035})`; g2.beginPath(); g2.arc(cx, cy, R * (.3 + i * .113), 0, 7); g2.stroke(); }
  // fällige Töne holen
  if (playing && mode === 'block' && cur) { const p = el.currentTime, E = cur.events; if (p < lastC - 1) evI = 0; lastC = p; for (; evI < E.length && E[evI].t <= p; evI++) if (p - E[evI].t < .5) evq.push({ ...E[evI], at: c }); }
  evq = evq.filter(e => { if (e.at > c) return true; if (c - e.at < .5) { if (e.k === 'kick') rings.push(e); else if (e.k === 'pad') pads.push({ at: e.at, len: e.v, p: e.p, a: e.p * 1.7 }); else if (e.k === 'laser') beams.push({ at: e.at, v: e.v, a: e.p * 7.3 % 6.28, o: Math.sin(e.p * 3.1) * .5, d: e.p % 2 < 1 ? 1 : -1 }); else if (e.k === 'jump') jumps.push(e); else dots.push({ ...e, a: (e.p * 137.5 % 360) * Math.PI / 180 + e.at * .4 }); } return false; });
  pads = pads.filter(p => c - p.at < p.len * 1.5).slice(-6); dots = dots.filter(d => c - d.at < 7).slice(-160); rings = rings.filter(r => c - r.at < 1.6); beams = beams.filter(b => c - b.at < .55); jumps = jumps.filter(j => c - j.at < j.v + 2.5);
  for (const j of jumps) { const q = c - j.at, k = q < j.v ? (q / j.v) ** 3 : Math.max(0, 1 - (q - j.v) / 2.5), out = q >= j.v; g2.lineWidth = 1.5; for (const [x, y, s] of stars) { const a = Math.atan2(y, x), r0 = R * (.35 + s * .9 * (out ? 1.3 - k * .3 : 1)), l = R * k * (.3 + s * .8); g2.strokeStyle = `rgba(34,211,238,${k * .7})`; g2.beginPath(); g2.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g2.lineTo(cx + Math.cos(a) * (r0 + l), cy + Math.sin(a) * (r0 + l)); g2.stroke(); } if (out && !j.hit) { j.hit = 1; rings.push({ at: c, v: 1 }, { at: c + .15, v: 1 }); } }
  for (const b of beams) { const q = (c - b.at) / .55, D = Math.hypot(W, H) * .6, h = (q * 2.4 - 1.2) * D * b.d, nx = Math.cos(b.a), ny = Math.sin(b.a), ox = cx - ny * R * b.o, oy = cy + nx * R * b.o, len = R * (.25 + .35 * b.v); for (const [w, al] of [[7, .18], [2, .95]]) { g2.lineWidth = w * (.5 + b.v * .5); g2.strokeStyle = `rgba(125,240,255,${al * (.35 + .65 * b.v)})`; g2.beginPath(); g2.moveTo(ox + nx * h, oy + ny * h); g2.lineTo(ox + nx * (h - len * b.d), oy + ny * (h - len * b.d)); g2.stroke(); } }
  for (const p of pads) { const q = (c - p.at) / (p.len * 1.5), al = Math.sin(Math.PI * Math.min(1, q)) * .55; for (let i = 0; i < 3; i++) { const a = p.a + i * 2.1 + (c - p.at) * .05 * (i % 2 ? -1 : 1); g2.strokeStyle = `rgba(6,182,212,${al * (1 - i * .22)})`; g2.lineWidth = 7 - i * 2; g2.beginPath(); g2.arc(cx, cy, R * (.413 + i * .226), a, a + 1.5 - i * .3); g2.stroke(); } }
  for (const r of rings) { const q = (c - r.at) / 1.6; if (q < 0) continue; g2.strokeStyle = `rgba(34,211,238,${.4 * (1 - q) ** 2})`; g2.lineWidth = 2; g2.beginPath(); g2.arc(cx, cy, R * (.2 + .8 * Math.sqrt(q)), 0, 7); g2.stroke(); }
  for (const d of dots) { const age = c - d.at, life = d.k === 'arp' ? 1.4 : 6; if (age > life || age < 0) continue; const al = (1 - age / life) ** 1.6, a = d.a + age * .12, r = R * orbit(d.p), x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r, s = d.k === 'arp' ? 2.4 : d.k === 'lead' ? 8 : 4.6, col = d.k === 'sig' ? '111,191,115' : d.k === 'mel' || d.k === 'lead' || d.k === 'bell' ? '255,255,255' : '34,211,238';
    g2.fillStyle = `rgba(${col},${al * .16})`; g2.beginPath(); g2.arc(x, y, s * (2.2 + age), 0, 7); g2.fill(); g2.fillStyle = `rgba(${col},${al})`; g2.beginPath(); g2.arc(x, y, s, 0, 7); g2.fill();
    g2.strokeStyle = `rgba(${col},${al * .45})`; g2.lineWidth = 1.5; g2.beginPath(); g2.arc(cx, cy, r, a - .12 - age * .12, a); g2.stroke(); }
  if (mode === 'block' && playing) for (let i = 0; i < 1024; i++) wave[i] = 128 + 14 * Math.sin(i * .061 + t * 2.1) * Math.sin(i * .0245 + t * .9) + 6 * Math.sin(i * .15 - t * 3); else if (ana) ana.getByteTimeDomainData(wave); else wave.fill(128); // Wellenform als innerster Ring
  g2.strokeStyle = '#22d3ee'; g2.lineWidth = 1.5; g2.beginPath(); for (let i = 0; i <= 256; i++) { const f = Math.min(1, Math.min(i, 256 - i) / 24), r = R * .22 * (1 + (wave[i * 2] - 128) / 128 * .9 * f), a = i / 256 * Math.PI * 2 - Math.PI / 2; g2[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g2.closePath(); g2.stroke();
}
let idle = 0, lastF = 0;
function loop(now) { raf = 0; if (document.hidden) return; if (now - lastF > (calm ? 500 : 15)) { lastF = now; frame(now); } if (playing) idle = now; if (playing || now - idle < 3000) raf = requestAnimationFrame(loop); }
function draw() { idle = performance.now(); if (!raf) raf = requestAnimationFrame(loop); }

ui(); segs(); logUI();
}
