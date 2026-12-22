// Wort-Verzeichnis der App: Formenmaschine + Kursvokabeln + Wortschatz der Bibliothek.
import { NOMEN, VERBEN, FEST } from './data/lexikon.js';
import { LESSONS } from './content.js';
import { BUECHER } from './data/buecher.js';
import { buildIndex, lookup, split } from './grammatik.js';
let ix, stems;
function build() {
  ix = buildIndex(NOMEN, VERBEN, FEST);
  const add = (f, de, info) => { if (!/\s/.test(f) && !ix.has(f)) ix.set(f, [{ lemma: f, de, info, kind: 'x' }]); };
  for (const l of LESSONS) for (const [f, de] of l.vocab) add(f, de, '');
  for (const b of BUECHER) for (const z of b.lines) for (const [f, de] of z[1]) add(f, de, '');
  stems = new Map(NOMEN.map(n => [n.stem, { form: n.stem, hits: [{ lemma: n.stem, de: n.de, info: 'Stamm im Kompositum', kind: 'n', src: n }] }]));
}
export const index = () => { if (!ix) build(); return ix; };
export function find(w) {
  if (!ix) build();
  w = w.replace(/[-|,.;!?]/g, ''); if (!w) return null;
  const a = lookup(ix, w); if (a) return [a];
  if (stems.has(w)) return [stems.get(w)];
  return split(ix, stems, w) || null;
}
