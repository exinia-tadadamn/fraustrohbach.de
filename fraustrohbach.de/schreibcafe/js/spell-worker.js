// Rechtschreibprüfung im Hintergrund: Hunspell mit Wörterbüchern für Deutsch, Englisch (US und GB) und Niederländisch.
import { loadModule } from '../spell/hunspell.js';
const BUECHER = { de: ['de'], en: ['en', 'gb'], nl: ['nl'] };
const motor = loadModule({ timeout: 30000 }), geladen = {};

function buch(id) {
  return geladen[id] ||= (async () => {
    const m = await motor;
    const [aff, dic] = await Promise.all(['aff', 'dic'].map(async e => {
      const r = await fetch(new URL(`../spell/${id}.${e}.txt`, import.meta.url));
      if (!r.ok) throw new Error('Wörterbuch ' + id);
      return m.mountBuffer(new Uint8Array(await r.arrayBuffer()), `${id}.${e}`);
    }));
    return m.create(aff, dic);
  })().catch(err => { delete geladen[id]; throw err; });
}
const buecher = async sprachen => (await Promise.all(sprachen.map(async s => (await Promise.all(BUECHER[s].map(buch))).map(h => ({ s, h }))))).flat();

function richtig(w, { s, h }) {
  if (h.spell(w)) return true;
  if (w.includes('-') && w.split('-').every(t => t.length < 2 || h.spell(t))) return true;
  return s !== 'en' && w.includes("'") && w.split("'").every(t => t.length < 2 || h.spell(t));   // geht's, foto's
}
self.onmessage = async ({ data: { nr, art, sprachen, woerter, wort } }) => {
  try {
    const b = await buecher(sprachen);
    if (art === 'pruefen') return postMessage({ nr, antwort: woerter.filter(w => !b.some(x => richtig(w, x))) });
    const listen = b.map(({ h }) => h.suggest(wort)), raus = new Set();
    for (let i = 0; i < 6; i++) for (const l of listen) if (l[i]) raus.add(l[i]);
    postMessage({ nr, antwort: [...raus].slice(0, 6) });
  } catch (err) { postMessage({ nr, fehler: String(err && err.message || err) }); }
};
