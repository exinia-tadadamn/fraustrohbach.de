// Der Drachenjäger-Kater als SVG – mit allen Shop-Teilen.

export const FUR = {
  orange: { name: 'Rotkater', base: '#f59e0b', dark: '#b45309', light: '#fde68a', price: 0 },
  black: { name: 'Schattenkater', base: '#1f2937', dark: '#0b1220', light: '#4b5563', price: 150 },
  grey: { name: 'Nebelkater', base: '#94a3b8', dark: '#475569', light: '#e2e8f0', price: 150 },
  white: { name: 'Schneekater', base: '#f1f5f9', dark: '#cbd5e1', light: '#ffffff', price: 200 },
  cosmic: { name: 'Sternenkater', base: '#7c3aed', dark: '#4c1d95', light: '#c4b5fd', price: 400 }
};

export const SHOP = {
  outfit: {
    label: 'Kleidung',
    items: {
      suit: { name: 'Raumanzug Türkis', price: 0 },
      dragon: { name: 'Drachenschuppen-Panzer', price: 250 },
      oranje: { name: 'Oranje-Trikot', price: 180 },
      kersttrui: { name: 'Foute Kersttrui', price: 200 },
      smoking: { name: 'Smoking', price: 220 },
      knight: { name: 'Ritterrüstung', price: 300 }
    }
  },
  glasses: {
    label: 'Brillen',
    items: {
      round: { name: 'Runde Lesebrille', price: 80 },
      pilot: { name: 'Pilotenbrille', price: 120 },
      star: { name: 'Sternen-Sonnenbrille', price: 150 },
      monocle: { name: 'Monokel', price: 140 },
      visor: { name: 'Cyber-Visier', price: 220 }
    }
  },
  wig: {
    label: 'Perücken',
    items: {
      curls: { name: 'Lockenperücke', price: 120 },
      mohawk: { name: 'Neon-Irokese', price: 150 },
      long: { name: 'Lange blaue Mähne', price: 160 },
      afro: { name: 'Afro', price: 160 },
      baroque: { name: 'Barockperücke', price: 240 }
    }
  },
  hat: {
    label: 'Hüte',
    items: {
      santa: { name: 'Kerstmuts', price: 90 },
      crown: { name: 'Krone', price: 300 },
      wizard: { name: 'Zauberhut', price: 180 },
      viking: { name: 'Wikingerhelm', price: 200 },
      tophat: { name: 'Zylinder', price: 160 },
      kaas: { name: 'Käsehut (Kaaskop)', price: 130 },
      helmet: { name: 'Raumhelm', price: 260 }
    }
  },
  cape: {
    label: 'Umhänge',
    items: {
      red: { name: 'Roter Heldenumhang', price: 140 },
      star: { name: 'Sternenumhang', price: 200 },
      gold: { name: 'Goldumhang', price: 320 }
    }
  }
};

export const GEAR = {
  armor20: { name: 'Rüstungsplatte', desc: '+20 Rüstung (schützt vor HP-Verlust)', price: 120 },
  armor50: { name: 'Drachenschild', desc: '+50 Rüstung', price: 260 },
  repair: { name: 'Reparatur-Kit', desc: '+50 HP', price: 90 },
  fullrepair: { name: 'Nano-Heilung', desc: 'HP komplett auffüllen', price: 200 },
  hint: { name: 'Hinweis-Kristall', desc: 'Streicht 2 falsche Antworten (1 Stück)', price: 40 },
  boost: { name: 'Booster-Zünder', desc: 'Startet sofort 15 s doppelte Punkte (1 Stück)', price: 70 },
  maxhp: { name: 'Hüllen-Upgrade', desc: '+10 maximale HP', price: 350 },
  maxarmor: { name: 'Panzer-Upgrade', desc: '+25 maximale Rüstung', price: 300 }
};

function outfitSVG(id, fur) {
  const body = (fill, extra = '') => `<rect x="62" y="122" width="76" height="86" rx="30" fill="${fill}"/>${extra}`;
  switch (id) {
    case 'dragon': return body('#166534', `<g fill="#22c55e" opacity=".8">${[0, 1, 2, 3].map(r => [0, 1, 2].map(c => `<path d="M${74 + c * 18 + (r % 2) * 9} ${140 + r * 15} q9 -10 18 0 q-9 8 -18 0z"/>`).join('')).join('')}</g><rect x="62" y="180" width="76" height="8" fill="#a16207"/>`);
    case 'oranje': return body('#f97316', `<text x="100" y="178" text-anchor="middle" font-family="Space Grotesk,sans-serif" font-weight="700" font-size="34" fill="#fff">7</text><path d="M80 124 L100 140 L120 124" stroke="#fff" stroke-width="4" fill="none"/>`);
    case 'kersttrui': return body('#b91c1c', `<path d="M64 150 l9 -8 l9 8 l9 -8 l9 8 l9 -8 l9 8 l9 -8 l9 8" stroke="#fff" stroke-width="4" fill="none"/><path d="M100 158 l14 26 h-28z" fill="#15803d"/><circle cx="100" cy="156" r="3" fill="#facc15"/><path d="M64 196 l9 -8 l9 8 l9 -8 l9 8 l9 -8 l9 8 l9 -8 l9 8" stroke="#fff" stroke-width="4" fill="none"/>`);
    case 'smoking': return body('#0f172a', `<path d="M86 124 L100 170 L114 124z" fill="#f8fafc"/><path d="M90 132 l10 6 l10 -6 v10 l-10 -6 l-10 6z" fill="#e11d48"/><circle cx="100" cy="158" r="2.5" fill="#0f172a"/><circle cx="100" cy="166" r="2.5" fill="#0f172a"/>`);
    case 'knight': return body('#94a3b8', `<rect x="66" y="128" width="68" height="20" rx="6" fill="#cbd5e1"/><rect x="66" y="152" width="68" height="20" rx="6" fill="#cbd5e1"/><rect x="66" y="176" width="68" height="20" rx="6" fill="#cbd5e1"/><path d="M100 132 v60 M86 150 h28" stroke="#b91c1c" stroke-width="5"/>`);
    default: return body('#0e7490', `<rect x="62" y="176" width="76" height="8" fill="#22d3ee"/><circle cx="100" cy="150" r="10" fill="#020617" stroke="#22d3ee" stroke-width="3"/><path d="M95 150 l4 4 l7 -8" stroke="#22d3ee" stroke-width="3" fill="none"/>`);
  }
}

function capeSVG(id) {
  const color = { red: '#dc2626', star: '#1e1b4b', gold: '#ca8a04' }[id];
  if (!color) return '';
  const stars = id === 'star' ? [[70, 170], [128, 160], [92, 210], [140, 205], [60, 215], [112, 188]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#fde68a"/>`).join('') : '';
  return `<path d="M64 124 Q30 190 44 232 L156 232 Q170 190 136 124 Z" fill="${color}"/>${stars}`;
}

function wigBack(id) {
  switch (id) {
    case 'long': return '<path d="M52 70 Q40 150 58 190 L80 160 L80 90 Z M148 70 Q160 150 142 190 L120 160 L120 90 Z" fill="#2563eb"/>';
    case 'afro': return '<circle cx="100" cy="66" r="62" fill="#3f2a1d"/>';
    case 'baroque': return '<g fill="#f8fafc"><circle cx="54" cy="96" r="14"/><circle cx="52" cy="120" r="13"/><circle cx="146" cy="96" r="14"/><circle cx="148" cy="120" r="13"/></g>';
    default: return '';
  }
}

function wigFront(id) {
  switch (id) {
    case 'curls': return `<g fill="#92400e">${[[62, 56], [74, 46], [88, 40], [102, 38], [116, 40], [130, 46], [140, 56]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="12"/>`).join('')}</g>`;
    case 'mohawk': return '<path d="M84 50 L90 14 L98 44 L104 8 L110 44 L118 16 L118 52 Z" fill="#e11d48"/>';
    case 'long': return '<path d="M56 64 Q100 30 144 64 Q130 52 100 52 Q70 52 56 64Z" fill="#2563eb"/>';
    case 'afro': return '';
    case 'baroque': return '<path d="M54 70 Q100 20 146 70 Q120 54 100 56 Q80 54 54 70Z" fill="#f8fafc"/><g fill="#f8fafc"><circle cx="64" cy="56" r="10"/><circle cx="136" cy="56" r="10"/></g>';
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
    default: return '';
  }
}

export function avatarSVG(eq = {}, { size = 160, mood = 'happy' } = {}) {
  const f = FUR[eq.fur] || FUR.orange;
  const eyes = mood === 'hurt'
    ? '<path d="M74 80 l14 8 M74 88 l14 -8 M112 80 l14 8 M112 88 l14 -8" stroke="#0f172a" stroke-width="3" stroke-linecap="round"/>'
    : `<ellipse cx="82" cy="84" rx="9" ry="11" fill="#bef264"/><ellipse cx="118" cy="84" rx="9" ry="11" fill="#bef264"/>
       <ellipse cx="82" cy="85" rx="3" ry="8" fill="#0f172a"/><ellipse cx="118" cy="85" rx="3" ry="8" fill="#0f172a"/>
       <circle cx="85" cy="80" r="2.2" fill="#fff"/><circle cx="121" cy="80" r="2.2" fill="#fff"/>`;
  return `<svg class="avatar" viewBox="0 0 200 240" width="${size}" height="${size * 1.2}" role="img" aria-label="Drachenjäger-Kater">
    ${capeSVG(eq.cape)}
    ${wigBack(eq.wig)}
    <path d="M136 196 Q186 190 178 142 Q174 124 162 134" stroke="${f.base}" stroke-width="13" fill="none" stroke-linecap="round"/>
    <ellipse cx="82" cy="214" rx="16" ry="10" fill="${f.dark}"/><ellipse cx="118" cy="214" rx="16" ry="10" fill="${f.dark}"/>
    ${outfitSVG(eq.outfit, f)}
    <g class="lance"><rect x="34" y="70" width="6" height="160" rx="3" fill="#cbd5e1"/><path d="M37 30 L46 70 L28 70 Z" fill="#22d3ee"/><circle cx="37" cy="58" r="14" fill="#22d3ee" opacity=".25"/></g>
    <ellipse cx="50" cy="150" rx="15" ry="11" fill="${f.base}"/>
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
    ${hatSVG(eq.hat)}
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
