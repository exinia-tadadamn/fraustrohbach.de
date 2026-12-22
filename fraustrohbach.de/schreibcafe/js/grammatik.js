// Grammatikprüfung für Deutsch: Adjektivendungen, Verbformen und Wortstellung.
// Reine Logik ohne Oberfläche. Daten: lexikon/grammatik-de.txt, gebaut mit tools/katzmos-woerter/grammatik-auszug.py
// Regeln schlagen nur an, wenn sie sicher sind. Alles Mehrdeutige bleibt still.
import { BEGLEITER, VERSCHMOLZEN, FALL, PRAEP, zerlegen, gruppen, woerter as artikelwoerter } from './artikel.js';

const menge = t => new Set(t.split(' '));
const gross = t => /^\p{Lu}/u.test(t);
const ICH = 1, DU = 2, ER = 4, WIR = 8, IHR = 16, SIE = 32;
const PERSON = { ich: ICH, du: DU, er: ER, man: ER, wir: WIR, es: ER | SIE, sie: ER | SIE, ihr: IHR };
const NAMEN = { [ICH]: 'ich', [DU]: 'du', [ER]: 'er', [WIR]: 'wir', [IHR]: 'ihr', [SIE]: 'sie' };
const FUERWORT = menge('ich du er sie es wir ihr man');
const MODAL = menge('können müssen sollen wollen dürfen mögen');
const UNTER = menge('weil dass ob obwohl wenn falls nachdem bevor sobald damit sodass solange');       // Nebensatz: Verb ans Ende
const VORN = menge('weil obwohl wenn falls nachdem bevor sobald als solange');
const ZEIT = menge('heute gestern morgen dann danach bald oft manchmal hier dort trotzdem deshalb darum deswegen daher nachts abends morgens mittags plötzlich leider zuerst endlich damals schließlich vorgestern übermorgen vielleicht jetzt nun später immer nie niemals natürlich');
const MITTE = menge('immer nie niemals oft nicht heute gestern gern gerne manchmal jetzt bald morgen');
const FREI = menge('viele vielen vieler vieles alle allen aller allem alles einige einigen einiger beide beiden beider manche manchen mancher manches solche solchen solcher solches ersteres letzteres einiges andere anderen anderer anderes welche welchen welcher welches derselbe dieselbe dasselbe demselben denselben derselben diejenige diejenigen derjenige sämtliche sämtlichen folgende folgenden mehrere mehreren etliche irgendein irgendeine irgendeinen irgendeinem irgendeiner irgendwelche wenige wenigen weniger mehr etwas nichts was viel wenig jegliche jeglicher jegliches deren denen dessen derselben demselben wessen euer ihr zu wie so sehr eines einer zweier dreier');
const ENDE = /^[.,;:!?…()"„“»«–—]$/;
// Starke, schwache und gemischte Beugung: [Geschlecht][Fall]
const STARK = [['er', 'en', 'em', 'en'], ['e', 'er', 'er', 'e'], ['es', 'en', 'em', 'es'], ['e', 'er', 'en', 'e']];
const SCHWACH = [['e', 'en', 'en', 'en'], ['e', 'en', 'en', 'e'], ['e', 'en', 'en', 'e'], ['en', 'en', 'en', 'en']];
const GENUS = ['männlich', 'weiblich', 'sächlich', 'Mehrzahl'], KASUS = ['Nominativ', 'Genitiv', 'Dativ', 'Akkusativ'];

export class Formen {
  constructor(text) {
    const [verben, adj, doppelt] = text.split('\n\n');
    this.v = new Map(); this.inf = new Set(); this.part = new Map(); this.haupt = new Map(); this.adj = new Map(); this.doppelt = new Set(doppelt.trim().split(' '));
    for (const x of ['weiß', 'heißt', 'mag', 'schaue', 'warte', 'arbeite', 'wäre', 'gehörte', 'versuchte', 'erreichte', 'wollen']) this.doppelt.delete(x);
    for (const z of verben.split('\n')) {
      const [w, ich, du, er, ihr, prät, konj, part] = z.split(' '), st = w.replace(/e?n$/, ''), e = /([td]|[^aeiouäöülrh][mn])$/;
      this.inf.add(w); this.part.set(part, w); if (er === '-') continue;                          // trennbar: nur Grundform und Partizip
      const f = { ich, du, er, wir: w === 'sein' ? 'sind' : w, ihr: w === 'sein' ? 'seid' : st + (e.test(st) ? 'et' : 't'), sie: w === 'sein' ? 'sind' : w }; this.haupt.set(w, { f, prät });
      const dazu = (x, p, zeit) => { if (!x || x === '-') return; let l = this.v.get(x); if (!l) this.v.set(x, l = { p: 0, l: [] }); l.p |= p; l.l.push([w, zeit]); };
      dazu(f.ich, ICH, 0); dazu(f.du, DU, 0); dazu(f.er, ER, 0); dazu(f.wir, WIR | SIE, 0); dazu(f.ihr, IHR, 0); dazu(ihr, IHR, 0);
      if (w !== 'sein') { dazu(st + 'e', ICH | ER, 2); if (/e$/.test(f.ich)) dazu(f.ich, ER, 2); dazu(st + 'est', DU, 2); dazu(st + 'et', IHR, 2); } else { dazu('sei', ICH | ER, 2); dazu('seist', DU, 2); dazu('seien', WIR | SIE, 2); }
      for (const [x, zeit] of [[prät, 1], [konj, 2]]) if (x !== '-') {
        dazu(x, ICH | ER, zeit); for (const y of this.reihe(x)) dazu(y[0], y[1], zeit);
      }
    }
    for (const z of adj.split('\n')) { const [w, ...st] = z.split(' '); if (w) { this.adj.set(w, st[0]); for (const s of st) this.adj.set('+' + s, w); } }
  }
  reihe(x) { return x.endsWith('e') ? [[x + 'st', DU], [x + 'n', WIR | SIE], [x + 't', IHR]] : [[x + (/[tdsßz]$/.test(x) ? 'est' : 'st'), DU], [x + 'st', DU], [x + 'est', DU], [x + 'en', WIR | SIE], [x + 't', IHR], [x + 'et', IHR]]; }
  // Dieselbe Zeit, andere Person
  beuge(k, p) {
    const n = this.v.get(k); if (!n) return [];
    const out = new Set();
    for (const [w, zeit] of n.l) { const { f, prät } = this.haupt.get(w); if (zeit === 1 && prät !== '-') out.add(p & (ICH | ER) ? prät : this.reihe(prät).find(y => y[1] & p)[0]); else if (zeit === 0) out.add(f[NAMEN[p & -p]]); }
    out.delete('-'); out.delete(k); return [...out].slice(0, 3);
  }
  // Sicher ein gebeugtes Verb? Sonst null
  sicher(x) { return x && x.wort && !gross(x.t) && !this.doppelt.has(x.k) && !BEGLEITER.has(x.k) && this.v.get(x.k) || null; }
  moeglich(x) { return !!x && x.wort && !gross(x.t) && (this.v.has(x.k) || /^(ab|an|auf|aus|bei|ein|fort|her|hin|los|mit|nach|vor|weg|zu|zurück|zusammen|herum|heraus|herein|hinaus|hinein|weiter|wieder|vorbei|um|unter|über|durch|nieder|da|fest|statt|teil)/.test(x.k) && [3, 2, 4, 5, 6, 7, 8].some(n => this.v.has(x.k.slice(n)))) || !!x && !gross(x.t) && this.v.has(x.k + 'e'); }
  infinitiv(x) { return !!x && x.wort && !gross(x.t) && this.inf.has(x.k); }
  partizip(x) { return !!x && x.wort && !gross(x.t) && this.part.has(x.k); }
  // Adjektiv zerlegen: { st: Stamm vor der Endung, e: Endung }, e = null ohne Endung
  zerlege(k) {
    const m = k.match(/^(.+?)(e|en|er|es|em)$/);
    for (const e of ['e', 'en', 'er', 'es', 'em']) if (k.endsWith(e) && k.length > e.length + 2) { const st = k.slice(0, -e.length); if (this.adj.has('+' + st) || this.part.has(st) && /t$|en$/.test(st) || /nd$/.test(st) && this.inf.has(st.slice(0, -1))) return { st, e }; }
    if (this.adj.has(k)) return { st: this.adj.get(k), e: null };
    return m && null;
  }
}

const satzEnde = /^[.!?:…]$/, HAKEN = /^["„“»«]$/;
export function pruefen(text, W, V) {
  const T0 = zerlegen(text), T = T0.filter(x => x.t !== '\n'), out = [];
  const naht = new Set(); { let i = 0; for (const x of T0) x.t === '\n' ? naht.add(i) : i++; }              // Wort i beginnt eine Zeile
  const raus = h => { h.bis ??= h.e; h.wort ??= text.slice(h.a, h.e); if (h.vorschlaege.length && !out.some(o => o.a < h.e && h.a < o.e)) out.push(h); };
  const teil = (i, j) => text.slice(T[i].a, T[j].e);
  const klein = (i) => { const x = T[i]; return gross(x.t) && !W.hole(x.t) || x.satz && (BEGLEITER.has(x.k) || PRAEP.has(x.k) || FUERWORT.has(x.k)) ? x.t[0].toLowerCase() + x.t.slice(1) : x.t; };
  const wieErstes = (i, neu) => gross(T[i].t) ? neu[0].toUpperCase() + neu.slice(1) : neu;
  // Satzanfang: Textbeginn, nach einem Satzzeichen, oder neue Zeile nach einer vollständig wirkenden Zeile
  const anfang = i => { let j = i - 1; while (j >= 0 && HAKEN.test(T[j].t)) j--; if (j < 0 || satzEnde.test(T[j].t)) return true; return naht.has(i) && gross(T[i].t) && T[j].wort && (gross(T[j].t) || !!V.sicher(T[j])) && !(naht.has(j)); };
  const ende = i => { let e = i; while (e + 1 < T.length && !ENDE.test(T[e + 1].t)) e++; return e; };       // letztes Wort des Satzteils
  const nurWort = i => T[i] && T[i].wort;
  const G = gruppen(T, W), beginnt = new Map(); for (const g of G) beginnt.set(g.d >= 0 ? g.d : g.j + 1, g);
  // Hauptwort ohne unmittelbar folgendes Beiwort; liefert das letzte Wort der Gruppe
  const gruppe = i => { const g = beginnt.get(i); return g && g.d >= 0 && !(T[g.i + 1] && gross(T[g.i + 1].t)) ? g : null; };

  adjektive(); verben(); stellung();
  return out.sort((a, b) => a.a - b.a);

  function adjektive() {
    for (const g of G) {
      const { i, n, d } = g, x = T[i], b = d >= 0 ? T[d] : null; let { v } = g, von = d >= 0 ? d + 1 : g.j + 1;
      if (v === 'für' && T.slice(Math.max(0, i - 6), i).some(q => q.k === 'was') || b?.k === 'dies') continue;  // „was für ein schöner Morgen“
      while (!b && von < i && V.v.has(T[von].k)) { von++; v = ''; }                                        // „ich trinke kalte Milch“: trinke ist kein Beiwort
      if (!n.x || n.kopf && n.kopf.length < 5 && n.kopf !== x.t.split('-').pop() || /[jeo]/.test(n.a) || x.satz && !i) continue;
      const nach = T[i + 1]; if (nach && (gross(nach.t) || nach.t === '-')) continue;
      let bk = b && (VERSCHMOLZEN[b.k] || b.k), maske = b ? BEGLEITER.get(bk) : 0xffff;
      const vor = T[von - 1 - (b ? 1 : 0)];
      const faelle = b && VERSCHMOLZEN[b.k] ? (bk === 'das' ? 8 : 4) : v ? FALL[v] || 15 : 15, zellen = maske & n.x & faelle * 0x1111;
      if (!zellen || /^(um|ohne|statt|anstatt)$/.test(v) && T.slice(i).some(q => q.k === 'zu')) continue;                                                                               // Sache der Artikelprüfung
      const ein = b && /^(ein|kein|mein|dein|sein|ihr|unser|eur|euer)/.test(bk) && !/^einig/.test(bk);
      const soll = (map => { for (let gg = 0; gg < 4; gg++) for (let f = 0; f < 4; f++) if (zellen >> (4 * gg + f) & 1) {
        const e = !b || ein && (gg === 0 && f === 0 || gg === 2 && (f === 0 || f === 3)) ? STARK[gg][f] : SCHWACH[gg][f]; map.has(e) ? map.get(e).push([gg, f]) : map.set(e, [[gg, f]]); } return map; })(new Map());
      const melden = (y, z) => {
        const l = [...soll].sort((p, q) => Math.min(...p[1].map(c => [0, 3, 2, 1][c[1]])) - Math.min(...q[1].map(c => [0, 3, 2, 1][c[1]])));
        const genus = [0, 1, 2, 3].filter(q => zellen >> 4 * q & 15).map(q => GENUS[q]).join(' oder ');
        raus({ a: y.a, e: y.e, bis: x.e, art: 'endung', wort: x.t, text: `Die Endung von „${y.t}“ passt nicht zu „${b ? b.t + ' … ' : ''}${x.t}“ (${genus}).`,
          vorschlaege: l.map(([e, c]) => ({ wort: wie(y, z.st + e), info: soll.size > 1 ? [...new Set(c.map(q => KASUS[q[1]]))].join(' oder ') : '', a: y.a, e: y.e, neu: wie(y, z.st + e) })) });
      };
      const wie = (y, neu) => gross(y.t) ? neu[0].toUpperCase() + neu.slice(1) : neu;
      if (g.adj && von < i) {
        if (!b && (!vor || !vor.wort ? false : FREI.has(vor.k) || gross(vor.t) && !PRAEP.has(vor.k) && !vor.satz || BEGLEITER.has(vor.k))) continue;
        if (b && vor && vor.t === ',' && /^(der|die|das|dem|den)$/.test(b.k) && !v) continue;                   // Bezugswort: „die kleine Katzen mag“
        if (b && /^(der|die|das|dem|den|ihr|sein)$/.test(b.k) && T[d - 2]?.t === ',' && v) continue;
        if (b && b.k === 'das' && (b.satz || vor && (V.moeglich(vor) || V.v.has(vor.k)))) continue;                                // „Das ist“, „ich finde das …“
        // „der sonst fast leere Bahnhof“, „das größte und schönste Haus“: der Begleiter steht weiter vorn
        if (b && b.k === 'am' && /sten$/.test(T[von].k) || b && b.k === 'ihr') continue;                      // „der am besten untersuchte“
        if (!b) { if (vor && !(satzEnde.test(vor.t) && !/\d/.test(T[von - 2]?.t || '') || PRAEP.has(vor.k) && !(T[von - 2] && gross(T[von - 2].t) && vor.k === 'nach') || V.v.has(vor.k) || MITTE.has(vor.k))) continue; let weit = false; for (let q = von - 1; q >= 0 && T[q].wort && (!gross(T[q].t) || T[q].satz && !W.hole(T[q].t)); q--) if (BEGLEITER.has(T[q].k) || VERSCHMOLZEN[T[q].k] || /^(irgend|dersel|diesel|dassel|dessel|demsel|densel)/.test(T[q].k)) weit = true; if (weit) continue; }
        for (let q = von; q < i; q++) {
          const y = T[q]; if (PRAEP.has(y.k) || FREI.has(y.k)) continue; const z = V.zerlege(y.k); if (!z || !z.e || soll.has(z.e) || q < i - 1 && soll.has(V.zerlege(T[i - 1].k)?.e) && (V.part.has(V.zerlege(T[i - 1].k).st) || /nd$/.test(V.zerlege(T[i - 1].k).st))) continue;
          if (V.v.has(y.k) && !b || V.adj.has(y.k) && !b || !b && (z.e === 'er' && z.st !== V.adj.get(z.st) || /^(lauter|voller|inklusive|exklusive|kurzem|langem|neuem|weitem|besten|schlechter|besser|lieber|weiter|schneller|leichter)$/.test(y.k))) continue;                                            // „schöner Musik machen“, „teuer“
          if (y.k === 'lauter' || z.e === 'er' && q < i - 1 && V.part.has(V.zerlege(T[q + 1].k)?.st) || V.infinitiv(y) || !b && z.e === 'en' && !V.adj.has('+' + z.st)) continue;
          melden(y, z); break;
        }
      } else if (!b) {
        // „die klein Katze“: Beiwort ganz ohne Endung
        const y = T[i - 1], c = T[i - 2]; if (!y || !c || !y.wort || gross(y.t) || !BEGLEITER.has(c.k) || VERSCHMOLZEN[y.k] || PRAEP.has(y.k) || V.v.has(y.k) || V.part.has(y.k)) continue;
        const z = V.zerlege(y.k); if (!z || z.e || /^(paar|ganz|halb|recht|all|gut|genug|lauter|voll|viel|wenig|einzig|erst|gleich|nah|fern|sicher|ordentlich|richtig|wirklich|täglich|ständig|wahrscheinlich|völlig|.*y)$/.test(y.k)) continue;
        if (/^(das|die|der|dem|den|sie|ihr)$/.test(c.k) && (T[i - 3]?.t === ',' || !c.satz && !(T[i - 3] && PRAEP.has(T[i - 3].k)) || c.k === 'das')) continue;
        const m2 = BEGLEITER.get(c.k) & n.x & (T[i - 3] && FALL[T[i - 3].k] || 15) * 0x1111; if (!m2) continue;
        const e2 = /^(ein|kein|mein|dein|sein|ihr|unser|eur|euer)/.test(c.k), l = new Set();
        for (let gg = 0; gg < 4; gg++) for (let f = 0; f < 4; f++) if (m2 >> (4 * gg + f) & 1) l.add(e2 && (gg === 0 && !f || gg === 2 && (f === 0 || f === 3)) ? STARK[gg][f] : SCHWACH[gg][f]);
        raus({ a: y.a, e: y.e, bis: x.e, art: 'endung', wort: x.t, text: `„${y.t}“ braucht vor „${x.t}“ eine Endung.`, vorschlaege: [...l].map(e => ({ wort: z.st + e, info: '', a: y.a, e: y.e, neu: z.st + e })) });
      }
    }
    // „die Katze schwarze schläft“: Beiwort hinter dem Hauptwort
    for (const g of G) {
      const { i, d } = g, y = T[i + 1], z2 = T[i + 2]; if (d < 0 || g.adj || !y || !y.wort || gross(y.t) || naht.has(i + 1) || T[d - 1]?.t === ',') continue;
      const z = V.zerlege(y.k); if (!z || !z.e || z.e === 'er' || z.e === 'en' || V.v.has(y.k) || V.adj.has(y.k) || V.doppelt.has(y.k) || FREI.has(y.k) || !V.adj.has('+' + z.st) || PRAEP.has(y.k)) continue;
      if (!z2 || !V.sicher(z2) || V.infinitiv(z2)) continue;
      raus({ a: y.a, e: y.e, art: 'stellung', wort: teil(i, i + 1), text: `Das Beiwort steht vor dem Hauptwort: „${y.t} ${T[i].t}“.`, vorschlaege: [{ wort: `${y.t} ${T[i].t}`, info: '', a: T[i].a, e: y.e, neu: `${y.t} ${T[i].t}` }] });
    }
  }

  function form(k, p, name, extra = '') {
    const x = T[k], l = V.beuge(x.k, p);
    raus({ a: x.a, e: x.e, art: 'form', wort: `${name} ${x.t}`, text: `„${x.t}“ passt nicht zu „${name}“.${extra}`, vorschlaege: l.map(w => ({ wort: w, info: '', a: x.a, e: x.e, neu: wieErstes(k, w) })) });
  }
  function verben() {
    for (let i = 0; i < T.length; i++) {
      const x = T[i], y = T[i + 1]; if (!x.wort) continue; const p = PERSON[x.k], ein = p && !(x.k === 'sie' && x.t === 'Sie' && !x.satz);
      const vor = T[i - 1], start = !vor || !vor.wort || /^(aber|denn|doch|sondern)$/.test(vor.k) || naht.has(i);
      // ich gehst → ich gehe
      if (p && start && ein) {
        const v = V.sicher(y), schluss = ende(i);
        if (v && !(v.p & p) && !V.moeglich({ ...y, k: y.k + 'e' }) && !(V.infinitiv(y) || V.partizip(y)) | (v && !(v.p & p) && schluss === i + 1 && satzEnde.test(T[i + 2]?.t || '.') && !V.partizip(y) && (!vor || satzEnde.test(vor.t)))) {
          if (x.k === 'ihr' ? v.p === DU || v.p === ICH : x.k === 'es' || x.k === 'sie' ? !(v.p & (ER | SIE)) && !(v.p & IHR && !(v.p & ER) && false) : true)
            if (!(vor && vor.t === ',' && y && T[i + 2] && V.sicher(T[i + 2]))) { form(i + 1, x.k === 'sie' || x.k === 'es' ? ER : p, x.t); continue; }
        }
        // ich schlafen gern → ich schlafe
        if (v && V.infinitiv(y) && !(v.p & p) && /^(ich|du|er|man)$/.test(x.k) && (!vor || satzEnde.test(vor.t)) && T[i + 2]?.wort) {
          let sonst = false; for (let q = i + 2; q <= schluss; q++) if (V.moeglich(T[q])) sonst = true; if (!sonst) { form(i + 1, p, x.t); continue; }
        }
      }
      // heute gehst ich → heute gehe ich
      if (V.sicher(x) && y && PERSON[y.k] && /^(ich|wir|er)$/.test(y.k) && !gross(y.t) && (anfang(i) || (i && ZEIT.has(T[i - 1].k) && anfang(i - 1)))) {
        const v = V.sicher(x); if (!(v.p & PERSON[y.k]) && !V.partizip(x) && !V.sicher(T[i + 2]) && !(V.infinitiv(x) && y.k !== 'ich' && y.k !== 'er')) { form(i, PERSON[y.k], y.t); continue; }
      }
      // wenn du morgen kommt → kommst
      if (UNTER.has(x.k) && y && /^(ich|du|er|wir|man)$/.test(y.k)) {
        const e = ende(i), z = T[e], v = V.sicher(z); if (e > i + 2 && v && !(v.p & PERSON[y.k]) && !V.infinitiv(z) && !V.partizip(z)) {
          let klar = true; for (let q = i + 2; q < e; q++) if (V.sicher(T[q]) && !V.infinitiv(T[q]) || FUERWORT.has(T[q].k) || /^(und|oder|als|wie|die|der|das|was|wer)$/.test(T[q].k) || naht.has(q + 1)) klar = false;
          if (klar) form(e, PERSON[y.k], y.t);
        }
      }
      // Die Katze schlafen → schläft
      const g = anfang(i) && gruppe(i); if (g && g.d === i && !VERSCHMOLZEN[x.k]) {
        const k = g.i + 1, v = V.sicher(T[k]); if (!v || V.partizip(T[k]) || /[jeo]/.test(g.n.a) || !g.n.x) continue;
        if (T[k].k === 'weiß' || V.infinitiv(T[k]) && ende(k) === k && !vor || !/^[.!?]$/.test(vor?.t || '.')) continue;
        const nom = BEGLEITER.get(x.k) & g.n.x & 0x1111; if (!nom) continue; const soll = (nom & 0x111 ? ER : 0) | (nom & 0x1000 ? SIE : 0);
        if (v.p & soll) continue; const e = ende(k); let klar = true;
        if (T[e + 1] && !/^[.,;!?]$/.test(T[e + 1].t) || /et$/.test(T[k].k) && !(v.p & ER)) klar = false;
        for (let q = k + 1; q <= e; q++) if (/\d/.test(T[q].t) || BEGLEITER.has(T[q].k) && !G.some(h => h.d === q) || FUERWORT.has(T[q].k) || /^(und|oder|wer|jemand|niemand|alle|viele|beide|keiner|einer|jeder)$/.test(T[q].k) || V.moeglich(T[q]) || gross(T[q].t) && !(G.find(h => h.i === q)?.v)) klar = false;
        if (klar) form(k, soll & ER || soll, teil(i, g.i), soll === ER ? ' Das ist nur eine Sache oder Person.' : soll === SIE ? ' Das sind mehrere.' : '');
      }
    }
  }

  function tausche(a, m, e, erkl) {         // Teile a..m-1 und m..e vertauschen
    const neu = `${teil(m, e)} ${teil(a, m - 1)}`; raus({ a: T[a].a, e: T[e].e, art: 'stellung', text: erkl, vorschlaege: [{ wort: neu, info: '', a: T[a].a, e: T[e].e, neu }] });
  }
  function ansEnde(k, e, erkl) {            // Wort k ans Ende des Satzteils
    const neu = `${text.slice(T[k + 1].a, T[e].e)} ${T[k].t}`; raus({ a: T[k].a, e: T[k].e, bis: T[e].e, art: 'stellung', wort: teil(Math.max(0, k - 1), k + 1), text: erkl, vorschlaege: [{ wort: `… ${teil(Math.max(k + 1, e - 2), e)} ${T[k].t}`, info: '', a: T[k].a, e: T[e].e, neu }] });
  }
  function stellung() {
    for (let i = 0; i < T.length; i++) {
      const x = T[i]; if (!x.wort) continue; const vor = T[i - 1], e = ende(i);
      const subj = j => T[j] && FUERWORT.has(T[j].k) && !(T[j].k === 'ihr' && gross(T[j + 1]?.t || '')) ? j : (g => g && !VERSCHMOLZEN[T[j].k] && BEGLEITER.get(T[j].k) & g.n.x & 0x1111 ? g.i : -1)(T[j] && gruppe(j));
      // weil ich bin müde → weil ich müde bin
      if (UNTER.has(x.k) && !(vor && /^(als|wie|auch|und|selbst|nur|außer)$/.test(vor.k))) {
        const s = subj(i + 1), v = s > 0 && V.sicher(T[s + 1]);
        if (v && s + 1 < e && nurWort(s + 2) && !V.moeglich(T[e]) && !V.infinitiv(T[s + 1]) && !naht.has(s + 2) && !/^(als|wie|und|oder|zu|um|denn|aber|sondern|noch)$/.test(T[s + 2].k)) {
          const hilf = v.l.some(([w]) => MODAL.has(w) || /^(sein|haben|werden)$/.test(w)); let klar = true;
          for (let q = s + 2; q <= e; q++) if (V.sicher(T[q]) && !V.infinitiv(T[q]) || UNTER.has(T[q].k) || naht.has(q)) klar = false;
          if (V.infinitiv(T[e]) && (V.infinitiv(T[e - 1]) || T[e - 1].k === 'zu')) klar = false;
          if (!hilf && PRAEP.has(T[s + 2].k)) klar = false;
          if (klar) { ansEnde(s + 1, e, `Nach „${x.t}“ steht das Verb am Ende.`); continue; }
        }
      }
      if (anfang(i)) {
        // Heute ich gehe → Heute gehe ich; Am Morgen ich trinke; Den Film ich mag
        let m = -1; if (ZEIT.has(x.k)) m = i + 1;
        else if (PRAEP.has(x.k) && FALL[x.k]) { const g = gruppe(i + 1); if (g) m = g.i + 1; } else if (VERSCHMOLZEN[x.k]) { const g = gruppe(i); if (g) m = g.i + 1; }
        else if (/^(den|diesen|einen|das|dieses)$/.test(x.k)) { const g = gruppe(i); if (g) m = g.i + 1; }
        const obj = !ZEIT.has(x.k) && !PRAEP.has(x.k) && !VERSCHMOLZEN[x.k];
        if (m > 0 && nurWort(m) && !naht.has(m)) {
          let s = FUERWORT.has(T[m].k) ? subj(m) : obj ? -1 : subj(m); if (s > 0 && !ZEIT.has(x.k) && T[m].k === 'der' && beginnt.get(m)?.n.x & 0x2020) s = -1;      // „beim Anblick der Kinder“
          const v = s > 0 && V.sicher(T[s + 1]);
          if (v && !V.infinitiv(T[s + 1]) && !(T[s + 2] && V.sicher(T[s + 2]) && !V.infinitiv(T[s + 2])) && !(FUERWORT.has(T[m].k) && !(v.p & PERSON[T[m].k])) && !naht.has(s + 1)) {
            tausche(m, s + 1, s + 1, `Im Hauptsatz steht das Verb an zweiter Stelle, gleich nach „${teil(i, m - 1)}“.`); continue;
          }
        }
        // Ich nicht weiß → Ich weiß nicht
        if (/^(ich|du|er|wir|sie)$/.test(x.k) && T[i + 1] && MITTE.has(T[i + 1].k)) {
          let q = i + 1; while (T[q] && MITTE.has(T[q].k)) q++; const v = V.sicher(T[q]);
          if (v && v.p & PERSON[x.k] && !V.infinitiv(T[q]) && !naht.has(q)) { tausche(i + 1, q, q, 'Im Hauptsatz steht das Verb an zweiter Stelle, gleich nach dem Subjekt.'); continue; }
        }
        // Wenn es regnet, ich bleibe → bleibe ich
        if (VORN.has(x.k) && T[e + 1]?.t === ',' && V.moeglich(T[e]) && !/^(beteuer|versicher|sag|dach|denk|heiß|hieß|glaub|mein|find|fand|wuss|wuß|weiß|wiss|hör|behaupt|erzähl|erklär|schr|les|las|lies|ruf|rief|frag|versprech|versprach)|^(ge|be)?(sagt|dacht|hört)/.test(T[e].k) && T[e + 2] && /^(ich|du|er|wir|es|sie|man)$/.test(T[e + 2].k) && T[i + 1]?.k !== 'ob') {
          const v = V.sicher(T[e + 3]); if (v && v.l.some(q => q[1] < 2 || /^(wäre|würde|hätte|könnte)/.test(T[e + 3].k)) && v.p & PERSON[T[e + 2].k] && !(V.infinitiv(T[e + 3]) && !/^(wir|sie)$/.test(T[e + 2].k)) && !(T[e + 4] && V.sicher(T[e + 4]))) { tausche(e + 2, e + 3, e + 3, 'Nach dem Nebensatz kommt im Hauptsatz zuerst das Verb.'); continue; }
        }
      }
      // Ich will essen einen Apfel; Ich habe gesehen den Film; Ich kann gehe
      const v = V.sicher(x); if (!v) continue;
      const modal = v.l.some(([w]) => MODAL.has(w)), haben = v.l.some(([w]) => w === 'haben'); if (!modal && !haben) continue;
      const sub = T[i - 1] && PERSON[T[i - 1].k] && v.p & PERSON[T[i - 1].k] && T[i - 1].k !== 'es'; if (!sub) continue;
      let q = i + 1; while (T[q] && MITTE.has(T[q].k)) q++;
      const passt = k => modal ? V.infinitiv(T[k]) && !V.doppelt.has(T[k].k) : V.partizip(T[k]);
      if (T[q] && passt(q) && !naht.has(q + 1) && T[q + 1] && BEGLEITER.has(T[q + 1].k) && !VERSCHMOLZEN[T[q + 1].k]) {
        const g = gruppe(q + 1); if (g && g.i === e && !g.v && BEGLEITER.get(T[g.d].k) & g.n.x & 0x8888 && !(T[e + 1]?.t === ',')) { ansEnde(q, e, `„${T[q].t}“ gehört ans Ende des Satzes.`); continue; }
      }
      const z = T[e], lz = V.sicher(z);
      if (e > i && lz && !(haben && /t$/.test(z.k) && /^(be|ge|er|ver|zer|ent|miss|über|unter|wider)|iert$/.test(z.k)) && !V.infinitiv(z) && !V.partizip(z) && !naht.has(e) && anfang(i - 1)) {
        let klar = true; for (let r = i + 1; r < e; r++) if (UNTER.has(T[r].k) || /^(während|da|bis|seit|ehe|jemand|niemand)$/.test(T[r].k) || FUERWORT.has(T[r].k) || /^(und|oder|was|wer|wie|wo|als|die|der|das|aber|warum)$/.test(T[r].k) && !beginnt.has(r) || V.sicher(T[r]) || naht.has(r)) klar = false;
        const l = [...new Set(lz.l.map(([w]) => modal ? w : [...V.part].find(p => p[1] === w)?.[0]))].filter(Boolean).slice(0, 2);
        if (klar) raus({ a: z.a, e: z.e, art: 'form', wort: `${x.t} ${z.t}`, text: `Zu „${x.t}“ gehört hier ${modal ? 'die Grundform' : 'das Partizip'}.`, vorschlaege: l.map(w => ({ wort: w, info: '', a: z.a, e: z.e, neu: w })) });
      }
    }
  }
}

let laden = null;
export const daten = () => laden ||= Promise.all([artikelwoerter(), fetch(new URL('../lexikon/grammatik-de.txt', import.meta.url)).then(r => { if (!r.ok) throw new Error(r.status); return r.text(); })]).then(([w, t]) => ({ W: w, V: new Formen(t) })).catch(e => { laden = null; throw e; });
