// Mini-Spiel „Jetpack-Flug“: starke Verben spielerisch auswendig lernen.
// Tippen/Halten = Schub. Durch das Tor mit der richtigen Verbform fliegen.

import { S, save } from './state.js';
import { speech } from './speech.js';
import { $, esc, attr, ICON, fx } from './ui.js';
import { WORDS, wordUnlocked } from './wortschatz.js';
import { conjugate, regularStem } from './verben.js';
import { avatarSVG } from './avatar.js';
import * as G from './game.js';

const LIVES = 3;
const say = t => `<button class="say mini" data-say="${attr(t)}" aria-label="Abspielen">${ICON.play}</button>`;

// Starke/unregelmäßige Verben = Imperfekt steht in der Liste (i=…)
const STRONG = WORDS.filter(w => w.verb && w.verb.f.i).map(w => ({ w, v: w.verb }));
const strip = s => s.replace(/^\S+\s/, '');   // Pronomen weg

export function strongForms(v) {
  const c = conjugate(v);
  return {
    sg: strip(c.past[2]),                                   // hij ging
    pl: strip(c.past[3]),                                   // wij gingen
    perf: c.perfect ? strip(c.perfect[2]) : null,           // hij is gegaan
    aux: c.aux, pp: c.pp, c
  };
}
export function strongRow(v) { const f = strongForms(v); return `${v.inf} – ${f.sg} – ${f.pl}${f.perf ? ' – ' + f.perf : ''}`; }

// Pool nach Stand: freigeschaltete Verben; sind es zu wenige, kommen die häufigsten A1-Verben dazu
function pool() {
  let list = STRONG.filter(x => wordUnlocked(x.w));
  if (list.length < 8) {
    const extra = STRONG.filter(x => !list.includes(x) && (x.w.level === 'A1.0' || x.w.level === 'A1'));
    list = [...list, ...extra.slice(0, 8 - list.length)];
  }
  return list;
}
function weight(id) { const s = (S.strong || {})[id] || { ok: 0, bad: 0 }; return 1 + s.bad * 2 / (1 + s.ok * 0.5) + (s.ok === 0 ? 1.5 : 0) - Math.min(0.8, s.ok * 0.1); }
function pickVerb(list, last) {
  const cand = list.filter(x => x.v !== last);
  const ws = cand.map(x => Math.max(0.2, weight(x.v.id)));
  let r = Math.random() * ws.reduce((a, b) => a + b, 0);
  for (let i = 0; i < cand.length; i++) { r -= ws[i]; if (r <= 0) return cand[i]; }
  return cand[cand.length - 1];
}
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// Falsche, aber „regelmäßig geratene“ Form – genau der typische Fehler
function fakeWeak(v, kind) {
  const { stem, kof } = regularStem(v.verb);
  const part = v.particle && !v.particle.includes(' ') ? v.particle : '';
  const e = kof ? 't' : 'd';
  if (kind === 'sg') return stem + e + 'e' + (part ? ' ' + part : '');
  if (kind === 'pl') return stem + e + 'en' + (part ? ' ' + part : '');
  return null;
}

export function makeQuestion(x) {
  const f = strongForms(x.v);
  const kinds = ['sg', 'pl'].concat(f.perf ? ['perf'] : []);
  const kind = kinds[Math.floor(Math.random() * kinds.length)];
  const right = f[kind];
  const perfOther = f.perf && (f.aux === 'zijn' ? f.perf.replace(/^is /, 'heeft ') : f.aux === 'hebben' ? f.perf.replace(/^heeft /, 'is ') : null);
  const rs = regularStem(x.v.verb);
  const weakPerf = f.perf && f.perf.replace(/\S+$/, (x.v.f.n ? '' : 'ge') + rs.stem + (rs.kof ? 't' : 'd'));
  // passende Ablenker zuerst, dann allgemeine Reserve
  const first = { sg: [f.pl, fakeWeak(x.v, 'sg'), f.perf], pl: [f.sg, fakeWeak(x.v, 'pl')], perf: [perfOther, f.sg, weakPerf] }[kind];
  const spare = [f.sg, f.pl, f.perf, perfOther, weakPerf, fakeWeak(x.v, 'sg'), fakeWeak(x.v, 'pl'), f.sg + 'n', 'ge' + f.sg];
  const seen = new Set([right]), wrong = [];
  for (const o of [...shuffle(first.filter(Boolean)), ...spare]) { if (o && !seen.has(o) && wrong.length < 2) { seen.add(o); wrong.push(o); } }
  return {
    x, kind, right, opts: shuffle([right, ...wrong]),
    label: { sg: 'Imperfekt · hij', pl: 'Imperfekt · wij', perf: 'Perfekt · hij' }[kind]
  };
}

// ---------- Ansicht ----------
let game = null;

export function jetpackView(view, tabs) {
  stop();
  const list = pool();
  const st = S.jetpack || { best: 0, runs: 0 };
  const learned = STRONG.filter(x => ((S.strong || {})[x.v.id] || {}).ok >= 3).length;
  view.innerHTML = `
    ${tabs('jetpack')}
    <header class="lv-head"><p class="eyebrow">Mini-Spiel</p><h1>Jetpack-Flug</h1>
      <p class="muted">Starke Verben ändern im Imperfekt und Perfekt den Vokal (gaan – ging – gegaan) – die musst du auswendig können. Hier fliegst du sie dir ins Gedächtnis: Oben steht die gesuchte Form, flieg durch das Tor mit der richtigen Antwort.</p></header>
    <article class="card jp-start">
      <div class="jp-ava">${avatarSVG({ ...S.inv.eq, cape: 'jetpack', weapon: 'none' }, { size: 110 })}</div>
      <ul class="jp-how">
        <li><b>Tippen & halten</b> (oder Leertaste) = Schub nach oben, loslassen = sinken.</li>
        <li>Durch das <b>richtige Tor</b> fliegen. Falsches Tor oder Asteroid = ein Leben weg (${LIVES} Leben).</li>
        <li>Serien geben Bonus-Punkte, jede richtige Form <b>+3 Sternenstaub</b>. Deine HP im Hauptspiel bleiben unberührt.</li>
      </ul>
      <div class="big-stats"><div><b>${st.best || 0}</b><span>Rekord</span></div><div><b>${learned}</b><span>sicher (3× richtig)</span></div><div><b>${list.length}</b><span>Verben im Flug</span></div></div>
      <button class="btn primary big" id="jp-go">${ICON.plane} Abheben!</button>
      ${STRONG.filter(x => wordUnlocked(x.w)).length < 8 ? '<p class="muted tiny">Noch wenige starke Verben freigeschaltet – die häufigsten aus A1 fliegen schon mit.</p>' : ''}
    </article>
    <article class="card"><p class="eyebrow">Zum Nachschlagen</p><h2>Starke Verben im Flug</h2>
      <div class="card-list">${list.map(({ w, v }) => { const s = (S.strong || {})[v.id] || { ok: 0 }; const f = strongForms(v); return `
        <div class="card-row jp-row">${say(`${v.inf}, ${f.sg}, ${f.perf || f.pl}`)}<span class="nl">${esc(v.inf)}<small>${esc(f.sg)} · ${esc(f.pl)}${f.perf ? ' · ' + esc(f.perf) : ''}</small></span><span class="de">${esc(w.de)}</span>
        <span class="pip ${s.ok >= 3 ? 'b5' : s.ok ? 'b2' : 'bn'}">${s.ok >= 3 ? ICON.check : s.ok}</span></div>`; }).join('')}</div>
    </article>`;
  $('#jp-go').onclick = () => play(view, tabs, list);
}

function stop() { if (game) { game.alive = false; game.cleanup && game.cleanup(); game = null; } }

function play(view, tabs, list) {
  view.innerHTML = `
    <div class="jp-wrap">
      <canvas id="jp" aria-label="Jetpack-Flug"></canvas>
      <button class="btn ghost jp-quit" id="jp-quit" aria-label="Beenden">${ICON.x}</button>
      <div class="jp-msg" id="jp-msg" hidden></div>
    </div>
    <p class="muted tiny center">Tippen & halten = Schub · Leertaste geht auch</p>`;
  const cv = $('#jp'), ctx = cv.getContext('2d');
  const g = game = {
    alive: true, list, lives: LIVES, score: 0, dust: 0, combo: 0, okN: 0, badN: 0, mistakes: [], seen: new Map(),
    y: 0, vy: 0, thrust: false, t: 0, speed: 105, wall: null, rocks: [], stars: [], inv: 0, flash: null, msg: 0, last: null, started: false
  };
  window.__jetpack = g;   // für automatische Tests
  // Sprite des Katers mit Jetpack
  const img = new Image();
  const svg = avatarSVG({ ...S.inv.eq, cape: 'jetpack', weapon: 'none' }, { size: 120 }).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);

  let W = 0, H = 0;
  const TOP = 64; g.TOP = TOP;
  const resize = () => {
    const r = cv.parentElement.getBoundingClientRect();
    W = r.width; g.H = H = Math.max(360, Math.min(window.innerHeight * 0.68, 620));
    const d = window.devicePixelRatio || 1;
    cv.width = W * d; cv.height = H * d; cv.style.height = H + 'px';
    ctx.setTransform(d, 0, 0, d, 0, 0);
    if (!g.y) g.y = H / 2;
    if (!g.stars.length) g.stars = Array.from({ length: 70 }, () => ({ x: Math.random() * W, y: Math.random() * H, z: 0.3 + Math.random() * 1.2 }));
  };
  resize();
  const catX = () => Math.max(60, W * 0.2), R = 22;

  // Steuerung
  const down = e => { if (e.target.closest && e.target.closest('#jp-quit')) return; e.preventDefault(); g.thrust = true; if (!g.started) { g.started = true; nextWall(); } };
  const up = () => { g.thrust = false; };
  const key = e => { if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); e.type === 'keydown' ? down(e) : up(); } };
  const wrap = cv.parentElement;
  wrap.addEventListener('pointerdown', down); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  window.addEventListener('keydown', key); window.addEventListener('keyup', key); window.addEventListener('resize', resize);
  const vis = () => { if (document.hidden) g.last = null; };
  document.addEventListener('visibilitychange', vis);
  g.cleanup = () => {
    wrap.removeEventListener('pointerdown', down); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
    window.removeEventListener('keydown', key); window.removeEventListener('keyup', key); window.removeEventListener('resize', resize);
    document.removeEventListener('visibilitychange', vis);
  };
  $('#jp-quit').onclick = () => { finish(view, tabs, true); };

  function nextWall() {
    const q = makeQuestion(pickVerb(list, g.wall && g.wall.q.x.v));
    const lead = Math.max(3.8, 5.6 - g.okN * 0.06);      // Sekunden zum Lesen
    g.wall = { q, x: catX() + g.speed * lead + 40, done: false };
    // Asteroiden zwischen den Toren (erst nach ein paar Treffern)
    g.rocks = g.okN >= 3 ? Array.from({ length: Math.min(3, 1 + Math.floor(g.okN / 8)) }, (_, i) => ({
      x: catX() + 180 + Math.random() * (g.speed * lead - 160), y: TOP + 30 + Math.random() * (H - TOP - 60), r: 12 + Math.random() * 10, hit: false
    })).filter(r => r.x < g.wall.x - 60) : [];
  }

  function hurt(text) {
    g.lives--; g.combo = 0; g.inv = 1.4; fx('bad');
    if (navigator.vibrate) try { navigator.vibrate(120); } catch (_) {}
    if (text) showMsg(text, 'bad');
    if (g.lives <= 0) setTimeout(() => finish(view, tabs, false), 900);
  }
  function showMsg(html, kind) {
    const m = $('#jp-msg'); if (!m) return;
    m.className = 'jp-msg ' + kind; m.innerHTML = html; m.hidden = false;
    clearTimeout(g.msgT); g.msgT = setTimeout(() => { const n = $('#jp-msg'); if (n) n.hidden = true; }, kind === 'bad' ? 3800 : 2200);
  }

  function passWall() {
    const w = g.wall; w.done = true;
    const sec = Math.max(0, Math.min(2, Math.floor((g.y - TOP) / ((H - TOP) / 3))));
    const pick = w.q.opts[sec], ok = pick === w.q.right;
    const v = w.q.x.v, s = (S.strong || (S.strong = {}))[v.id] || (S.strong[v.id] = { ok: 0, bad: 0 });
    if (ok) {
      g.okN++; g.combo++; s.ok++;
      const pts = 10 * Math.min(5, g.combo);
      g.score += pts; g.dust += 3;
      g.speed = Math.min(210, g.speed + 3);
      g.flash = { c: '74,222,128', t: 0.35 };
      fx('ok');
      showMsg(`+${pts}${g.combo > 1 ? ` · Serie ×${Math.min(5, g.combo)}` : ''}<br><span class="jp-tr"><b>${esc(w.q.right)}</b> – ${esc(v.inf)} = ${esc(w.q.x.w.de)} <small>(${esc(w.q.label)})</small></span>`, 'ok');
      speech.say(w.q.right);
    } else {
      g.badN++; s.bad++;
      g.flash = { c: '244,63,94', t: 0.5 };
      if (!g.mistakes.includes(v)) g.mistakes.push(v);
      hurt(`<b>${esc(v.inf)}</b> <span class="jp-de">= ${esc(w.q.x.w.de)}</span><br>${esc(w.q.label)} → <b class="ok-txt">${esc(w.q.right)}</b><br><small>${esc(strongRow(v))}</small>`);
      const f = strongForms(v);
      speech.say(`${v.inf}, ${f.sg}, ${f.perf || f.pl}`, { rate: 0.9 });
    }
    save();
    if (g.lives > 0) setTimeout(() => { if (g.alive) nextWall(); }, 350);
  }

  function frame(ts) {
    if (!g.alive || !document.body.contains(cv)) { if (game === g) stop(); return; }
    const dt = g.last == null ? 0 : Math.min(0.05, (ts - g.last) / 1000); g.last = ts;
    if (g.started && g.lives > 0) step(dt);
    draw();
    requestAnimationFrame(frame);
  }

  function step(dt) {
    g.t += dt;
    g.vy += (g.thrust ? -1450 : 820) * dt;
    g.vy = Math.max(-320, Math.min(350, g.vy));
    g.y += g.vy * dt;
    if (g.y < TOP + R) { g.y = TOP + R; g.vy = 0; }
    if (g.y > H - R) { g.y = H - R; g.vy = 0; }
    const dx = g.speed * dt;
    g.stars.forEach(s => { s.x -= dx * s.z * 0.35; if (s.x < 0) { s.x = W; s.y = Math.random() * H; } });
    if (g.inv > 0) g.inv -= dt;
    if (g.flash) { g.flash.t -= dt; if (g.flash.t <= 0) g.flash = null; }
    for (const r of g.rocks) {
      r.x -= dx;
      if (!r.hit && g.inv <= 0 && Math.hypot(r.x - catX(), r.y - g.y) < r.r + R * 0.75) { r.hit = true; hurt('Asteroid! Ausweichen nicht vergessen.'); }
    }
    g.rocks = g.rocks.filter(r => r.x > -40);
    if (g.wall && !g.wall.done) { g.wall.x -= dx; if (g.wall.x <= catX()) passWall(); }
    else if (g.wall) g.wall.x -= dx;
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    // Hintergrund
    const bg = ctx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#050816'); bg.addColorStop(1, '#0b1638');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    for (const s of g.stars) { ctx.fillStyle = `rgba(226,232,240,${0.25 + s.z * 0.4})`; ctx.fillRect(s.x, s.y, s.z * 1.6, s.z * 1.6); }
    // Tor-Wand
    const w = g.wall;
    if (w && w.x < W + 200) {
      const h3 = (H - TOP) / 3;
      for (let i = 0; i < 3; i++) {
        const y0 = TOP + i * h3;
        const isRight = w.done && w.q.opts[i] === w.q.right;
        ctx.fillStyle = isRight ? 'rgba(74,222,128,.18)' : 'rgba(34,211,238,.10)';
        ctx.fillRect(w.x - 14, y0 + 4, 28, h3 - 8);
        ctx.strokeStyle = isRight ? '#4ade80' : '#22d3ee'; ctx.lineWidth = 2;
        ctx.strokeRect(w.x - 14, y0 + 4, 28, h3 - 8);
        // Beschriftung vor der Wand
        const label = w.q.opts[i];
        ctx.font = `700 ${label.length > 14 ? 15 : 18}px Inter, system-ui, sans-serif`;
        const tw = ctx.measureText(label).width + 20;
        const lx = Math.min(w.x - 22 - tw, W - tw - 6);
        if (!w.done || w.x > -tw) {
          ctx.fillStyle = 'rgba(15,23,42,.88)'; roundRect(lx, y0 + h3 / 2 - 18, tw, 36, 6); ctx.fill();
          ctx.strokeStyle = 'rgba(34,211,238,.6)'; ctx.lineWidth = 1; ctx.stroke();
          ctx.fillStyle = '#f8fafc'; ctx.textBaseline = 'middle'; ctx.fillText(label, lx + 10, y0 + h3 / 2);
        }
        if (i > 0) { ctx.fillStyle = '#94a3b8'; ctx.fillRect(w.x - 18, y0 - 3, 36, 6); }
      }
    }
    // Asteroiden
    for (const r of g.rocks) {
      ctx.fillStyle = r.hit ? '#475569' : '#a16207';
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.arc(r.x - r.r * 0.3, r.y - r.r * 0.2, r.r * 0.3, 0, Math.PI * 2); ctx.fill();
    }
    // Kater + Flamme
    const cx = catX();
    if (g.thrust && g.lives > 0) {
      const fl = 14 + Math.random() * 12;
      ctx.fillStyle = '#fb923c'; ctx.beginPath(); ctx.moveTo(cx - 14, g.y + 20); ctx.lineTo(cx - 8, g.y + 20 + fl); ctx.lineTo(cx - 2, g.y + 20); ctx.fill();
      ctx.beginPath(); ctx.moveTo(cx + 2, g.y + 20); ctx.lineTo(cx + 8, g.y + 20 + fl); ctx.lineTo(cx + 14, g.y + 20); ctx.fill();
    }
    if (!(g.inv > 0 && Math.floor(g.inv * 10) % 2)) {
      if (img.complete && img.naturalWidth) ctx.drawImage(img, cx - 28, g.y - 36, 56, 67);
      else { ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.arc(cx, g.y, R, 0, Math.PI * 2); ctx.fill(); }
    }
    if (g.flash) { ctx.fillStyle = `rgba(${g.flash.c},${g.flash.t * 0.5})`; ctx.fillRect(0, 0, W, H); }
    // Kopfzeile mit Aufgabe
    ctx.fillStyle = 'rgba(5,8,22,.92)'; ctx.fillRect(0, 0, W, TOP);
    ctx.fillStyle = '#22d3ee'; ctx.fillRect(0, TOP - 2, W, 2);
    ctx.textBaseline = 'alphabetic';
    if (w) {
      ctx.fillStyle = '#94a3b8'; ctx.font = '600 11px Inter, system-ui, sans-serif';
      ctx.fillText(w.q.label.toUpperCase(), 12, 20);
      ctx.fillStyle = '#f8fafc'; ctx.font = '700 22px Inter, system-ui, sans-serif';
      ctx.fillText(w.q.x.v.inf, 12, 46);
      const iw = ctx.measureText(w.q.x.v.inf).width;
      ctx.fillStyle = '#94a3b8'; ctx.font = '400 13px Inter, system-ui, sans-serif';
      const de = w.q.x.w.de.length > 26 ? w.q.x.w.de.slice(0, 25) + '…' : w.q.x.w.de;
      ctx.fillText(de, 20 + iw, 46);
    } else {
      ctx.fillStyle = '#f8fafc'; ctx.font = '700 18px Inter, system-ui, sans-serif';
      ctx.fillText('Tippen & halten zum Abheben', 12, 40);
    }
    ctx.textAlign = 'right';
    ctx.fillStyle = '#fbbf24'; ctx.font = '700 16px Inter, system-ui, sans-serif';
    ctx.fillText(String(g.score), W - 12, 24);
    ctx.fillStyle = '#f43f5e'; ctx.font = '16px system-ui, sans-serif';
    ctx.fillText('♥'.repeat(Math.max(0, g.lives)) + '♡'.repeat(LIVES - Math.max(0, g.lives)), W - 12, 48);
    ctx.textAlign = 'left';
    if (!g.started) {
      ctx.fillStyle = 'rgba(5,8,22,.6)'; ctx.fillRect(0, TOP, W, H - TOP);
      ctx.fillStyle = '#f8fafc'; ctx.textAlign = 'center'; ctx.font = '700 20px Inter, system-ui, sans-serif';
      ctx.fillText('Tippen & halten = Schub', W / 2, H / 2 - 10);
      ctx.fillStyle = '#94a3b8'; ctx.font = '400 14px Inter, system-ui, sans-serif';
      ctx.fillText('Flieg durch das Tor mit der richtigen Form', W / 2, H / 2 + 16);
      ctx.textAlign = 'left';
    }
  }
  function roundRect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

  requestAnimationFrame(frame);
}

function finish(view, tabs, quit) {
  const g = game; if (!g || g.over) return;
  g.over = true; stop();
  const jp = S.jetpack || (S.jetpack = { best: 0, runs: 0 });
  const record = g.score > (jp.best || 0);
  jp.best = Math.max(jp.best || 0, g.score); jp.runs = (jp.runs || 0) + 1;
  save();
  if (g.dust > 0) G.bonus(g.dust, 'Jetpack-Flug');
  view.innerHTML = `
    ${tabs('jetpack')}
    <header class="lv-head center"><p class="eyebrow">Jetpack-Flug</p><h1>${quit ? 'Gelandet' : 'Bruchlandung!'}</h1>${record && g.score ? '<p class="ok-txt"><b>Neuer Rekord!</b></p>' : ''}</header>
    <article class="card">
      <div class="big-stats four"><div><b>${g.score}</b><span>Punkte</span></div><div><b>${g.okN}</b><span>richtig</span></div><div><b>${g.badN}</b><span>falsch</span></div><div><b>+${g.dust}</b><span>Sternenstaub</span></div></div>
      ${g.mistakes.length ? `<h2>Diese Formen merken</h2><div class="card-list">${g.mistakes.map(v => { const f = strongForms(v); return `
        <div class="card-row jp-row">${say(`${v.inf}, ${f.sg}, ${f.pl}${f.perf ? ', ' + f.perf : ''}`)}<span class="nl">${esc(v.inf)}<small>${esc(f.sg)} · ${esc(f.pl)}${f.perf ? ' · ' + esc(f.perf) : ''}</small></span><span class="de">${esc(v.de)}</span></div>`; }).join('')}</div>
        <p class="muted tiny">Tipp: Laut mitsprechen – „gaan, ging, gegaan“ – wie ein kleiner Reim.</p>` : g.okN ? '<p class="muted">Kein einziger Fehler – starke Leistung!</p>' : ''}
      <div class="row"><button class="btn primary" id="jp-again">${ICON.repeat} Nochmal fliegen</button><a class="btn" href="#/karten/jetpack">Übersicht</a></div>
    </article>`;
  $('#jp-again').onclick = () => play(view, tabs, pool());
}
