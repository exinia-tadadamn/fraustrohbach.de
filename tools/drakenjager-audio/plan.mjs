import fs from 'fs';
import { audioKey, hash } from './audiokey.mjs';
const d = JSON.parse(fs.readFileSync('texts.json'));
const jobs = new Map();
for (const t of [...d.texts, ...d.words, ...d.syl]) {
  const k = audioKey(t); if (!k || !/[a-zà-ÿ]/.test(k)) continue;
  const h = hash(k);
  if (jobs.has(h)) { if (jobs.get(h).k !== k) throw new Error('Kollision ' + k); continue; }
  // Vorlesetext: Original mit Satzzeichen, Großschreibung am Satzanfang hilft der Betonung
  let say = t.replace(/[„“"«»()]/g, '').replace(/\s*(→|–|\/)\s*/g, ', ').trim();
  jobs.set(h, { h, k, say });
}
fs.writeFileSync('jobs.json', JSON.stringify([...jobs.values()]));
console.log(jobs.size, [...jobs.values()].reduce((n, j) => n + j.k.length, 0), 'Zeichen');
