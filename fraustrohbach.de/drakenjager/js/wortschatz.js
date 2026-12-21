// Gesamter Wortschatz: Lektionswörter + Verbliste + Grundwortschatz,
// dazu das Wörterbuch für die Lese-Lupe (inkl. aller Verbformen, Mehrzahl, Verkleinerung …).

import { LESSONS, PHRASES } from './content.js';
import { VERBS, verbFormIndex, conjugate } from './verben.js';
import BASIS from './data/woorden.js';
import LEXIKON from './data/lexikon.js';
import * as G from './game.js';

export const CORE_LEVELS = ['A1.0', 'A1', 'A2', 'B1'];
export const GOAL_B1 = 800;   // Ziel: so viele Wörter bis zum Ende von B1 sicher können

const key = nl => nl.toLowerCase().trim();
const bare = nl => key(nl).replace(/^(de|het|een|zich) /, '');

function build() {
  const map = new Map();
  const add = w => {
    const k = key(w.nl);
    const old = map.get(k);
    if (!old) { map.set(k, { id: k, ...w }); return; }
    if (!old.verb && w.verb) old.verb = w.verb;                 // Verb-Infos ergänzen
    const have = old.de.toLowerCase().split(/\s*[;,]\s*/);
    const extra = w.de.split(/\s*;\s*/).filter(p => !have.includes(p.toLowerCase()) && !old.de.toLowerCase().includes(p.toLowerCase()));
    if (extra.length) old.de += '; ' + extra.join('; ');
  };
  for (const L of LESSONS) for (const [nl, de] of L.vocab) add({ nl, de, level: L.level, lesson: L.id, title: L.title, src: 'lesson' });
  for (const v of VERBS) add({ nl: v.inf, de: v.de, level: v.level, src: 'verb', verb: v, title: 'Verben ' + v.level });
  for (const line of BASIS) {
    const [nl, de, level, theme] = line.split('|');
    add({ nl, de, level, theme, src: 'basis', title: `Grundwortschatz ${level} · ${theme}` });
  }
  return [...map.values()];
}
export const WORDS = build();

export function wordUnlocked(w) {
  if (w.lesson) return G.lessonUnlocked(w.lesson);
  return G.levelUnlocked(w.level);
}

export function countsByLevel() {
  const out = {};
  for (const lv of CORE_LEVELS) {
    const ws = WORDS.filter(w => w.level === lv);
    out[lv] = { total: ws.length, verbs: ws.filter(w => w.verb).length };
  }
  out.toB1 = CORE_LEVELS.reduce((n, lv) => n + out[lv].total, 0);
  return out;
}

// ---------- Lese-Lupe: Übersetzung für (fast) jedes Wort ----------
const DICT = new Map();
const put = (k, de, note = '') => {
  k = k.toLowerCase(); if (!k) return;
  const old = DICT.get(k);
  if (!old) { DICT.set(k, { de, note }); return; }
  const extra = de.split(/\s*;\s*/).filter(p => !old.de.toLowerCase().includes(p.toLowerCase()));
  if (extra.length) old.de += '; ' + extra.join('; ');
  if (!old.note && note) old.note = note;
};
for (const w of WORDS) { put(key(w.nl), w.de); if (!w.nl.includes(' ') || /^(de|het|een) \S+$/.test(key(w.nl))) put(bare(w.nl), w.de); }
for (const c of PHRASES) for (const [nl, de] of c.items) put(nl.replace(/[!?.,]/g, '').trim(), de);
for (const line of LEXIKON) { const [nl, de, note] = line.split('|'); put(nl, de, note || ''); }
const VERBFORMS = verbFormIndex();

// Kandidaten für Grundformen: Mehrzahl, Verkleinerung, gebeugte Adjektive, Steigerung
function candidates(w) {
  const out = [];
  const push = (base, note) => out.push([base, note]);
  const undouble = s => s.replace(/([bcdfgklmnprst])\1$/, '$1');
  const lengthen = s => s.replace(/(^|[^aeiou])([aeou])([bcdfgklmnprstvz])$/, '$1$2$2$3');
  const fix = s => s.replace(/v$/, 'f').replace(/z$/, 's');
  if (/'s$/.test(w)) push(w.slice(0, -2), 'Mehrzahl');
  if (/s$/.test(w)) push(w.slice(0, -1), 'Mehrzahl');
  for (const [suf, note] of [['tjes', 'Verkleinerung (Mz.)'], ['etjes', 'Verkleinerung (Mz.)'], ['pjes', 'Verkleinerung (Mz.)'], ['jes', 'Verkleinerung (Mz.)'], ['tje', 'Verkleinerung'], ['etje', 'Verkleinerung'], ['pje', 'Verkleinerung'], ['je', 'Verkleinerung']]) {
    if (w.endsWith(suf) && w.length > suf.length + 1) { const b = w.slice(0, -suf.length); push(b, note); push(lengthen(b), note); push(undouble(b), note); }
  }
  if (/eren$/.test(w)) push(w.slice(0, -3), 'Mehrzahl');                       // kinderen → kind
  if (/en$/.test(w)) { const b = w.slice(0, -2); push(b, 'Mehrzahl / Form'); push(fix(undouble(b)), 'Mehrzahl / Form'); push(fix(lengthen(b)), 'Mehrzahl / Form'); }
  if (/e$/.test(w)) { const b = w.slice(0, -1); push(b, 'gebeugte Form (-e)'); push(fix(undouble(b)), 'gebeugte Form (-e)'); push(fix(lengthen(b)), 'gebeugte Form (-e)'); }
  for (const [suf, note] of [['ste', 'Superlativ'], ['st', 'Superlativ'], ['ere', 'Komparativ'], ['er', 'Komparativ']]) {
    if (w.endsWith(suf) && w.length > suf.length + 2) { const b = w.slice(0, -suf.length); push(b, note); push(fix(undouble(b)), note); push(fix(lengthen(b)), note); if (b.endsWith('d')) push(b.slice(0, -1), note); }
  }
  return out;
}

export function gloss(raw) {
  const w = raw.toLowerCase().replace(/[’']/g, "'").replace(/^[-']+|[-']+$/g, '');
  if (!w) return null;
  const d = DICT.get(w);
  if (d) return { de: d.de, note: d.note };
  const vf = VERBFORMS.get(w);
  if (vf) return { de: vf.v.de, note: `${vf.label} von „${vf.v.inf}“`, verb: vf.v };
  for (const [b, note] of candidates(w)) {
    const hit = DICT.get(b);
    if (hit) return { de: hit.de, note: `${note} von „${b}“` };
    const vh = VERBFORMS.get(b);
    if (vh) return { de: vh.v.de, note: `Form von „${vh.v.inf}“`, verb: vh.v };
  }
  if (w.includes('-')) { const parts = w.split('-').map(p => gloss(p)).filter(Boolean); if (parts.length) return { de: parts.map(p => p.de).join(' + '), note: 'zusammengesetzt' }; }
  return null;
}

export { conjugate };
