// Sanskrit-Kern: Umschrift (IAST) ⇄ Devanāgarī, Silben, Metrik, Betonung, Lautschrift, Sandhi.
// Alle Inhalte der App stehen in IAST; Devanāgarī wird daraus erzeugt – so gibt es nur eine Quelle.

export const VOWELS = ['a', 'ā', 'i', 'ī', 'u', 'ū', 'ṛ', 'ṝ', 'ḷ', 'e', 'ai', 'o', 'au'];
const V_IND = { a: 'अ', ā: 'आ', i: 'इ', ī: 'ई', u: 'उ', ū: 'ऊ', ṛ: 'ऋ', ṝ: 'ॠ', ḷ: 'ऌ', e: 'ए', ai: 'ऐ', o: 'ओ', au: 'औ' };
const V_SIGN = { a: '', ā: 'ा', i: 'ि', ī: 'ी', u: 'ु', ū: 'ू', ṛ: 'ृ', ṝ: 'ॄ', ḷ: 'ॢ', e: 'े', ai: 'ै', o: 'ो', au: 'ौ' };
export const CONS = { k: 'क', kh: 'ख', g: 'ग', gh: 'घ', ṅ: 'ङ', c: 'च', ch: 'छ', j: 'ज', jh: 'झ', ñ: 'ञ', ṭ: 'ट', ṭh: 'ठ', ḍ: 'ड', ḍh: 'ढ', ṇ: 'ण', t: 'त', th: 'थ', d: 'द', dh: 'ध', n: 'न', p: 'प', ph: 'फ', b: 'ब', bh: 'भ', m: 'म', y: 'य', r: 'र', l: 'ल', ḻ: 'ळ', v: 'व', ś: 'श', ṣ: 'ष', s: 'स', h: 'ह' };
const OTHER = { ṃ: 'ं', ḥ: 'ः', m̐: 'ँ', "'": 'ऽ' };
const DIG = '०१२३४५६७८९';
const LONG = new Set(['ā', 'ī', 'ū', 'ṝ', 'e', 'ai', 'o', 'au']);
export const isV = t => t in V_IND;
export const isC = t => t in CONS;
export const isLong = v => LONG.has(v);

// Bequeme Tastatur-Eingabe → IAST (Harvard-Kyoto-Großbuchstaben, Doppelvokale, sh)
export function normalize(s) {
  s = String(s ?? '').normalize('NFC');
  if (/[\u0900-\u097F]/.test(s)) s = toIast(s);
  return s.replace(/[’‘`´]/g, "'").replace(/ṁ/g, 'ṃ').replace(/r̥/g, 'ṛ').replace(/aa|A/g, 'ā').replace(/ii|I/g, 'ī').replace(/uu|U/g, 'ū')
    .replace(/RR/g, 'ṝ').replace(/R/g, 'ṛ').replace(/sh|z/g, 'ś').replace(/T/g, 'ṭ').replace(/D/g, 'ḍ').replace(/N/g, 'ṇ').replace(/S/g, 'ṣ')
    .replace(/M/g, 'ṃ').replace(/H/g, 'ḥ').replace(/G/g, 'ṅ').replace(/J/g, 'ñ').toLowerCase();
}

const TOK = /m̐|ai|au|[kgcjṭḍtdpb]h|[aāiīuūṛṝḷeokgṅcjñṭḍṇtdnpbmyrlḻvśṣshṃḥ']/gu;
// Laute eines Wortes/Satzes; alles andere bleibt als {x:…}
export function tokens(s) {
  const out = []; let last = 0;
  s = String(s).normalize('NFC');
  for (const m of s.matchAll(TOK)) {
    if (m.index > last) out.push({ x: s.slice(last, m.index) });
    out.push(m[0]); last = m.index + m[0].length;
  }
  if (last < s.length) out.push({ x: s.slice(last) });
  return out;
}

export function toDeva(s, { om = true } = {}) {
  s = String(s ?? '').normalize('NFC');
  if (om) s = s.replace(/(^|[\s,.;:!?|("„-])o[ṃm](?=$|[\s,.;:!?|)"“-])/g, '$1ॐ');
  let out = '', pend = false;
  for (const t of tokens(s)) {
    if (typeof t === 'object') { if (pend) out += '्'; pend = false; out += t.x.replace(/\|\|/g, '॥').replace(/\|/g, '।').replace(/\d/g, d => DIG[d]).replace(/-/g, '-'); }
    else if (isC(t)) { if (pend) out += '्'; out += CONS[t]; pend = true; }
    else if (isV(t)) { out += pend ? V_SIGN[t] : V_IND[t]; pend = false; }
    else { if (pend) out += '्'; pend = false; out += OTHER[t]; }
  }
  return pend ? out + '्' : out;
}

const R_C = Object.fromEntries(Object.entries(CONS).map(([k, v]) => [v, k]));
const R_V = Object.fromEntries(Object.entries(V_IND).map(([k, v]) => [v, k]));
const R_S = Object.fromEntries(Object.entries(V_SIGN).filter(([, v]) => v).map(([k, v]) => [v, k]));
const R_O = { 'ं': 'ṃ', 'ः': 'ḥ', 'ँ': 'm̐', 'ऽ': "'", 'ॐ': 'oṃ', '।': '|', '॥': '||', 'ᳵ': 'ḥ', 'ᳶ': 'ḥ' };
export function toIast(s) {
  let out = ''; s = String(s).normalize('NFC').replace(/[\u200c\u200d\u0951\u0952\u1cda]/g, '');
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (R_C[c]) {
      const n = s[i + 1];
      out += R_C[c];
      if (n === '्') i++; else if (R_S[n]) { out += R_S[n]; i++; } else out += 'a';
    } else out += R_V[c] ?? R_S[c] ?? R_O[c] ?? (DIG.includes(c) ? DIG.indexOf(c) : c);
  }
  return out;
}

// ---------- Schrift-Einheiten (Akṣaras): Konsonanten(gruppe) + Vokal + ṃ/ḥ ----------
export function aksharas(word) {
  const out = []; let cur = '';
  for (const t of tokens(word)) {
    if (typeof t === 'object') { if (cur) out.push(cur); cur = ''; continue; }
    if (isC(t)) { if (/[aāiīuūṛṝḷeoṃḥ'̐]$/u.test(cur)) { out.push(cur); cur = ''; } cur += t; }
    else if (isV(t)) { if (/[aāiīuūṛṝḷeoṃḥ'̐]$/u.test(cur)) { out.push(cur); cur = ''; } cur += t; }
    else if (t === "'") { if (cur) out.push(cur); cur = "'"; }
    else cur += t;
  }
  if (cur) out.push(cur);
  // ein Rest nur aus Konsonanten (Virāma am Wortende) bleibt eigene Einheit
  return out;
}

// ---------- Sprechsilben + Gewicht (laghu = leicht, guru = schwer) ----------
// Wortgrenzen zählen in Versen nicht: deshalb darf eine ganze Zeile übergeben werden.
export function syllables(text) {
  const ts = tokens(text).filter(t => typeof t !== 'object' && t !== "'");
  const syl = []; let on = [];
  for (let i = 0; i < ts.length; i++) {
    const t = ts[i];
    if (isV(t)) { syl.push({ on, v: t, coda: [] }); on = []; }
    else if (isC(t)) on.push(t);
    else if (syl.length) syl[syl.length - 1].coda.push(t);
  }
  syl.forEach((s, i) => {
    const next = syl[i + 1], cluster = next ? next.on : on;
    // erster Konsonant einer Gruppe schließt die vorige Silbe
    if (next && cluster.length > 1) { s.coda.push(cluster[0]); next.on = cluster.slice(1); }
    else if (!next && on.length) s.coda.push(...on);
    s.heavy = isLong(s.v) || s.coda.length > 0;
    s.text = null;
  });
  syl.forEach(s => { s.text = s.on.join('') + s.v + s.coda.join(''); });
  return syl;
}
export const weights = text => syllables(text).map(s => s.heavy ? 'G' : 'L').join('');

// Klassische Betonung: vorletzte Silbe, wenn schwer; sonst drittletzte, wenn schwer; sonst viertletzte
export function stressIndex(syl) {
  const n = syl.length;
  if (n < 3) return 0;
  if (syl[n - 2].heavy) return n - 2;
  if (n === 3 || syl[n - 3].heavy) return n - 3;
  return n - 4;
}

// Metrum einer Zeile bestimmen
export function metre(line) {
  const w = weights(line), n = w.length;
  const name = n === 8 ? 'Anuṣṭubh-Viertel (8 Silben – der Śloka)' : n === 16 ? 'Śloka-Halbvers (2 × 8 Silben)' : n === 32 ? 'ganzer Śloka (4 × 8 Silben)'
    : n === 11 ? (/^GGLGGLLGLG.$/.test(w) ? 'Indravajrā (11 Silben)' : /^LGLGGLLGLG.$/.test(w) ? 'Upendravajrā (11 Silben)' : 'Triṣṭubh-Familie (11 Silben)')
    : n === 12 ? 'Jagatī-Familie (12 Silben)' : n === 24 ? 'Gāyatrī-Umfang (3 × 8 Silben)' : n === 14 && /^GGLGLLLGLLGLG.$/.test(w) ? 'Vasantatilakā (14 Silben)'
    : n === 17 && /^GGGGLLLLLGGLGGLG.$/.test(w) ? 'Mandākrāntā (17 Silben)' : '';
  return { w, n, name };
}

// ---------- Lautschrift für deutsche Ohren ----------
const DE_C = { k: 'k', kh: 'k·h', g: 'g', gh: 'g·h', ṅ: 'ng', c: 'tsch', ch: 'tsch·h', j: 'dsch', jh: 'dsch·h', ñ: 'nj', ṭ: 'ṭ', ṭh: 'ṭ·h', ḍ: 'ḍ', ḍh: 'ḍ·h', ṇ: 'ṇ', t: 't', th: 't·h', d: 'd', dh: 'd·h', n: 'n', p: 'p', ph: 'p·h', b: 'b', bh: 'b·h', m: 'm', y: 'j', r: 'r', l: 'l', ḻ: 'ḷ', v: 'w', ś: 'sch', ṣ: 'ṣch', s: 'ß', h: 'h' };
const DE_V = { a: 'a', ā: 'aa', i: 'i', ī: 'ii', u: 'u', ū: 'uu', ṛ: 'ri', ṝ: 'rii', ḷ: 'li', e: 'ee', ai: 'ai', o: 'oo', au: 'au' };
export function lautschrift(word) {
  const syl = syllables(word); if (!syl.length) return '';
  const st = stressIndex(syl);
  return syl.map((s, i) => {
    let t = s.on.map(c => DE_C[c]).join('') + DE_V[s.v];
    for (const c of s.coda) t += c === 'ḥ' ? (i === syl.length - 1 ? 'h' + DE_V[s.v].slice(-1) : 'h') : c === 'ṃ' || c === 'm̐' ? 'm' : DE_C[c];
    return i === st && syl.length > 1 ? t.replace(/ß/g, "SS").toUpperCase() : t;
  }).join('-');
}

// ---------- IPA für den Aufnahme-Generator (Symbole der Hindi-Stimme von Piper/espeak) ----------
const IPA_C = { k: 'k', kh: 'kʰ', g: 'ɡ', gh: 'ɡʰ', ṅ: 'ŋ', c: 'c', ch: 'cʰ', j: 'ɟ', jh: 'ɟʰ', ñ: 'ɲ', ṭ: 'ʈ', ṭh: 'ʈʰ', ḍ: 'ɖ', ḍh: 'ɖʰ', ṇ: 'ɳ', t: 't', th: 'tʰ', d: 'd', dh: 'dʰ', n: 'n', p: 'p', ph: 'pʰ', b: 'b', bh: 'bʰ', m: 'm', y: 'j', r: 'ɾ', l: 'l', ḻ: 'ɭ', v: 'ʋ', ś: 'ʃ', ṣ: 'ʂ', s: 's', h: 'h' };
const IPA_V = { a: 'ə', ā: 'aː', i: 'ɪ', ī: 'iː', u: 'ʊ', ū: 'uː', ṛ: 'ɾɪ', ṝ: 'ɾiː', ḷ: 'lɾɪ', e: 'eː', ai: 'əɪ', o: 'oː', au: 'əʊ' };
const NASAL = t => /^[kg]/.test(t) ? 'ŋ' : /^[cj]/.test(t) ? 'ɲ' : /^[ṭḍ]/.test(t) ? 'ɳ' : /^[td]/.test(t) ? 'n' : 'm';
export function ipa(text) {
  const words = String(text).replace(/\|+/g, ',').replace(/-/g, '').split(/\s+/).filter(Boolean);
  return words.map((w, wi) => {
    const syl = syllables(w), st = stressIndex(syl), last = wi === words.length - 1 || /[,.;:!?]$/.test(w);
    const pause = /[,;:]$/.test(w) ? ',' : /[.!?]$/.test(w) ? '.' : '';
    const nextTok = tokens(words[wi + 1] || '')[0] || '';
    return syl.map((s, i) => {
      let v = IPA_V[s.v]; const stressed = i === st;
      if (stressed && s.v === 'a') v = 'ʌ';
      let t = s.on.map(c => IPA_C[c]).join('') + (stressed ? 'ˈ' : '') + v;
      for (const c of s.coda) {
        if (c === 'ḥ') t += 'h' + (last && i === syl.length - 1 ? ({ ā: 'a', e: 'e', o: 'o', ai: 'ɪ', ī: 'ɪ', ū: 'ʊ', au: 'ʊ' }[s.v] || IPA_V[s.v].slice(-1)) : '');
        else if (c === 'ṃ' || c === 'm̐') { const nx = syl[i + 1] ? syl[i + 1].on[0] || '' : nextTok; t += nx && typeof nx === 'string' && isC(nx) ? NASAL(nx) : 'm'; }
        else t += IPA_C[c];
      }
      return t;
    }).join('') + pause;
  }).join(' ');
}

// ---------- Sandhi: zwei Wörter verbinden ----------
const GUNA = { i: 'e', ī: 'e', u: 'o', ū: 'o', ṛ: 'ar', ṝ: 'ar' };
const VRDDHI = { e: 'ai', ai: 'ai', o: 'au', au: 'au' };
const SHORT = v => ({ ā: 'a', ī: 'i', ū: 'u', ṝ: 'ṛ' }[v] || v);
const LEN = { a: 'ā', i: 'ī', u: 'ū', ṛ: 'ṝ' };
const SEMI = { i: 'y', u: 'v', ṛ: 'r' };
const VOICE = { k: 'g', c: 'j', ṭ: 'ḍ', t: 'd', p: 'b' };
const NASV = { k: 'ṅ', ṭ: 'ṇ', t: 'n', p: 'm' };
const voicedC = t => /^(g|gh|ṅ|j|jh|ñ|ḍ|ḍh|ṇ|d|dh|n|b|bh|m|y|r|l|v|h)$/.test(t);
const nasalC = t => /^[ṅñṇnm]$/.test(t);
const strs = s => tokens(s).filter(t => typeof t !== 'object');

// Liefert { out, rule }: out = verbundene Schreibung (mit Leerzeichen, wo im Druck eines steht)
export function sandhi(a, b) {
  const A = strs(a), B = strs(b);
  if (!A.length || !B.length) return { out: (a + ' ' + b).trim(), rule: '' };
  const l = A[A.length - 1], f = B[0], stem = A.slice(0, -1).join(''), rest = B.slice(1).join(''), B0 = B.join('');
  const keep = { out: a + ' ' + b, rule: 'Hier ändert sich nichts.' };
  if (isV(l) && isV(f)) {
    const L = SHORT(l), F = SHORT(f);
    if (L in LEN && L === F) return { out: stem + LEN[L] + rest, rule: `${l} + ${f} → ${LEN[L]}: Gleiche Vokale verschmelzen zum langen.` };
    if (L === 'a') {
      if (f in GUNA) return { out: stem + GUNA[f] + rest, rule: `${l} + ${f} → ${GUNA[f]} (Guṇa)` };
      if (f in VRDDHI) return { out: stem + VRDDHI[f] + rest, rule: `${l} + ${f} → ${VRDDHI[f]} (Vṛddhi)` };
    }
    if (L in SEMI) return { out: stem + SEMI[L] + B0, rule: `${l} vor anderem Vokal → ${SEMI[L]}` };
    if (l === 'e' || l === 'o') return f === 'a' ? { out: stem + l + " '" + rest, rule: `Nach ${l} fällt das a weg, geschrieben als ऽ.` } : { out: stem + 'a ' + B0, rule: `${l} vor anderem Vokal → a, die Lücke bleibt.` };
    if (l === 'ai') return { out: stem + 'ā ' + B0, rule: 'ai vor Vokal → ā' };
    if (l === 'au') return { out: stem + 'āv' + B0, rule: 'au vor Vokal → āv' };
    return keep;
  }
  if (l === 'ḥ') {
    const v = A[A.length - 2], st2 = A.slice(0, -2).join('');
    if (/^(c|ch)$/.test(f)) return { out: stem + 'ś' + B0, rule: 'ḥ vor c/ch → ś' };
    if (/^(ṭ|ṭh)$/.test(f)) return { out: stem + 'ṣ' + B0, rule: 'ḥ vor ṭ/ṭh → ṣ' };
    if (/^(t|th)$/.test(f)) return { out: stem + 's' + B0, rule: 'ḥ vor t/th → s' };
    if (isC(f) && !voicedC(f)) return { out: a + ' ' + b, rule: 'ḥ bleibt vor k, kh, p, ph, ś, ṣ, s.' };
    if (/^(saḥ|eṣaḥ)$/.test(a)) return f === 'a' ? { out: a.slice(0, -2) + "o '" + rest, rule: 'saḥ + a → so ऽ' } : { out: a.slice(0, -1) + ' ' + b, rule: 'saḥ und eṣaḥ verlieren ihr ḥ vor allem außer a.' };
    if (v === 'a') {
      if (f === 'a') return { out: st2 + "o '" + rest, rule: 'aḥ + a → o ऽ' };
      if (isV(f)) return { out: st2 + 'a ' + b, rule: 'aḥ vor anderem Vokal → a' };
      return { out: st2 + 'o ' + b, rule: 'aḥ vor stimmhaftem Konsonant → o' };
    }
    if (v === 'ā') return { out: st2 + 'ā ' + b, rule: 'āḥ vor stimmhaftem Laut → ā' };
    if (f === 'r') return { out: st2 + (LEN[v] || v) + ' ' + b, rule: 'ḥ vor r fällt weg, der Vokal wird lang.' };
    return { out: stem + 'r' + (isV(f) ? '' : ' ') + B0, rule: 'ḥ nach i, u, e, o … vor stimmhaftem Laut → r' };
  }
  if (l === 'm' || l === 'ṃ') return isC(f) ? { out: stem + 'ṃ ' + b, rule: 'm vor Konsonant → ṃ (Anusvāra)' } : { out: stem + 'm ' + B0, rule: 'm vor Vokal bleibt m.' };
  if (l === 'n') {
    if (/^(c|ch)$/.test(f)) return { out: stem + 'ṃś' + B0, rule: 'n vor c/ch → ṃś' };
    if (/^(t|th)$/.test(f)) return { out: stem + 'ṃs' + B0, rule: 'n vor t/th → ṃs' };
    if (/^(j|jh)$/.test(f)) return { out: stem + 'ñ ' + b, rule: 'n vor j → ñ' };
    if (f === 'ś') return { out: stem + 'ñ ch' + rest, rule: 'n + ś → ñ ch' };
    if (f === 'l') return { out: stem + 'm̐l ' + b, rule: 'n + l → nasales l' };
    if (isV(f) && ['a', 'i', 'u', 'ṛ'].includes(A[A.length - 2])) return { out: a + 'n ' + b, rule: 'Nach kurzem Vokal verdoppelt sich n vor Vokal.' };
    return keep;
  }
  if (l === 't') {
    if (f === 'c' || f === 'ch') return { out: stem + 'c' + B0, rule: 't + c → cc' };
    if (f === 'j' || f === 'jh') return { out: stem + 'j' + B0, rule: 't + j → jj' };
    if (f === 'ś') return { out: stem + 'cch' + rest, rule: 't + ś → cch' };
    if (f === 'l') return { out: stem + 'l' + B0, rule: 't + l → ll' };
    if (f === 'h') return { out: stem + 'ddh' + rest, rule: 't + h → ddh' };
  }
  if (l in VOICE) {
    if (nasalC(f)) return { out: stem + NASV[l === 'c' ? 'k' : l] + ' ' + b, rule: `${l} vor Nasal → ${NASV[l === 'c' ? 'k' : l]}` };
    if (isV(f) || voicedC(f)) return { out: stem + VOICE[l] + (isV(f) ? '' : ' ') + B0, rule: `${l} vor stimmhaftem Laut → ${VOICE[l]}` };
  }
  return keep;
}
// ganze Wortfolge verbinden
export function joinAll(words) { return words.reduce((acc, w) => { const i = acc.lastIndexOf(' ') + 1; return acc.slice(0, i) + sandhi(acc.slice(i), w).out; }); }

// Internes n → ṇ nach r, ṛ, ṣ (wenn nichts Störendes dazwischen steht)
export function natva(w) {
  const t = strs(w); let on = false;
  for (let i = 0; i < t.length; i++) {
    if (/^(r|ṛ|ṝ|ṣ)$/.test(t[i])) on = true;
    else if (t[i] === 'n') { if (on && t[i + 1] && (isV(t[i + 1]) || /^[nmyv]$/.test(t[i + 1]))) t[i] = 'ṇ'; }
    else if (isC(t[i]) && /^(c|ch|j|jh|ñ|ṭ|ṭh|ḍ|ḍh|ṇ|t|th|d|dh|l|ś|s)$/.test(t[i])) on = false;
  }
  return t.join('');
}
