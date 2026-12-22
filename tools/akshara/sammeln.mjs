// Sammelt alle Texte, die die App abspielen kann, und schreibt {k: Hash, t: Text, d: Devanāgarī, ipa} je Zeile.
// node tools/akshara/sammeln.mjs > texte.jsonl
const B = new URL('../../fraustrohbach.de/akshara/js/', import.meta.url);
const { LESSONS, LEVELS } = await import(B + 'content.js');
const { ZEICHEN } = await import(B + 'data/zeichen.js');
const { BUECHER } = await import(B + 'data/buecher.js');
const { NOMEN, VERBEN } = await import(B + 'data/lexikon.js');
const { GOTT, KRAFT, DUNKEL, SEGEN, form } = await import(B + 'data/gottheiten.js');
const { decline, conjugate } = await import(B + 'grammatik.js');
const { syllables, ipa, CONS, VOWELS, toDeva } = await import(B + 'sanskrit.js');
const { audioKey, audioHash } = await import(B + 'audio.js');
const seen = new Map();
const add = s => { const k = audioKey(s); if (k && /[aāiīuūṛṝḷeo]/.test(k) && !seen.has(k)) seen.set(k, 1); };
const md = s => { for (const m of String(s || '').matchAll(/\[\[(.+?)\]\]/g)) add(m[1]); };
const words = s => audioKey(s).split(' ').forEach(add);
ZEICHEN.forEach(z => add(z.a));
for (const l of LESSONS) {
  l.vocab.forEach(v => add(v[0]));
  l.concepts.forEach(c => { md(c.p); (c.ex || []).forEach(e => { if (/→/.test(e[0])) e[0].split(/[+→]/).forEach(add); else add(e[0]); }); });
  (l.combos || []).forEach(c => add(c[1]));
  l.summary.forEach(md); (l.pairs || []).flat().forEach(add);
  for (const d of l.drills) {
    if (d[0] === 'mc') { md(d[1]); d[2].forEach(md); md(d[3]); }
    if (d[0] === 'gap') { add(d[1].replace('___', d[3][0])); d[3].forEach(add); words(d[1].replace('___', d[3][0])); }
    if (['build', 'echo', 'write'].includes(d[0])) { add(d[1]); words(d[1]); (d[0] === 'build' ? d[3] || [] : []).forEach(add); }
  }
  if (l.quest) l.quest.lines.forEach(q => { const f = q[0].replace(/\{\{(.+?)\}\}/g, (_, a) => { a.split('|').forEach(add); return a.split('|')[0]; }); add(f); words(f); });
}
LEVELS.forEach(l => l.overview.points.forEach(md));
BUECHER.forEach(b => { add(b.title); b.lines.forEach(z => { add(z[0]); words(z[0]); z[1].forEach(w => add(w[0])); }); });
for (const w of [...GOTT, ...KRAFT]) for (const c of ['nom', 'acc', 'dat', 'voc']) add(form(w, c));
for (const w of [...GOTT, ...KRAFT]) add(`oṃ ${form(w, 'dat')} namaḥ`);
DUNKEL.forEach(w => add(form(w, 'abl'))); SEGEN.forEach(s => add(`sarve bhavantu ${s[0]}`)); GOTT.forEach(g => g[3] && add(g[3]));
['duṃ', 'krīṃ', 'māṃ', 'gacchāmi', 'śaraṇaṃ gacchāmi', 'vidmahe', 'dhīmahi', 'tan no', 'pracodayāt', 'namaḥ', 'svāhā', 'gamaya', 'vande', 'namo', 'śaraṇaṃ'].forEach(add);
for (const n of NOMEN) { const t = decline(n.stem, n.type); add(n.stem); [0, 1, 2, 3, 5, 6].forEach(c => add(t[c][0])); add(t[0][2]); }
for (const v of VERBEN) { const t = conjugate(v).pres; t.forEach(r => { add(r[0]); add(r[2]); }); }
// Silben für beliebige Texte
for (const c of Object.keys(CONS)) for (const v of VOWELS) add(c + v);
VOWELS.forEach(add);
const cnt = new Map();
for (const k of [...seen.keys()]) for (const w of k.split(' ')) for (const s of syllables(w)) cnt.set(s.text, (cnt.get(s.text) || 0) + 1);
for (const n of NOMEN) for (const r of decline(n.stem, n.type)) for (const f of r) for (const s of syllables(f)) cnt.set(s.text, (cnt.get(s.text) || 0) + 1);
[...cnt].sort((a, b) => b[1] - a[1]).slice(0, 1300).forEach(([s]) => add(s));
for (const c of Object.keys(CONS)) for (const e of ['ṃ', 'ḥ', 'n', 'r', 's', 't']) add(c + 'a' + e);
for (const k of seen.keys()) console.log(JSON.stringify({ k: audioHash(k), t: k, d: toDeva(k), ipa: ipa(k) }));
