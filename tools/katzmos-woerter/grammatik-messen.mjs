// Misst die Grammatikprüfung: Fehlalarme in richtigen Sätzen und absichtlich eingebaute Fehler.
// Aufruf: node grammatik-messen.mjs <ordner mit tatoeba.txt, beispiele.txt> <lexikon-ordner> [Zahl der Beispiele]
import { readFileSync } from 'node:fs';
import { Woerter, zerlegen, gruppen } from '../../fraustrohbach.de/schreibcafe/js/artikel.js';
import { Formen, pruefen } from '../../fraustrohbach.de/schreibcafe/js/grammatik.js';
const [, , Q, D, zeig = 12] = process.argv, W = new Woerter(readFileSync(`${D}/artikel-de.txt`, 'utf8')), V = new Formen(readFileSync(`${D}/grammatik-de.txt`, 'utf8'));
for (const datei of ['tatoeba.txt', 'beispiele.txt']) {
  const l = readFileSync(`${Q}/${datei}`, 'utf8').split('\n').filter((_, i) => i % 20 === +(process.env.TEIL || 0)).slice(0, 25000), n = {}, bsp = {};
  for (const s of l) for (const h of pruefen(s, W, V)) { const k = h.art + ': ' + h.text.replace(/„[^“]*“/g, '…').replace(/\(.*/, ''); n[k] = (n[k] || 0) + 1; (bsp[k] ||= []).push(`${s.slice(Math.max(0, h.a - 50), h.a)}[${s.slice(h.a, h.e)}]${s.slice(h.e, h.e + 50)}  => ${h.vorschlaege.map(v => v.wort).join('/')}`); }
  console.log(`\n== ${datei}: ${l.length} richtige Sätze, ${Object.values(n).reduce((a, b) => a + b, 0)} Hinweise`);
  for (const [k, b] of Object.entries(bsp)) { console.log(` -- ${n[k]} × ${k}`); if (+zeig) b.filter((_, i) => i % Math.ceil(b.length / zeig) === 0).forEach(x => console.log('    ', x)); }
  const z = {}, zaehl = (k, ja) => { z[k] ||= [0, 0]; z[k][0]++; if (ja) z[k][1]++; }, hin = (s, art) => pruefen(s, W, V).some(h => h.art === art);
  for (const s of l.slice(0, 12000)) {
    const T = zerlegen(s);
    const g = gruppen(T, W).find(g => g.adj === 1 && V.zerlege(T[g.i - 1].k)?.e && g.d >= 0); if (g) { const y = T[g.i - 1], q = V.zerlege(y.k); for (const e of ['e', 'en', 'er', 'es', 'em']) if (e !== q.e) zaehl('Adjektivendung', hin(s.slice(0, y.a) + q.st + e + s.slice(y.e), 'endung')); }
    if (/^(Ich|Du|Er|Wir)$/.test(T[0]?.t) && V.sicher(T[1])) { const y = T[1]; for (const p of [1, 2, 4, 8]) for (const f of V.beuge(y.k, p).slice(0, 1)) if (!(V.v.get(f)?.p & { ich: 1, du: 2, er: 4, wir: 8 }[T[0].k])) zaehl('Verbform', hin(s.slice(0, y.a) + f + s.slice(y.e), 'form')); }
    const u = T.findIndex(x => /^(weil|dass|wenn|obwohl)$/.test(x.k)); if (u >= 0 && /^(ich|du|er|sie|wir|es)$/.test(T[u + 1]?.k)) { let e = u; while (T[e + 1]?.wort) e++; if (e > u + 3 && V.sicher(T[e])) zaehl('Nebensatz: Verb zu früh', hin(s.slice(0, T[u + 2].a) + T[e].t + ' ' + s.slice(T[u + 2].a, T[e - 1].e) + s.slice(T[e].e), 'stellung')); }
    if (/^(heute|gestern|dann|morgen|jetzt|hier|leider|vielleicht)$/.test(T[0]?.k) && V.v.has(T[1]?.k) && /^(ich|du|er|sie|wir|es)$/.test(T[2]?.k)) zaehl('Hauptsatz: Verb zu spät', hin(s.slice(0, T[1].a) + T[2].t + ' ' + T[1].t + s.slice(T[2].e), 'stellung'));
  }
  console.log(' eingebaute Fehler erkannt:', Object.entries(z).map(([k, [a, b]]) => `${k} ${(100 * b / a).toFixed(0)} % von ${a}`).join(' · '));
}
for (const s of ['Ich habe eine kleiner Katze.', 'Der alte Mann sitzt in ein kleines Haus.', 'Das kleine Kater schläft.', 'ein kleine Haus', 'Mit großer Augen schaut sie.', 'Eine klein Katze schläft.', 'Die Katze schwarze schläft.', 'Heute ich gehe ins Kino.', 'Gestern der Hund bellte.', 'Am Morgen ich trinke Kaffee.', 'Ich bleibe hier, weil ich bin müde.', 'Er sagt, dass er hat keine Zeit.', 'Wenn es regnet, ich bleibe zu Hause.', 'Ich nicht weiß.', 'Ich will essen einen Apfel.', 'Ich habe gesehen den Film.', 'Du geht nach Hause.', 'Ich gehst.', 'Wir schläft.', 'Die Katze schlafen auf dem Dach.', 'Die Katzen schläft auf dem Dach.', 'Ich kann heute nicht komme.', 'Wenn du morgen kommt, freue ich mich.', 'Heute gehst ich ins Kino.', 'Ich habe das Buch lese.', 'Die kleine Katzen schlafen.', 'Ich trinke kalten Milch.', 'Er gehen nach Hause.', 'Ich sehe einen schöne Stern.', 'Ich gehe morgen Kino ins.'])
  console.log(s, '→', pruefen(s, W, V).map(h => `${h.art}[${s.slice(h.a, h.e)}]: ${h.vorschlaege.map(v => v.wort + (v.info ? ` (${v.info})` : '')).join(' / ')}`).join(' | ') || 'nichts');
