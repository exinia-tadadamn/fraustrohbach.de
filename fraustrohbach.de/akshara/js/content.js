// Fügt die sieben Sektoren zusammen.
import { lipi, matra, nada, overview as o1 } from './data/s1-3.js';
import { vibhakti, kriya, overview as o2 } from './data/s4-5.js';
import { mantra, grantha, overview as o3 } from './data/s6-7.js';
const OV = { ...o1, ...o2, ...o3 };
const L = (id, name, sub, hue, lessons, boss) => { lessons.forEach(l => { l.level = id; }); return { id, name, sub, hue: `hsl(${hue} 85% 70%)`, lessons, boss, overview: OV[id] }; };
export const LEVELS = [
  L('S1', 'Lipi-Nebel', 'Die Schrift: alle Zeichen schreiben', 262, lipi, 'Rekhā-Granthi'),
  L('S2', 'Mātrā-Nebel', 'Vokalzeichen und Verbindungen', 300, matra, 'Saṃyoga-Granthi'),
  L('S3', 'Nāda-Nebel', 'Klang, Rhythmus, Sandhi', 330, nada, 'Dhvani-Granthi'),
  L('S4', 'Vibhakti-Nebel', 'Die acht Fälle', 200, vibhakti, 'Vibhakti-Granthi'),
  L('S5', 'Kriyā-Nebel', 'Verben und Komposita', 165, kriya, 'Kriyā-Granthi'),
  L('S6', 'Mantra-Nebel', 'Mantras lesen und bauen', 225, mantra, 'Mantra-Granthi'),
  L('S7', 'Grantha-Nebel', 'Bücher lesen', 350, grantha, 'Grantha-Granthi')
];
export const LESSONS = LEVELS.flatMap(l => l.lessons);
export const lessonById = id => LESSONS.find(l => l.id === id);
export const levelById = id => LEVELS.find(l => l.id === id);
export const levelIndex = id => LEVELS.findIndex(l => l.id === id);
