// Prüft die Kursinhalte: node tools/akshara/pruefen.mjs
const B = new URL('../../fraustrohbach.de/akshara/js/', import.meta.url);
const { LESSONS, LEVELS } = await import(B + 'content.js');
const { toDeva, toIast, tokens } = await import(B + 'sanskrit.js');
const { BUECHER } = await import(B + 'data/buecher.js');
const { Z_BY } = await import(B + 'data/zeichen.js');
const STR = (await import(B + 'data/striche.js')).default;
let bad = 0; const err = (...a) => { bad++; console.log('✗', ...a); };
const san = (s, w) => { // nur bekannte Laute, umkehrbar
  for (const t of tokens(s)) if (typeof t === 'object' && !/^[\s.,!?|()„“:;0-9‿–-]+$/.test(t.x)) err(w, 'fremdes Zeichen in', s, JSON.stringify(t.x));
  const c = s.replace(/[„“()‿–]/g, ''); const back = toIast(toDeva(c, { om: false }));
  if (back.replace(/\s/g, '') !== c.normalize('NFC').replace(/\s/g, '')) err(w, 'nicht umkehrbar', c, back);
};
const marks = (s, w) => { for (const m of String(s).matchAll(/\[\[(.+?)\]\]/g)) san(m[1], w); if ((s.match(/\*\*/g) || []).length % 2) err(w, 'unpaariges **', s); };
const ids = new Set(), known = new Set();
for (const l of LESSONS) {
  const w = l.id; if (ids.has(w)) err('doppelt', w); ids.add(w);
  for (const k of ['planet', 'title', 'goal', 'concepts', 'vocab', 'drills', 'summary']) if (!l[k]) err(w, 'fehlt', k);
  for (const s of l.signs || []) { known.add(s); if (!Z_BY[s] && !(Z_BY.get && Z_BY.get(s))) err(w, 'kein Zeichen', s); if (!STR[s]) err(w, 'keine Striche', s); }
  l.concepts.forEach(c => { marks(c.p, w); (c.ex || []).forEach(e => { if (!/→/.test(e[0])) san(e[0], w); }); });
  l.summary.forEach(s => marks(s, w)); l.vocab.forEach(v => { if (v.length !== 2) err(w, v); san(v[0], w); });
  if (new Set(l.vocab.map(v => v[1])).size !== l.vocab.length) err(w, 'gleiche Bedeutung zweimal');
  for (const d of l.drills) {
    const o = d[0] === 'mc' ? d[2] : d[0] === 'gap' ? d[3] : null;
    if (!['mc', 'gap', 'build', 'echo', 'write'].includes(d[0])) err(w, 'Typ', d[0]);
    if (o && (o.length < 2 || new Set(o).size !== o.length)) err(w, 'Optionen', d);
    if (d[0] === 'mc') { marks(d[1], w); o.forEach(x => marks(x, w)); marks(d[3] || '', w); }
    if (d[0] === 'gap') { if (!d[1].includes('___')) err(w, 'keine Lücke', d); o.forEach(x => san(d[1].replace('___', x), w)); }
    if (d[0] === 'build') { san(d[1], w); (d[3] || []).forEach(x => { san(x, w); if (d[1].split(' ').includes(x)) err(w, 'Ablenker ist richtig', d); }); }
    if (d[0] === 'echo' || d[0] === 'write') san(d[1], w);
  }
  if (l.quest) l.quest.lines.forEach(q => { const p = q[0].replace(/\{\{(.+?)\}\}/g, (_, a) => { const o = a.split('|'); if (o.length < 3 || new Set(o).size !== o.length) err(w, 'Quest', a); o.forEach(x => san(x, w)); return o[0]; }); san(p, w); });
  else if (!['S1', 'S2'].includes(l.level)) err(w, 'keine Quest');
  if (/^[lm]\d/.test(w)) { // nur gelernte Zeichen im Wortschatz
    l.vocab.forEach(v => { for (const ch of toDeva(v[0])) if (!/[ािीुूृॄेैोौंः्\s]/.test(ch) && !known.has(ch)) err(w, 'Zeichen noch nicht gelernt', v[0], ch); });
  }
}
const { find } = await import(B + 'woerter.js');
let n = 0, hit = 0; const miss = [];
for (const b of BUECHER) for (const [s, ws] of b.lines) {
  san(s, b.id); ws.forEach(x => san(x[0], b.id));
  for (const t of s.replace(/\|/g, '').trim().split(/\s+/)) { n++; if (find(t)) hit++; else miss.push(t); }
}
for (const l of LESSONS) for (const [v] of l.vocab) for (const t of v.split(' ')) if (!find(t)) miss.push(l.id + ':' + t);
console.log(`${LEVELS.length} Sektoren, ${LESSONS.length} Lektionen, ${LESSONS.reduce((a, l) => a + l.vocab.length, 0)} Vokabeln, ${LESSONS.reduce((a, l) => a + l.drills.length, 0)} Übungen`);
console.log(`Lupe erkennt in der Bibliothek ${hit}/${n} Wörter`); if (process.argv.includes('-v')) console.log(miss.join(' '));
console.log(bad ? bad + ' Fehler' : 'alles in Ordnung'); process.exit(bad ? 1 : 0);
