// Nachschlagen in den Synonym- und Reimdaten (lexikon/*.txt). Reine Logik, keine Oberfläche.
// Aufbau der Dateien: tools/katzmos-woerter/build.py
const ordner = new URL('../lexikon/', import.meta.url);
const geladen = {};
async function datei(name) {
  return geladen[name] ||= fetch(new URL(name, ordner)).then(r => { if (!r.ok) throw new Error(r.status); return r.text(); }).catch(e => { delete geladen[name]; throw e; });
}
const reg = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const klein = s => s.toLowerCase();
export const ohneKlammer = w => w.replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim();
export const putzen = s => String(s || '').normalize('NFC').replace(/[’‘]/g, "'").replace(/[.,;:!?„“”"()|~=*]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);

/* ---------- Synonyme ---------- */
const netze = {};
async function netz(l) {
  if (netze[l]) return netze[l];
  const [texte, gruppen, formen] = (await datei(`syn-${l}.txt`)).split('\n\n');
  return netze[l] = { texte: texte.split('\n'), roh: '\n' + gruppen, zeilen: gruppen.split('\n'), formen: '\n' + formen };
}
const ART = { n: 'Substantiv', v: 'Verb', a: 'Adjektiv', r: 'Adverb' };
const NAH = '^=_';
function gruppe(N, i) {
  const [art, kopf, ober, ...gl] = N.zeilen[i].split('|'), t = x => x ? N.texte[parseInt(x, 36)] : '';
  const fremd = kopf[0] === '*';
  return { i, art, kopf: t(fremd ? kopf.slice(1) : kopf), fremd, ober: ober ? ober.split(',').map(x => parseInt(x, 36)) : [],
    glieder: gl.map(g => { const [wort, m = '', e = '', r = '5'] = g.split('~'), nah = m && NAH.includes(m[0]) ? m[0] : ''; return { wort, k: klein(ohneKlammer(wort)), nah, marken: nah ? m.slice(1) : m, eigen: t(e), rang: +r || 5 }; }) };
}
// Zeilennummern aller Gruppen, die ein Wort enthalten
function treffer(N, wort) {
  const such = klein(wort);
  if (!N.anfang) { N.anfang = []; let p = 0; for (const z of N.zeilen) { N.anfang.push(p); p += z.length + 1; } }
  const out = []; let m;
  const nadel = new RegExp(`\\|(?:\\([^)|\\n]*\\) )*${reg(wort)}(?: \\([^)|\\n]*\\))*(?=[~|\\n]|$)`, 'gi');
  while ((m = nadel.exec(N.roh))) {
    let a = 0, b = N.anfang.length - 1; const p = m.index - 1;
    while (a < b) { const c = (a + b + 1) >> 1; N.anfang[c] <= p ? a = c : b = c - 1; }
    if (out.at(-1) !== a) out.push(a);
  }
  return out.map(i => gruppe(N, i)).filter(g => g.glieder.some(x => x.k === such && !x.nah));
}
function grundform(N, wort, l) {
  const w = klein(wort); if (treffer(N, w).length) return w;
  const f = N.formen.match(new RegExp(`\\n${reg(w)}=([^\\n]+)`)); if (f) return f[1];
  const enden = { de: [/(en|em|er|es|e|n|s)$/, /(sten|ste|ster|er|ere|eren)$/], en: [/s$/, /es$/, /ed$/, /d$/, /ing$/, /er$/, /est$/, /ly$/], nl: [/en$/, /s$/, /e$/, /t$/, /'s$/, /je$/, /tje$/] }[l];
  for (const r of enden) for (const neu of l === 'en' ? ['', 'e'] : l === 'nl' ? ['', 'en'] : ['', 'en']) {
    const v = w.replace(r, neu); if (v !== w && v.length > 2 && treffer(N, v).length) return v;
  }
  return null;
}
const MARKE = { g: 'Klingt gehoben.', p: 'Vor allem in der Dichtung zu Hause.', u: 'Umgangssprachlich.', v: 'Klingt alt oder veraltet.', f: 'Fachsprachlich.', d: 'Salopp bis derb.', a: 'Oft abwertend.', r: 'Regional gefärbt.', b: 'Bildlich gemeint.', s: 'Scherzhaft.' };
const z = w => `„${w}“`;
function erklaerung(l, c, q, sinn) {
  const s = [], eig = c.eigen, gleich = eig && klein(eig) === klein(sinn.kopf);
  if (c.art === 'ober') s.push(`Oberbegriff, also allgemeiner als ${z(q)}.`);
  if (c.art === 'unter') s.push(`Genauer als ${z(q)}: eine besondere Art davon.`);
  if (c.art === 'neben') s.push(`Nachbarwort: ähnliches Bild, aber eine eigene Nuance.`);
  if (c.art === 'weit') s.push(`Verwandt über ${c.ueber.map(x => z(ohneKlammer(x))).join(' und ')}.`);
  if (gleich) s.push('Trifft genau diese Bedeutung.');
  else if (eig) s.push(`${l === 'de' ? 'Bedeutet' : 'Auf Deutsch'}: ${eig}${/[….]$/.test(eig) ? '' : '.'}`);
  else if (!c.art) { const o = sinn.direkt.filter(x => x.k !== c.k && x.k !== klein(q)).slice(0, 2).map(x => z(ohneKlammer(x.wort))); s.push(`Lässt sich in dieser Bedeutung ${o.length ? 'genauso verwenden wie ' + o.join(' und ') : `gegen ${z(q)} tauschen`}.`); }
  for (const m of c.marken) if (MARKE[m]) s.push(MARKE[m]);
  return s.join(' ');
}

// { wort, sinne: [{ kopf, art, fremd, woerter: [{ wort, warum, nah }] }], anzahl, mehr } oder null
export async function synonyme(l, roh, zahl = 20) {
  const N = await netz(l), q = putzen(roh); if (!q) return null;
  const w = grundform(N, q, l); if (!w) return null;
  const erg = suche(N, l, w, q, zahl);
  // „vogels“ hat einen eigenen, dünnen Eintrag: dann lohnt der Blick auf „vogel“
  if (l !== 'de' && erg.anzahl < 5 && /..s$/.test(w) && treffer(N, w.slice(0, -1)).length) { const e2 = suche(N, l, w.slice(0, -1), q, zahl); if (e2.anzahl > erg.anzahl) return e2; }
  return erg;
}
function suche(N, l, w, q, zahl) {
  let hits = treffer(N, w); const sinne = new Map(); let zeig = q;
  // „leuchten“ ist nicht „das Leuchten“: Schreibweise der Eingabe zuerst, wenn sie genug hergibt
  const genau = hits.filter(g => g.glieder.some(x => !x.nah && ohneKlammer(x.wort) === q));
  if (l === 'de' && genau.length && genau.reduce((n, g) => n + g.glieder.length, 0) > 8) hits = genau;
  for (const g of hits) {
    const ich = g.glieder.find(x => !x.nah && ohneKlammer(x.wort) === q) || g.glieder.find(x => x.k === w && !x.nah); zeig = ich.wort;
    const kopf = l === 'de' ? ich.eigen || g.kopf : g.kopf, key = kopf || '#' + g.i;
    const s = sinne.get(key) || { kopf, art: ART[g.art] || '', fremd: g.fremd, rang: 9, direkt: [], nah: [], ober: [], ids: [] };
    s.rang = Math.min(s.rang, ich.rang + (kopf ? 0 : 3)); s.art ||= ART[g.art] || ''; s.ids.push(g.i); s.ober.push(...g.ober);
    for (const x of g.glieder) if (x.k !== w) {
      const da = s.direkt.find(y => y.k === x.k);
      if (!x.nah) { if (da) { da.oft++; da.eigen ||= x.eigen; da.marken ||= x.marken; } else s.direkt.push({ ...x, oft: 1, art: '' }); }
      else s.nah.push({ ...x, art: { '^': 'ober', '=': 'neben', _: 'unter' }[x.nah] });
    }
    sinne.set(key, s);
  }
  zeig = ohneKlammer(zeig);
  const liste = [...sinne.values()].sort((a, b) => a.rang - b.rang || b.direkt.length - a.direkt.length);
  for (const s of liste) s.direkt.sort((a, b) => b.oft - a.oft);
  // Im WordNet-Teil stehen Ober- und Unterbegriffe in eigenen Gruppen
  if (l !== 'de') {
    const von = new Map(liste.flatMap(s => s.ids.map(i => [i.toString(36), s])));
    // Bei Verben sind Oberbegriffe zu allgemein („be“), bei Adjektiven sind es nur ähnliche Wörter
    for (const s of liste) if (s.art !== 'Verb') for (const o of new Set(s.ober)) s.nah.push(...gruppe(N, o).glieder.filter(x => !x.nah).slice(0, 3).map(x => ({ ...x, art: s.art === 'Adjektiv' ? 'neben' : 'ober' })));
    const eltern = new Map(liste.flatMap(s => s.ober.map(i => [i.toString(36), s]))), neben = [];
    N.zeilen.forEach((zl, i) => {
      const a = zl.indexOf('|', 2) + 1, o = zl.slice(a, zl.indexOf('|', a)); if (!o) return;
      for (const x of o.split(',')) {
        if (von.has(x)) von.get(x).nah.push(...gruppe(N, i).glieder.slice(0, 2).map(y => ({ ...y, art: von.get(x).art === 'Adjektiv' ? 'neben' : 'unter' })));
        else if (eltern.has(x) && !von.has(i.toString(36))) neben.push([eltern.get(x), i, x]);
      }
    });
    const proElter = {}; for (const n of neben) proElter[n[2]] = (proElter[n[2]] || 0) + 1;
    for (const [s, i, x] of neben) if (proElter[x] <= 25) s.nah.push(...gruppe(N, i).glieder.slice(0, 1).map(y => ({ ...y, art: 'neben' })));
  }
  const weg = new Set([w, klein(q)]), wahl = new Map(liste.map(s => [s, []])); let n = 0, rest = false;
  const reihum = (feld, runden, aus = liste) => {
    const zeiger = new Map(aus.map(s => [s, 0]));
    for (let noch = true; noch;) {
      noch = false;
      aus.forEach((s, i) => { for (let k = i ? 1 : runden; k > 0;) {
        const p = zeiger.get(s), x = s[feld][p]; if (!x) break; zeiger.set(s, p + 1); noch = true;
        if (weg.has(x.k)) continue; if (n >= zahl) { rest = true; break; }
        weg.add(x.k); wahl.get(s).push(x); n++; k--;
      } });
      if (rest) break;
    }
  };
  // Erst die sechs geläufigsten Bedeutungen ausschöpfen, sonst zerfällt „laufen“ in zwanzig Splitter
  reihum('direkt', 3, liste.slice(0, 6));
  if (n < zahl) reihum('direkt', 1, liste.slice(6)); else rest ||= liste.length > 6;
  if (n < zahl) reihum('nah', 2);
  // Reicht das nicht: Wörter, die mit mindestens zwei der gefundenen Synonyme eine Gruppe teilen
  if (n < zahl && liste.length) {
    const s = liste.find(x => x.direkt.length > 1), kand = new Map();
    if (s) {
      for (const d of s.direkt.slice(0, 8)) for (const g of treffer(N, d.k)) for (const x of g.glieder) if (!x.nah && !weg.has(x.k)) {
        const c = kand.get(x.k) || { ...x, art: 'weit', ueber: [] }; if (!c.ueber.includes(d.wort)) c.ueber.push(d.wort); kand.set(x.k, c);
      }
      s.weit = [...kand.values()].filter(c => c.ueber.length > 1).sort((a, b) => b.ueber.length - a.ueber.length).map(c => ({ ...c, ueber: c.ueber.slice(0, 2) }));
      for (const x of s.weit) { if (n >= zahl) { rest = true; break; } weg.add(x.k); wahl.get(s).push(x); n++; }
    }
  }
  return { wort: zeig, anzahl: n, mehr: rest, sinne: liste.filter(s => wahl.get(s).length).map(s => ({ kopf: s.kopf, art: s.art, fremd: s.fremd, woerter: wahl.get(s).map(x => ({ wort: x.wort, nah: x.art, warum: erklaerung(l, x, zeig, s) })) })) };
}

/* ---------- Reime ---------- */
const reimdaten = {};
async function reimnetz(l) {
  if (reimdaten[l]) return reimdaten[l];
  const [a, b] = (await datei(`reim-${l}.txt`)).split('\n\n'), voll = new Map(), end = new Map();
  for (const x of a.split('\n')) { const t = x.indexOf('\t'); voll.set(x.slice(0, t), x.slice(t + 1)); }
  for (const x of b.split('\n')) { const t = x.indexOf('\t'); if (t > 0) end.set(x.slice(0, t), x.slice(t + 1)); }
  const grob = new Map(); for (const k of voll.keys()) { const g = vergroebern(l, k); grob.has(g) ? grob.get(g).push(k) : grob.set(g, [k]); }
  return reimdaten[l] = { a, b, voll, end, grob };
}
// Klänge, die sich ähnlich genug sind für einen unreinen Reim
function vergroebern(l, k) {
  if (l === 'en') return k.split(' ').map(p => ({ IH: 'IY', AO: 'AA', AH: 'AA', EH: 'AE', UH: 'UW', Z: 'S', D: 'T', M: 'N', NG: 'N', G: 'K', B: 'P', V: 'F', DH: 'TH', ZH: 'SH' })[p] || p).join(' ');
  let s = k.replace(/ː/g, '').replace(/ɔɪ|œy/g, l === 'nl' ? 'ɛi' : 'aɪ').replace(/[ʏy]/g, 'i').replace(/ɪ(?!$)/g, 'i').replace(/[øœæ]/g, 'e').replace(/ɛ(?!i)/g, 'e').replace(/ɔ/g, 'o').replace(/ʊ/g, 'u').replace(/ɑ/g, 'a').replace(/ʉ/g, 'i').replace(/ɐ$/, 'ər');
  return s.replace(/z/g, 's').replace(/d/g, 't').replace(/b/g, 'p').replace(/g/g, 'k').replace(/v/g, 'f').replace(/[mŋ]/g, 'n').replace(/ç/g, 'x');
}
const teil = s => ({ wort: s.slice(0, -1), silben: +s.at(-1) });
const zeilen = s => s.split('|').flatMap(g => { const i = g.indexOf(':'); return g.slice(i + 1).split(',').map(x => ({ ...teil(x), an: g.slice(0, i) })); });
function klang(R, w) {
  const m = [...R.a.matchAll(new RegExp(`(?:[:,])${reg(w)}\\d(?=[,|\\n]|$)`, 'gi'))].map(x => { const s = R.a.lastIndexOf('\n', x.index) + 1; const zl = R.a.slice(s, x.index + 1); const k = zl.slice(0, zl.indexOf('\t')); return { k, an: zl.slice(Math.max(zl.lastIndexOf('|'), zl.indexOf('\t')) + 1).split(':')[0] }; });
  return m.filter((x, i) => m.findIndex(y => y.k === x.k) === i);
}
// { wort, ueber, rein: [{ wort, silben }], end: […], unrein: […] } oder null
export async function reime(l, roh) {
  const R = await reimnetz(l), q = klein(putzen(roh)).split(' ').pop(); if (!q) return null;
  let k = klang(R, q), ueber = '';
  // Unbekanntes oder zusammengesetztes Wort: der längste bekannte Schluss entscheidet über den Klang
  for (let i = 1; !k.length && i <= q.length - 3; i++) if (/[aeiouyäöüéèíóúá]/.test(q.slice(i))) { k = klang(R, q.slice(i)); if (k.length) ueber = q.slice(i); }
  if (!k.length) return null;
  const weg = new Set([q, ueber]), passt = x => { const kx = klein(x.wort); if (weg.has(kx) || (q.length > 3 && kx.endsWith(q)) || (kx.length > 3 && q.endsWith(kx))) return false; weg.add(kx); return true; };
  // Zusammensetzungen (Tageslicht, Mondlicht …) hinter die eigenständigen Wörter
  const ordnen = a => { const da = [], hinten = []; for (const x of a) (da.some(y => y.wort.length > 2 && klein(x.wort).endsWith(klein(y.wort))) ? hinten : da).push(x); return [...da, ...hinten]; };
  // Reihum nach Anlaut, damit nicht zehnmal derselbe Schluss vorn steht
  const reihum = a => { const g = new Map(); for (const x of a) g.has(x.an) ? g.get(x.an).push(x) : g.set(x.an, [x]); const out = []; for (let i = 0; g.size; i++) for (const [n, v] of g) v[i] ? out.push(v[i]) : g.delete(n); return out; };
  const rein = [], end = [], unrein = [];
  for (const { k: key, an } of k) rein.push(...reihum(ordnen(zeilen(R.voll.get(key)).filter(x => x.an !== an)).filter(passt)));
  // Seltene Klänge („traurigen“): wenigstens den Schluss ab der zweitletzten Silbe treffen
  if (l !== 'en' && rein.length < 5) for (const { k: key } of k) {
    const schluss = key.replace(/^[aɑɐəɛeɪiɔoʊuʏyœøæʌʉː~]+[^aɑɐəɛeɪiɔoʊuʏyœøæʌʉ]*/, ''); if (!/[^əɐ].*[əɐ]/.test(schluss) || schluss.length < 3) continue;
    for (const [o, v] of R.voll) if (o !== key && o.endsWith(schluss) && o.length > schluss.length) end.push(...zeilen(v).slice(0, 3).filter(passt));
  }
  for (const { k: key } of k) {
    if (R.end.has(key)) end.push(...R.end.get(key).split(',').map(teil).filter(passt));
    for (const o of R.grob.get(vergroebern(l, key)) || []) if (o !== key) unrein.push(...ordnen(zeilen(R.voll.get(o))).slice(0, 12).filter(passt));
  }
  const gleich = k.flatMap(({ k: key, an }) => ordnen(zeilen(R.voll.get(key)).filter(x => x.an === an)).filter(passt));
  return { wort: putzen(roh).split(' ').pop(), ueber, rein, end, unrein, gleich };
}
