// Lese-Lupe: zerlegt ein niederländisches Wort in Silben und Laute
// und erklärt jede Leseregel mit deutschen Vergleichen.
// Es ist eine Faustregel-Maschine (keine Wörterbuch-Aussprache):
// sie deckt die regelmäßigen Fälle ab, die man zum Lesen braucht.

const VOWEL_TOKENS = ['ieu', 'eeu', 'aai', 'ooi', 'oei', 'aa', 'ee', 'oo', 'uu', 'ie', 'oe', 'eu', 'ui', 'ij', 'ei', 'ou', 'au',
  'a', 'e', 'i', 'o', 'u', 'y', 'é', 'è', 'ë', 'ï', 'ê', 'ö', 'ü'];
const CONS_TOKENS = ['sch', 'ch', 'th', 'qu', 'sj', 'tj'];

// Wörter, bei denen die Faustregel daneben liegt: fertige Zerlegung.
const EXCEPTIONS = {
  museum: 'mu-se-um', cadeau: 'ca-deau', cadeaus: 'ca-deaus', bureau: 'bu-reau', station: 'sta-tion',
  informatie: 'in-for-ma-tie', politie: 'po-li-tie', vakantie: 'va-kan-tie', ideeën: 'i-dee-ën',
  oliebollen: 'o-lie-bol-len', familie: 'fa-mi-lie', paraplu: 'pa-ra-plu', restaurant: 'res-tau-rant',
  chocola: 'cho-co-la', chocolade: 'cho-co-la-de', menu: 'me-nu', computer: 'com-pu-ter', baby: 'ba-by',
  team: 'team', toilet: 'toi-let', douche: 'dou-che', garage: 'ga-ra-ge', lachen: 'la-chen', kerstmis: 'kerst-mis',
  gefeliciteerd: 'ge-fe-li-ci-teerd', alstublieft: 'als-tu-blieft', alsjeblieft: 'als-je-blieft',
  eigenlijk: 'ei-gen-lijk', natuurlijk: 'na-tuur-lijk', moeilijk: 'moei-lijk', echt: 'echt', nicht: 'nicht'
};
const SPECIAL_SOUNDS = {
  cadeau: { 'eau': 'eau = langes o (französisch: „ka-DOO“)' },
  station: { 'tion': 'tion = „sjon“ (wie „Station“ mit sch: „sta-SJON“)' },
  douche: { 'ou': 'ou hier = „u“ (französisch)' },
  restaurant: { 'au': 'au hier = „o“ (französisch: „res-to-RANT“)' }
};
// Fremdwörter mit Betonung nicht auf der ersten Silbe (Silbenindex ab 0)
const STRESS = {
  cadeau: 1, cadeaus: 1, station: 1, informatie: 2, politie: 1, vakantie: 1, familie: 1, museum: 1,
  restaurant: 2, chocola: 2, chocolade: 2, gefeliciteerd: 4, alstublieft: 2, alsjeblieft: 2, natuurlijk: 1,
  oliebollen: 0, paraplu: 2, toilet: 1, garage: 1, menu: 1, computer: 1, misschien: 1, waarom: 1,
  vandaag: 1, tevreden: 1, kapot: 1, hallo: 1, aangenaam: 0, toch: 0, proficiat: 2, sinterklaas: 2,
  nederlands: 0, nederland: 0, gezellig: 1, gezelligheid: 1, eventjes: 0, alleen: 1, allemaal: 0
};
const ONSETS = ['tr', 'pl', 'br', 'kl', 'gr', 'dr', 'fr', 'kr', 'pr', 'bl', 'gl', 'fl', 'vr', 'tw', 'dw', 'kw', 'zw'];
const SCHWA_WORDS = ['de', 'je', 'te', 'me', 'we', 'ze', 'ge', 'het', 'een'];
const PREFIXES = ['be', 'ge', 'ver', 'ont', 'her', 'er', 'te'];

function tokenize(word) {
  const w = word.toLowerCase();
  const out = [];
  let i = 0;
  while (i < w.length) {
    let tok = null, kind = null;
    for (const t of CONS_TOKENS) if (w.startsWith(t, i)) { tok = t; kind = 'c'; break; }
    if (!tok) for (const t of VOWEL_TOKENS) if (w.startsWith(t, i)) { tok = t; kind = 'v'; break; }
    if (!tok) {
      tok = w[i];
      kind = /[a-zäöüéèëïê]/.test(tok) ? 'c' : 'x';
    }
    // "ij" direkt nach einem einzelnen "i" (z. B. "bij") ist schon abgedeckt; "ieu" vor "w" ebenso.
    out.push({ g: tok, kind });
    i += tok.length;
  }
  // Trema trennt Vokale: ë/ï beginnen eine neue Silbe
  return out;
}

// Silben bilden: Vokalgruppen sind Kerne; Konsonanten dazwischen werden verteilt.
function syllabify(tokens) {
  const nuclei = tokens.map((t, i) => t.kind === 'v' ? i : -1).filter(i => i >= 0);
  if (nuclei.length <= 1) return [tokens];
  const cuts = [];
  for (let n = 0; n < nuclei.length - 1; n++) {
    const a = nuclei[n], b = nuclei[n + 1];
    const between = b - a - 1;
    let cut;
    if (between <= 0) cut = b;            // Vokal trifft Vokal (z. B. ë): neue Silbe
    else if (between === 1) cut = a + 1;  // ma-ken
    else {
      const cl = tokens.slice(a + 1, b).map(t => t.g);
      const last2 = cl.slice(-2).join('');
      const last3 = cl.slice(-3).join('');
      if (between >= 4 && ['str', 'spr', 'spl'].includes(last3)) cut = b - 3;
      else if (ONSETS.includes(last2) || (between >= 3 && ['st', 'sp', 'sl', 'sm', 'sn', 'sk'].includes(last2))) cut = b - 2;          // U-trecht, twee-ën-twin-tig
      else if (between === 2) cut = a + 2;              // kat-ten, men-sen
      else cut = b - 1;                                  // kerst-da-gen
    }
    // "sch" und "ch" bleiben zusammen am Silbenanfang
    cuts.push(cut);
  }
  const syl = [];
  let start = 0;
  for (const c of cuts) { syl.push(tokens.slice(start, c)); start = c; }
  syl.push(tokens.slice(start));
  return syl;
}

function syllablesFromException(word) {
  const parts = EXCEPTIONS[word.toLowerCase()];
  if (!parts) return null;
  return parts.split('-').map(p => tokenize(p));
}

const LONG = {
  a: ['langes a', 'wie in „Bahn“'], e: ['langes e', 'wie in „See“, leicht Richtung „ei“'],
  i: ['i', 'wie in „Kino“'], o: ['langes o', 'wie in „Boot“, leicht Richtung „ou“'],
  u: ['langes ü', 'wie in „Tür“'], y: ['i', 'wie in „Kino“']
};
const SHORT = {
  a: ['kurzes a', 'dunkel, wie in „Mann“ (Richtung o)'], e: ['kurzes ä', 'wie in „Bett“'],
  i: ['kurzes i', 'wie in „bitte“'], o: ['kurzes o', 'wie in „Gott“'],
  u: ['kurzes u-ö', 'wie „Hütte“, aber entspannt – kein deutsches u!'], y: ['kurzes i', 'wie in „bitte“']
};
const DIGRAPH = {
  aa: ['langes a', 'wie in „Bahn“'], ee: ['langes e', 'wie in „See“'], oo: ['langes o', 'wie in „Boot“'],
  uu: ['langes ü', 'wie in „Tür“'], ie: ['i', 'wie „Liebe“, aber kurz gesprochen'],
  oe: ['u', 'wie in „gut“ – NIE ö!'], eu: ['langes ö', 'wie in „schön“'],
  ui: ['öü', 'neuer Laut: Mund rund wie „ö“, zu „ü“ gleiten'], ij: ['äi', 'zwischen „ei“ und „äi“ – klingt wie ei'],
  ei: ['äi', 'gleicher Laut wie ij'], ou: ['au', 'wie in „Haus“'], au: ['au', 'wie in „Haus“'],
  ieu: ['iu', '„i“ + „u“ in einem Zug'], eeu: ['eu', 'langes e + „u“: „e-u“'], aai: ['aai', 'langes a + i'],
  ooi: ['oi', 'langes o + i'], oei: ['ui', 'u + i, wie „pfui“'],
  é: ['langes e', 'Akzent nur zur Betonung'], è: ['kurzes ä', 'wie in „Bett“'], ë: ['e', 'Trema: neue Silbe beginnt'],
  ï: ['i', 'Trema: neue Silbe beginnt'], ê: ['ä', 'wie „Bär“'], ü: ['ü', ''], ö: ['ö', '']
};
const KIND = { long: 'lang', short: 'kurz', schwa: 'schwa', diph: 'doppel' };

function vowelInfo(g, sylIdx, syls, word, stressIdx) {
  const syl = syls[sylIdx];
  const isLast = sylIdx === syls.length - 1;
  const text = syl.map(t => t.g).join('');
  const unstressed = sylIdx !== stressIdx;
  // Murmel-e und -lijk/-ig
  if (unstressed) {
    if (g === 'e' && ((isLast && /^[^aeiouy]*e[nlrmst]?s?$/.test(text)) || /^(be|ge|ver|te|de|je|tje|pje)$/.test(text) || /^(en|el|er|em|e|es|et|ten|den|ken|gen|ren|len|nen|pen|ven|zen|wen|men|sen|chen|jes|tjes)$/.test(text) || (sylIdx === 0 && PREFIXES.includes(text)))) {
      return { kind: 'schwa', label: 'Murmel-e (Schwa)', hint: 'unbetont, wie das e in „bitte“' };
    }
    if (g === 'ij' && /^lijk/.test(text)) return { kind: 'schwa', label: 'Murmel-e (Schwa)', hint: '-lijk wird „lək“ gesprochen, NICHT „leik“' };
    if (g === 'i' && /^(ig|igs|ige|igt)$/.test(text)) return { kind: 'schwa', label: 'Murmel-e (Schwa)', hint: '-ig wird „əch“ gesprochen' };
  }
  if (syls.length === 1 && SCHWA_WORDS.includes(word)) {
    if (word === 'een') return { kind: 'schwa', label: 'een = „ən“', hint: 'als Artikel „ein“ unbetont „ən“; als Zahl „één“ = langes e' };
    return { kind: 'schwa', label: 'Murmel-e (Schwa)', hint: 'kleines Funktionswort – unbetont wie „bitte“' };
  }
  if (DIGRAPH[g]) {
    const [label, hint] = DIGRAPH[g];
    const kind = ['aa', 'ee', 'oo', 'uu', 'eu', 'é'].includes(g) ? 'long' : ['ie', 'oe'].includes(g) ? 'long' : ['è', 'ë', 'ï', 'ê', 'ü', 'ö'].includes(g) ? 'short' : 'diph';
    return { kind, label, hint };
  }
  if (LONG[g]) {
    // offene Silbe = endet auf diesen Vokal
    const idx = syl.findIndex(t => t.g === g && t.kind === 'v');
    const after = syl.slice(idx + 1);
    let open = after.length === 0;
    // ch und x wirken wie Doppelkonsonanten: Vokal davor bleibt kurz (la-chen)
    const next = syls[sylIdx + 1];
    if (open && next && next[0] && (next[0].g === 'ch' || next[0].g === 'x')) open = false;
    // Einsilbige Wörter auf Vokal (nu, ja, zo, de, je) sind offen
    if (open) {
      const [label, hint] = LONG[g];
      return { kind: 'long', label, hint: hint + ' – offene Silbe' };
    }
    const [label, hint] = SHORT[g];
    return { kind: 'short', label, hint: hint + ' – geschlossene Silbe' };
  }
  return { kind: 'short', label: g, hint: '' };
}

function consInfo(g, ctx) {
  const { isWordEnd, isWordStart, nextG, prevG, word, sylIdx, syls } = ctx;
  switch (g) {
    case 'g': return { label: 'g = rauer ch-Laut', hint: 'wie „ch“ in „Bach“ – nie wie deutsches g' };
    case 'ch': return { label: 'ch', hint: 'rau wie in „Bach“ – auch nach e und i!' };
    case 'sch':
      if (isWordEnd && prevG === 'i') return { label: '-isch = „ies“', hint: 'am Wortende wird -isch wie „ies“ gesprochen' };
      return { label: 'sch = s + ch', hint: '„s“ und dann rauer ch-Laut – nicht „sch“ wie in „Schule“' };
    case 'v': return { label: 'v = weiches f', hint: 'zwischen f und w, eher f' };
    case 'w': return { label: 'w', hint: 'lockere Lippen, zwischen deutschem w und englischem w' };
    case 'z': return { label: 'z = stimmhaftes s', hint: 'wie „s“ in „Sonne“ – nie „ts“' };
    case 's': return { label: 's', hint: 'scharfes s wie in „Bus“' };
    case 'j': return { label: 'j', hint: 'wie deutsches j („ja“)' };
    case 'r': return { label: 'r', hint: 'gerollt oder im Rachen; am Silbenende oft weich' };
    case 'd': if (isWordEnd || (nextG && !/[aeiouy]/.test(nextG[0]) && sylIdx === syls.length - 1)) return { label: 'd am Ende = t', hint: 'Auslautverhärtung wie im Deutschen („Hund“)' }; return null;
    case 'b': if (isWordEnd) return { label: 'b am Ende = p', hint: 'Auslautverhärtung wie im Deutschen' }; return null;
    case 'n': if (isWordEnd && prevG === 'e' && syls.length > 1) return { label: '-en: n fast stumm', hint: 'im Alltag „-ə“ ohne n' }; return null;
    case 'tj': return { label: 'tj', hint: 'weiches „tsch“ (-tje = „tjə“)' };
    case 'sj': return { label: 'sj = sch', hint: 'wie deutsches „sch“' };
    case 'th': return { label: 'th = t', hint: 'einfach t' };
    case 'qu': return { label: 'qu = kw', hint: '' };
    case 'c': return /^[eiy]/.test(nextG || '') ? { label: 'c = s', hint: 'vor e/i wie s' } : { label: 'c = k', hint: '' };
    default: return null;
  }
}

export function analyzeWord(raw) {
  const word = raw.replace(/[^a-zA-ZäöüéèëïêÄÖÜÉ]/g, '');
  if (!word) return null;
  const lower = word.toLowerCase();
  let syls = syllablesFromException(lower) || syllabify(tokenize(lower));
  // Betonung
  let stressIdx = 0;
  if (lower in STRESS) stressIdx = Math.min(STRESS[lower], syls.length - 1);
  else if (syls.length > 1) {
    const first = syls[0].map(t => t.g).join('');
    if (PREFIXES.includes(first) && !['te'].includes(first) || (first === 'te' && syls.length > 2)) stressIdx = 1;
  }
  // Ende auf -tie (informatie) und -isch
  const result = [];
  const hints = [];
  const seen = new Set();
  syls.forEach((syl, si) => {
    const segs = [];
    syl.forEach((t, ti) => {
      let info = null;
      const flatIndex = syls.slice(0, si).reduce((n, s) => n + s.length, 0) + ti;
      const flat = syls.flat();
      const isWordEnd = flatIndex === flat.length - 1;
      const isWordStart = flatIndex === 0;
      const nextG = flat[flatIndex + 1] && flat[flatIndex + 1].g;
      const prevG = flat[flatIndex - 1] && flat[flatIndex - 1].g;
      if (t.kind === 'v') info = vowelInfo(t.g, si, syls, lower, stressIdx);
      else if (t.kind === 'c') {
        info = consInfo(t.g, { isWordEnd, isWordStart, nextG, prevG, word: lower, sylIdx: si, syls });
        if (info) info.kind = 'cons';
        // -tie = „tsie“
        if (t.g === 't' && si === syls.length - 1 && syl.map(x => x.g).join('') === 'tie' && syls.length > 2) info = { kind: 'cons', label: '-tie = „tsie“', hint: 'informatie → „in-for-MAA-tsie“' };
        // ng: n am Silbenende + g am nächsten Anfang
        if (t.g === 'n' && nextG === 'g') info = { kind: 'cons', label: 'ng', hint: 'wie in „singen“ – das g wird nicht extra gesprochen' };
        if ((t.g === 'd' || t.g === 't') && nextG === 'j') info = { kind: 'cons', label: '-tje/-dje', hint: 'weiches „tsch“: broodje = „BROO-tjə“' };
        if (t.g === 'j' && (prevG === 'd' || prevG === 't')) info = { kind: 'cons', label: '-tje/-dje', hint: 'weiches „tsch“' };
        if (t.g === 'g' && prevG === 'n') info = { kind: 'cons', label: 'ng', hint: 'wie in „singen“' };
      }
      const sp = SPECIAL_SOUNDS[lower];
      if (sp) for (const k in sp) if (syl.map(x => x.g).join('').includes(k) && (t.g === k[0] || k.includes(t.g))) info = { kind: 'diph', label: k, hint: sp[k] };
      segs.push({ g: t.g, kind: info ? info.kind : (t.kind === 'v' ? 'short' : 'plain'), label: info ? info.label : '', hint: info ? info.hint : '' });
      if (info && info.label && !seen.has(t.g + info.label)) { seen.add(t.g + info.label); hints.push({ g: t.g, ...info }); }
    });
    result.push({ text: syl.map(t => t.g).join(''), segs, stressed: si === stressIdx });
  });
  return { word, syllables: result, hints, stressIdx };
}

// Silbenschreibung für die Anzeige: „MA-ken“
export function sylString(a) {
  return a.syllables.map(s => s.stressed && a.syllables.length > 1 ? s.text.toUpperCase() : s.text).join('·');
}

export const KIND_LABEL = KIND;
