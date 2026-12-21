// Konjugations-Maschine: baut aus den Verb-Angaben alle Formen
// (Präsens, Imperfekt, Perfekt, Zukunft, Imperativ) nach den Regeln aus den Lektionen.

import RAW from './data/verbs.js';

const VOWELS = 'aeiou';
const KOFSCHIP = /(t|k|f|s|ch|p|x)$/;
const REFL = ['me', 'je', 'zich', 'ons', 'jullie', 'zich'];
export const PRONOUNS = ['ik', 'jij', 'hij/zij', 'wij', 'jullie', 'zij'];

function isVowel(c) { return VOWELS.includes(c); }

// Stamm nach Silben-Regel: wonen → woon, zitten → zit, leven → leef, reizen → reis
export function regularStem(inf) {
  let b = /en$/.test(inf) ? inf.slice(0, -2) : inf.replace(/n$/, '');
  const raw = b;
  const L = b.length;
  if (L >= 2 && b[L - 1] === b[L - 2] && !isVowel(b[L - 1])) b = b.slice(0, -1);            // Doppelkonsonant
  else if (L >= 2 && !isVowel(b[L - 1]) && isVowel(b[L - 2]) && !isVowel(b[L - 3] || 'x')) {   // offene Silbe → Vokal verdoppeln
    const v = b[L - 2];
    const before = b.slice(0, L - 2);
    const schwa = v === 'e' && /[aeiou]/.test(before);                                         // luisteren, wandelen: Murmel-e
    if (!schwa && v !== 'i') b = before + v + v + b[L - 1];
  }
  const kof = KOFSCHIP.test(raw);                       // ’t kofschip prüft den Laut VOR v→f / z→s
  if (b.endsWith('v')) b = b.slice(0, -1) + 'f';
  if (b.endsWith('z')) b = b.slice(0, -1) + 's';
  return { stem: b, kof };
}

function addT(stem) { return stem.endsWith('t') ? stem : stem + 't'; }

function parse(line) {
  const [infRaw, de, level, flagStr, exNl, exDe] = line.split('|');
  const f = {};
  for (const part of (flagStr || '').split(';').filter(Boolean)) {
    const [k, v] = part.split('=');
    f[k.trim()] = v === undefined ? true : v.trim();
  }
  let parts = infRaw.split('+');
  const reflexive = parts[0] === 'zich' || !!f.r;
  if (parts[0] === 'zich') parts = parts.slice(1);
  const particle = parts.length > 1 ? parts.slice(0, -1).join(' ') : '';
  const verb = parts[parts.length - 1];
  const inf = (particle && !particle.includes(' ') ? particle : particle ? particle + ' ' : '') + verb;
  const display = (reflexive ? 'zich ' : '') + (particle.includes(' ') ? particle + ' ' + verb : inf);
  return { id: display, inf: display, base: inf, verb, particle, de, level, f, reflexive, ex: exNl ? [exNl, exDe] : null };
}

export function conjugate(v) {
  const { verb, particle, f } = v;
  const reg = regularStem(verb);
  const stem = f.s || reg.stem;
  const kof = f.s ? KOFSCHIP.test(f.s) : reg.kof;
  const [pIk, pJij, pHij] = f.p ? f.p.split(',') : [stem, addT(stem), addT(stem)];
  const pres = [pIk, pJij, pHij, verb, verb, verb];
  let past;
  if (f.i) { const [sg, pl] = f.i.split(','); past = [sg, sg, sg, pl, pl, pl]; }
  else { const e = kof ? 'te' : 'de'; past = [stem + e, stem + e, stem + e, stem + e + 'n', stem + e + 'n', stem + e + 'n']; }
  let pp = f.pp;
  if (!pp) {
    const end = /[td]$/.test(stem) ? '' : (kof ? 't' : 'd');
    pp = (f.n ? '' : 'ge') + stem + end;
    if (particle && !particle.includes(' ')) pp = particle + pp;
  }
  const aux = f.a === 'z' ? 'zijn' : f.a === 'hz' ? 'hebben/zijn' : 'hebben';
  const auxForms = f.a === 'z' ? ['ben', 'bent', 'is', 'zijn', 'zijn', 'zijn'] : ['heb', 'hebt', 'heeft', 'hebben', 'hebben', 'hebben'];
  const zal = ['zal', 'zult', 'zal', 'zullen', 'zullen', 'zullen'];
  const part = particle ? ' ' + particle : '';
  const refl = i => v.reflexive ? ' ' + REFL[i] : '';
  const base = v.base;
  const row = (forms, i) => forms[i] + refl(i) + part;
  return {
    stem, kof, aux, pp,
    present: PRONOUNS.map((p, i) => `${p} ${row(pres, i)}`),
    past: PRONOUNS.map((p, i) => `${p} ${row(past, i)}`),
    perfect: pp === '–' ? null : PRONOUNS.map((p, i) => `${p} ${auxForms[i]}${refl(i)} ${pp}`),
    future: PRONOUNS.map((p, i) => `${p} ${zal[i]}${refl(i)} ${base}`),
    imperative: f.imp === '-' ? null : `${f.imp || pres[0]}${v.reflexive ? ' je' : ''}${part}!`,
    forms: { pres, past, pp },
    inverted: `${pres[0]} jij${v.reflexive ? ' je' : ''}${part}?`
  };
}

export const VERBS = RAW.map(parse).filter(v => v.verb && v.de);
export const VERB = Object.fromEntries(VERBS.map(v => [v.id, v]));

// Alle Formen → Grundform (für die Lese-Lupe)
export function verbFormIndex() {
  const idx = new Map();
  const put = (form, v, label) => { const k = form.toLowerCase(); if (k && k !== '–' && !idx.has(k)) idx.set(k, { v, label }); };
  for (const v of VERBS) {
    const c = conjugate(v);
    put(v.verb, v, 'Infinitiv');
    put(v.base, v, 'Infinitiv');
    c.forms.pres.forEach((x, i) => put(x, v, i === 0 ? 'Präsens (ik)' : i < 3 ? 'Präsens (jij/hij)' : 'Präsens (Mehrzahl)'));
    put(c.forms.past[0], v, 'Imperfekt'); put(c.forms.past[3], v, 'Imperfekt Mehrzahl');
    put(c.pp.split(' ').pop(), v, 'Partizip (Perfekt)');
  }
  return idx;
}

// Aufgaben für den Konjugations-Trainer
export const TENSES = {
  present: 'Präsens',
  past: 'Imperfekt',
  perfect: 'Perfekt',
  future: 'Zukunft (zullen)'
};
export function quizItem(v, tense, person) {
  const c = conjugate(v);
  const full = c[tense][person];
  const answer = full.slice(PRONOUNS[person].length + 1);
  return { pronoun: PRONOUNS[person], answer, full, c };
}
