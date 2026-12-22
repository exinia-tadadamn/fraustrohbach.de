// Die vier Stammgäste des Katzen-Space-Cafés, als SVG gezeichnet. Eine je Bildschirmecke.
// Antippen: Die Katze verrät einen Schreibtipp aus ihrem Fachgebiet.
import { TIPPS } from './tipps.js';
import { mischen } from './woerter.js';

const kopf = (x, y, s, { fell, dunkel, innen = '#fb7185', auge = '#22d3ee', streifen = true, schlaf = false }) => `
<g transform="translate(${x} ${y}) scale(${s})">
  <path d="M-33-10L-35-45Q-34-50-29-47L-8-32zM33-10L35-45Q34-50 29-47L8-32z" fill="${fell}"/>
  <path d="M-28-20L-30-39L-15-30zM28-20L30-39L15-30z" fill="${innen}" opacity=".55"/>
  <path d="M0-35C24-35 39-20 39-1C39 20 21 31 0 31S-39 20-39-1C-39-20-24-35 0-35z" fill="${fell}"/>
  ${streifen ? `<path d="M0-34v11M-10-32l2 9M10-32l-2 9M-38 2l10 1M38 2l-10 1M-35 11l9-1M35 11l-9-1" stroke="${dunkel}" stroke-width="4" stroke-linecap="round" fill="none"/>` : ''}
  <ellipse cx="0" cy="15" rx="15" ry="11" fill="#fff" opacity=".16"/>
  ${schlaf ? `<path d="M-23 0q7 7 14 0M9 0q7 7 14 0" stroke="${auge}" stroke-width="3" fill="none" stroke-linecap="round"/>`
    : `<g class="k-augen"><ellipse cx="-16" cy="-1" rx="8" ry="9" fill="${auge}"/><ellipse cx="16" cy="-1" rx="8" ry="9" fill="${auge}"/><ellipse cx="-16" cy="-1" rx="3.4" ry="7.5" fill="#020617"/><ellipse cx="16" cy="-1" rx="3.4" ry="7.5" fill="#020617"/><circle cx="-13.5" cy="-5" r="2.2" fill="#fff"/><circle cx="18.5" cy="-5" r="2.2" fill="#fff"/></g>`}
  <path d="M-4 9h8L0 13.500z" fill="${innen}"/><path d="M0 13q-1 7-8 6M0 13q1 7 8 6" stroke="${dunkel}" stroke-width="2.200" fill="none" stroke-linecap="round"/>
  <path d="M-24 12l-22-4M-24 16l-21 4M24 12l22-4M24 16l21 4" stroke="#e2e8f0" stroke-width="1.300" opacity=".7"/>
</g>`;
const dampf = (x, y) => `<g class="k-dampf" stroke="#94a3b8" stroke-width="3" fill="none" stroke-linecap="round"><path d="M${x} ${y}q-7-9 0-17t0-17"/><path d="M${x + 15} ${y - 3}q-7-9 0-17t0-17"/></g>`;
const stern = (x, y, r, f = '#fff') => `<path class="k-stern" d="M${x} ${y - r}q${r * .15} ${r * .85} ${r} ${r}q${-r * .85} ${r * .15} ${-r} ${r}q${-r * .15} ${-r * .85} ${-r} ${-r}q${r * .85} ${-r * .15} ${r} ${-r}z" fill="${f}"/>`;

export const GAESTE = [
  { name: 'Kapitänin Crema', fach: 'gedicht', rolle: 'Lyrik', bild: `
    ${stern(24, 34, 7)}${stern(190, 150, 6, '#22d3ee')}
    <g class="k-schweb">
      <path d="M150 152q44 12 36-26t14-34" stroke="#06b6d4" stroke-width="3" fill="none"/>
      <path class="k-schwanz" d="M72 158q-40 12-44-22q0-12 10-10" stroke="#f0a35e" stroke-width="11" fill="none" stroke-linecap="round"/>
      <path d="M70 126q35-18 70 0l8 44q2 14-12 14H74q-14 0-12-14z" fill="#cbd5e1"/>
      <path d="M70 132q-26 6-30 28q8 10 17 3q4-14 17-16zM140 132q26-2 34-22q-6-11-16-6q-6 14-20 14z" fill="#e2e8f0"/>
      <rect x="88" y="142" width="34" height="22" fill="#0f172a"/><circle cx="96" cy="150" r="3" fill="#22d3ee"/><circle cx="105" cy="150" r="3" fill="#f9a825"/><path d="M93 158h24" stroke="#6fbf73" stroke-width="2"/>
      <rect x="74" y="178" width="24" height="16" rx="7" fill="#e2e8f0"/><rect x="112" y="178" width="24" height="16" rx="7" fill="#e2e8f0"/>
      ${kopf(105, 84, .98, { fell: '#f0a35e', dunkel: '#b8682c' })}
      <circle cx="105" cy="80" r="56" fill="#22d3ee" fill-opacity=".08" stroke="#e2e8f0" stroke-width="4"/><path d="M66 52q12-20 32-23" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".75"/>
      <rect x="66" y="124" width="78" height="9" rx="4" fill="#94a3b8"/>
    </g>` },
  { name: 'Mokka', fach: 'fiktion', rolle: 'Fiction', bild: `
    ${stern(30, 40, 6, '#22d3ee')}${stern(178, 34, 8)}${stern(196, 96, 5)}
    <g class="k-schweb k-spaet">
      <path d="M44 112A72 72 0 1 0 184 128A62 50 0 0 1 44 112z" fill="#f4d58d"/><circle cx="84" cy="174" r="8" fill="#d9b464"/><circle cx="118" cy="188" r="5" fill="#d9b464"/><circle cx="146" cy="176" r="6" fill="#d9b464"/>
      <path class="k-schwanz" d="M160 134q30 6 24 40q-3 16-15 12" stroke="#475569" stroke-width="12" fill="none" stroke-linecap="round"/>
      <path d="M66 138q6-36 52-34q48 0 52 32q-20 26-54 26t-50-24z" fill="#475569"/>
      ${kopf(88, 94, .92, { fell: '#526077', dunkel: '#1e293b', auge: '#f9a825', streifen: false })}
      <path d="M64 140q-2 22 9 26q10-2 6-26zM96 144q-2 22 9 26q10-2 6-26z" fill="#526077"/>
    </g>` },
  { name: 'Haferschaum', fach: 'journal', rolle: 'Journaling', bild: `
    ${dampf(28, 104)}${stern(186, 52, 7)}
    <g class="k-schweb k-spaet">
      <ellipse cx="108" cy="182" rx="96" ry="15" fill="none" stroke="#06b6d4" stroke-width="5"/><ellipse cx="108" cy="182" rx="76" ry="9" fill="#1e293b"/>
      ${kopf(104, 78, 1.04, { fell: '#efe6d8', dunkel: '#c2ad8e', auge: '#6fbf73', schlaf: true })}
      <path d="M168 120q34-4 30 24t-38 22" stroke="#0e7490" stroke-width="11" fill="none"/>
      <path d="M40 108h132q2 74-46 74H86q-48 0-46-74z" fill="#0e7490"/><path d="M40 108h132l-1 13H41z" fill="#22d3ee"/>
      <path d="M62 101q14-6 20 4v17q-9 9-19 0zM126 105q8-10 21-4l-1 21q-10 9-20 0z" fill="#efe6d8"/>
      <path d="M96 143a9 9 0 0 1 17 0a9 9 0 0 1-17 0z" fill="#020617" opacity=".55"/><circle cx="90" cy="138" r="4" fill="#020617" opacity=".55"/><circle cx="99" cy="131" r="4" fill="#020617" opacity=".55"/><circle cx="110" cy="131" r="4" fill="#020617" opacity=".55"/><circle cx="119" cy="138" r="4" fill="#020617" opacity=".55"/>
    </g>` },
  { name: 'Nebula', fach: 'alle', rolle: 'Handwerk', bild: `
    ${stern(22, 90, 6)}${stern(192, 40, 7, '#22d3ee')}
    <path class="k-strahl" d="M74 148L46 206H168L140 148z" fill="#22d3ee" opacity=".16"/>
    <g class="k-schweb">
      <path d="M50 124a57 60 0 0 1 114 0z" fill="#22d3ee" fill-opacity=".1" stroke="#e2e8f0" stroke-width="3"/>
      ${kopf(107, 98, .9, { fell: '#a78bfa', dunkel: '#6d4fc4', auge: '#f4d58d' })}
      <ellipse cx="107" cy="134" rx="92" ry="23" fill="#64748b"/><ellipse cx="107" cy="128" rx="92" ry="20" fill="#cbd5e1"/><ellipse cx="107" cy="124" rx="60" ry="10" fill="#0f172a"/>
      <path d="M80 118q8-7 15 0v10q-7 6-15 0zM119 118q8-7 15 0v10q-7 6-15 0z" fill="#a78bfa"/>
      <g class="k-lampen"><circle cx="34" cy="135" r="5" fill="#f9a825"/><circle cx="70" cy="143" r="5" fill="#22d3ee"/><circle cx="107" cy="146" r="5" fill="#fb7185"/><circle cx="144" cy="143" r="5" fill="#22d3ee"/><circle cx="180" cy="135" r="5" fill="#f9a825"/></g>
    </g>
    <g class="k-schweb k-spaet"><path d="M92 178h26q1 20-13 20t-13-20z" fill="#e2e8f0"/><path d="M118 181q10 0 7 7t-10 4" stroke="#e2e8f0" stroke-width="3" fill="none"/></g>` }
];

const stapel = {};
function tipp(fach) {
  if (!stapel[fach] || !stapel[fach].length) stapel[fach] = mischen(TIPPS.filter(t => t.k === fach));
  return stapel[fach].pop();
}

export function katzenSetzen() {
  const blase = document.createElement('div');
  blase.className = 'blase'; blase.hidden = true; blase.setAttribute('role', 'status');
  document.body.appendChild(blase);
  const zu = () => { blase.hidden = true; };
  document.querySelectorAll('[data-katze]').forEach(el => {
    const g = GAESTE[+el.dataset.katze];
    el.innerHTML = `<svg viewBox="0 0 214 210" aria-hidden="true">${g.bild}</svg><span class="k-name">${g.name}</span>`;
    el.setAttribute('aria-label', `${g.name}: Tipp zu ${g.rolle}`);
    el.title = `${g.name} · ${g.rolle}`;
    el.addEventListener('click', ev => {
      ev.stopPropagation();
      const t = tipp(g.fach);
      blase.innerHTML = `<p class="eyebrow"></p><h3></h3><p class="b-text"></p><p class="b-bsp"></p>`;
      blase.children[0].textContent = g.name + ' schnurrt'; blase.children[1].textContent = t.titel; blase.children[2].textContent = t.text;
      if (t.bsp) blase.children[3].textContent = t.bsp; else blase.children[3].remove();
      blase.hidden = false;
      const r = el.getBoundingClientRect(), b = blase.getBoundingClientRect(), W = document.documentElement.clientWidth;
      const links = r.left + r.width / 2 < W / 2;
      blase.style.left = Math.max(12, Math.min(W - b.width - 12, links ? r.left + 12 : r.right - b.width - 12)) + 'px';
      const unten = r.bottom + 8 + b.height < innerHeight;
      blase.style.top = Math.max(12, unten ? r.bottom + 8 : r.top - b.height - 8) + 'px';
      el.classList.remove('miau'); void el.offsetWidth; el.classList.add('miau');
    });
  });
  document.addEventListener('click', e => { if (!blase.contains(e.target)) zu(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') zu(); });
  window.addEventListener('scroll', zu, { passive: true });
}
