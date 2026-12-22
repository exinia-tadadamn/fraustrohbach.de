// Spielmechanik: Punkte, XP, Level, HP, Rüstung, Booster, Freischaltung, Aufgaben-Generator.
import { S, save, lessonState } from './state.js';
import { LEVELS, lessonById, levelById } from './content.js';
import { Z_BY, ZWILLINGE, ZEICHEN } from './data/zeichen.js';
import { toDeva, toIast, tokens, aksharas } from './sanskrit.js';
import { fx, toast, floatText, shuffle, pick, ICON } from './ui.js';
import { gearStats } from './wesen.js';

// Maximale Rüstung = Grundwert + angelegte Rüstungsteile
export function armorCap() { return S.maxArmor + gearStats(S.inv.eq).def; }
export function stats() { return gearStats(S.inv.eq); }

export const BOOST_MS = 15000;
export const STREAK_FOR_BOOST = 3;
let boostUntil = 0;
const hudListeners = new Set();
export function onHud(fn) { hudListeners.add(fn); }
export function hud() { hudListeners.forEach(fn => fn()); }

export function boosted() { return Date.now() < boostUntil; }
export function boostLeft() { return Math.max(0, boostUntil - Date.now()); }
export function startBoost(manual = false) {
  const was = boosted();
  boostUntil = Date.now() + BOOST_MS;
  fx('boost');
  toast(`${ICON.bolt} <b>RESONANZ${was ? ' hält an' : ''}!</b> 15 Sekunden doppelte Punkte${manual ? '' : ` – ${S.streak} richtig in Folge`}`, 'boost');
  hud();
}

export const xpNeed = lvl => 100 + (lvl - 1) * 50;

export function addXp(n) {
  S.xp += n;
  while (S.xp >= xpNeed(S.lvl)) {
    S.xp -= xpNeed(S.lvl);
    S.lvl++;
    S.maxHp += 5; S.hp = S.maxHp;
    S.armor = Math.min(armorCap(), S.armor + 10);
    fx('level');
    toast(`${ICON.star} <b>Level ${S.lvl}!</b> Max-HP +5, HP voll, +10 Rüstung`, 'level');
  }
}

export function gain(base, anchor) {
  const mult = boosted() ? 2 : 1;
  const p = base * mult;
  S.points += p; S.earned += p;
  addXp(p);
  floatText(`+${p}${mult > 1 ? ' ×2' : ''}`, mult > 1 ? 'boost' : 'plus', anchor);
  return p;
}

export function bonus(points, label) {
  S.points += points; S.earned += points;
  fx('coin');
  toast(`${ICON.coin} +${points} Sternenstaub · ${label}`, 'coin');
  save(); hud();
}

const tell = ok => { try { window.dispatchEvent(new CustomEvent('ak-answer', { detail: { ok } })); } catch (_) {} };

export function correct({ base = 10, anchor, key } = {}) {
  tell(true);
  S.correct++; S.streak++; S.best = Math.max(S.best, S.streak);
  S.hp = Math.min(S.maxHp, S.hp + 2);
  const p = gain(base + stats().pts, anchor);   // Waffen-Bonus
  fx('ok');
  if (S.streak % STREAK_FOR_BOOST === 0) startBoost();
  if (S.streak % 10 === 0) {
    const add = Math.min(5, armorCap() - S.armor);
    if (add > 0) { S.armor += add; toast(`${ICON.shield} ${S.streak} in Folge! +${add} Rüstung`, 'armor'); }
  }
  if (key && S.review[key]) { S.review[key].ok++; if (S.review[key].ok >= 2) delete S.review[key]; }
  save(); hud();
  return p;
}

export function wrong({ dmg = 10, penalty = 5, anchor, key } = {}) {
  tell(false);
  S.wrong++; S.streak = 0;
  const lost = Math.min(S.points, penalty);
  S.points -= lost;
  if (lost) floatText(`−${lost}`, 'minus', anchor);
  const absorbed = Math.min(S.armor, dmg);
  S.armor -= absorbed;
  S.hp = Math.max(0, S.hp - (dmg - absorbed));
  fx('bad');
  if (key) { const r = S.review[key] || { n: 0, ok: 0 }; r.n++; r.ok = 0; r.t = Date.now(); S.review[key] = r; }
  document.body.classList.remove('hit'); void document.body.offsetWidth; document.body.classList.add('hit');
  save(); hud();
  return S.hp <= 0;
}

// Bei 0 HP: Notlandung. Level, XP, Lektionen, Karten und gekaufte Sachen bleiben IMMER erhalten.
// Mit Rettungskapsel: volle HP, kein Verlust. Sonst: HP auf 50 %, max. 25 Sternenstaub Reparaturkosten.
export function emergencyHeal() {
  if ((S.inv.revive || 0) > 0) {
    S.inv.revive--;
    S.hp = S.maxHp;
    save(); hud();
    return { lost: 0, capsule: true };
  }
  S.hp = Math.ceil(S.maxHp / 2);
  const lost = Math.min(S.points, 25);
  S.points -= lost;
  save(); hud();
  return { lost, capsule: false };
}

// Kritischer Treffer gegen den Knoten (Werkzeug)
export function knotHit() { return Math.random() * 100 < stats().crit ? 2 : 1; }

// Rüstung nicht über die (evtl. gesunkene) Obergrenze
export function clampArmor() { S.armor = Math.min(S.armor, armorCap()); }

// ---- Freischaltung ----
export const STEPS = 5;
export function levelUnlocked(id) { const i = LEVELS.findIndex(l => l.id === id); return i <= 0 || S.settings.free || !!S.bosses[LEVELS[i - 1].id]; }
export function lessonUnlocked(id) {
  const L = lessonById(id);
  if (!L || !levelUnlocked(L.level)) return false;
  if (S.settings.free) return true;
  const list = levelById(L.level).lessons, i = list.indexOf(L);
  return i === 0 || lessonState(list[i - 1].id).passed;
}
export const bossReady = id => levelUnlocked(id) && levelById(id).lessons.every(l => lessonState(l.id).passed);
export function stepsDone(id) { const s = lessonState(id); return ['learn', 'write', 'trainDone', 'questDone', 'passed'].reduce((n, k) => n + (s[k] ? 1 : 0), 0); }
export function revealedCount(id) { const n = lessonById(id).summary.length; return lessonState(id).passed ? n : Math.floor(n * stepsDone(id) / STEPS); }

// ---- Aufgaben ----
// Eine Aufgabe: { key, lid, t: mc|gap|build|echo|write, q, … }. Antworten: { v: Wert, h: Darstellung }
// Darstellung: sk = Devanāgarī + Umschrift, dv = nur Devanāgarī, ia = nur Umschrift, md = Markup
const known = lid => { const out = []; for (const lv of LEVELS) for (const l of lv.lessons) { (l.signs || []).forEach(z => out.push(z)); if (l.id === lid) return out; } return out; };
const uniq = a => [...new Set(a)];

function signDistractors(z, lid, n = 3) {
  const pool = known(lid).filter(x => x !== z && Z_BY_(x).t !== Z_BY_(z).t);
  const tw = ZWILLINGE.filter(p => p.includes(z)).map(p => p[0] === z ? p[1] : p[0]).filter(x => pool.includes(x));
  const g = Z_BY_(z).g, same = shuffle(pool.filter(x => Z_BY_(x).g === g));
  return uniq([...shuffle(tw).slice(0, 2), ...same, ...shuffle(pool)]).slice(0, n);
}
export const Z_BY_ = z => Z_BY.get ? Z_BY.get(z) : Z_BY[z];

// Ähnlich klingende oder aussehende Falschschreibungen eines Wortes
const SWAP = { a: ['ā'], ā: ['a'], i: ['ī', 'e'], ī: ['i'], u: ['ū', 'o'], ū: ['u'], e: ['ai', 'i'], o: ['au', 'u'], ai: ['e'], au: ['o'], ṛ: ['ri'], k: ['kh'], kh: ['k'], g: ['gh'], gh: ['g', 'dh'], c: ['ch'], ch: ['c'], j: ['jh'], ṭ: ['t', 'ṭh'], ṭh: ['ṭ'], ḍ: ['d'], ḍh: ['dh'], t: ['ṭ', 'th'], th: ['t'], d: ['ḍ', 'dh'], dh: ['d', 'gh'], n: ['ṇ'], ṇ: ['n'], p: ['ph', 'ṣ'], ph: ['p'], b: ['bh', 'v'], bh: ['b', 'm'], m: ['bh'], v: ['b'], ś: ['ṣ', 's'], ṣ: ['ś'], s: ['ś'], y: ['p'], ṃ: ['ḥ'], ḥ: ['ṃ'] };
export function lookalikes(w, n = 2) {
  const t = tokens(w), out = new Set();
  for (let k = 0; k < 60 && out.size < n; k++) {
    const i = Math.floor(Math.random() * t.length), o = SWAP[t[i]]; if (!o) continue;
    const c = t.slice(); c[i] = o[Math.floor(Math.random() * o.length)];
    const s = c.map(x => typeof x === 'object' ? x.x : x).join(''); if (s !== w) out.add(s);
  }
  return [...out];
}
const optd = (vals, a) => uniq([a, ...vals]);

export function makeItem(key) {
  const [lid, kind, a, b] = key.split('|'), L = lessonById(lid); if (!L) return null;
  const base = { key, lid };
  if (kind === 'd') {
    const d = L.drills[+a]; if (!d) return null;
    switch (d[0]) {
      case 'mc': return { ...base, t: 'mc', q: d[1], o: d[2].slice(), a: d[2][0], why: d[3], h: 'md' };
      case 'gap': return { ...base, t: 'gap', q: 'Welches Wort passt in die Lücke?', sk: d[1], de: d[2], o: d[3].slice(), a: d[3][0], why: d[4], h: 'sk', full: d[1].replace('___', d[3][0]) };
      case 'build': return { ...base, t: 'build', q: 'Baue den Satz auf Sanskrit:', de: d[2], sk: d[1], full: d[1], parts: d[1].split(' '), extra: d[3] || [], free: !['S6', 'S7'].includes(L.level) };
      case 'echo': return { ...base, t: 'echo', q: 'Hör zu und sprich zweimal nach:', sk: d[1], de: d[2], full: d[1] };
      case 'write': return { ...base, t: 'write', q: 'Schreibe auf Devanāgarī:', sk: d[1], de: d[2], full: d[1] };
    }
  }
  if (kind === 'sl' || kind === 'ls' || kind === 'sw') {
    const z = L.signs && L.signs[+a]; if (!z) return null; const Z = Z_BY_(z), ds = signDistractors(z, lid);
    if (kind === 'sl') return { ...base, t: 'mc', q: 'Welcher Laut ist das?', glyph: z, o: optd(ds.map(x => Z_BY_(x).t), Z.t), a: Z.t, h: 'ia', why: Z.m, say: Z.a, sayAfter: true };
    if (kind === 'ls') return { ...base, t: 'mc', q: 'Welches Zeichen hörst du?', listen: Z.a, o: optd(ds, z), a: z, h: 'dv', why: `**${Z.t}** – ${Z.m}`, big: true };
    return { ...base, t: 'write', q: 'Schreibe das Zeichen aus dem Kopf:', sign: z, sk: Z.a, de: Z.h };
  }
  const V = L.vocab, v = V[+a];
  if (kind === 'c') { const c = (L.combos || [])[+a]; if (!c) return null; const o = optd([...lookalikes(c[1], 2), ...pick(L.combos.map(x => x[1]).filter(x => x !== c[1]), 1)], c[1]); return { ...base, t: 'mc', q: 'Wie liest man diese Verbindung?', glyph: c[0], o, a: c[1], h: 'ia', why: c[2], say: c[1], sayAfter: true }; }
  if (kind === 'p') { const p = (L.pairs || [])[+a]; if (!p) return null; const t = p[+b || 0]; return { ...base, t: 'mc', q: 'Welches Wort hörst du?', listen: t, o: p.slice(), a: t, h: 'sk' }; }
  if (!v) return null;
  const others = V.filter(x => x !== v);
  switch (kind) {
    case 'vr': return { ...base, t: 'mc', q: 'Wie liest man das?', glyph: toDeva(v[0]), word: true, o: optd(lookalikes(v[0], 3), v[0]), a: v[0], h: 'ia', de: v[1], say: v[0], sayAfter: true };
    case 'vh': return { ...base, t: 'mc', q: 'Welche Schreibung hörst du?', listen: v[0], o: optd(lookalikes(v[0], 2), v[0]), a: v[0], h: 'dv', de: v[1], big: true };
    case 'vm': return { ...base, t: 'mc', q: 'Was bedeutet das?', show: v[0], o: optd(pick(uniq(others.map(x => x[1]).filter(x => x !== v[1])), 3), v[1]), a: v[1], h: 'text', say: v[0] };
    case 'vd': return { ...base, t: 'mc', q: `Was heißt „${v[1]}“?`, o: optd(pick(others.map(x => x[0]), 3), v[0]), a: v[0], h: 'sk', sayAfter: true, say: v[0] };
    case 'vw': return { ...base, t: 'write', q: 'Schreibe das Wort:', sk: v[0], de: v[1], full: v[0] };
    case 'vb': { const ak = v[0].split(' ').flatMap(aksharas); if (ak.length < 2 || ak.length > 7) return makeItem(`${lid}|vr|${a}`); const ex = pick(uniq(ak.flatMap(x => lookalikes(x, 1))).filter(x => !ak.includes(x)), 2); return { ...base, t: 'build', letters: true, q: 'Setze das Wort aus Silbenzeichen zusammen:', de: v[1], sk: v[0], full: v[0], parts: ak, extra: ex, say: v[0] }; }
  }
  return null;
}

const isScript = L => ['S1', 'S2'].includes(L.level);
function autoKeys(L, n, { write = true } = {}) {
  const k = [], add = (kind, len) => { for (let i = 0; i < len; i++) k.push(`${L.id}|${kind}|${i}`); }, nS = (L.signs || []).length, nV = L.vocab.length;
  add('sl', nS); add('ls', nS); add('vm', nV);
  if (isScript(L)) { add('vr', nV); add('vh', nV); add('vb', nV); } else { add('vd', nV); add('vb', Math.min(nV, 4)); add('vh', Math.min(nV, 4)); }
  add('c', (L.combos || []).length); (L.pairs || []).forEach((_, i) => k.push(`${L.id}|p|${i}|${Math.random() < .5 ? 0 : 1}`));
  const good = k.filter(x => !(x.includes('|vm|') && nV < 3) && !(x.includes('|vd|') && nV < 3));
  const w = []; if (write) { for (let i = 0; i < nS; i++) w.push(`${L.id}|sw|${i}`); if (!nS) for (let i = 0; i < nV; i++) if (V_SHORT(L.vocab[i][0])) w.push(`${L.id}|vw|${i}`); }
  // je Art abwechselnd ziehen, damit die Mischung stimmt
  const kinds = {}; shuffle(good).forEach(x => (kinds[x.split('|')[1]] ||= []).push(x));
  const out = pick(w, Math.min(w.length, Math.max(1, Math.round(n * (isScript(L) ? .35 : .18)))));
  const lists = shuffle(Object.values(kinds));
  while (out.length < n && lists.some(l => l.length)) for (const l of lists) if (l.length && out.length < n) out.push(l.pop());
  return shuffle(out);
}
const V_SHORT = w => { const n = w.split(' ').flatMap(aksharas).length; return n <= 5; };
const drillKeys = (L, noEcho) => L.drills.map((d, i) => noEcho && d[0] === 'echo' ? null : `${L.id}|d|${i}`).filter(Boolean);
const make = ks => ks.map(makeItem).filter(Boolean);

export function trainingItems(id) {
  const L = lessonById(id), out = drillKeys(L);
  for (const k of autoKeys(L, isScript(L) ? 14 : 9)) out.splice(Math.floor(Math.random() * (out.length + 1)), 0, k);
  return make(out);
}
export function examItems(id) { const L = lessonById(id); const d = pick(drillKeys(L, true), isScript(L) ? 3 : 8); return make(shuffle([...d, ...autoKeys(L, 14 - d.length)])); }
export function bossItems(lv) { const keys = levelById(lv).lessons.flatMap(L => [...pick(drillKeys(L, true), isScript(L) ? 1 : 2), ...autoKeys(L, 2)]); return make(pick(keys, 18)); }
export function reviewItems() { const k = Object.keys(S.review).sort((a, b) => (S.review[b].n - S.review[a].n) || (S.review[a].t - S.review[b].t)); return make(pick(k.slice(0, 30), 15)); }
export function mixItems() {
  const open = LEVELS.flatMap(l => l.lessons).filter(L => lessonState(L.id).learn), pool = (open.length ? open : [LEVELS[0].lessons[0]]).flatMap(L => [...drillKeys(L, true), ...autoKeys(L, 5)]);
  return make(pick(pool, 20));
}
// Quest für die Schrift-Lektionen: eine Inschrift entziffern
export function inscription(id) {
  const L = lessonById(id); const all = [];
  for (const lv of LEVELS) for (const l of lv.lessons) { all.push(...l.vocab); if (l.id === id) { const own = l.vocab.length >= 4 ? l.vocab : all; const list = own.length >= 4 ? pick(own, 6) : null; if (list) return list.map(v => ({ sk: v[0], de: v[1], o: shuffle(optd(lookalikes(v[0], 2), v[0])), a: v[0] })); return pick(known(id), 6).map(z => ({ sk: Z_BY_(z).t, z, de: Z_BY_(z).h, o: shuffle(optd(signDistractors(z, id, 2).map(x => Z_BY_(x).t), Z_BY_(z).t)), a: Z_BY_(z).t })); } }
  return [];
}
// Schreibwerkstatt einer Lektion
export const reps = () => S.settings.reps || 3;
const times = (n, f) => Array.from({ length: n }, (_, i) => f(i));
// Übungsfolge für Zeichen: zuschauen, mehrmals nachziehen, mehrmals aus dem Kopf, danach alles gemischt
export function signTasks(signs, { mix = 2 } = {}) {
  const R = reps(), K = Math.max(2, R - 1), out = [];
  for (const z of signs) out.push({ sign: z, phase: 'zeigen' }, ...times(R, i => ({ sign: z, phase: 'nachziehen', n: i + 1, of: R })), ...times(K, i => ({ sign: z, phase: 'kopf', n: i + 1, of: K })));
  for (let r = 0; r < mix; r++) out.push(...shuffle(signs).map(z => ({ sign: z, phase: 'kopf', mix: true })));
  return out;
}
export function writingTasks(id) {
  const L = lessonById(id), signs = L.signs || [], out = signTasks(signs);
  // frühere, noch wackelige Zeichen kommen immer wieder
  const old = uniq(known(id)).filter(z => !signs.includes(z) && ((S.signs[z] || {}).m || 0) < 5);
  out.push(...shuffle(old).sort((x, y) => ((S.signs[x] || {}).m || 0) - ((S.signs[y] || {}).m || 0)).slice(0, 5).map(z => ({ sign: z, phase: 'kopf', mix: true })));
  const C = (L.combos || []).map(c => ({ word: c[1], deva: c[0], de: c[2] }));
  C.forEach(c => out.push({ ...c, guide: true }, { ...c, guide: true }, { ...c, guide: false })); out.push(...shuffle(C).map(c => ({ ...c, guide: false })));
  const ws = pick(L.vocab.filter(v => V_SHORT(v[0])), 5).map(v => ({ word: v[0], de: v[1] }));
  ws.forEach(v => out.push({ ...v, guide: true }, { ...v, guide: false }));
  L.drills.filter(d => d[0] === 'write').slice(0, 2).forEach(d => out.push({ word: d[1], de: d[2], guide: true }));
  return out;
}
// Meisterschaft: Nachziehen hebt bis Stufe 2, aus dem Kopf bis 3; Stufe 4 und 5 gibt es nur an einem neuen Tag.
const today = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
export function wrote(sign, ok, phase = 'kopf') {
  if (ok) S.written++; if (!sign) return; const m = S.signs[sign] || (S.signs[sign] = { n: 0, m: 0 });
  if (!ok) { m.m = Math.max(0, m.m - 1); return; }
  m.n++; const max = phase === 'nachziehen' ? 2 : m.m < 3 || m.t !== today() ? 5 : m.m;
  if (m.m < max) { m.m++; if (m.m >= 3) m.t = today(); }
}
export { known, signDistractors };
