// Misst die Artikelprüfung an Sätzen, die beim Lernen nicht dabei waren: Fehlalarme und absichtlich eingebaute Fehler.
// Aufruf: node artikel-messen.mjs <ordner> <artikel-de.txt> [Zahl der Beispiele]
import { readFileSync } from 'node:fs';
import { Woerter, pruefen, zerlegen, gruppen } from '../../fraustrohbach.de/schreibcafe/js/artikel.js';
const [, , Q, D, zeig = 12] = process.argv, W = new Woerter(readFileSync(D, 'utf8'));
for (const datei of ['tatoeba.txt', 'beispiele.txt']) {
  const l = readFileSync(`${Q}/${datei}`, 'utf8').split('\n').filter((_, i) => !(i % 20)).slice(0, 25000), n = {}, bsp = {};
  for (const s of l) for (const h of pruefen(s, W)) { n[h.art] = (n[h.art] || 0) + 1; (bsp[h.art] ||= []).push(`${s.slice(Math.max(0, h.a - 45), h.a)}[${s.slice(h.a, h.e)}]${s.slice(h.e, h.e + 40)}  => ${h.vorschlaege.map(v => v.wort).join('/')} · ${h.text.slice(0, 60)}`); }
  console.log(`\n== ${datei}: ${l.length} richtige Sätze, Hinweise:`, n);
  for (const [k, b] of Object.entries(bsp)) { console.log(' --', k); b.filter((_, i) => i % Math.ceil(b.length / zeig) === 0).forEach(x => console.log('   ', x)); }
  let falsch = 0, erkannt = 0, fehlt = 0, gesehen = 0; const tausch = { der: 'die', die: 'das', das: 'der', den: 'das', dem: 'die', ein: 'eine', eine: 'ein', einen: 'eine' };
  for (const s of l.slice(0, 8000)) { const T = zerlegen(s); for (const g of gruppen(T, W)) if (g.d >= 0 && tausch[T[g.d].k]) {
    const b = T[g.d], gr = /^\p{Lu}/u.test(b.t), t = tausch[b.k]; falsch++; const s2 = s.slice(0, b.a) + (gr ? t[0].toUpperCase() + t.slice(1) : t) + s.slice(b.e); if (pruefen(s2, W).some(h => Math.abs(h.a - b.a) < 2)) erkannt++;
    if (!g.adj && (g.n.x & 0xfff)) { const x = T[g.i]; fehlt++; const s3 = s.slice(0, b.a) + s.slice(x.a); if (pruefen(s3, W).some(h => h.art === 'fehlt' && Math.abs(h.a - b.a) < 2)) gesehen++; }
    break;
  } }
  console.log(` eingebaut: falscher Artikel ${falsch}, erkannt ${(100 * erkannt / falsch).toFixed(0)} % · weggelassener Artikel ${fehlt}, erkannt ${(100 * gesehen / fehlt).toFixed(0)} %`);
}
for (const s of ['Das Mond scheint auf der Dach.', 'Der Sonne scheint hell.', 'Ich sehe der Mond.', 'Katze schläft auf Sofa.', 'Ich gehe mit das Hund in Park.', 'Das Berlin ist groß.', 'Ich habe den Hunger.', 'Die meine Katze schnurrt.', 'Im Nacht träumt die Kater von ein Stern.', 'Der Mondkatze schnurrt.', 'Eine kleine Haus steht am Meer.', 'die die Katze schläft', 'Er gibt der Mann das Buch.', 'Ich trinke Kaffee und höre Musik.'])
  console.log(s, '→', pruefen(s, W).map(h => `${h.art}[${s.slice(h.a, h.e)}]: ${h.vorschlaege.map(v => v.wort + (v.info ? ` (${v.info})` : '')).join(' / ')}`).join(' | ') || 'nichts');
