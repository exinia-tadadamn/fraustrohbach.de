// Der Drachenjäger-Kater als SVG – mit allen Shop-Teilen:
// Aussehen (Fell, Kleidung, Brillen, Perücken, Hüte, Umhänge, Begleiter, Aura),
// Waffen (Krit-Chance gegen Drachen + Bonus-Sternenstaub) und einzelne Rüstungsteile
// (jedes Teil erhöht die maximale Rüstung, solange es angelegt ist).

export const FUR = {
  orange: { name: 'Rotkater', base: '#f59e0b', dark: '#b45309', light: '#fde68a', price: 0 },
  black: { name: 'Schattenkater', base: '#1f2937', dark: '#0b1220', light: '#4b5563', price: 150 },
  grey: { name: 'Nebelkater', base: '#94a3b8', dark: '#475569', light: '#e2e8f0', price: 150 },
  white: { name: 'Schneekater', base: '#f1f5f9', dark: '#cbd5e1', light: '#ffffff', price: 200 },
  cosmic: { name: 'Sternenkater', base: '#7c3aed', dark: '#4c1d95', light: '#c4b5fd', price: 400 },
  chrome: { name: 'Chrom-Kater', base: '#cbd5e1', dark: '#64748b', light: '#f8fafc', price: 350 },
  neon: { name: 'Neon-Kater', base: '#06b6d4', dark: '#0e7490', light: '#a5f3fc', price: 380 },
  mars: { name: 'Mars-Kater', base: '#c2410c', dark: '#7c2d12', light: '#fdba74', price: 300 },
  mint: { name: 'Minz-Kater', base: '#34d399', dark: '#047857', light: '#d1fae5', price: 300 },
  gold: { name: 'Goldkater', base: '#eab308', dark: '#a16207', light: '#fef9c3', price: 600 }
};

// kind: look = nur Optik · armor = Rüstungsteil (def = +max. Rüstung) · weapon = Waffe (crit %, pts = +Sternenstaub je richtiger Antwort)
export const SHOP = {
  weapon: {
    label: 'Waffen', kind: 'weapon', must: true,
    items: {
      none: { name: 'Ohne Waffe', price: 0, crit: 0, pts: 0 },
      lance: { name: 'Sternenlanze', price: 0, crit: 0, pts: 0 },
      stroop: { name: 'Stroopwafel-Schwert', price: 150, crit: 5, pts: 1, style: 'sword', c: '#d97706', c2: '#92400e' },
      knight: { name: 'Ritterschwert', price: 200, crit: 8, pts: 1, style: 'sword', c: '#e2e8f0', c2: '#a16207' },
      tulip: { name: 'Tulpen-Blaster', price: 220, crit: 5, pts: 2, style: 'blaster', c: '#e11d48', c2: '#16a34a' },
      blaster: { name: 'Strahlenpistole', price: 260, crit: 8, pts: 2, style: 'blaster', c: '#64748b', c2: '#22d3ee' },
      saberBlue: { name: 'Laserschwert Blau', price: 320, crit: 12, pts: 1, style: 'saber', c: '#38bdf8' },
      saberRed: { name: 'Laserschwert Rot', price: 320, crit: 12, pts: 1, style: 'saber', c: '#f43f5e' },
      saberGreen: { name: 'Laserschwert Grün', price: 320, crit: 12, pts: 1, style: 'saber', c: '#4ade80' },
      saberPurple: { name: 'Laserschwert Violett', price: 360, crit: 14, pts: 1, style: 'saber', c: '#c084fc' },
      axe: { name: 'Ionenaxt', price: 400, crit: 15, pts: 1, style: 'axe', c: '#22d3ee', c2: '#475569' },
      trident: { name: 'Neptun-Dreizack', price: 420, crit: 14, pts: 2, style: 'trident', c: '#2dd4bf', c2: '#94a3b8' },
      staff: { name: 'Sternenstab', price: 380, crit: 10, pts: 2, style: 'staff', c: '#fde047', c2: '#78350f' },
      plasma: { name: 'Plasmaklinge', price: 480, crit: 16, pts: 2, style: 'saber', c: '#fb923c', wide: true },
      rifle: { name: 'Plasmagewehr', price: 520, crit: 10, pts: 3, style: 'rifle', c: '#334155', c2: '#a3e635' },
      hammer: { name: 'Gravitationshammer', price: 560, crit: 25, pts: 1, style: 'hammer', c: '#7c3aed', c2: '#c4b5fd' },
      zepter: { name: 'Nebula-Zepter', price: 620, crit: 18, pts: 3, style: 'staff', c: '#e879f9', c2: '#1e1b4b' },
      scythe: { name: 'Quantensense', price: 720, crit: 25, pts: 3, style: 'scythe', c: '#a5f3fc', c2: '#0f172a' }
    }
  },
  helm: {
    label: 'Helme', kind: 'armor', excludes: 'hat',
    items: {
      leather: { name: 'Pilotenkappe', price: 90, def: 5, c: '#92400e', c2: '#fbbf24' },
      titan: { name: 'Titanhelm', price: 180, def: 10, c: '#94a3b8', c2: '#22d3ee' },
      neon: { name: 'Neon-Helm', price: 260, def: 15, c: '#0f172a', c2: '#e879f9' },
      dragon: { name: 'Drachenschuppen-Helm', price: 340, def: 20, c: '#166534', c2: '#4ade80', horns: true },
      quantum: { name: 'Quanten-Helm', price: 450, def: 25, c: '#1e1b4b', c2: '#38bdf8', horns: true }
    }
  },
  chest: {
    label: 'Brustpanzer', kind: 'armor',
    items: {
      vest: { name: 'Schutzweste', price: 120, def: 10, c: '#475569', c2: '#facc15' },
      titan: { name: 'Titan-Brustplatte', price: 240, def: 20, c: '#94a3b8', c2: '#22d3ee' },
      neon: { name: 'Neon-Harnisch', price: 340, def: 30, c: '#0f172a', c2: '#e879f9' },
      dragon: { name: 'Drachenschuppen-Brust', price: 440, def: 40, c: '#166534', c2: '#4ade80' },
      quantum: { name: 'Quanten-Kern', price: 600, def: 50, c: '#1e1b4b', c2: '#38bdf8' }
    }
  },
  shoulders: {
    label: 'Schulterplatten', kind: 'armor',
    items: {
      titan: { name: 'Titan-Schultern', price: 110, def: 5, c: '#94a3b8', c2: '#22d3ee' },
      neon: { name: 'Neon-Schultern', price: 190, def: 10, c: '#0f172a', c2: '#e879f9' },
      dragon: { name: 'Drachen-Schultern', price: 270, def: 15, c: '#166534', c2: '#4ade80', spikes: true },
      quantum: { name: 'Quanten-Schultern', price: 360, def: 20, c: '#1e1b4b', c2: '#38bdf8', spikes: true }
    }
  },
  gloves: {
    label: 'Handschuhe', kind: 'armor',
    items: {
      leather: { name: 'Lederhandschuh', price: 60, def: 3, c: '#78350f', c2: '#fbbf24' },
      titan: { name: 'Titan-Faust', price: 130, def: 6, c: '#94a3b8', c2: '#22d3ee' },
      neon: { name: 'Neon-Handschuh', price: 200, def: 10, c: '#0f172a', c2: '#e879f9' },
      power: { name: 'Kraftfaust', price: 300, def: 14, c: '#7c3aed', c2: '#fde047' }
    }
  },
  boots: {
    label: 'Stiefel', kind: 'armor',
    items: {
      leather: { name: 'Wanderstiefel', price: 70, def: 4, c: '#78350f', c2: '#fbbf24' },
      titan: { name: 'Magnetstiefel', price: 150, def: 8, c: '#94a3b8', c2: '#22d3ee' },
      neon: { name: 'Neon-Sneaker', price: 210, def: 10, c: '#f8fafc', c2: '#e879f9' },
      jet: { name: 'Raketenstiefel', price: 320, def: 14, c: '#334155', c2: '#fb923c', jet: true }
    }
  },
  shield: {
    label: 'Schilde', kind: 'armor',
    items: {
      wood: { name: 'Klompen-Schild', price: 100, def: 10, c: '#a16207', c2: '#fef3c7', shape: 'round' },
      titan: { name: 'Titanschild', price: 220, def: 20, c: '#94a3b8', c2: '#22d3ee', shape: 'kite' },
      energy: { name: 'Energieschild', price: 340, def: 30, c: '#22d3ee', c2: '#ecfeff', shape: 'energy' },
      dragon: { name: 'Drachenschild', price: 440, def: 40, c: '#166534', c2: '#4ade80', shape: 'kite' },
      orange: { name: 'Oranje-Schild', price: 260, def: 25, c: '#f97316', c2: '#ffffff', shape: 'round' }
    }
  },
  outfit: {
    label: 'Kleidung', kind: 'look', must: true,
    items: {
      suit: { name: 'Raumanzug Türkis', price: 0 },
      dragon: { name: 'Drachenschuppen-Panzer', price: 250 },
      oranje: { name: 'Oranje-Trikot', price: 180 },
      kersttrui: { name: 'Foute Kersttrui', price: 200 },
      smoking: { name: 'Smoking', price: 220 },
      knight: { name: 'Ritterrüstung', price: 300 },
      astro: { name: 'Astronautenanzug', price: 260 },
      pilot: { name: 'Piloten-Overall', price: 200 },
      cyber: { name: 'Cyber-Anzug', price: 320 },
      captain: { name: 'Kapitänsuniform', price: 300 },
      mech: { name: 'Mech-Exoskelett', price: 420 },
      nebula: { name: 'Nebula-Robe', price: 360 },
      hoodie: { name: 'Hacker-Hoodie', price: 160 },
      delft: { name: 'Delfter-Blau-Jacke', price: 240 }
    }
  },
  glasses: {
    label: 'Brillen', kind: 'look',
    items: {
      round: { name: 'Runde Lesebrille', price: 80 },
      pilot: { name: 'Pilotenbrille', price: 120 },
      star: { name: 'Sternen-Sonnenbrille', price: 150 },
      monocle: { name: 'Monokel', price: 140 },
      visor: { name: 'Cyber-Visier', price: 220 },
      hud: { name: 'HUD-Brille', price: 200 },
      scouter: { name: 'Scouter', price: 240 },
      shutter: { name: 'Shutter-Shades', price: 130 },
      threed: { name: '3D-Brille', price: 90 },
      goggles: { name: 'Raumfahrerbrille', price: 170 },
      laser: { name: 'Laser-Augen', price: 300 }
    }
  },
  wig: {
    label: 'Perücken', kind: 'look',
    items: {
      curls: { name: 'Lockenperücke', price: 120 },
      mohawk: { name: 'Neon-Irokese', price: 150 },
      long: { name: 'Lange blaue Mähne', price: 160 },
      afro: { name: 'Afro', price: 160 },
      baroque: { name: 'Barockperücke', price: 240 },
      bob: { name: 'Neon-Bob Pink', price: 170 },
      buns: { name: 'Space-Buns', price: 180 },
      flame: { name: 'Flammenhaar', price: 260 },
      spikes: { name: 'Grüne Stacheln', price: 150 },
      silver: { name: 'Silberne Androiden-Frisur', price: 220 }
    }
  },
  hat: {
    label: 'Hüte', kind: 'look', excludes: 'helm',
    items: {
      santa: { name: 'Kerstmuts', price: 90 },
      crown: { name: 'Krone', price: 300 },
      wizard: { name: 'Zauberhut', price: 180 },
      viking: { name: 'Wikingerhelm', price: 200 },
      tophat: { name: 'Zylinder', price: 160 },
      kaas: { name: 'Käsehut (Kaaskop)', price: 130 },
      helmet: { name: 'Raumhelm', price: 260 },
      antenna: { name: 'Alien-Antennen', price: 110 },
      halo: { name: 'Heiligenschein', price: 200 },
      ufo: { name: 'UFO-Hut', price: 240 },
      cap: { name: 'Raumfahrt-Cap', price: 100 },
      headset: { name: 'Funk-Headset', price: 150 },
      tulip: { name: 'Tulpenhut', price: 120 },
      horns: { name: 'Drachenhörner', price: 230 },
      beanie: { name: 'Sternen-Mütze', price: 90 }
    }
  },
  cape: {
    label: 'Umhänge & Rücken', kind: 'look',
    items: {
      red: { name: 'Roter Heldenumhang', price: 140 },
      star: { name: 'Sternenumhang', price: 200 },
      gold: { name: 'Goldumhang', price: 320 },
      neon: { name: 'Neon-Umhang', price: 220 },
      void: { name: 'Void-Umhang', price: 260 },
      oranje: { name: 'Oranje-Umhang', price: 160 },
      jetpack: { name: 'Jetpack', price: 380 },
      wings: { name: 'Energie-Flügel', price: 450 }
    }
  },
  pet: {
    label: 'Begleiter', kind: 'look',
    items: {
      drone: { name: 'Mini-Drohne', price: 180 },
      robot: { name: 'Robo-Maus', price: 200 },
      ufo: { name: 'Mini-UFO', price: 220 },
      star: { name: 'Glücksstern', price: 150 },
      dragonling: { name: 'Babydrache', price: 400 },
      planet: { name: 'Taschen-Planet', price: 260 },
      herring: { name: 'Hering-Ballon', price: 120 },
      duck: { name: 'Astro-Ente', price: 160 }
    }
  },
  aura: {
    label: 'Auren', kind: 'look',
    items: {
      cyan: { name: 'Türkis-Aura', price: 200, c: '#22d3ee' },
      gold: { name: 'Gold-Aura', price: 300, c: '#facc15' },
      purple: { name: 'Nebel-Aura', price: 260, c: '#a855f7' },
      fire: { name: 'Feuer-Aura', price: 320, c: '#f97316' },
      green: { name: 'Polarlicht', price: 340, c: '#4ade80', c2: '#22d3ee' },
      stars: { name: 'Sternenstaub-Aura', price: 380, c: '#e2e8f0', stars: true }
    }
  }
};

export const GEAR = {
  shieldcell: { name: 'Schildzelle', desc: '+10 Rüstung', price: 50 },
  armor20: { name: 'Rüstungsplatte', desc: '+20 Rüstung (schützt vor HP-Verlust)', price: 100 },
  armor50: { name: 'Schild-Generator', desc: '+50 Rüstung', price: 220 },
  medkit: { name: 'Medkit', desc: '+25 HP', price: 50 },
  repair: { name: 'Reparatur-Kit', desc: '+50 HP', price: 90 },
  fullrepair: { name: 'Nano-Heilung', desc: 'HP komplett auffüllen', price: 200 },
  revive: { name: 'Rettungskapsel', desc: 'Bei 0 HP: volle Heilung ohne Sternenstaub-Verlust (1 Stück)', price: 150 },
  hint: { name: 'Hinweis-Kristall', desc: 'Streicht 2 falsche Antworten (1 Stück)', price: 40 },
  hint3: { name: 'Kristall-Paket', desc: '3 Hinweis-Kristalle', price: 100 },
  boost: { name: 'Booster-Zünder', desc: 'Startet sofort 15 s doppelte Punkte (1 Stück)', price: 70 },
  boost3: { name: 'Booster-Paket', desc: '3 Booster-Zünder', price: 180 },
  maxhp: { name: 'Hüllen-Upgrade', desc: '+10 maximale HP (dauerhaft)', price: 350 },
  maxarmor: { name: 'Panzer-Upgrade', desc: '+25 maximale Rüstung (dauerhaft)', price: 300 },
  xpchip: { name: 'Lern-Chip', desc: '+50 Erfahrung', price: 120 }
};

// Werte der angelegten Teile
export function gearStats(eq = {}) {
  let def = 0, crit = 0, pts = 0;
  for (const slot of ['helm', 'chest', 'shoulders', 'gloves', 'boots', 'shield']) {
    const it = eq[slot] && SHOP[slot].items[eq[slot]];
    if (it) def += it.def || 0;
  }
  const w = SHOP.weapon.items[eq.weapon || 'lance'];
  if (w) { crit += w.crit || 0; pts += w.pts || 0; }
  return { def, crit, pts };
}

// ---------- Zeichnungen ----------
function outfitSVG(id) {
  const body = (fill, extra = '') => `<rect x="62" y="122" width="76" height="86" rx="30" fill="${fill}"/>${extra}`;
  switch (id) {
    case 'dragon': return body('#166534', `<g fill="#22c55e" opacity=".8">${[0, 1, 2, 3].map(r => [0, 1, 2].map(c => `<path d="M${74 + c * 18 + (r % 2) * 9} ${140 + r * 15} q9 -10 18 0 q-9 8 -18 0z"/>`).join('')).join('')}</g><rect x="62" y="180" width="76" height="8" fill="#a16207"/>`);
    case 'oranje': return body('#f97316', `<text x="100" y="178" text-anchor="middle" font-family="Space Grotesk,sans-serif" font-weight="700" font-size="34" fill="#fff">7</text><path d="M80 124 L100 140 L120 124" stroke="#fff" stroke-width="4" fill="none"/>`);
    case 'kersttrui': return body('#b91c1c', `<path d="M64 150 l9 -8 l9 8 l9 -8 l9 8 l9 -8 l9 8 l9 -8 l9 8" stroke="#fff" stroke-width="4" fill="none"/><path d="M100 158 l14 26 h-28z" fill="#15803d"/><circle cx="100" cy="156" r="3" fill="#facc15"/><path d="M64 196 l9 -8 l9 8 l9 -8 l9 8 l9 -8 l9 8 l9 -8 l9 8" stroke="#fff" stroke-width="4" fill="none"/>`);
    case 'smoking': return body('#0f172a', `<path d="M86 124 L100 170 L114 124z" fill="#f8fafc"/><path d="M90 132 l10 6 l10 -6 v10 l-10 -6 l-10 6z" fill="#e11d48"/><circle cx="100" cy="158" r="2.5" fill="#0f172a"/><circle cx="100" cy="166" r="2.5" fill="#0f172a"/>`);
    case 'knight': return body('#94a3b8', `<rect x="66" y="128" width="68" height="20" rx="6" fill="#cbd5e1"/><rect x="66" y="152" width="68" height="20" rx="6" fill="#cbd5e1"/><rect x="66" y="176" width="68" height="20" rx="6" fill="#cbd5e1"/><path d="M100 132 v60 M86 150 h28" stroke="#b91c1c" stroke-width="5"/>`);
    case 'astro': return body('#f8fafc', `<rect x="78" y="140" width="44" height="30" rx="4" fill="#cbd5e1"/><circle cx="88" cy="150" r="4" fill="#ef4444"/><circle cx="100" cy="150" r="4" fill="#22c55e"/><circle cx="112" cy="150" r="4" fill="#3b82f6"/><rect x="84" y="160" width="32" height="4" fill="#64748b"/><rect x="62" y="186" width="76" height="8" fill="#f97316"/>`);
    case 'pilot': return body('#4d7c0f', `<path d="M100 124 v84" stroke="#365314" stroke-width="3"/><rect x="70" y="140" width="18" height="12" fill="#365314"/><rect x="112" y="140" width="18" height="12" fill="#365314"/><rect x="72" y="128" width="14" height="6" fill="#facc15"/>`);
    case 'cyber': return body('#0f172a', `<path d="M70 132 h20 l10 12 h28 M70 196 h18 l10 -14 h30 M100 124 v20 M88 160 h24" stroke="#e879f9" stroke-width="2.5" fill="none"/><circle cx="100" cy="160" r="6" fill="#22d3ee"/>`);
    case 'captain': return body('#1e3a8a', `<path d="M86 124 L100 150 L114 124z" fill="#f8fafc"/><g fill="#facc15"><circle cx="90" cy="166" r="3"/><circle cx="110" cy="166" r="3"/><circle cx="90" cy="182" r="3"/><circle cx="110" cy="182" r="3"/></g><rect x="62" y="128" width="16" height="6" fill="#facc15"/><rect x="122" y="128" width="16" height="6" fill="#facc15"/>`);
    case 'mech': return body('#334155', `<rect x="68" y="128" width="64" height="36" rx="6" fill="#475569" stroke="#fb923c" stroke-width="2"/><circle cx="100" cy="146" r="10" fill="#0f172a" stroke="#fb923c" stroke-width="3"/><circle cx="100" cy="146" r="4" fill="#fde047"/><rect x="70" y="170" width="10" height="34" fill="#64748b"/><rect x="120" y="170" width="10" height="34" fill="#64748b"/><path d="M84 176 h32 M84 186 h32 M84 196 h32" stroke="#94a3b8" stroke-width="3"/>`);
    case 'nebula': return body('#312e81', `<path d="M62 150 Q100 120 138 160 Q100 150 62 190Z" fill="#7c3aed" opacity=".7"/><path d="M70 196 Q100 170 136 190" stroke="#f0abfc" stroke-width="3" fill="none"/>${[[76, 140], [122, 148], [96, 176], [118, 196], [80, 200]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="#fde68a"/>`).join('')}`);
    case 'hoodie': return body('#374151', `<path d="M74 124 Q100 150 126 124" stroke="#1f2937" stroke-width="8" fill="none"/><path d="M92 136 v20 M108 136 v20" stroke="#e5e7eb" stroke-width="2"/><rect x="78" y="176" width="44" height="18" rx="4" fill="#1f2937"/><text x="100" y="170" text-anchor="middle" font-family="monospace" font-size="11" fill="#4ade80">&lt;/&gt;</text>`);
    case 'delft': return body('#f8fafc', `<g stroke="#1d4ed8" stroke-width="2.5" fill="none"><circle cx="100" cy="160" r="14"/><path d="M100 146 v28 M86 160 h28 M90 150 l20 20 M110 150 l-20 20"/><path d="M66 136 q8 -8 16 0 q8 8 16 0 M102 136 q8 -8 16 0 q8 8 16 0 M66 194 q8 -8 16 0 q8 8 16 0 M102 194 q8 -8 16 0 q8 8 16 0"/></g>`);
    default: return body('#0e7490', `<rect x="62" y="176" width="76" height="8" fill="#22d3ee"/><circle cx="100" cy="150" r="10" fill="#020617" stroke="#22d3ee" stroke-width="3"/><path d="M95 150 l4 4 l7 -8" stroke="#22d3ee" stroke-width="3" fill="none"/>`);
  }
}

function capeSVG(id) {
  if (id === 'jetpack') return '<rect x="58" y="120" width="22" height="58" rx="8" fill="#64748b"/><rect x="120" y="120" width="22" height="58" rx="8" fill="#64748b"/><path d="M62 178 l7 26 l7 -26z M124 178 l7 26 l7 -26z" fill="#fb923c"/><path d="M65 178 l4 16 l4 -16z M127 178 l4 16 l4 -16z" fill="#fde047"/>';
  if (id === 'wings') return '<g opacity=".85"><path d="M70 140 Q10 100 6 60 Q40 90 66 104 Q20 70 24 30 Q60 80 76 120Z" fill="#22d3ee" opacity=".55"/><path d="M130 140 Q190 100 194 60 Q160 90 134 104 Q180 70 176 30 Q140 80 124 120Z" fill="#22d3ee" opacity=".55"/></g>';
  const color = { red: '#dc2626', star: '#1e1b4b', gold: '#ca8a04', neon: '#c026d3', void: '#020617', oranje: '#f97316' }[id];
  if (!color) return '';
  const stars = id === 'star' || id === 'void' ? [[70, 170], [128, 160], [92, 210], [140, 205], [60, 215], [112, 188]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="${id === 'void' ? '#a5f3fc' : '#fde68a'}"/>`).join('') : '';
  const edge = id === 'neon' ? '<path d="M64 124 Q30 190 44 232 L156 232 Q170 190 136 124" stroke="#22d3ee" stroke-width="3" fill="none"/>' : id === 'void' ? '<path d="M64 124 Q30 190 44 232 L156 232 Q170 190 136 124" stroke="#7c3aed" stroke-width="2" fill="none"/>' : '';
  return `<path d="M64 124 Q30 190 44 232 L156 232 Q170 190 136 124 Z" fill="${color}"/>${stars}${edge}`;
}

function wigBack(id) {
  switch (id) {
    case 'long': return '<path d="M52 70 Q40 150 58 190 L80 160 L80 90 Z M148 70 Q160 150 142 190 L120 160 L120 90 Z" fill="#2563eb"/>';
    case 'afro': return '<circle cx="100" cy="66" r="62" fill="#3f2a1d"/>';
    case 'baroque': return '<g fill="#f8fafc"><circle cx="54" cy="96" r="14"/><circle cx="52" cy="120" r="13"/><circle cx="146" cy="96" r="14"/><circle cx="148" cy="120" r="13"/></g>';
    case 'bob': return '<path d="M48 70 Q46 120 60 128 L140 128 Q154 120 152 70 Q100 20 48 70Z" fill="#ec4899"/>';
    case 'silver': return '<path d="M140 80 Q170 120 150 170 Q146 130 130 110Z" fill="#e2e8f0"/>';
    default: return '';
  }
}

function wigFront(id) {
  switch (id) {
    case 'curls': return `<g fill="#92400e">${[[62, 56], [74, 46], [88, 40], [102, 38], [116, 40], [130, 46], [140, 56]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="12"/>`).join('')}</g>`;
    case 'mohawk': return '<path d="M84 50 L90 14 L98 44 L104 8 L110 44 L118 16 L118 52 Z" fill="#e11d48"/>';
    case 'long': return '<path d="M56 64 Q100 30 144 64 Q130 52 100 52 Q70 52 56 64Z" fill="#2563eb"/>';
    case 'baroque': return '<path d="M54 70 Q100 20 146 70 Q120 54 100 56 Q80 54 54 70Z" fill="#f8fafc"/><g fill="#f8fafc"><circle cx="64" cy="56" r="10"/><circle cx="136" cy="56" r="10"/></g>';
    case 'bob': return '<path d="M54 74 Q100 26 146 74 L146 64 Q100 30 54 64Z" fill="#f472b6"/><rect x="56" y="62" width="88" height="10" fill="#ec4899"/>';
    case 'buns': return '<circle cx="64" cy="40" r="16" fill="#7c3aed"/><circle cx="136" cy="40" r="16" fill="#7c3aed"/><path d="M56 66 Q100 34 144 66 Q100 50 56 66Z" fill="#7c3aed"/>';
    case 'flame': return '<path d="M64 60 Q58 30 76 14 Q76 34 88 36 Q86 10 104 0 Q102 26 116 30 Q118 12 132 10 Q126 34 140 60 Q100 44 64 60Z" fill="#f97316"/><path d="M80 56 Q80 36 92 28 Q92 44 104 44 Q106 26 118 22 Q116 42 126 56 Q100 48 80 56Z" fill="#fde047"/>';
    case 'spikes': return '<path d="M60 62 L56 30 L74 50 L76 20 L92 46 L100 12 L108 46 L124 20 L126 50 L144 30 L140 62 Q100 44 60 62Z" fill="#22c55e"/>';
    case 'silver': return '<path d="M54 74 Q60 34 100 34 Q140 34 146 74 Q126 50 100 52 Q76 52 54 74Z" fill="#e2e8f0"/><path d="M60 68 Q80 50 100 52" stroke="#94a3b8" stroke-width="2" fill="none"/>';
    default: return '';
  }
}

function hatSVG(id) {
  switch (id) {
    case 'santa': return '<path d="M60 56 Q96 -6 150 20 L130 56 Z" fill="#dc2626"/><rect x="54" y="50" width="96" height="14" rx="7" fill="#f8fafc"/><circle cx="152" cy="22" r="9" fill="#f8fafc"/>';
    case 'crown': return '<path d="M66 54 L70 22 L84 40 L100 14 L116 40 L130 22 L134 54 Z" fill="#facc15" stroke="#a16207" stroke-width="2"/><circle cx="100" cy="40" r="4" fill="#e11d48"/><circle cx="80" cy="46" r="3" fill="#22d3ee"/><circle cx="120" cy="46" r="3" fill="#22d3ee"/>';
    case 'wizard': return '<path d="M62 58 L104 -4 L140 58 Z" fill="#6d28d9"/><ellipse cx="100" cy="58" rx="50" ry="8" fill="#5b21b6"/><path d="M104 22 l3 6 l6 1 l-5 4 l1 6 l-5 -3 l-5 3 l1 -6 l-5 -4 l6 -1z" fill="#fde68a"/>';
    case 'viking': return '<path d="M58 60 Q100 4 142 60 Z" fill="#94a3b8"/><rect x="56" y="54" width="88" height="10" fill="#78716c"/><path d="M60 50 Q36 40 40 12 Q50 34 66 40Z M140 50 Q164 40 160 12 Q150 34 134 40Z" fill="#fef3c7"/>';
    case 'tophat': return '<rect x="72" y="8" width="56" height="44" fill="#0f172a"/><rect x="72" y="40" width="56" height="8" fill="#e11d48"/><rect x="58" y="50" width="84" height="8" rx="4" fill="#0f172a"/>';
    case 'kaas': return '<path d="M58 58 L142 58 L120 18 Z" fill="#facc15"/><path d="M120 18 L142 58 L150 50 Z" fill="#eab308"/><circle cx="96" cy="46" r="5" fill="#ca8a04"/><circle cx="118" cy="38" r="4" fill="#ca8a04"/><circle cx="80" cy="54" r="3" fill="#ca8a04"/>';
    case 'helmet': return '<circle cx="100" cy="86" r="66" fill="rgba(34,211,238,.12)" stroke="#22d3ee" stroke-width="4"/><path d="M60 50 Q80 30 104 28" stroke="#ffffff" stroke-width="5" fill="none" opacity=".6" stroke-linecap="round"/>';
    case 'antenna': return '<path d="M84 46 Q76 24 70 10 M116 46 Q124 24 130 10" stroke="#4ade80" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="70" cy="10" r="7" fill="#a3e635"/><circle cx="130" cy="10" r="7" fill="#a3e635"/>';
    case 'halo': return '<ellipse cx="100" cy="22" rx="34" ry="9" fill="none" stroke="#fde047" stroke-width="5"/><ellipse cx="100" cy="22" rx="34" ry="9" fill="none" stroke="#fef9c3" stroke-width="1.5"/>';
    case 'ufo': return '<ellipse cx="100" cy="44" rx="56" ry="12" fill="#94a3b8"/><path d="M76 42 Q100 6 124 42Z" fill="rgba(34,211,238,.5)" stroke="#22d3ee" stroke-width="2"/>' + [66, 84, 100, 116, 134].map(x => `<circle cx="${x}" cy="46" r="3" fill="#fde047"/>`).join('');
    case 'cap': return '<path d="M58 58 Q60 22 100 22 Q140 22 142 58Z" fill="#1d4ed8"/><path d="M58 56 Q30 58 26 66 L60 64Z" fill="#1e3a8a"/><circle cx="104" cy="40" r="8" fill="#f8fafc"/><path d="M98 40 h12 M104 34 v12" stroke="#dc2626" stroke-width="2.5"/>';
    case 'headset': return '<path d="M50 84 Q50 30 100 30 Q150 30 150 84" stroke="#334155" stroke-width="7" fill="none"/><rect x="40" y="74" width="16" height="26" rx="6" fill="#0f172a" stroke="#22d3ee" stroke-width="2"/><rect x="144" y="74" width="16" height="26" rx="6" fill="#0f172a" stroke="#22d3ee" stroke-width="2"/><path d="M48 98 Q56 120 80 116" stroke="#334155" stroke-width="3" fill="none"/><circle cx="82" cy="116" r="4" fill="#22d3ee"/>';
    case 'tulip': return '<path d="M100 54 v-14" stroke="#16a34a" stroke-width="4"/><path d="M82 40 Q80 8 92 14 L100 26 L108 14 Q120 8 118 40 Q100 50 82 40Z" fill="#e11d48"/><path d="M100 26 Q96 12 100 4 Q104 12 100 26Z" fill="#fb7185"/><ellipse cx="100" cy="56" rx="48" ry="7" fill="#15803d"/>';
    case 'horns': return '<path d="M70 52 Q52 30 60 4 Q72 28 84 44Z M130 52 Q148 30 140 4 Q128 28 116 44Z" fill="#fde68a" stroke="#a16207" stroke-width="2"/>';
    case 'beanie': return '<path d="M58 60 Q58 18 100 18 Q142 18 142 60Z" fill="#1e1b4b"/><rect x="56" y="52" width="88" height="12" rx="4" fill="#312e81"/><circle cx="100" cy="14" r="8" fill="#fde047"/><path d="M80 36 l2 4 l4 .5 l-3 3 l1 4 l-4 -2 l-4 2 l1 -4 l-3 -3 l4 -.5z M118 32 l2 4 l4 .5 l-3 3 l1 4 l-4 -2 l-4 2 l1 -4 l-3 -3 l4 -.5z" fill="#fde047"/>';
    default: return '';
  }
}

function glassesSVG(id) {
  switch (id) {
    case 'round': return '<g fill="rgba(255,255,255,.15)" stroke="#1f2937" stroke-width="3"><circle cx="82" cy="84" r="13"/><circle cx="118" cy="84" r="13"/></g><path d="M95 84 h10" stroke="#1f2937" stroke-width="3"/>';
    case 'pilot': return '<g fill="#0f172a" stroke="#ca8a04" stroke-width="2.5" opacity=".95"><path d="M66 76 h30 q0 20 -15 20 q-15 0 -15 -20z"/><path d="M104 76 h30 q0 20 -15 20 q-15 0 -15 -20z"/></g><path d="M96 78 h8" stroke="#ca8a04" stroke-width="2.5"/>';
    case 'star': return `<g fill="#ec4899" stroke="#9d174d" stroke-width="2">${[82, 118].map(x => `<path d="M${x} 70 l4 9 l10 1 l-7 7 l2 10 l-9 -5 l-9 5 l2 -10 l-7 -7 l10 -1z"/>`).join('')}</g><path d="M93 84 h14" stroke="#9d174d" stroke-width="2"/>`;
    case 'monocle': return '<circle cx="118" cy="84" r="13" fill="rgba(255,255,255,.18)" stroke="#ca8a04" stroke-width="3"/><path d="M130 90 Q140 120 128 140" stroke="#ca8a04" stroke-width="1.5" fill="none"/>';
    case 'visor': return '<rect x="62" y="74" width="76" height="20" rx="10" fill="rgba(34,211,238,.55)" stroke="#22d3ee" stroke-width="2"/><rect x="66" y="78" width="30" height="4" rx="2" fill="#ffffff" opacity=".6"/>';
    case 'hud': return '<rect x="64" y="74" width="72" height="18" fill="rgba(74,222,128,.25)" stroke="#4ade80" stroke-width="2"/><path d="M70 80 h14 M70 85 h8 M118 80 h12" stroke="#4ade80" stroke-width="1.5"/><circle cx="118" cy="84" r="4" fill="none" stroke="#4ade80" stroke-width="1.5"/>';
    case 'scouter': return '<rect x="108" y="72" width="24" height="18" fill="rgba(239,68,68,.55)" stroke="#f87171" stroke-width="2"/><path d="M132 80 h14 v18" stroke="#64748b" stroke-width="4" fill="none"/><path d="M112 76 h10" stroke="#fff" stroke-width="1.5" opacity=".7"/>';
    case 'shutter': return '<g stroke="#f8fafc" stroke-width="2.5">' + [74, 79, 84, 89, 94].map(y => `<path d="M66 ${y} h30 M104 ${y} h30"/>`).join('') + '</g><rect x="66" y="72" width="30" height="24" fill="none" stroke="#e879f9" stroke-width="2.5"/><rect x="104" y="72" width="30" height="24" fill="none" stroke="#e879f9" stroke-width="2.5"/>';
    case 'threed': return '<rect x="66" y="74" width="30" height="20" fill="rgba(239,68,68,.6)" stroke="#f8fafc" stroke-width="3"/><rect x="104" y="74" width="30" height="20" fill="rgba(59,130,246,.6)" stroke="#f8fafc" stroke-width="3"/><path d="M96 82 h8" stroke="#f8fafc" stroke-width="3"/>';
    case 'goggles': return '<path d="M52 84 h96" stroke="#78350f" stroke-width="6"/><circle cx="82" cy="84" r="14" fill="rgba(253,224,71,.4)" stroke="#a16207" stroke-width="4"/><circle cx="118" cy="84" r="14" fill="rgba(253,224,71,.4)" stroke="#a16207" stroke-width="4"/>';
    case 'laser': return '<ellipse cx="82" cy="84" rx="9" ry="11" fill="#ef4444"/><ellipse cx="118" cy="84" rx="9" ry="11" fill="#ef4444"/><path d="M82 84 L0 110 M118 84 L200 110" stroke="#f87171" stroke-width="3" opacity=".8"/><circle cx="82" cy="84" r="3" fill="#fff"/><circle cx="118" cy="84" r="3" fill="#fff"/>';
    default: return '';
  }
}

function weaponSVG(id) {
  if (id === 'none') return '';
  const w = SHOP.weapon.items[id];
  if (!w || id === 'lance') return '<g class="lance"><rect x="34" y="70" width="6" height="160" rx="3" fill="#cbd5e1"/><path d="M37 30 L46 70 L28 70 Z" fill="#22d3ee"/><circle cx="37" cy="58" r="14" fill="#22d3ee" opacity=".25"/></g>';
  const { c, c2 } = w;
  switch (w.style) {
    case 'saber': {
      const wdt = w.wide ? 12 : 8;
      return `<g class="weapon"><rect x="${37 - wdt / 2 - 4}" y="40" width="${wdt + 8}" height="112" rx="${wdt}" fill="${c}" opacity=".3"/><rect x="${37 - wdt / 2}" y="42" width="${wdt}" height="110" rx="${wdt / 2}" fill="${c}"/><rect x="${37 - wdt / 4}" y="46" width="${wdt / 2}" height="100" rx="2" fill="#ffffff" opacity=".8"/><rect x="31" y="150" width="12" height="30" rx="3" fill="#475569"/><rect x="29" y="150" width="16" height="5" fill="#94a3b8"/></g>`;
    }
    case 'sword': return `<g class="weapon"><path d="M33 140 L33 52 L37 40 L41 52 L41 140Z" fill="${c}" stroke="#64748b" stroke-width="1"/><rect x="22" y="138" width="30" height="7" rx="3" fill="${c2}"/><rect x="34" y="145" width="6" height="30" fill="#78350f"/><circle cx="37" cy="178" r="5" fill="${c2}"/>${id === 'stroop' ? '<path d="M33 60 h8 M33 72 h8 M33 84 h8 M33 96 h8 M33 108 h8 M33 120 h8" stroke="#92400e" stroke-width="1.5"/>' : ''}</g>`;
    case 'blaster': return `<g class="weapon"><rect x="22" y="128" width="40" height="14" rx="4" fill="${c}"/><rect x="10" y="131" width="14" height="8" rx="2" fill="${c2}"/><rect x="40" y="140" width="10" height="22" rx="3" fill="${c}"/><circle cx="8" cy="135" r="4" fill="${c2}" opacity=".8"/>${id === 'tulip' ? '<path d="M8 135 Q0 120 6 116 L10 124 L14 116 Q20 120 12 135Z" fill="#e11d48"/>' : ''}</g>`;
    case 'rifle': return `<g class="weapon"><rect x="30" y="60" width="12" height="110" rx="3" fill="${c}"/><rect x="27" y="90" width="18" height="30" rx="3" fill="#475569"/><rect x="33" y="40" width="6" height="22" fill="${c2}"/><circle cx="36" cy="40" r="5" fill="${c2}"/><rect x="42" y="96" width="8" height="18" fill="${c2}" opacity=".7"/></g>`;
    case 'staff': return `<g class="weapon"><rect x="34" y="60" width="6" height="170" rx="3" fill="${c2}"/><circle cx="37" cy="46" r="20" fill="${c}" opacity=".25"/><circle cx="37" cy="46" r="12" fill="${c}"/><circle cx="33" cy="42" r="4" fill="#fff" opacity=".7"/><path d="M25 62 Q37 54 49 62" stroke="${c}" stroke-width="3" fill="none"/></g>`;
    case 'axe': return `<g class="weapon"><rect x="34" y="40" width="6" height="190" rx="3" fill="${c2}"/><path d="M40 50 Q74 46 70 84 Q56 70 40 76Z" fill="${c}"/><path d="M34 50 Q8 56 12 80 Q22 70 34 72Z" fill="${c}" opacity=".7"/></g>`;
    case 'trident': return `<g class="weapon"><rect x="34" y="60" width="6" height="170" rx="3" fill="${c2}"/><path d="M22 60 Q37 70 52 60 L52 30 L48 44 L46 58 Q40 62 40 30 L37 18 L34 30 Q34 62 28 58 L26 44 L22 30Z" fill="${c}"/></g>`;
    case 'hammer': return `<g class="weapon"><rect x="34" y="70" width="6" height="160" rx="3" fill="#334155"/><rect x="14" y="40" width="46" height="34" rx="6" fill="${c}"/><rect x="18" y="46" width="38" height="6" fill="${c2}" opacity=".7"/><circle cx="37" cy="57" r="22" fill="${c2}" opacity=".18"/></g>`;
    case 'scythe': return `<g class="weapon"><rect x="34" y="30" width="6" height="200" rx="3" fill="${c2}" stroke="${c}" stroke-width="1"/><path d="M40 34 Q96 30 106 76 Q86 50 40 50Z" fill="${c}"/><path d="M44 38 Q90 38 100 66" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/></g>`;
    default: return '';
  }
}

function helmSVG(id) {
  const h = SHOP.helm.items[id];
  if (!h) return '';
  if (id === 'leather') return `<path d="M52 76 Q50 30 100 28 Q150 30 148 76 L138 76 Q136 44 100 42 Q64 44 62 76Z" fill="${h.c}"/><path d="M62 52 Q100 38 138 52" stroke="${h.c2}" stroke-width="3" fill="none"/>`;
  const horns = h.horns ? `<path d="M64 46 Q44 28 50 6 Q60 26 76 36Z M136 46 Q156 28 150 6 Q140 26 124 36Z" fill="${h.c2}"/>` : '';
  return `${horns}<path d="M50 80 Q48 24 100 22 Q152 24 150 80 L140 82 L138 60 Q100 48 62 60 L60 82Z" fill="${h.c}" stroke="${h.c2}" stroke-width="2"/><path d="M90 26 L100 18 L110 26 L106 50 L94 50Z" fill="${h.c2}" opacity=".85"/><rect x="62" y="58" width="76" height="6" rx="3" fill="${h.c2}" opacity=".7"/>`;
}

function chestSVG(id) {
  const a = SHOP.chest.items[id];
  if (!a) return '';
  return `<path d="M66 130 Q100 120 134 130 L130 186 Q100 198 70 186Z" fill="${a.c}" stroke="${a.c2}" stroke-width="2.5"/><path d="M100 128 v62 M74 150 Q100 160 126 150" stroke="${a.c2}" stroke-width="2" fill="none" opacity=".8"/>${id === 'quantum' || id === 'neon' ? `<circle cx="100" cy="146" r="8" fill="${a.c2}"/><circle cx="100" cy="146" r="14" fill="${a.c2}" opacity=".25"/>` : ''}${id === 'dragon' ? `<g fill="${a.c2}" opacity=".7">${[0, 1, 2].map(r => [0, 1].map(c => `<path d="M${80 + c * 22 + (r % 2) * 10} ${160 + r * 10} q8 -8 16 0 q-8 6 -16 0z"/>`).join('')).join('')}</g>` : ''}`;
}

function shouldersSVG(id) {
  const a = SHOP.shoulders.items[id];
  if (!a) return '';
  const pad = x => `<ellipse cx="${x}" cy="130" rx="18" ry="12" fill="${a.c}" stroke="${a.c2}" stroke-width="2.5"/>`;
  const spikes = a.spikes ? `<path d="M56 122 l-6 -12 l12 6z M144 122 l6 -12 l-12 6z M68 120 l-2 -12 l8 9z M132 120 l2 -12 l-8 9z" fill="${a.c2}"/>` : '';
  return `${pad(64)}${pad(136)}${spikes}`;
}

function glovesSVG(id) {
  const a = SHOP.gloves.items[id];
  if (!a) return '';
  return `<ellipse cx="50" cy="150" rx="16" ry="12" fill="${a.c}"/><rect x="54" y="140" width="12" height="20" rx="4" fill="${a.c2}"/>${id === 'power' ? '<path d="M44 144 l4 6 l-4 6 M52 144 l4 6 l-4 6" stroke="#fde047" stroke-width="2" fill="none"/>' : ''}`;
}

function bootsSVG(id) {
  const a = SHOP.boots.items[id];
  if (!a) return '';
  const boot = x => `<path d="M${x - 14} 198 h28 v10 q4 0 4 6 q0 8 -12 8 h-24 q-8 0 -8 -8 q0 -6 12 -6z" fill="${a.c}"/><rect x="${x - 14}" y="198" width="28" height="5" fill="${a.c2}"/>`;
  const jet = a.jet ? `<path d="M74 222 l8 16 l8 -16z M110 222 l8 16 l8 -16z" fill="#fb923c"/><path d="M78 222 l4 9 l4 -9z M114 222 l4 9 l4 -9z" fill="#fde047"/>` : '';
  return `${jet}${boot(82)}${boot(118)}`;
}

function shieldSVG(id) {
  const a = SHOP.shield.items[id];
  if (!a) return '';
  if (a.shape === 'round') return `<circle cx="152" cy="168" r="26" fill="${a.c}" stroke="${a.c2}" stroke-width="4"/><circle cx="152" cy="168" r="8" fill="${a.c2}"/>${id === 'orange' ? '<path d="M140 160 h24 M140 168 h24 M140 176 h24" stroke="#fff" stroke-width="2"/>' : ''}`;
  if (a.shape === 'energy') return `<path d="M152 136 L180 146 Q180 186 152 202 Q124 186 124 146Z" fill="${a.c}" opacity=".35" stroke="${a.c}" stroke-width="3"/><path d="M152 146 L170 152 Q170 180 152 192" stroke="${a.c2}" stroke-width="2" fill="none" opacity=".8"/>`;
  return `<path d="M152 136 L180 146 Q180 186 152 204 Q124 186 124 146Z" fill="${a.c}" stroke="${a.c2}" stroke-width="3"/><path d="M152 146 v48 M134 160 h36" stroke="${a.c2}" stroke-width="4"/>`;
}

function petSVG(id) {
  switch (id) {
    case 'drone': return '<g class="pet"><rect x="160" y="34" width="26" height="12" rx="5" fill="#475569"/><circle cx="173" cy="40" r="4" fill="#22d3ee"/><path d="M156 30 h12 M178 30 h12" stroke="#94a3b8" stroke-width="2"/><path d="M162 30 v4 M184 30 v4" stroke="#94a3b8" stroke-width="2"/></g>';
    case 'robot': return '<g class="pet"><rect x="164" y="30" width="22" height="18" rx="4" fill="#94a3b8"/><circle cx="170" cy="28" r="6" fill="#94a3b8"/><circle cx="182" cy="28" r="6" fill="#94a3b8"/><circle cx="171" cy="38" r="2.5" fill="#ef4444"/><circle cx="179" cy="38" r="2.5" fill="#ef4444"/><path d="M186 44 q10 2 8 12" stroke="#64748b" stroke-width="2" fill="none"/></g>';
    case 'ufo': return '<g class="pet"><ellipse cx="174" cy="40" rx="20" ry="6" fill="#94a3b8"/><path d="M164 38 Q174 22 184 38Z" fill="rgba(74,222,128,.6)" stroke="#4ade80" stroke-width="1.5"/><path d="M166 46 L160 66 L188 66 L182 46Z" fill="#fde047" opacity=".25"/></g>';
    case 'star': return '<g class="pet"><path d="M174 22 l5 11 l12 1 l-9 8 l3 12 l-11 -6 l-11 6 l3 -12 l-9 -8 l12 -1z" fill="#fde047" stroke="#ca8a04" stroke-width="1.5"/><circle cx="170" cy="36" r="1.5" fill="#0f172a"/><circle cx="178" cy="36" r="1.5" fill="#0f172a"/></g>';
    case 'dragonling': return '<g class="pet"><path d="M160 36 Q150 20 156 14 Q162 26 168 30Z M188 36 Q198 20 192 14 Q186 26 180 30Z" fill="#4ade80" opacity=".8"/><circle cx="174" cy="40" r="12" fill="#16a34a"/><circle cx="170" cy="38" r="2.5" fill="#fef08a"/><circle cx="178" cy="38" r="2.5" fill="#fef08a"/><path d="M168 30 l-2 -8 l5 6z M180 30 l2 -8 l-5 6z" fill="#fde68a"/><path d="M186 44 q6 6 0 10" stroke="#16a34a" stroke-width="3" fill="none"/></g>';
    case 'planet': return '<g class="pet"><circle cx="174" cy="38" r="12" fill="#f97316"/><path d="M166 34 q8 4 16 0 M164 42 q10 4 20 0" stroke="#fdba74" stroke-width="2" fill="none"/><ellipse cx="174" cy="38" rx="22" ry="6" fill="none" stroke="#fde68a" stroke-width="2.5" transform="rotate(-15 174 38)"/></g>';
    case 'herring': return '<g class="pet"><path d="M156 40 Q172 26 188 38 L196 30 L194 46 L188 42 Q172 54 156 40Z" fill="#94a3b8"/><circle cx="162" cy="38" r="2" fill="#0f172a"/><path d="M176 50 Q170 70 160 90" stroke="#e2e8f0" stroke-width="1" fill="none"/></g>';
    case 'duck': return '<g class="pet"><ellipse cx="176" cy="44" rx="12" ry="9" fill="#facc15"/><circle cx="170" cy="32" r="8" fill="#facc15"/><path d="M162 32 l-7 2 l7 3z" fill="#f97316"/><circle cx="168" cy="30" r="1.5" fill="#0f172a"/><circle cx="170" cy="32" r="12" fill="rgba(34,211,238,.15)" stroke="#22d3ee" stroke-width="1.5"/></g>';
    default: return '';
  }
}

function auraSVG(id) {
  const a = SHOP.aura.items[id];
  if (!a) return '';
  const ring = (r, o, c = a.c) => `<circle cx="100" cy="128" r="${r}" fill="${c}" opacity="${o}"/>`;
  let s = ring(98, 0.07) + ring(80, 0.09, a.c2 || a.c) + ring(62, 0.1);
  if (a.stars) s += [[20, 40], [180, 60], [16, 170], [186, 180], [40, 226], [160, 14]].map(([x, y]) => `<path d="M${x} ${y - 6} l2 5 l5 1 l-4 3 l1 5 l-4 -3 l-4 3 l1 -5 l-4 -3 l5 -1z" fill="#fde68a"/>`).join('');
  if (id === 'fire') s += '<path d="M30 230 Q20 180 40 150 Q40 190 56 200 Q50 160 70 130 Q70 180 80 230Z M170 230 Q180 180 160 150 Q160 190 144 200 Q150 160 130 130 Q130 180 120 230Z" fill="#f97316" opacity=".35"/>';
  return s;
}

export function avatarSVG(eq = {}, { size = 160, mood = 'happy' } = {}) {
  const f = FUR[eq.fur] || FUR.orange;
  const eyes = mood === 'hurt'
    ? '<path d="M74 80 l14 8 M74 88 l14 -8 M112 80 l14 8 M112 88 l14 -8" stroke="#0f172a" stroke-width="3" stroke-linecap="round"/>'
    : `<ellipse cx="82" cy="84" rx="9" ry="11" fill="#bef264"/><ellipse cx="118" cy="84" rx="9" ry="11" fill="#bef264"/>
       <ellipse cx="82" cy="85" rx="3" ry="8" fill="#0f172a"/><ellipse cx="118" cy="85" rx="3" ry="8" fill="#0f172a"/>
       <circle cx="85" cy="80" r="2.2" fill="#fff"/><circle cx="121" cy="80" r="2.2" fill="#fff"/>`;
  return `<svg class="avatar" viewBox="0 0 200 240" width="${size}" height="${size * 1.2}" role="img" aria-label="Drachenjäger-Kater">
    ${auraSVG(eq.aura)}
    ${capeSVG(eq.cape)}
    ${wigBack(eq.wig)}
    <path d="M136 196 Q186 190 178 142 Q174 124 162 134" stroke="${f.base}" stroke-width="13" fill="none" stroke-linecap="round"/>
    <ellipse cx="82" cy="214" rx="16" ry="10" fill="${f.dark}"/><ellipse cx="118" cy="214" rx="16" ry="10" fill="${f.dark}"/>
    ${bootsSVG(eq.boots)}
    ${outfitSVG(eq.outfit, f)}
    ${chestSVG(eq.chest)}
    ${shouldersSVG(eq.shoulders)}
    ${shieldSVG(eq.shield)}
    ${weaponSVG(eq.weapon)}
    <ellipse cx="50" cy="150" rx="15" ry="11" fill="${f.base}"/>
    ${glovesSVG(eq.gloves)}
    <path d="M56 66 L62 20 L90 50 Z" fill="${f.base}"/><path d="M144 66 L138 20 L110 50 Z" fill="${f.base}"/>
    <path d="M64 58 L66 32 L82 50 Z" fill="#fda4af"/><path d="M136 58 L134 32 L118 50 Z" fill="#fda4af"/>
    <ellipse cx="100" cy="86" rx="50" ry="44" fill="${f.base}"/>
    <path d="M100 44 v12 M88 46 l3 10 M112 46 l-3 10" stroke="${f.dark}" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="100" cy="104" rx="24" ry="16" fill="${f.light}"/>
    ${eyes}
    <path d="M95 97 h10 l-5 6z" fill="#fb7185"/>
    <path d="M92 108 Q100 115 100 106 Q100 115 108 108" stroke="#0f172a" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M70 100 l-24 -4 M70 106 l-24 4 M130 100 l24 -4 M130 106 l24 4" stroke="${f.light === '#ffffff' ? '#94a3b8' : '#f8fafc'}" stroke-width="1.6" stroke-linecap="round"/>
    ${wigFront(eq.wig)}
    ${glassesSVG(eq.glasses)}
    ${helmSVG(eq.helm)}
    ${hatSVG(eq.hat)}
    ${petSVG(eq.pet)}
  </svg>`;
}

export const DRAGONS = {
  'A1.0': { name: 'Spellingdraak', color: '#0891b2' },
  'A1': { name: 'Grammaticus', color: '#16a34a' },
  'A2': { name: 'Kofschipper', color: '#d97706' },
  'B1': { name: 'Bijzinnebeest', color: '#dc2626' },
  'B2': { name: 'Passivora', color: '#7c3aed' },
  'C1': { name: 'Spreekwoordslang', color: '#e11d48' }
};

export function dragonSVG(level, { size = 160, hurt = false } = {}) {
  const d = DRAGONS[level] || DRAGONS['A1.0'];
  return `<svg class="dragon${hurt ? ' hurt' : ''}" viewBox="0 0 220 180" width="${size}" height="${size * 180 / 220}" role="img" aria-label="Drache ${d.name}">
    <path d="M60 80 Q20 20 4 40 Q30 60 30 90 Z" fill="${d.color}" opacity=".7"/>
    <path d="M140 80 Q190 10 214 36 Q186 58 178 92 Z" fill="${d.color}" opacity=".7"/>
    <ellipse cx="104" cy="112" rx="58" ry="44" fill="${d.color}"/>
    <ellipse cx="104" cy="124" rx="34" ry="24" fill="#fde68a" opacity=".55"/>
    <path d="M150 130 Q200 150 190 170 Q170 160 150 150Z" fill="${d.color}"/>
    <circle cx="104" cy="58" r="30" fill="${d.color}"/>
    <path d="M84 34 L78 8 L94 30 Z M124 34 L130 8 L114 30 Z" fill="#fde68a"/>
    <ellipse cx="92" cy="56" rx="7" ry="8" fill="#fef08a"/><ellipse cx="116" cy="56" rx="7" ry="8" fill="#fef08a"/>
    <ellipse cx="92" cy="57" rx="2.5" ry="6" fill="#0f172a"/><ellipse cx="116" cy="57" rx="2.5" ry="6" fill="#0f172a"/>
    <path d="M90 74 Q104 84 118 74" stroke="#0f172a" stroke-width="3" fill="none"/>
    <path d="M96 76 l3 6 l3 -6 M106 76 l3 6 l3 -6" fill="#fff"/>
    <path class="fire" d="M118 76 Q150 70 170 84 Q150 86 160 98 Q140 90 124 84Z" fill="#fb923c"/>
  </svg>`;
}
