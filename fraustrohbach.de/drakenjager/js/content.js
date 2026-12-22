import a0, { overview as oA0 } from './data/a0.js';
import a1, { overview as oA1 } from './data/a1.js';
import a2, { overview as oA2 } from './data/a2.js';
import b1, { overview as oB1 } from './data/b1.js';
import { b2, c1, overviewB2, overviewC1 } from './data/b2c1.js';
import { b2more, c1more, extraB1, extraB2, morePoints } from './data/b2c1-mehr.js';
overviewB2.points.push(...morePoints.B2);
overviewC1.points.push(...morePoints.C1);
import phrases from './data/phrases.js';
import { werkstatt, overviewGW } from './data/werkstatt.js';

export const LEVELS = [
  { id: 'A1.0', name: 'Lese-Nebel', sub: 'Leseregeln & Aussprache', lessons: a0, overview: oA0, hue: '#22d3ee' },
  { id: 'A1', name: 'Familien-Nebel', sub: 'Grundgrammatik', lessons: a1, overview: oA1, hue: '#4ade80' },
  { id: 'A2', name: 'Feiertags-Nebel', sub: 'Vergangenheit & Smalltalk', lessons: a2, overview: oA2, hue: '#fbbf24' },
  { id: 'B1', name: 'Erzähl-Nebel', sub: 'Nebensätze & Meinung', lessons: [...b1, ...extraB1], overview: oB1, hue: '#fb7185' },
  { id: 'B2', name: 'Formal-Nebel', sub: 'Passiv, Irrealis, Gefühle & Kunst', lessons: [...b2, ...b2more, ...extraB2], overview: overviewB2, hue: '#a78bfa', bonus: true },
  { id: 'C1', name: 'Meister-Nebel', sub: 'Register, Dolmetschen, Stil & Debatte', lessons: [...c1, ...c1more], overview: overviewC1, hue: '#f472b6', bonus: true },
  { id: 'GW', short: 'Werkstatt', name: 'Grammatik-Werkstatt', sub: 'Lücken schließen fürs freie Sprechen', lessons: werkstatt, overview: overviewGW, hue: '#2dd4bf', workshop: true }
];

export const LESSONS = LEVELS.flatMap(l => l.lessons);
export const LESSON = Object.fromEntries(LESSONS.map(l => [l.id, l]));
export const LEVEL = Object.fromEntries(LEVELS.map(l => [l.id, l]));
export const PHRASES = phrases;
export const CORE_COUNT = LEVELS.filter(l => !l.bonus).reduce((n, l) => n + l.lessons.filter(x => !x.extra).length, 0);
