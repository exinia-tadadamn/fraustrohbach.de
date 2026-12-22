// Spielmechanik: Punkte, XP, Level, HP, Rüstung, Booster, Freischaltung, Aufgaben-Generator.
import { S, save, lessonState } from './state.js';
import { LEVELS, LESSON, LEVEL } from './content.js';
import { fx, toast, floatText, shuffle, pick, ICON } from './ui.js';
import { gearStats } from './avatar.js';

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
  toast(`${ICON.bolt} <b>BOOSTER${was ? ' verlängert' : ''}!</b> 15 Sekunden doppelte Punkte${manual ? '' : ` – ${S.streak} richtig in Folge`}`, 'boost');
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

const tell = ok => { try { window.dispatchEvent(new CustomEvent('dj-answer', { detail: { ok } })); } catch (_) {} };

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

// Kritischer Treffer gegen Drachen (Waffe)
export function dragonHit() { return Math.random() * 100 < stats().crit ? 2 : 1; }

// Rüstung nicht über die (evtl. gesunkene) Obergrenze
export function clampArmor() { S.armor = Math.min(S.armor, armorCap()); }

// ---- Freischaltung ----
export function levelUnlocked(levelId) {
  const i = LEVELS.findIndex(l => l.id === levelId);
  if (i <= 0) return true;
  const lvl = LEVELS[i];
  if (lvl.workshop) return true;
  if (lvl.bonus) return !!S.bosses['B1'] && (lvl.id === 'B2' || !!S.bosses['B2'] || S.settings.free);
  if (S.settings.free) return true;
  return !!S.bosses[LEVELS[i - 1].id];
}

export function lessonUnlocked(id) {
  const lesson = LESSON[id];
  if (lesson.extra) return true; // Extra-Planeten: immer sofort offen
  if (!levelUnlocked(lesson.level)) return false;
  if (S.settings.free) return true;
  const list = LEVEL[lesson.level].lessons.filter(l => !l.extra);
  const i = list.findIndex(l => l.id === id);
  return i === 0 || lessonState(list[i - 1].id).passed;
}

export function bossReady(levelId) {
  return levelUnlocked(levelId) && LEVEL[levelId].lessons.filter(l => !l.extra).every(l => lessonState(l.id).passed);
}

export function stepsDone(id) {
  const s = lessonState(id);
  return (s.learn ? 1 : 0) + (s.trainDone ? 1 : 0) + (s.questDone ? 1 : 0) + (s.passed ? 1 : 0);
}

export function revealedCount(id) {
  const n = LESSON[id].summary.length;
  const s = lessonState(id);
  if (s.passed) return n;
  return Math.floor(n * stepsDone(id) / 4);
}

// ---- Aufgaben ----
const clean = s => s.replace(/^(de|het|een) /i, '');

export function makeItem(key) {
  const [lid, kind, a, b] = key.split('|');
  const L = LESSON[lid];
  if (!L) return null;
  if (kind === 'd') {
    const d = L.drills[+a];
    if (!d) return null;
    const item = { key, lid, t: d.t, q: d.q, nl: d.nl, de: d.de, why: d.why, oNl: d.oNl || d.t === 'gap' || d.t === 'listen' };
    if (d.o) { item.o = d.o.slice(); item.a = d.o[0]; }
    if (d.t === 'gap') item.q = item.q || 'Welches Wort passt in die Lücke?';
    if (d.t === 'listen') item.q = d.q || 'Was hörst du?';
    if (d.t === 'order') item.q = 'Baue den Satz auf Niederländisch:';
    if (d.t === 'speak') item.q = 'Hör zu und sprich nach:';
    return item;
  }
  const V = L.vocab;
  if (kind === 'vn' || kind === 'vd') {
    const v = V[+a]; if (!v) return null;
    const others = V.filter(x => x !== v);
    if (kind === 'vn') {
      const o = [v[1], ...pick(others.map(x => x[1]).filter(x => x !== v[1]), 2)];
      return { key, lid, t: 'mc', auto: true, q: 'Was bedeutet das?', nl: v[0], o, a: v[1], oNl: false };
    }
    const o = [v[0], ...pick(others.map(x => x[0]).filter(x => x !== v[0]), 2)];
    return { key, lid, t: 'mc', auto: true, q: `Wie sagt man „${v[1]}“?`, o, a: v[0], oNl: true };
  }
  if (kind === 'p') {
    const pair = L.pairs[+a]; if (!pair) return null;
    const target = pair[+b || 0];
    const extra = pick(V.map(x => clean(x[0])).filter(x => !pair.includes(x) && !x.includes(' ')), 1);
    return { key, lid, t: 'listen', auto: true, q: 'Welches Wort hörst du? (Lies genau: lang oder kurz?)', nl: target, o: [target, pair[1 - (+b || 0)], ...extra], a: target, oNl: true };
  }
  return null;
}

function autoKeys(L, n) {
  const keys = [];
  L.vocab.forEach((_, i) => { keys.push(`${L.id}|vn|${i}`); keys.push(`${L.id}|vd|${i}`); });
  (L.pairs || []).forEach((_, i) => keys.push(`${L.id}|p|${i}|${Math.random() < .5 ? 0 : 1}`));
  // Hörübungen bevorzugen – sie trainieren die Leseregeln
  const listenKeys = keys.filter(k => k.includes('|p|'));
  const vocabKeys = keys.filter(k => !k.includes('|p|'));
  const nl = Math.min(listenKeys.length, Math.ceil(n / 2));
  return shuffle([...pick(listenKeys, nl), ...pick(vocabKeys, n - nl)]);
}

export function trainingItems(id) {
  const L = LESSON[id];
  const drills = L.drills.map((_, i) => `${id}|d|${i}`);
  const auto = autoKeys(L, 8);
  const out = drills.slice();
  for (const k of auto) out.splice(Math.floor(Math.random() * (out.length + 1)), 0, k);
  // Sprechübungen ans Ende jeder Hälfte, damit man vorher Wörter gehört hat
  const speak = out.filter(k => L.drills[+k.split('|')[2]] && k.includes('|d|') && L.drills[+k.split('|')[2]].t === 'speak');
  const rest = out.filter(k => !speak.includes(k));
  return [...rest, ...speak].map(makeItem).filter(Boolean);
}

function nonSpeakDrills(L) {
  return L.drills.map((d, i) => d.t !== 'speak' ? `${L.id}|d|${i}` : null).filter(Boolean);
}

export function examItems(id) {
  const L = LESSON[id];
  return shuffle([...pick(nonSpeakDrills(L), 8), ...autoKeys(L, 4)]).map(makeItem).filter(Boolean);
}

export function bossItems(levelId) {
  const lessons = LEVEL[levelId].lessons;
  const keys = lessons.flatMap(L => [...pick(nonSpeakDrills(L), 3), ...autoKeys(L, 1)]);
  return pick(keys, Math.min(keys.length, 15)).map(makeItem).filter(Boolean);
}

export function reviewItems() {
  const keys = Object.keys(S.review).sort((a, b) => (S.review[b].n - S.review[a].n) || (S.review[a].t - S.review[b].t));
  return pick(keys.slice(0, 30), 15).map(makeItem).filter(Boolean);
}

export function flightItems() {
  const open = LEVELS.flatMap(l => l.lessons).filter(L => lessonState(L.id).learn || lessonState(L.id).passed);
  const pool = (open.length ? open : [LEVELS[0].lessons[0]]).flatMap(L => [...nonSpeakDrills(L), ...autoKeys(L, 4)]);
  return pick(pool, 20).map(makeItem).filter(Boolean);
}
