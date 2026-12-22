// Artikelprüfung für Deutsch: falsches Geschlecht, falscher Fall, fehlende und überflüssige Artikel.
// Reine Logik ohne Oberfläche. Daten: lexikon/artikel-de.txt, gebaut mit tools/katzmos-woerter/artikel-lernen.mjs
//
// Eine Maske hat 16 Bit: männlich, weiblich, sächlich, Mehrzahl × Nominativ, Genitiv, Dativ, Akkusativ.
const N = 1, G = 2, D = 4, A = 8, alle = f => f * 0x1111;
const m = f => f, w = f => f << 4, s = f => f << 8, p = f => f << 12;
export const BEGLEITER = new Map(Object.entries({
  der: m(N) | w(G | D) | p(G), die: w(N | A) | p(N | A), das: s(N | A), dem: m(D) | s(D), den: m(A) | p(D), des: m(G) | s(G),
}));
const ENDUNG = { '': m(N) | s(N | A), e: w(N | A) | p(N | A), en: m(A) | p(D), em: m(D) | s(D), er: w(G | D) | p(G), es: m(G) | s(G) };
for (const [st, plural] of [['ein', 0], ['kein', 1], ['mein', 1], ['dein', 1], ['sein', 1], ['ihr', 1], ['unser', 1], ['euer', 1]])
  for (const [e, x] of Object.entries(ENDUNG)) BEGLEITER.set(st === 'euer' && e ? 'eur' + e : st + e, plural ? x : x & 0xfff);
for (const st of ['dies', 'jen', 'jed', 'welch']) for (const [e, x] of Object.entries({ e: ENDUNG.e, en: ENDUNG.en, em: ENDUNG.em, er: BEGLEITER.get('der'), es: s(N | A) | m(G) | s(G) })) BEGLEITER.set(st + e, st === 'jed' ? x & 0xfff : x);
export const VERSCHMOLZEN = { im: 'dem', am: 'dem', zum: 'dem', vom: 'dem', beim: 'dem', zur: 'der', ins: 'das', ans: 'das', aufs: 'das', fürs: 'das', durchs: 'das', ums: 'das', unterm: 'dem', überm: 'dem', hinterm: 'dem', vorm: 'dem' };
export const PROSA = { im: 'in', am: 'an', zum: 'zu', vom: 'von', beim: 'bei', zur: 'zu', ins: 'in', ans: 'an', aufs: 'auf', fürs: 'für', durchs: 'durch', ums: 'um', unterm: 'unter', überm: 'über', hinterm: 'hinter', vorm: 'vor' };
export const FALL = {}; for (const [x, f] of [['durch für gegen ohne um', A], ['aus bei mit nach seit von zu', D], ['an auf hinter in neben über unter vor zwischen', D | A]]) for (const v of x.split(' ')) FALL[v] = f;
export const PRAEP = new Set([...Object.keys(FALL), ...Object.keys(VERSCHMOLZEN), 'wegen', 'trotz', 'während', 'statt', 'gegenüber', 'bis', 'ab', 'außer', 'pro', 'per', 'je', 'laut', 'dank', 'entlang', 'innerhalb', 'außerhalb', 'gemäß', 'samt', 'nebst', 'binnen']);
const ART = ['der', 'die', 'das'], GESCHLECHT = ['männlich', 'weiblich', 'sächlich', 'Mehrzahl'];
const FAELLE = [['Nominativ', 'wer oder was?'], ['Genitiv', 'wessen?'], ['Dativ', 'wem oder wo?'], ['Akkusativ', 'wen, was oder wohin?']];
const BESTIMMT = [['der', 'des', 'dem', 'den'], ['die', 'der', 'der', 'die'], ['das', 'des', 'dem', 'das'], ['die', 'der', 'den', 'die']];
const EIN = [['', 'es', 'em', 'en'], ['e', 'er', 'er', 'e'], ['', 'es', 'em', ''], ['e', 'er', 'en', 'e']];
const DIES = [['er', 'es', 'em', 'en'], ['e', 'er', 'er', 'e'], ['es', 'es', 'em', 'es'], ['e', 'er', 'en', 'e']];
const menge = t => new Set(t.split(' '));
const SEIN = menge('bin bist ist sind seid war warst waren wart sei seist seien wäre wärst wären wärt werde wirst wird werden werdet wurde wurdest wurden würde würden bleibe bleibst bleibt bleiben blieb blieben heiße heißt heißen hieß hießen gewesen geworden geblieben sein nennt nannte nennen');
const ICH = menge('ich du er wir man');                                   // eindeutig Nominativ
const FUERWORT = menge('ich du er sie es wir ihr man mir mich dir dich ihm ihn uns euch ihnen sich wer was wem wen jemand niemand jeder alle alles nichts etwas keiner einer eine eins viele einige das dies dieser diese dieses jener jene der die den dem hier dort da');
const BINDEWORT = menge('und oder als wie noch sowie denn sondern bzw ob dass weil wenn wo während bis aber');
const KEIN_ADJ = menge('meine deine seine ihre unsere eure einen einem einer eines diese dieser dieses diesen diesem jeder jede jedes jeden jedem alle allen aller alles wegen gegen neben sehen gehen ihnen ihrer ihren ihrem ihres seiner seinen seinem seines meiner meinen meinem meines deiner deinen deinem deines unserer unseren unserem unseres euer eurer euren eurem eures immer aber oder unter über hinter wieder lieber leider keine keinen keinem keiner keines ohne heute gerne bitte beide hätte wäre würde möchte habe werde könnte sollte wollte durfte musste konnte hatte wurde wer der er sie es wenn denn wann dann zwischen selber später früher eher außer morgen gestern oben unten innen außen zusammen ihre mehrere einige viele manche solche welche deren dessen jemanden niemanden jemandem niemandem etwa ungefähr aller allem jenen jener jene jenes jenem davon daran darin mitten entgegen gegenüber lange beinahe nahe einen worden werden wurden waren haben hatten sind sollen wollen können müssen dürfen mögen lassen bisschen');
const MASS = menge('kilo kilogramm gramm liter meter kilometer zentimeter prozent uhr euro cent dollar grad stück mal paar mann glas tasse flasche dutzend stunden');

export class Woerter {
  constructor(text) {
    this.k = new Map(); this.paare = new Map();
    const [formen, paare = ''] = text.split('\n\n');
    for (const z of formen.split('\n')) { const [f, x, a = ''] = z.split(' '); if (f) this.k.set(f, { x: parseInt(x, 16), a }); }
    for (const z of paare.split('\n')) { const [v, ...ns] = z.split(' '); if (v) this.paare.set(v, new Set(ns)); }
    this.merk = new Map();
  }
  // Zusammengesetzte Wörter richten sich nach dem letzten Teil: Mondkatze wie Katze
  hole(f) {
    const da = this.k.get(f) || /ss/.test(f) && this.k.get(f.replace('ss', 'ß')); if (da) return da;
    if (this.merk.has(f)) return this.merk.get(f);
    let r = null; const t = f.split('-').pop();
    if (/.(isch|ig|lich)(e|en|er|es|em)$/.test(t)) { this.merk.set(f, r); return r; }          // das Englische: wie ein Adjektiv gebeugt
    if (t !== f && this.k.get(t)) r = { x: this.k.get(t).x, a: this.k.get(t).a.replace(/[^j]/g, ''), kopf: t };
    for (let i = 3; !r && i <= t.length - 4; i++) { const c = t[i].toUpperCase() + t.slice(i + 1), k = this.k.get(c); if (k && !k.a.includes('o') && !/^(Enden?|Erin|Inge|Eins?|Rin|Tion|Heit|Eise?|Esel|Ente|Ehre|Erben?|Alter|Ache|Eber|Isten?|Ungen|Ecken?|Eile|Elle|Engen?|Logen?|Heims?|Loge|Hoffs?|Zier|Bergs?|Burgs?|Manns?|Steins?|Manne)$/.test(c)) { const o = t[i] === 's' && this.k.get(t[i + 1]?.toUpperCase() + t.slice(i + 2)); r = { x: k.x | (o ? o.x : 0), a: k.a.replace(/[^fj]/g, ''), kopf: c }; } }          // Festung-s-tore
    if (/..(ung|schaft|heit|keit|tion|ität)$/.test(t) && !(r && r.kopf.length > 6)) r = { x: 0xf0, a: '', kopf: t };
    if (/..(chen|lein)$/.test(t)) r = { x: 0xfd00, a: '', kopf: t };
    else if (r && /en$/.test(t) && !(r.x & 0x0fff)) r.x |= 0xd00;                              // das Anmischen
    this.merk.set(f, r); return r;
  }
}

const WORT = /[\p{L}\p{N}][\p{L}\p{M}\p{N}]*(?:['’-][\p{L}\p{M}]+)*|\n|[^\s]/gu;
export function zerlegen(text) {
  const out = []; let satz = true;
  for (const x of text.matchAll(WORT)) {
    const t = x[0], wort = /^[\p{L}]/u.test(t);
    out.push({ t, k: t.toLowerCase(), a: x.index, e: x.index + t.length, wort, satz: wort && satz });
    if (wort || /\d/.test(t)) satz = false; else if (/[.!?:…\n]/.test(t)) satz = true;
  }
  return out;
}
const gross = t => /^\p{Lu}/u.test(t);
const adjektiv = x => x && x.wort && !gross(x.t) && /..(e|en|er|es|em)$/.test(x.k) && !KEIN_ADJ.has(x.k) && !BEGLEITER.has(x.k) && !PRAEP.has(x.k) && !BINDEWORT.has(x.k) && !SEIN.has(x.k);
const grad = menge('sehr so ganz besonders wirklich ziemlich tief hell dunkel halb');
const ende = x => !x || !x.wort;
const GRENZE = /[.,;:!?…\n()"„“»«–—]/;

// Alle Hauptwörter mit ihrem Umfeld: { i: Wort, d: Begleiter oder -1, v: Verhältniswort oder '', adj: Zahl der Adjektive }
export function gruppen(T, W) {
  const out = [];
  for (let i = 0; i < T.length; i++) {
    const x = T[i]; if (!x.wort || !gross(x.t) || x.t.length < 2) continue;
    const n = W.hole(x.t); if (!n) continue;
    if (x.satz && (FUERWORT.has(x.k) || BEGLEITER.has(x.k) || PRAEP.has(x.k) || BINDEWORT.has(x.k))) continue;
    let j = i - 1, adj = 0;
    while (j >= 0 && (adjektiv(T[j]) || (adj && grad.has(T[j].k))) && adj < 4) { j--; adj++; }
    const b = T[j], d = b && b.wort && (BEGLEITER.has(b.k) || VERSCHMOLZEN[b.k]) ? j : -1;
    const vor = T[d >= 0 ? d - 1 : j], v = d >= 0 && VERSCHMOLZEN[b.k] ? PROSA[b.k] : vor && vor.wort && PRAEP.has(vor.k) ? vor.k : '';
    out.push({ i, n, d, v, adj, j });
  }
  return out;
}
function satzteil(T, i) {
  let a = i, e = i; while (a > 0 && !GRENZE.test(T[a - 1].t)) a--; while (e < T.length - 1 && !GRENZE.test(T[e + 1].t)) e++;
  return [a, e];
}
const wieGeschrieben = (neu, alt) => gross(alt) ? neu[0].toUpperCase() + neu.slice(1) : neu;
// Formen derselben Art (der/ein/kein/dies…), die zum Hauptwort passen: [{ wort, info }]
function passende(alt, x, faelle) {
  const k = alt.toLowerCase(), q = VERSCHMOLZEN[k] ? null : k, map = new Map();
  let bau = (g, f) => BESTIMMT[g][f];
  if (q && !['der', 'die', 'das', 'dem', 'den', 'des'].includes(q)) {
    const e = q.match(/^(ein|kein|mein|dein|sein|ihr|unser|eur|euer)(e|en|em|er|es)?$/), d = q.match(/^(dies|jen|jed|welch)/);
    if (e) bau = (g, f) => e[1] === 'ein' && g === 3 ? '' : (e[1].startsWith('eu') ? EIN[g][f] ? 'eur' : 'euer' : e[1]) + EIN[g][f];
    else if (d) bau = (g, f) => d[1] === 'jed' && g === 3 ? '' : d[1] + DIES[g][f];
  }
  for (const f of [0, 3, 2, 1]) if (faelle >> f & 1) for (let g = 0; g < 4; g++) if (x >> (4 * g + f) & 1) { const neu = bau(g, f); if (neu) map.has(neu) ? map.get(neu).push([g, f]) : map.set(neu, [[g, f]]); }
  return [...map].map(([neu, l]) => ({ wort: wieGeschrieben(neu, alt), info: [...new Set(l.map(([g, f]) => FAELLE[f][0] + (g === 3 && l.some(y => y[0] !== 3) ? ' Mehrzahl' : '')))].join(' oder ') + (l.length === 1 ? `: ${FAELLE[l[0][1]][1]}` : '') }));
}
const VERSCHMELZE = { 'an dem': 'am', 'in dem': 'im', 'zu dem': 'zum', 'zu der': 'zur', 'von dem': 'vom', 'bei dem': 'beim', 'in das': 'ins', 'an das': 'ans', 'auf das': 'aufs', 'für das': 'fürs', 'durch das': 'durchs', 'um das': 'ums' };
export function geschlecht(x) {
  const g = [0, 1, 2].filter(i => x >> 4 * i & 13);
  return g.length ? g.map(i => GESCHLECHT[i]).join(' oder ') : 'Mehrzahl';
}
const grundartikel = x => { const g = [0, 1, 2].filter(i => x >> 4 * i & 13); return g.length ? g.map(i => ART[i]).join(' oder ') : 'die'; };

// Hinweise: { a, e, art: 'falsch' | 'fehlt' | 'zuviel', wort, text, vorschlaege: [{ wort, info, a, e, neu }] }
export function pruefen(text, W, darf = () => false) {
  const T = zerlegen(text), out = []; let bis = 0; const raus = h => { h.bis = bis; if (!out.some(o => o.a < h.e && h.a < o.e)) out.push(h); };
  for (const { i, n, d, v, adj, j } of gruppen(T, W)) {
    const x = T[i], z = `„${x.t}“`, vor = T[d - 1], nach = T[i + 1]; if (darf(x.t)) continue; bis = x.e;
    const komma = d > 0 && /^[,;–—(]$/.test(vor.t) || vor?.t === '\n' && T[d - 2]?.t === ',' && !T[d].satz;      // auch über das Zeilenende hinweg
    if (d >= 0) {
      const b = T[d], bk = VERSCHMOLZEN[b.k] || b.k, maske = VERSCHMOLZEN[b.k] ? alle(['das'].includes(bk) ? A : D) & BEGLEITER.get(bk) : BEGLEITER.get(bk);
      const faelle = v && FALL[v] ? VERSCHMOLZEN[b.k] ? (bk === 'das' ? A : D) : FALL[v] : 15, tausch = l => l.map(q => ({ ...q, a: b.a, e: b.e, neu: q.wort }));
      const nurName = n.a.includes('e') || (n.a.includes('o') && !n.x);
      // Bezugswort nach Komma: „die Frau, die Katzen liebt“
      const bezug = komma && !v && /^(der|die|das|dem|den|dessen|deren)$/.test(b.k), bezug2 = v && T[d - 2] && T[d - 2].t === ',';
      // 1. Passt der Begleiter überhaupt zum Hauptwort?
      const umZu = /^(um|ohne|statt|anstatt)$/.test(v) && T.slice(i).some(q => q.k === 'zu');
      const alt = T[d + 1] === x && /e$/.test(x.t) && (maske & (m(D) | s(D))) && (W.hole(x.t.slice(0, -1))?.x & (m(D) | s(D)));       // „im Walde“
      if (n.x && !n.a.includes('j') && !nurName && !bezug && !bezug2 && !umZu && !alt && n.x & ~0x0202 && !(nach && (gross(nach.t) || nach.t === '-' || nach.t === '.' && T[i + 2] && (!T[i + 2].wort || !gross(T[i + 2].t)) && T[i + 2].t !== '\n'))
        && !(b.k === 'ihr' && !adj && vor && /[td]$/.test(vor.k))) {
        if (!(maske & n.x & alle(faelle))) {
          const genus = !(maske & n.x), einzeln = !(b.k === 'das' && adj && !(b.satz && adj === 1 && /e$/.test(T[d + 1].k) && !(n.x & 0xf0f0)) && (b.satz || vor && SEIN.has(vor.k))) && !(b.k === 'am' && adj && /sten$/.test(T[d + 1].k)) && !(b.k === 'des' && n.x & 1 && !n.a.includes('f'))
            && !(/^eine[nr]?$/.test(b.k) && vor && BESTIMMTER.has(vor.k)) && !(v === 'für' && T.slice(satzteil(T, i)[0], d).some(q => q.k === 'was')) && !(b.k === 'ihr' && v && adj);
          // „das“, „die“ … allein stehend: „Das Kindern zu erklären“
          const fuerwort = genus && /^(das|die|der|dem|den|dies|dieses|diese|dieser|einer|eine|eines|keiner|ihr|sein|ihnen|ihre|seine|unser)$/.test(b.k) && (n.x & 0xfff) === 0 && adj === 0 && !(b.k === 'das' && false);
          const vorschlaege = passende(b.t, n.x, faelle).slice(0, 4);
          if (einzeln && !(fuerwort && b.k !== 'ein') && vorschlaege.length) {
            const mitV = VERSCHMOLZEN[b.k];
            const l = mitV ? vorschlaege.map(q => { const neu = `${v} ${q.wort.toLowerCase()}`; return { ...q, wort: wieGeschrieben(VERSCHMELZE[neu] || neu, b.t) }; }) : vorschlaege;
            raus({ a: b.a, e: b.e, art: 'falsch', wort: x.t, text: genus ? `${z} ist ${geschlecht(n.x)}: ${(n.x & 0xddd) ? grundartikel(n.x) + ' ' : 'die '}${x.t}. „${b.t}“ passt hier nicht.`.replace(/: (.*?)\. „/, (q, y) => (n.x & 0x1111) ? `: ${y}. „` : '. „')
              : `Nach „${v}“ steht ${faelle === A ? 'der Akkusativ' : faelle === D ? 'der Dativ' : 'Dativ oder Akkusativ'}. „${b.t} ${x.t}“ passt dazu nicht.`, vorschlaege: tausch(l) });
            continue;
          }
        } else if (!v && adj === 0 && !komma && /^(der|den|dem|ein|einen|einem|einer|mein|dein|sein|kein)$/.test(b.k)) {
          const [sa, se] = satzteil(T, i), teil = T.slice(sa, se + 1), andere = teil.filter((_, q) => q + sa !== i && q + sa !== d), passt = maske & n.x;
          // 2. „Der Sonne scheint“: steht vorn, kann aber nicht Subjekt sein, und ein anderes gibt es nicht
          if (d === sa && b.satz && !(passt & alle(N)) && (n.x & 0x0111) && nach && nach.wort && !gross(nach.t) && /t$|te$/.test(nach.k) && !SEIN.has(nach.k) && !/^(geht|ging|fehlt|fehlte|gefällt|gehört|gehörte|reicht|reichte|hilft|graut|graute|schwant|wird|tut|nicht|gebührt|galt|gilt|folgt|folgte|entsprechend|zuerst|jetzt)$/.test(nach.k)
            && !andere.some(q => q.wort && (gross(q.t) || FUERWORT.has(q.k) || (BEGLEITER.has(q.k)))) && !(T[se + 1] && T[se + 1].t === ',')) {
            raus({ a: b.a, e: b.e, art: 'falsch', wort: x.t, text: `Wenn ${z} hier etwas tut, steht es im Nominativ (wer oder was?).`, vorschlaege: tausch(passende(b.t, n.x, N)) }); continue;
          }
          // 3. „Ich sehe der Mond“: das Subjekt ist schon da
          const ich = andere.findIndex(q => ICH.has(q.k));
          if (passt && !(passt & ~alle(N)) && ich >= 0 && teil.findIndex(q => ICH.has(q.k)) + sa < d && vor && vor.wort && !BINDEWORT.has(vor.k) && !gross(vor.t) && !teil.some(q => SEIN.has(q.k) || q.k === 'als' || q.k === 'und')) {
            const l = passende(b.t, n.x, A | D); if (l.length) { raus({ a: b.a, e: b.e, art: 'falsch', wort: x.t, text: `Das Subjekt ist schon „${teil.find(q => ICH.has(q.k)).t}“. ${z} steht hier im Akkusativ oder Dativ.`, vorschlaege: tausch(l) }); continue; }
          }
        }
      }
      // 4. Artikel, der nicht hingehört
      const weg = { wort: 'ohne Artikel', info: '', a: b.a, e: T[d + 1].a, neu: '' };
      if (n.a.includes('o') && !adj && BESTIMMTER.has(b.k) && !bezug && !bezug2 && !weiter(T, i)) { raus({ a: b.a, e: b.e, art: 'zuviel', wort: x.t, text: `${z} steht meist ohne Artikel. Mit Artikel geht es, wenn noch eine Beschreibung dazukommt, oder in der Umgangssprache.`, vorschlaege: [weg] }); continue; }
      if (BESTIMMTER.has(b.k) && !adj && /^(Hunger|Durst|Angst|Lust|Heimweh|Fernweh|Geduld|Glück|Pech|Fieber|Zeit)$/.test(x.t) && ende(nach) && (!nach || /[.!?\n]/.test(nach.t)) && T.slice(satzteil(T, i)[0], d).some(q => /^(habe|hab|hast|hat|haben|habt|hatte|hattest|hatten)$/.test(q.k)) && !T.slice(satzteil(T, i)[0], d).some(q => PRAEP.has(q.k))) { raus({ a: b.a, e: b.e, art: 'zuviel', wort: x.t, text: `Nach „haben“ steht ${z} meist ohne Artikel.`, vorschlaege: [weg] }); continue; }
      if (vor && vor.wort && b.k !== 'das' && !(T[d - 2] && PRAEP.has(T[d - 2].k)) && (vor.satz || vor.k === b.k && T[d - 2] && T[d - 2].t !== ',') && /^(der|die|das|den|dem)$/.test(vor.k) && (vor.k === b.k || /^(ein|mein|dein|sein|kein|unser|ihr)(e|en)?$/.test(b.k)) && (BEGLEITER.get(vor.k) & maske & n.x)) {
        raus({ a: vor.a, e: vor.e, art: 'zuviel', wort: x.t, text: `Vor ${z} reicht ein Begleiter: entweder „${vor.t}“ oder „${b.t}“.`, vorschlaege: [{ wort: `nur „${b.t}“`, info: '', a: vor.a, e: b.a, neu: '' }, { wort: `nur „${vor.t}“`, info: '', a: b.a, e: T[d + 1].a, neu: '' }].slice(0, vor.k === b.k ? 1 : 2) }); continue;
      }
      continue;
    }
    // 5. Fehlender Artikel
    if (!n.a.includes('f') || n.x & 0xf000 && !(n.x & 0x0fff) || adj > 1 || x.k.endsWith('s') && n.x & 0x0222) continue;
    if (n.a.includes('j') || !fehltStelle(T, i, j, v)) continue;
    if (v === 'ohne' || !v && !adj && T.slice(...satzteil(T, i)).some(q => SEIN.has(q.k))) continue;     // „ohne Hut“, „sie ist Chefin“
    if (v && (W.paare.get(v)?.has(n.kopf || x.t) || !FALL[v])) continue;
    if (!v && W.paare.get('-')?.has(n.kopf || x.t)) continue;
    const start = T[j + 1], einz = n.x & 0xfff, l = [], faelle = v ? FALL[v] : N | A;
    const satz1 = start.satz, setze = neu => satz1 ? wieGeschrieben(neu, start.t) : neu;
    for (const bas of ['der', 'ein']) for (const q of passende(bas, einz, satz1 && !v ? N : faelle)) {
      const info = q.info.split(':')[0];
      const kl = q.wort.toLowerCase();
      if (l.length < 4) l.push(v && VERSCHMELZE[`${v} ${kl}`] ? { wort: VERSCHMELZE[`${v} ${kl}`], info, a: T[j].a, e: T[j].e, neu: wieGeschrieben(VERSCHMELZE[`${v} ${kl}`], T[j].t) }
        : { wort: kl, info, a: start.a, e: start.a + (satz1 && adj ? 1 : 0), neu: setze(kl) + ' ' + (satz1 && adj ? start.t[0].toLowerCase() : '') });
    }
    if (l.length) raus({ a: x.a, e: x.e, art: 'fehlt', wort: x.t, text: `Hier fehlt vielleicht ein Artikel. ${z} ist ${geschlecht(einz)}: ${grundartikel(einz)} ${x.t}.`, vorschlaege: l });
  }
  return out.sort((a, b) => a.a - b.a);
}
const BESTIMMTER = menge('der die das den dem des');
// Folgt eine nähere Bestimmung („das Berlin der Zwanziger“, „das Paris, das ich kenne“)?
const weiter = (T, i) => { const n = T[i + 1]; return !!n && (/^(des|der|von|vom|meiner|deiner|seiner|ihrer|unserer|eurer|dieser|dieses|im|in|um|nach|vor|ohne|mit|als|aus|zu|und)$/.test(n.k) || n.t === ',' || n.t === '-' || n.t === '–' || gross(n.t) || /\d/.test(n.t)); };
// Stellen, an denen ein zählbares Hauptwort in der Einzahl sonst einen Begleiter hätte. Auch fürs Lernen der Daten.
export function fehltStelle(T, i, j, v) {
  const x = T[i], b = T[j], nach = T[i + 1], start = T[j + 1];
  if (nach && (/^['’"“»\-–—:]$/.test(nach.t) || gross(nach.t) || /^\d/.test(nach.t) || /^(und|oder|sowie|noch|um|für|an|bzw|sein|haben|fahren|spielen)$/.test(nach.k))) return false;   // Aufzählung, Name, Funktionsverb
  if (b && b.wort && !v) {
    if (gross(b.t) && !b.satz || BINDEWORT.has(b.k) || MASS.has(b.k) || /s$/.test(b.k) && gross(b.t)) return false;
    if (/^(viel|wenig|mehr|weniger|genug|etwas|solch|manch|manche|jede|all|ganz|halb|solche|welche|kein|nichts|was|anderthalb|pur|per|pro|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf|hundert|tausend|dessen|deren|wessen|lauter|solcher|beide|mancher|manches|allerlei|beste|andere|anderer|letzte|nächste|selbst|ihr|euer|zum|von|einige|einigen|mehrere|viele|vielen|allen|alle|aller|anderen|vielerlei|niemandes|jemandes|jedermanns|reichlicher|sehr|frau|herr|herrn|doktor|onkel|tante|papa|mama)$/.test(b.k)) return false;
    if (/(e|en|er|es|em)$/.test(b.k) && KEIN_ADJ.has(b.k) && /^(mein|dein|sein|ihr|unser|eur|dies|jen|jed|kein|ein|all|manch|solch|welch|der|des)/.test(b.k)) return false;
  }
  if (/^liebe[rs]?$/.test(b?.k || '')) return false;
  for (let q = i - 1; q >= 0 && q > j - 4 && T[q].wort && !gross(T[q].t); q--) if (BEGLEITER.has(T[q].k) || /^(irgend|dersel|diesel|dassel|dessel|demsel|densel|jeglich)|.lei$/.test(T[q].k)) { if (q >= j || !PRAEP.has(T[j].k)) return false; }   // „ein neu gekauftes Rad“
  if (b && /\d|["„“»«'’(–—‚‘›‹-]/.test(b.t)) return false;
  if (b && b.t === ',' ) return false;                                 // Aufzählung oder Anrede
  if (v) { const vv = T[j - 1]; if (vv && vv.wort && gross(vv.t) && !vv.satz && vv.k === x.k) return false; }
  if (start.satz && !v) {                                              // Satzanfang: nur wenn gleich ein gebeugtes Verb folgt
    if (!nach || !nach.wort || gross(nach.t) || !/(t|te|ist|war|hat|steht|liegt|kam|ging|sang|fiel|lief|sah|schlief|sprang)$/.test(nach.k) || /^(nicht|jetzt|dort|mit|seit|erst|zuerst|fast|oft|selbst|statt|heute|bitte|heißt)$/.test(nach.k)) return false;
  }
  return true;
}

let laden = null;
export const woerter = () => laden ||= fetch(new URL('../lexikon/artikel-de.txt', import.meta.url)).then(r => { if (!r.ok) throw new Error(r.status); return r.text(); }).then(t => new Woerter(t)).catch(e => { laden = null; throw e; });
