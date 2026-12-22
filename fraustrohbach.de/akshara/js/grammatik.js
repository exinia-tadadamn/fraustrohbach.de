// Formen-Maschine: Deklination (8 Fälle × 3 Zahlen), Pronomen, Konjugation – und die Umkehrung
// (Form → Grundwort + Bestimmung) für die Wort-Lupe und das freie Lesen.
import { natva, tokens, isV, isC, sandhi } from './sanskrit.js';

export const CASES = [
  ['Nominativ', 'wer? was?', 'Subjekt'], ['Akkusativ', 'wen? wohin?', 'Objekt, Ziel'], ['Instrumental', 'womit? mit wem? von wem?', 'Mittel, Begleitung'],
  ['Dativ', 'wem? wofür?', 'Zweck – der Mantra-Fall'], ['Ablativ', 'woher? wovon?', 'Ursprung, Grund'], ['Genitiv', 'wessen?', 'Besitz'],
  ['Lokativ', 'wo? wann? worin?', 'Ort, Zeit'], ['Vokativ', 'o …!', 'Anrede']];
export const NUMS = ['Singular', 'Dual', 'Plural'];

// Endungen: [Sg, Du, Pl] je Fall. Der Stamm wird vorher um den Stammvokal gekürzt.
const E = {
  am: 'aḥ au āḥ|am au ān|ena ābhyām aiḥ|āya ābhyām ebhyaḥ|āt ābhyām ebhyaḥ|asya ayoḥ ānām|e ayoḥ eṣu|a au āḥ',
  an: 'am e āni|am e āni|ena ābhyām aiḥ|āya ābhyām ebhyaḥ|āt ābhyām ebhyaḥ|asya ayoḥ ānām|e ayoḥ eṣu|a e āni',
  āf: 'ā e āḥ|ām e āḥ|ayā ābhyām ābhiḥ|āyai ābhyām ābhyaḥ|āyāḥ ābhyām ābhyaḥ|āyāḥ ayoḥ ānām|āyām ayoḥ āsu|e e āḥ',
  im: 'iḥ ī ayaḥ|im ī īn|inā ibhyām ibhiḥ|aye ibhyām ibhyaḥ|eḥ ibhyām ibhyaḥ|eḥ yoḥ īnām|au yoḥ iṣu|e ī ayaḥ',
  if: 'iḥ ī ayaḥ|im ī īḥ|yā ibhyām ibhiḥ|aye ibhyām ibhyaḥ|eḥ ibhyām ibhyaḥ|eḥ yoḥ īnām|au yoḥ iṣu|e ī ayaḥ',
  īf: 'ī yau yaḥ|īm yau īḥ|yā ībhyām ībhiḥ|yai ībhyām ībhyaḥ|yāḥ ībhyām ībhyaḥ|yāḥ yoḥ īnām|yām yoḥ īṣu|i yau yaḥ',
  um: 'uḥ ū avaḥ|um ū ūn|unā ubhyām ubhiḥ|ave ubhyām ubhyaḥ|oḥ ubhyām ubhyaḥ|oḥ voḥ ūnām|au voḥ uṣu|o ū avaḥ',
  uf: 'uḥ ū avaḥ|um ū ūḥ|vā ubhyām ubhiḥ|ave ubhyām ubhyaḥ|oḥ ubhyām ubhyaḥ|oḥ voḥ ūnām|au voḥ uṣu|o ū avaḥ',
  un: 'u unī ūni|u unī ūni|unā ubhyām ubhiḥ|une ubhyām ubhyaḥ|unaḥ ubhyām ubhyaḥ|unaḥ unoḥ ūnām|uni unoḥ uṣu|o unī ūni',
  ṛm: 'ā arau araḥ|aram arau ṝn|rā ṛbhyām ṛbhiḥ|re ṛbhyām ṛbhyaḥ|uḥ ṛbhyām ṛbhyaḥ|uḥ roḥ ṝṇām|ari roḥ ṛṣu|aḥ arau araḥ',
  ṛf: 'ā arau araḥ|aram arau ṝḥ|rā ṛbhyām ṛbhiḥ|re ṛbhyām ṛbhyaḥ|uḥ ṛbhyām ṛbhyaḥ|uḥ roḥ ṝṇām|ari roḥ ṛṣu|aḥ arau araḥ',
  anm: 'ā ānau ānaḥ|ānam ānau anaḥ|anā abhyām abhiḥ|ane abhyām abhyaḥ|anaḥ abhyām abhyaḥ|anaḥ anoḥ anām|ani anoḥ asu|an ānau ānaḥ',
  ann: 'a anī āni|a anī āni|anā abhyām abhiḥ|ane abhyām abhyaḥ|anaḥ abhyām abhyaḥ|anaḥ anoḥ anām|ani anoḥ asu|an anī āni',
  asn: 'aḥ asī āṃsi|aḥ asī āṃsi|asā obhyām obhiḥ|ase obhyām obhyaḥ|asaḥ obhyām obhyaḥ|asaḥ asoḥ asām|asi asoḥ aḥsu|aḥ asī āṃsi',
  inm: 'ī inau inaḥ|inam inau inaḥ|inā ibhyām ibhiḥ|ine ibhyām ibhyaḥ|inaḥ ibhyām ibhyaḥ|inaḥ inoḥ inām|ini inoḥ iṣu|in inau inaḥ',
  vatm: 'vān vantau vantaḥ|vantam vantau vataḥ|vatā vadbhyām vadbhiḥ|vate vadbhyām vadbhyaḥ|vataḥ vadbhyām vadbhyaḥ|vataḥ vatoḥ vatām|vati vatoḥ vatsu|van vantau vantaḥ'
};
const CUT = { am: 1, an: 1, āf: 1, im: 1, if: 1, īf: 1, um: 1, uf: 1, un: 1, ṛm: 1, ṛf: 1, anm: 2, ann: 2, asn: 2, inm: 2, vatm: 3 };
export const TYPE_NAME = { am: 'a-Stamm, maskulin', an: 'a-Stamm, neutrum', āf: 'ā-Stamm, feminin', im: 'i-Stamm, maskulin', if: 'i-Stamm, feminin', īf: 'ī-Stamm, feminin', um: 'u-Stamm, maskulin', uf: 'u-Stamm, feminin', un: 'u-Stamm, neutrum', ṛm: 'ṛ-Stamm, maskulin', ṛf: 'ṛ-Stamm, feminin', anm: 'an-Stamm, maskulin', ann: 'an-Stamm, neutrum', asn: 'as-Stamm, neutrum', inm: 'in-Stamm, maskulin', vatm: 'vat-Stamm, maskulin' };

// rājan: rājñ- in den schwachen Fällen
function syncope(stem) { return stem === 'rājan'; }

export function decline(stem, type) {
  if (!E[type]) return null;
  const base = stem.normalize('NFC').slice(0, -CUT[type]);
  return E[type].split('|').map((row, c) => row.split(' ').map(e => {
    let f = base + e;
    if (syncope(stem) && /^an[aāeio]/.test(e) && !(c === 6 && e === 'ani')) f = base + 'ñ' + e.slice(2);
    return natva(f);
  }));
}

// ---------- Pronomen (Tabellen) ----------
const T = s => s.split('|').map(r => r.split(' '));
export const PRON = {
  aham: { de: 'ich / wir', tab: T('aham āvām vayam|mām āvām asmān|mayā āvābhyām asmābhiḥ|mahyam āvābhyām asmabhyam|mat āvābhyām asmat|mama āvayoḥ asmākam|mayi āvayoḥ asmāsu') },
  tvam: { de: 'du / ihr', tab: T('tvam yuvām yūyam|tvām yuvām yuṣmān|tvayā yuvābhyām yuṣmābhiḥ|tubhyam yuvābhyām yuṣmabhyam|tvat yuvābhyām yuṣmat|tava yuvayoḥ yuṣmākam|tvayi yuvayoḥ yuṣmāsu') },
  saḥ: { de: 'er, jener', tab: T('saḥ tau te|tam tau tān|tena tābhyām taiḥ|tasmai tābhyām tebhyaḥ|tasmāt tābhyām tebhyaḥ|tasya tayoḥ teṣām|tasmin tayoḥ teṣu') },
  tat: { de: 'es, jenes', tab: T('tat te tāni|tat te tāni|tena tābhyām taiḥ|tasmai tābhyām tebhyaḥ|tasmāt tābhyām tebhyaḥ|tasya tayoḥ teṣām|tasmin tayoḥ teṣu') },
  sā: { de: 'sie, jene', tab: T('sā te tāḥ|tām te tāḥ|tayā tābhyām tābhiḥ|tasyai tābhyām tābhyaḥ|tasyāḥ tābhyām tābhyaḥ|tasyāḥ tayoḥ tāsām|tasyām tayoḥ tāsu') }
};

// ---------- Verben ----------
// Verb: { root, de, cls, pres: Präsensstamm (thematisch, endet auf a), mid: Medium?, fut, pp }
const PA = { pres: 'āmi āvaḥ āmaḥ|asi athaḥ atha|ati ataḥ anti', impf: 'am āva āma|aḥ atam ata|at atām an', imp: 'āni āva āma|a atam ata|atu atām antu', opt: 'eyam eva ema|eḥ etam eta|et etām eyuḥ' };
const MA = { pres: 'e āvahe āmahe|ase ethe adhve|ate ete ante', impf: 'e āvahi āmahi|athāḥ ethām adhvam|ata etām anta', imp: 'ai āvahai āmahai|asva ethām adhvam|atām etām antām', opt: 'eya evahi emahi|ethāḥ eyāthām edhvam|eta eyātām eran' };
export const TENSES = { pres: 'Präsens', impf: 'Imperfekt (Vergangenheit)', imp: 'Imperativ', opt: 'Optativ (möge/sollte)', fut: 'Futur' };
export const PERSONS = ['1. Person (ich, wir)', '2. Person (du, ihr)', '3. Person (er/sie/es, sie)'];
const IRR = {
  as: { pres: T('asmi svaḥ smaḥ|asi sthaḥ stha|asti staḥ santi'), impf: T('āsam āsva āsma|āsīḥ āstam āsta|āsīt āstām āsan'), imp: T('asāni asāva asāma|edhi stam sta|astu stām santu'), opt: T('syām syāva syāma|syāḥ syātam syāta|syāt syātām syuḥ') },
  kṛ: { pres: T('karomi kurvaḥ kurmaḥ|karoṣi kuruthaḥ kurutha|karoti kurutaḥ kurvanti'), impf: T('akaravam akurva akurma|akaroḥ akurutam akuruta|akarot akurutām akurvan'), imp: T('karavāṇi karavāva karavāma|kuru kurutam kuruta|karotu kurutām kurvantu'), opt: T('kuryām kuryāva kuryāma|kuryāḥ kuryātam kuryāta|kuryāt kuryātām kuryuḥ'), futStem: 'kariṣya' },
  brū: { pres: T('bravīmi brūvaḥ brūmaḥ|bravīṣi brūthaḥ brūtha|bravīti brūtaḥ bruvanti'), futStem: 'vakṣya' },
  jñā: { pres: T('jānāmi jānīvaḥ jānīmaḥ|jānāsi jānīthaḥ jānītha|jānāti jānītaḥ jānanti'), futStem: 'jñāsya' },
  śru: { pres: T('śṛṇomi śṛṇuvaḥ śṛṇumaḥ|śṛṇoṣi śṛṇuthaḥ śṛṇutha|śṛṇoti śṛṇutaḥ śṛṇvanti'), imp: T('śṛṇavāni śṛṇavāva śṛṇavāma|śṛṇu śṛṇutam śṛṇuta|śṛṇotu śṛṇutām śṛṇvantu'), futStem: 'śroṣya' },
  dhyā: null
};
const applyE = (stem, table) => T(table).map(r => r.map(e => natva(stem.slice(0, -1) + e)));
export function augment(stem) {
  const pre = stem.match(/^(ā|pra|vi|ava|upa|ud|saṃ|ni|anu)\+/);
  const v = { a: 'ā', ā: 'ā', i: 'ai', ī: 'ai', u: 'au', ū: 'au', ṛ: 'ār', e: 'ai', o: 'au' };
  let s = pre ? stem.slice(pre[0].length) : stem;
  s = s[0] in v ? v[s[0]] + s.slice(1) : 'a' + s;
  return pre ? joinPre(pre[1], s) : s;
}
const joinPre = (p, s) => p === 'saṃ' && isV(s[0]) ? 'sam' + s : sandhi(p, s).out.replace(' ', '');
export const plain = stem => { const m = stem.match(/^([^+]+)\+(.*)$/); return m ? joinPre(m[1], m[2]) : stem; };

export function conjugate(v) {
  const out = {}, irr = IRR[v.root];
  if (irr) { for (const k of ['pres', 'impf', 'imp', 'opt']) if (irr[k]) out[k] = irr[k]; if (irr.futStem) out.fut = applyE(irr.futStem, PA.pres); return out; }
  const tab = v.mid ? MA : PA, st = plain(v.pres);
  out.pres = applyE(st, tab.pres);
  out.impf = applyE(augment(v.pres), tab.impf);
  out.imp = applyE(st, tab.imp);
  out.opt = applyE(st, tab.opt);
  if (v.fut) out.fut = applyE(plain(v.fut), tab.pres);
  return out;
}

// ---------- Umkehr-Verzeichnis: Form → Bestimmungen ----------
export function buildIndex(nouns, verbs, fixed) {
  const ix = new Map();
  const add = (f, e) => { const l = ix.get(f); if (!l) ix.set(f, [e]); else if (!l.some(x => x.lemma === e.lemma && x.info === e.info)) l.push(e); };
  for (const n of nouns) {
    const t = decline(n.stem, n.type); if (!t) continue;
    t.forEach((row, c) => row.forEach((f, k) => add(f, { lemma: n.stem, de: n.de, info: `${CASES[c][0]} ${NUMS[k]}`, kind: 'n', src: n, c, k })));
  }
  for (const [p, o] of Object.entries(PRON)) o.tab.forEach((row, c) => row.forEach((f, k) => add(f, { lemma: p, de: o.de, info: `${CASES[c][0]} ${NUMS[k]}`, kind: 'p' })));
  for (const v of verbs) {
    const t = conjugate(v);
    for (const [ten, rows] of Object.entries(t)) rows.forEach((row, p) => row.forEach((f, k) => add(f, { lemma: v.root, de: v.de, info: `${TENSES[ten]}, ${p + 1}. Person ${NUMS[k]}`, kind: 'v', src: v })));
  }
  for (const [f, de, info] of fixed) add(f, { lemma: f, de, info: info || '', kind: 'x' });
  return ix;
}

// Mögliche Grundformen einer im Text (nach Sandhi) stehenden Form
export function unsandhi(w) {
  const c = [w], p = (s, r) => c.push(s + r);
  if (/^'/.test(w)) c.push('a' + w.slice(1));
  if (/^ch/.test(w)) c.push('ś' + w.slice(2));
  const b = w.replace(/^'/, 'a');
  if (/o$/.test(b)) p(b.slice(0, -1), 'aḥ');
  if (/ṃ$/.test(b)) p(b.slice(0, -1), 'm');
  if (/[śṣs]$/.test(b)) p(b.slice(0, -1), 'ḥ');
  if (/r$/.test(b)) p(b.slice(0, -1), 'ḥ');
  if (/a$/.test(b)) { p(b, 'ḥ'); p(b.slice(0, -1), 'e'); }
  if (/ā$/.test(b)) { p(b, 'ḥ'); p(b.slice(0, -1), 'ai'); }
  if (/[dcjln]$/.test(b)) p(b.slice(0, -1), 't');
  if (/ddh$/.test(b)) p(b.slice(0, -3), 't');
  if (/[gṅ]$/.test(b)) p(b.slice(0, -1), 'k');
  if (/y$/.test(b)) { p(b.slice(0, -1), 'i'); p(b.slice(0, -1), 'ī'); }
  if (/āv$/.test(b)) p(b.slice(0, -2), 'au');
  if (/v$/.test(b)) p(b.slice(0, -1), 'u');
  if (/[ñ]$/.test(b)) { p(b.slice(0, -1), 'n'); p(b.slice(0, -1), 't'); }
  if (/nn$/.test(b)) p(b.slice(0, -1), '');
  if (/ī$|ū$/.test(b)) p(b, 'ḥ');
  return [...new Set(c)];
}

export function lookup(ix, w) {
  for (const f of unsandhi(w)) if (ix.has(f)) return { form: f, hits: ix.get(f) };
  return null;
}

// Zerlegt Zusammengeschriebenes: Komposita und Sandhi-Verbindungen (tatraiva = tatra + eva)
const OPEN = { ā: [['a', 'a'], ['a', 'ā'], ['ā', 'a'], ['ā', 'ā']], ī: [['i', 'i'], ['i', 'ī'], ['ī', 'i']], ū: [['u', 'u']], e: [['a', 'i'], ['a', 'ī'], ['ā', 'i'], ['ā', 'ī'], ['e', 'a']], o: [['a', 'u'], ['a', 'ū'], ['ā', 'u'], ['aḥ', 'a']], ai: [['a', 'e'], ['ā', 'e'], ['a', 'ai']], au: [['a', 'o'], ['a', 'au']], y: [['i', ''], ['ī', '']], v: [['u', '']] };
export function split(ix, stems, w, depth = 3) {
  const t = tokens(w).filter(x => typeof x !== 'object');
  if (t.length < 4 || depth < 0) return null;
  const known = s => stems.get(s) || (() => { const r = lookup(ix, s); return r ? { form: r.form, hits: r.hits } : null; })();
  let best = null;
  const consider = (a, bw) => {
    if (a.length < 2 || bw.length < 2) return;
    const A = known(a); if (!A) return;
    const B = lookup(ix, bw) || (depth > 0 ? split(ix, stems, bw, depth - 1) : null);
    if (!B) return;
    const parts = [{ ...A, form: a }, ...(Array.isArray(B) ? B : [{ ...B }])];
    if (!best || parts.length < best.length || (parts.length === best.length && a.length > best[0].form.length)) best = parts;
  };
  for (let i = 1; i < t.length; i++) {
    const L = t.slice(0, i).join(''), R = t.slice(i).join('');
    consider(L, R);
    if (OPEN[t[i]]) for (const [x, y] of OPEN[t[i]]) consider(L + x, y + t.slice(i + 1).join(''));
  }
  return best;
}
