// Skizzonaut: Ansichten, Spielmechanik, Navigation (nur #name-Adressen, läuft auch im Artefakt)
import { SEKTOREN, SEKTOR, KAPSEL, IMPULS, TIPPS } from './kurs.js';
import { FIGUREN, figurSVG } from './figuren.js';
import { UEBUNGEN, GROESSE, strichMalen, farbWert, neueFarbe, POSEN } from './labor.js';
import { avatarSVG, dragonSVG, DRAGONS, SHOP, FUR } from './avatar.js';
import { FEHLER, THEMEN, PRUEF, ZIELE, zieleVon, logbuch } from './katalog.js';
import { vergleich } from './fehlerbilder.js';
import { FORMEN, FORM, GRUPPEN, formSVG, formBild, teilSVG, vorlageSVG } from './formen.js';
import { flieger } from './flieger.js';
import * as St from './store.js';

const { S, cloud, speichern } = St;
const $ = (q, el = document) => el.querySelector(q);
const $$ = (q, el = document) => [...el.querySelectorAll(q)];
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const wahl = a => a[Math.floor(Math.random() * a.length)];
const view = $('#view');
let raeumAuf = [], beschaeftigt = false;

// ---------- Zeit ----------
const tag = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const montag = (d = new Date()) => { const m = new Date(d.getFullYear(), d.getMonth(), d.getDate()); m.setDate(m.getDate() - (m.getDay() + 6) % 7); return m; };
const datum = ms => new Date(ms).toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });
function wochentage() { const m = montag(); return Array.from({ length: 7 }, (_, i) => { const d = new Date(m.getFullYear(), m.getMonth(), m.getDate() + i); return { k: tag(d), n: 'MDMDFSS'[i], an: !!S.tage[tag(d)], heute: tag(d) === tag() }; }); }
const ZIEL = 4;

// ---------- Spiel ----------
const braucht = l => 100 + (l - 1) * 50;
function level() { let x = S.verdient, l = 1; while (x >= braucht(l)) { x -= braucht(l); l++; } return { l, x, n: braucht(l) }; }
const punkte = () => S.verdient - S.ausgegeben;
const fertig = k => !!S.fertig[k];
const treffer = n => [1, 2, 3, 'boss'].filter(k => fertig(`${n}-${k}`)).length;
const aktuell = () => (SEKTOREN.find(s => !fertig(`${s.n}-boss`)) || SEKTOREN[11]).n;
const offen = n => n === 1 || S.set.frei || fertig(`${n - 1}-boss`) || n <= aktuell();
const plan = () => { if (!S.start) return null; const t = Math.max(0, Math.floor((Date.now() - S.start) / 864e5)); return { s: Math.min(12, Math.floor(t / 30.44) + 1), w: Math.min(4, Math.floor(t % 30.44 / 7) + 1) }; };
let serie = 0, booster = 0;

let ac;
function klang(toene) {
  if (!S.set.ton) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    toene.forEach(([f, t], i) => { const o = ac.createOscillator(), g = ac.createGain(), a = ac.currentTime + i * .09; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.08, a); g.gain.exponentialRampToValueAtTime(.001, a + t); o.connect(g).connect(ac.destination); o.start(a); o.stop(a + t); });
  } catch (_) { /* kein Ton */ }
}
function toast(html, art = '') { const e = document.createElement('div'); e.className = 'toast ' + art; e.innerHTML = html; $('#toasts').append(e); setTimeout(() => e.remove(), 4200); }
function gewinn(basis, text) {
  const vorher = level().l, bonus = SHOP.weapon.items[S.eq.weapon]?.pts || 0;
  const p = (basis + bonus) * (booster > 0 ? 2 : 1);
  S.verdient += p;
  if (text) toast(`<b>+${p} Sternenstaub</b> ${text}`);
  if (level().l > vorher) { klang([[523, .2], [659, .2], [784, .2], [1047, .4]]); toast(`<b>Level ${level().l}!</b> Dein Kater ist stolz.`, 'stark'); }
  return p;
}
function aktiv() {
  S.tage[tag()] = 1;
  const w = tag(montag()), n = wochentage().filter(t => t.an).length;
  if (n >= ZIEL && !S.wochen[w]) { S.wochen[w] = 1; gewinn(50, 'Wochenziel geschafft, vier Tage gezeichnet'); }
  speichern(); hud();
}

function hud() {
  const l = level();
  $('#hud').innerHTML = `<a class="ava" href="#katze" aria-label="Dein Kater">${avatarSVG(S.eq, { size: 40 })}</a>
    <div class="lv"><span>Level ${l.l}</span><div class="bar"><i style="width:${l.x / l.n * 100}%"></i></div></div>
    <span class="staub" title="Sternenstaub">${STERN}<b>${punkte()}</b></span>
    <span class="woche" aria-label="${wochentage().filter(t => t.an).length} von ${ZIEL} Zeichentagen diese Woche">${wochentage().map(t => `<i class="${t.an ? 'an' : ''} ${t.heute ? 'jz' : ''}">${t.n}</i>`).join('')}</span>`;
}
const STERN = '<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><path d="M12 2l2.4 7.6L22 12l-7.600 2.400L12 22l-2.400-7.600L2 12l7.600-2.400z" fill="currentColor"/></svg>';
const HAKEN = '<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><path d="M4 12l6 6L20 6" fill="none" stroke="currentColor" stroke-width="3"/></svg>';

// ---------- Karte ----------
const ORT = SEKTOREN.map((_, i) => { const w = -2.5 + i * .78, r = 72 * Math.exp(.12 * i); return { x: 322 + Math.cos(w) * r, y: 268 + Math.sin(w) * r, r: r * .155 + 10 }; });
const FELD = (() => { const x0 = Math.min(...ORT.map(o => o.x - o.r)) - 12, y0 = Math.min(...ORT.map(o => o.y - o.r)) - 12, x1 = Math.max(...ORT.map(o => o.x + o.r)) + 12, y1 = Math.max(...ORT.map(o => o.y + o.r)) + 24; return [x0, y0, x1 - x0, y1 - y0].map(Math.round).join(' '); })();
// Planet 7 ist freigestellt: Seine Katze sitzt auf dem Rand und ragt über den Kreis hinaus.
const planetBild = (n, o) => { const r = n === 7 ? o.r * 600 / 470 : o.r; return `<image href="muster/p${n}.webp" x="${o.x - r}" y="${o.y - r}" width="${r * 2}" height="${r * 2}" ${n === 7 ? '' : `clip-path="url(#pl${n})"`}/>`; };
function karteSVG() {
  const a = aktuell(), pfad = []; for (let i = -.6; i <= 11.4; i += .1) { const w = -2.5 + i * .78, r = 72 * Math.exp(.12 * i); pfad.push(`${(322 + Math.cos(w) * r).toFixed(1)} ${(268 + Math.sin(w) * r).toFixed(1)}`); }
  const p = ORT[a - 1], g = 58;
  return `<svg class="karte" viewBox="${FELD}" role="group" aria-label="Sternenkarte mit zwölf Planeten">
    <defs><radialGradient id="kugel" cx=".34" cy=".3" r=".8"><stop offset=".25" stop-color="#22d3ee" stop-opacity="0"/><stop offset=".7" stop-color="#020617" stop-opacity=".4"/><stop offset="1" stop-color="#020617" stop-opacity=".95"/></radialGradient>
    ${ORT.map((o, i) => `<clipPath id="pl${i + 1}"><circle cx="${o.x}" cy="${o.y}" r="${o.r}"/></clipPath>`).join('')}</defs>
    <polyline points="${pfad.join(' ')}" class="bahn"/>
    ${SEKTOREN.map((s, i) => { const o = ORT[i], z = fertig(`${s.n}-boss`) ? 'fertig' : s.n === a ? 'jetzt' : offen(s.n) ? '' : 'zu'; return `<a href="#sektor-${s.n}" class="planet ${z}" aria-label="Sektor ${s.n}: ${s.name}, ${s.thema}"><circle cx="${o.x}" cy="${o.y}" r="${o.r + 6}" class="ring"/>${planetBild(s.n, o)}<circle cx="${o.x}" cy="${o.y}" r="${o.r}" fill="url(#kugel)"/><circle cx="${o.x + o.r * .72}" cy="${o.y + o.r * .72}" r="12" class="nr"/><text x="${o.x + o.r * .72}" y="${o.y + o.r * .72 + 4.500}">${s.n}</text></a>`; }).join('')}
    <g transform="translate(${p.x - g / 2} ${p.y - p.r - g * 1.08})" class="reiter">${avatarSVG({ ...S.eq, cape: S.eq.cape || 'jetpack' }, { size: g })}</g></svg>`;
}

function heute() {
  const n = aktuell(), s = SEKTOR(n), d = s.drills[Math.floor(Date.now() / 864e5) % s.drills.length];
  const m = [1, 2, 3, 'boss'].find(k => !fertig(`${n}-${k}`)) ?? 'boss', mi = m === 'boss' ? s.boss : s.missionen[m - 1];
  const uebtHeute = Object.values(S.labor).some(l => l.some(x => tag(new Date(x[0])) === tag()));
  const freiHeute = St.werke.some(w => w.typ === 'frei' && tag(new Date(w.zeit)) === tag());
  return `<ol class="heute">
    <li class="${uebtHeute ? 'ok' : ''}"><a href="#labor-${d}"><b>Aufwärmen</b><span>${UEBUNGEN[d].name}</span><em>3 Min</em></a></li>
    <li><a href="#mission-${n}-${m}"><b>${m === 'boss' ? 'Bossbild' : 'Mission'}</b><span>${mi.t}</span><em>10 Min davon</em></a></li>
    <li class="${freiHeute ? 'ok' : ''}"><a href="#frei"><b>Freiflug</b><span>Zeichne, was du willst</span><em>10 Min</em></a></li></ol>`;
}

function vKarte() {
  const p = plan(), n = aktuell(), s = SEKTOR(n), ende = fertig('12-boss');
  view.innerHTML = `<section class="held"><div class="text">
      ${S.start ? `<h1>${ende ? 'Du hast die Galaxie durchquert.' : 'Heute an Bord'}</h1>
      <p class="lead">${ende ? 'Alle zwölf Sektoren sind geschafft. Deine Galerie ist jetzt dein Lehrbuch.' : `Du bist in Sektor ${n}, ${s.name}. ${p.s > n ? `Der Jahresplan wäre schon bei Sektor ${p.s}. Kein Drama, die Sterne warten.` : p.s < n ? 'Du bist dem Jahresplan voraus.' : `Der Jahresplan sagt: Woche ${p.w} von 4.`}`}</p>${heute()}
      ${fertig('kapsel-1') ? '' : `<a class="hinweis" href="#kapsel-1"><b>Deine erste Zeitkapsel fehlt noch.</b> 15 Minuten, damit du in einem Jahr den Unterschied siehst.</a>`}`
    : `<h1>Zeichnen lernen, quer durch die Galaxie</h1>
      <p class="lead">Zwölf Sektoren, ein Jahr. Jeden Monat eine andere Art zu denken, von der Linie bis zur eigenen Welt. Neun Planeten auf der Karte sind aus deinen eigenen Zeichnungen und Bildern gebaut.</p>
      <ul class="kurz"><li>Vier Tage pro Woche, etwa 20 Minuten</li><li>Zeichnen auf Papier oder Tablet, dann Foto hochladen</li><li>Nichts geht verloren, es gibt keine Strafen</li></ul>
      <button class="btn p" id="los">Reise heute starten</button>`}
    </div><div class="bild">${karteSVG()}</div></section>
    <section><h2>Die zwölf Sektoren</h2><div class="sektoren">${SEKTOREN.map(x => `<a href="#sektor-${x.n}" class="${offen(x.n) ? '' : 'zu'}"><img src="muster/p${x.n}.webp" alt="" loading="lazy"><div><h3>${x.n}. ${x.name}</h3><p><b>${x.thema}.</b> ${x.kurz}</p>${hp(x.n)}</div></a>`).join('')}</div></section>
    <section><h2>Formenlabor</h2><p>Videofeedback, Zeitmaschine, Fraktale, Spiegel, Knoten und Eschers Ideen: jede Form Schritt für Schritt, mit Vorlagen zum Nachzeichnen.</p><a class="btn" href="#formen">Zu den ${FORMEN.length} Formen</a></section>`;
  $('#los')?.addEventListener('click', () => { S.start = Date.now(); speichern(); klang([[392, .2], [523, .2], [784, .4]]); location.hash = '#kapsel-1'; });
}
const hp = n => `<span class="hp" aria-label="${treffer(n)} von 4 Aufgaben geschafft">${[0, 1, 2, 3].map(i => `<i class="${i < treffer(n) ? 'an' : ''}"></i>`).join('')}</span>`;

// ---------- Sektor ----------
function vSektor(n) {
  const s = SEKTOR(n); if (!s) return vKarte();
  const f = FIGUREN[n], d = DRAGONS[n], besiegt = fertig(`${n}-boss`);
  view.innerHTML = `<section class="skopf"><img src="muster/s${n}.webp" alt="${[9, 11, 12].includes(n) ? 'Zeichnung zum Sektor' : 'Eines deiner eigenen Bilder'}"><div>
      <h1>${n}. ${s.name}</h1><p class="lead">${s.theorie}</p><p>${s.idee}</p></div></section>
    ${offen(n) ? '' : `<div class="hinweis"><b>Dieser Sektor kommt später.</b> Schau dich gern um. Wenn du nicht warten willst: <button class="btn klein" id="frei">Alle Sektoren öffnen</button></div>`}
    <section class="zwei"><div><h2>${f.t}, Schritt für Schritt</h2>${PLAYER}</div>
      <div><h2>Drei Werkzeuge</h2><ul class="regeln">${s.regeln.map(r => `<li>${r}</li>`).join('')}</ul>
      <h3>${[9, 11, 12].includes(n) ? 'Schau genau hin' : 'Das kannst du schon'}</h3><p>${s.muster}</p>${s.zweit ? `<figure class="zweit"><img src="muster/z${n}.webp" alt="" loading="lazy"><figcaption>${s.zweit}</figcaption></figure>` : ''}</div></section>
    <section class="drache"><div class="tier">${dragonSVG(n, { size: 190, hurt: besiegt })}</div><div><h2>${d.name}${besiegt ? ' ist besiegt' : ''}</h2><p>${s.drache}</p>${hp(n)}<p class="leise">${besiegt ? 'Er sitzt jetzt schnurrend auf deiner Schulter.' : 'Jede Mission ist ein Treffer. Das Bossbild besiegt ihn.'}</p></div></section>
    <section><h2>Vier Wochen, vier Aufgaben</h2><div class="missionen">
      ${s.missionen.map((m, i) => zeile(n, i + 1, `Woche ${i + 1}`, m)).join('')}${zeile(n, 'boss', 'Woche 4, Bossbild', s.boss)}
      ${zeile(n, 'mal', 'Malspur, freiwillig', { t: s.mal, min: 30 })}
      ${FORMEN.filter(x => x.n === n && !x.variante).map(x => `<a href="#form-${x.id}" class="${fertig('form-' + x.id) ? 'ok' : ''}"><small>Form des Monats, freiwillig</small><b>${x.name}</b><em>${fertig('form-' + x.id) ? HAKEN : x.min + ' Min'}</em></a>`).join('')}
      ${GRUPPEN.map(([g, l], i) => l.some(x => x.n === n && x.variante) ? `<a href="#formen-${i + 1}"><small>Formenlabor, freiwillig</small><b>${g}</b><em>${l.length} Formen</em></a>` : '').join('')}
      ${s.kapsel ? `<a href="#kapsel-${n}" class="${fertig(`kapsel-${n}`) ? 'ok' : ''}"><small>Zeitkapsel</small><b>Dasselbe Motiv wie am ersten Tag</b><em>15 Min</em></a>` : ''}</div></section>
    <section><h2>Zum Aufwärmen</h2><div class="uebungen">${s.drills.map(uebKarte).join('')}</div></section>
    <nav class="weiter" aria-label="Sektoren">${n > 1 ? `<a href="#sektor-${n - 1}">← ${SEKTOR(n - 1).name}</a>` : '<span></span>'}${n < 12 ? `<a href="#sektor-${n + 1}">${SEKTOR(n + 1).name} →</a>` : ''}</nav>`;
  player(f.s.length, i => figurSVG(n, i), i => f.s[i][0]);
  $('#frei')?.addEventListener('click', () => { S.set.frei = true; speichern(); zeichne(); });
}
const zeile = (n, k, w, m) => `<a href="#mission-${n}-${k}" class="${fertig(`${n}-${k}`) ? 'ok' : ''} ${k === 'boss' ? 'boss' : ''}"><small>${w}</small><b>${m.t}</b><em>${fertig(`${n}-${k}`) ? HAKEN : m.min + ' Min'}</em></a>`;

// Bilderfolge zum Durchklicken: braucht #fig, #fno, #ftx, #zur, #vor
function player(anzahl, bild, text) {
  let i = 0;
  const zeig = () => { $('#fig').innerHTML = bild(i); $('#fno').textContent = `${i + 1} von ${anzahl}`; $('#ftx').textContent = text(i); $('#zur').disabled = !i; $('#vor').textContent = i === anzahl - 1 ? 'Von vorn' : 'Weiter'; };
  $('#zur').onclick = () => { i--; zeig(); }; $('#vor').onclick = () => { i = (i + 1) % anzahl; zeig(); }; zeig();
}
const PLAYER = `<div class="rahmen" id="fig"></div>
      <div class="player"><button class="btn klein" id="zur" aria-label="Schritt zurück">Zurück</button><span id="fno"></span><button class="btn klein p" id="vor">Weiter</button></div><p id="ftx" class="ftx" aria-live="polite"></p>`;

// ---------- Formenlabor ----------
let formenOrt = '#formen'; // dorthin führt der Rückweg, samt gewählter Gruppe
function vFormen(nr) {
  const g = GRUPPEN[nr - 1], zeigen = g ? [g] : GRUPPEN, geschafft = FORMEN.filter(f => fertig('form-' + f.id)).length;
  formenOrt = g ? `#formen-${nr}` : '#formen';
  view.innerHTML = `<h1>Formenlabor</h1><p class="lead">${FORMEN.length} Formen aus Videofeedback, Zeitmaschine, Spiegeln, Fraktalen und Knoten. Jede folgt einer einzigen Regel, und die kannst du verändern.</p>
    <div class="reihe"><button class="btn p" id="zufall">Überrasch mich</button><span class="leise">${geschafft ? `${geschafft} von ${FORMEN.length} gezeichnet` : 'Fang an, wo du willst. Eine Reihenfolge gibt es nicht.'}</span></div>
    <nav class="gruppen" aria-label="Gruppen"><a href="#formen" ${g ? '' : 'aria-current="true"'}>Alle <small>${FORMEN.length}</small></a>${GRUPPEN.map(([n, l], i) => `<a href="#formen-${i + 1}" ${g && i === nr - 1 ? 'aria-current="true"' : ''}>${n} <small>${l.length}</small></a>`).join('')}</nav>
    ${zeigen.map(([n, l]) => `<section><h2>${n}</h2><div class="formen">${l.map(f => `<a href="#form-${f.id}" class="${fertig('form-' + f.id) ? 'ok' : ''}"><span class="platz" data-bild="${f.id}"></span><div><h3>${f.name}</h3><p>${f.auch}</p></div></a>`).join('')}</div></section>`).join('')}`;
  // Bilder erst berechnen, wenn sie in die Nähe des Bildschirms kommen
  const io = new IntersectionObserver(l => l.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); e.target.innerHTML = formBild(FORM(e.target.dataset.bild)); }), { rootMargin: '500px' });
  $$('[data-bild]').forEach(p => io.observe(p));
  $('#zufall').onclick = () => { const q = zeigen.flatMap(x => x[1]), neu = q.filter(f => !fertig('form-' + f.id)), l = neu.length ? neu : q; location.hash = '#form-' + l[Math.floor(Math.random() * l.length)].id; };
}
const VORLAGEN = { hilfe: ['Hilfslinien', 'Du zeichnest den Rest selbst.'], ganz: ['Ganze Form', 'Zum Nachspuren und Ausfüllen.'] };
function vForm(id, los) {
  const f = FORM(id); if (!f) return vFormen();
  if (los) return aufgabe({ zurueck: [`#form-${id}`, f.name], art: 'Formenlabor', m: { t: f.name, min: f.min, s: f.a, c: f.c }, typ: 'form', key: 'form-' + id, sektor: f.n, extra: `<div class="rahmen beispiel">${formBild(f)}</div>` });
  const website = !!window.EX_APP, gr = GRUPPEN.find(g => g[0] === f.gruppe)[1], naechste = gr[(gr.indexOf(f) + 1) % gr.length];
  view.innerHTML = `<p class="zurueck"><a href="${formenOrt}">← Formenlabor</a></p>
    <section class="zwei"><div>${PLAYER}</div>
      <div><h1>${f.name}</h1><p class="lead">${f.auch}</p><p>${f.idee}</p><h2>${f.variante ? 'Dreh an der Regel' : 'Die Bausteine'}</h2><div class="teile">${f.teile.map(t => `<figure>${teilSVG(t, f.variante)}<figcaption>${t[0]}</figcaption></figure>`).join('')}</div>
      <a class="btn p" href="#form-${id}-los">Aufgabe starten, ${f.min} Minuten</a> <a class="btn" href="#form-${naechste.id}">Nächste: ${naechste.name}</a></div></section>
    <section><h2>Vorlagen</h2><p>Auf dem iPad: Halte den Finger auf der Vorlage und sichere sie in Fotos. In deiner Zeichen-App legst du sie als unterste Ebene hin und zeichnest darüber.</p>
      <div class="vorlagen">${Object.entries(VORLAGEN).map(([k, [t, x]]) => `<figure><img data-vl="${k}" alt="Vorlage ${f.name}: ${t}"><figcaption><b>${t}.</b> ${x}</figcaption>${website ? `<button class="btn klein" data-druck="${k}">Drucken</button><a class="btn klein" data-lade="${k}" download="skizzonaut-${id}-${k}.png">Herunterladen</a>` : ''}</figure>`).join('')}</div></section>
    ${f.escher ? `<section><h2>Was hat Escher damit gemacht?</h2><p>${f.escher}</p><p class="leise">Alle Zeichnungen hier sind eigene, vereinfachte Konstruktionen und keine Kopien seiner Werke.</p></section>` : ''}
    <p class="leise">Passt gut zu <a href="#sektor-${f.n}">Sektor ${f.n}, ${SEKTOR(f.n).name}</a>.</p>`;
  player(f.s.length, i => formSVG(f, i), i => f.s[i][0]);
  // Als PNG, damit Fotos und Zeichen-Apps die Vorlage annehmen
  $$('[data-vl]').forEach(im => {
    const k = im.dataset.vl, q = new Image();
    q.onload = () => { const c = document.createElement('canvas'); c.width = 2120; c.height = 1500; c.getContext('2d').drawImage(q, 0, 0, 2120, 1500); im.src = c.toDataURL('image/png'); const l = $(`[data-lade="${k}"]`); if (l) l.href = im.src; };
    q.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(vorlageSVG(f, k));
  });
  $$('[data-druck]').forEach(b => { b.onclick = async () => {
    $('#druck')?.remove(); const d = new Image(); d.id = 'druck'; d.alt = ''; d.src = $(`[data-vl="${b.dataset.druck}"]`).src; document.body.append(d);
    await d.decode().catch(() => {}); document.body.classList.add('druckt'); window.print();
  }; });
}
addEventListener('afterprint', () => { document.body.classList.remove('druckt'); $('#druck')?.remove(); });

// ---------- Mission ----------
const LOHN = { mission: 60, boss: 200, mal: 60, form: 60, kapsel: 60, frei: 30 };
function vMission(n, k) {
  const s = SEKTOR(n); if (!s || !(k === 'boss' || k === 'mal' || s.missionen[k - 1])) return vKarte();
  const m = k === 'boss' ? s.boss : k === 'mal' ? { t: 'Malspur: ' + s.thema, min: 30, s: [s.mal], c: ['Ich habe mich etwas getraut.', 'Hell und dunkel sind klar getrennt.', 'Es gibt eine Stelle, die ich mag.'] } : s.missionen[k - 1];
  aufgabe({ zurueck: [`#sektor-${n}`, s.name], art: k === 'boss' ? 'Bossbild' : k === 'mal' ? 'Freiwillig' : `Woche ${k}`, m, typ: k === 'boss' || k === 'mal' ? k : 'mission', key: `${n}-${k}`, sektor: n });
}
function vKapsel(n) {
  aufgabe({ zurueck: ['#karte', 'Karte'], art: 'Zeitkapsel', m: { t: 'Eine Katze steuert ein Raumschiff', min: 15, s: [KAPSEL.text], c: ['Ich habe nicht nachgeschaut.', 'Ich habe nach 15 Minuten aufgehört.', 'Datum steht auf dem Blatt.'] }, typ: 'kapsel', key: `kapsel-${n}`, sektor: n });
}
const neuerImpuls = () => ({ wer: wahl(IMPULS.wer), wo: wahl(IMPULS.wo), was: wahl(IMPULS.was), regel: wahl(IMPULS.regel) });
let impuls = neuerImpuls();
function vFrei() {
  aufgabe({
    zurueck: ['#karte', 'Karte'], art: 'Freiflug', typ: 'frei', key: 'frei', sektor: aktuell(),
    m: { t: 'Zeichne, was du willst', min: 10, s: ['Hier gibt es nichts zu üben und nichts richtig zu machen. Die Hälfte deiner Zeichenzeit gehört hierher.', 'Keine Idee? Der Zufallsgenerator hat eine. Du darfst jeden Teil einzeln austauschen oder alles ignorieren.'], c: [] },
    extra: `<div class="wuerfel">${Object.entries({ wer: 'Wer', was: 'Was passiert', wo: 'Wo', regel: 'Einschränkung' }).map(([k, t]) => `<button data-w="${k}"><small>${t}</small><b></b></button>`).join('')}</div><button class="btn" id="alle">Alles neu würfeln</button>`,
    nachher() {
      const z = () => $$('[data-w]').forEach(b => { $('b', b).textContent = impuls[b.dataset.w]; });
      $$('[data-w]').forEach(b => { b.onclick = () => { const k = b.dataset.w; impuls[k] = wahl(IMPULS[k].filter(x => x !== impuls[k])); z(); }; });
      $('#alle').onclick = () => { impuls = neuerImpuls(); z(); klang([[330, .1], [440, .1], [587, .2]]); }; z();
    }
  });
}

function aufgabe({ zurueck, art, m, typ, key, sektor, extra = '', nachher }) {
  view.innerHTML = `<p class="zurueck"><a href="${zurueck[0]}">← ${zurueck[1]}</a></p>
    <section class="zwei auf"><div><p class="art">${art}</p><h1>${m.t}</h1><ol class="schritte ${m.s.length === 1 || typ === 'frei' ? 'lose' : ''}">${m.s.map(x => `<li>${x}</li>`).join('')}</ol>${extra}
      <div class="uhr"><b id="zeit">${m.min}:00</b><button class="btn klein" id="uhrstart">Timer starten</button></div>${stimmSchalter()}
      <p class="leise">${m.min > 30 ? 'Das passt gut auf mehrere Sitzungen verteilt.' : 'Hör auf, wenn der Timer klingelt. Unfertig ist erlaubt.'}</p></div>
    <form id="abgabe"><h2>In die Galerie legen</h2>
      <label class="ablage" id="ablage"><input type="file" id="foto" accept="image/*"><span id="vorschau"><b>Foto wählen</b><small>Aus deiner Galerie oder direkt mit der Kamera</small></span></label>
      ${m.c.length ? `<fieldset><legend>Schau dein Bild kurz an. Was stimmt?</legend>${m.c.map((c, i) => `<div class="frage"><span>${c}</span><div>${['noch nicht', 'fast', 'sitzt'].map((t, v) => `<label><input type="radio" name="c${i}" value="${v}"><i>${t}</i></label>`).join('')}</div></div>`).join('')}</fieldset>` : ''}
      <label class="feld" for="notiz">Notiz für dein Zukunfts-Ich, freiwillig<textarea id="notiz" rows="2" maxlength="600"></textarea></label>
      <p id="meldung" role="status"></p><button class="btn p gross" id="ab" disabled>Abgeben</button></form></section>
    <section id="fruehere"></section>`;
  nachher?.();
  uhr(m.min * 60, SEKTOR(sektor)?.regeln || [], typ === 'kapsel');
  const alt = St.werke.filter(w => w.key === key).slice(0, 12);
  if (alt.length) { $('#fruehere').innerHTML = `<h2>${typ === 'frei' ? 'Deine letzten Freiflüge' : 'Deine Fassungen'}</h2><div class="galerie">${alt.map(kachel).join('')}</div>`; ladeBilder(); }
  let bild = null, url = null;
  const nimm = async datei => {
    if (!datei) return;
    $('#meldung').textContent = 'Bild wird vorbereitet …'; $('#ab').disabled = true;
    try {
      bild = await St.verkleinere(datei); if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(bild.blob);
      const im = new Image(); im.src = url; im.alt = 'Dein Bild'; $('#vorschau').replaceChildren(im);
      $('#meldung').textContent = ''; $('#ab').disabled = false; beschaeftigt = true;
    } catch (_) { bild = null; $('#meldung').textContent = 'Dieses Bild kann der Browser nicht öffnen. Speichere es als JPG oder PNG, oder mach einen Screenshot davon.'; }
  };
  $('#foto').onchange = e => nimm(e.target.files[0]);
  const ab = $('#ablage');
  ab.ondragover = e => { e.preventDefault(); ab.classList.add('drauf'); }; ab.ondragleave = () => ab.classList.remove('drauf');
  ab.ondrop = e => { e.preventDefault(); ab.classList.remove('drauf'); nimm(e.dataTransfer.files[0]); };
  $('#notiz').oninput = () => { beschaeftigt = true; };
  $('#abgabe').onsubmit = async e => {
    e.preventDefault(); if (!bild) return;
    $('#ab').disabled = true; $('#ab').textContent = 'Wird gespeichert …';
    try {
      const check = m.c.map((_, i) => { const r = $(`input[name=c${i}]:checked`); return r ? +r.value : null; });
      const { w, hinweis } = await St.neuesWerk({ typ, key, sektor, titel: m.t, fragen: m.c, check, notiz: $('#notiz').value.trim(), ...(typ === 'frei' ? { impuls: Object.values(impuls).join(' · ') } : {}), w: bild.w, h: bild.h }, bild.blob);
      beschaeftigt = false;
      belohne(typ, key, sektor, check);
      if (hinweis) toast(hinweis);
      zeichne(); oeffne(w);
    } catch (err) { console.warn(err); $('#meldung').textContent = 'Speichern hat nicht geklappt. Dein Bild ist noch da, versuch es gleich noch einmal.'; $('#ab').disabled = false; $('#ab').textContent = 'Abgeben'; }
  };
}
function belohne(typ, key, n, check) {
  const neu = typ !== 'frei' && !fertig(key);
  const p = typ === 'frei' ? LOHN.frei : neu ? LOHN[typ] : 25;
  if (typ !== 'frei') S.fertig[key] = S.fertig[key] || Date.now();
  gewinn(p, typ === 'frei' ? 'für den Freiflug' : neu ? 'Abgegeben!' : 'für eine neue Fassung');
  if (check.length && check.every(c => c !== null)) gewinn(15, 'fürs genaue Hinschauen');
  if (neu && typ === 'mission') toast(`Treffer! <b>${DRAGONS[n].name}</b> wackelt.`, 'stark');
  if (neu && typ === 'boss') { toast(`<b>${DRAGONS[n].name} ist besiegt!</b> ${n < 12 ? `Sektor ${n + 1}, ${SEKTOR(n + 1).name}, ist offen.` : 'Die ganze Galaxie gehört dir.'}`, 'stark'); klang([[392, .2], [494, .2], [587, .2], [784, .5]]); } else klang([[523, .15], [784, .3]]);
  aktiv();
}
function uhr(sek, tipps, ohneTipps) {
  let ansage = null;
  let rest = sek, ende = 0, t = null;
  const b = $('#uhrstart'), z = $('#zeit'), zeig = () => { z.textContent = `${Math.floor(rest / 60)}:${String(rest % 60).padStart(2, '0')}`; };
  const halt = () => { clearInterval(t); t = null; };
  b.onclick = () => {
    if (t) { halt(); b.textContent = 'Weiter'; flieger.stopp(); kater(); return; }
    if (!rest) { rest = sek; ansage = null; }
    hebAb(); bd.hidden = true; ansage = ansage || flieger.papier(sek, tipps, ohneTipps); ansage(rest);
    ende = Date.now() + rest * 1000; b.textContent = 'Pause';
    t = setInterval(() => { rest = Math.max(0, Math.round((ende - Date.now()) / 1000)); zeig(); ansage(rest); if (!rest) { halt(); b.textContent = 'Noch einmal'; klang([[784, .3], [659, .3], [784, .5]]); toast('Zeit ist um. Stift hinlegen, Foto machen.'); } }, 250);
  };
  raeumAuf.push(() => { halt(); flieger.stopp(); });
}

// ---------- Handlabor ----------
const schnitt = l => l && l.length ? Math.round(l.slice(-5).reduce((a, x) => a + x[1], 0) / Math.min(5, l.length)) : null;
const uebKarte = d => { const u = UEBUNGEN[d], l = S.labor[d]; return `<a href="#labor-${d}"><b>${u.name}</b><span>${u.warum}</span>${u.timer ? `<em>${l ? l.length + ' Skizzen' : '30 bis 120 Sekunden'}</em>` : verlauf(l)}</a>`; };
function verlauf(l) {
  if (!l || !l.length) return '<em>Noch nicht geflogen</em>';
  const q = l.slice(-20), x = i => q.length === 1 ? 50 : 3 + i * 94 / (q.length - 1);
  return `<div class="verlauf"><svg viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><polyline points="${q.map((v, i) => `${x(i)},${28 - v[1] * .26}`).join(' ')}"/></svg><em>zuletzt ${schnitt(l)}</em></div>`;
}
function vLabor() {
  view.innerHTML = `<h1>Handlabor</h1><p class="lead">Kurze Übungen mit Stift oder Maus. Deine Hand darf beim Zeichnen aufliegen. Das Labor misst, wie genau du triffst. Zwei bis drei Minuten vor dem Zeichnen reichen.</p>
    <p class="leise">Drei gute Züge hintereinander zünden den Booster: Die nächsten drei zählen doppelt.</p><div class="uebungen gross">${Object.keys(UEBUNGEN).map(uebKarte).join('')}</div>`;
}
// Standard: nur Stift (und Maus) zeichnen, die Hand darf aufliegen. Gilt je Gerät, damit das Handy anders stehen kann als das iPad.
const FKEY = 'skizzonaut.finger';
let fingerMalt = false; try { fingerMalt = localStorage.getItem(FKEY) === '1'; } catch (_) { /* gesperrt */ }
let stiftZuletzt = -1e9; const auflage = new Map();
const imLabor = () => location.hash.startsWith('#labor-');
for (const art of ['pointerdown', 'pointermove', 'pointerup']) document.addEventListener(art, e => { if (e.pointerType === 'pen') stiftZuletzt = performance.now(); }, true);
document.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') auflage.set(e.pointerId, performance.now()); }, true);
// Handballen auf einem Knopf: Antippen zählt nicht, wenn der Stift währenddessen oder kurz davor gezeichnet hat
document.addEventListener('click', e => {
  const seit = auflage.get(e.pointerId); auflage.delete(e.pointerId);
  if (seit !== undefined && !fingerMalt && imLabor() && stiftZuletzt > seit - 400) { e.preventDefault(); e.stopPropagation(); }
}, true);
// Astronautenkater fliegt beim Skizzieren mit (js/flieger.js). Der Schalter hier steuert nur die Stimme.
const hebAb = () => { if (S.set.kater) flieger.start(S.eq, () => S.set.ton && S.set.stimme); return S.set.kater; };
const stimmSchalter = () => S.set.kater ? `<label class="schalter"><input type="checkbox" id="stimme" ${S.set.stimme ? 'checked' : ''}><i></i>Kater spricht laut</label>` : '';
document.addEventListener('change', e => { if (e.target.id !== 'stimme') return; S.set.stimme = e.target.checked; if (S.set.stimme) { S.set.ton = true; flieger.sag('Ich bin auf Sendung.'); } else flieger.stumm(); speichern(); });
const RUNDE = 6;
function vUebung(d) {
  const u = UEBUNGEN[d]; if (!u) return vLabor();
  serie = 0; booster = 0;
  if (u.timer) return vBlitz(u, d);
  view.innerHTML = `<div class="lkopf"><p class="zurueck"><a href="#labor">← Handlabor</a></p><h1>${u.name}</h1><span id="lstand"></span></div><p id="lwas" class="lead">${u.was}</p>
    <div class="brett">${u.regler ? '<div class="farben"><div id="soll"><span>Ziel</span></div><div id="ist"><span>Deine</span></div></div><div id="regler"></div>' : `<canvas id="cv" width="${GROESSE[0] * 2}" height="${GROESSE[1] * 2}" aria-label="Zeichenfläche"></canvas>`}
    <div class="ergebnis" aria-live="polite"><b id="lp"></b><span id="lt"></span><button class="btn p" id="lnext">${u.regler ? 'Vergleichen' : 'Los'}</button></div><div id="lpunkte" class="lpunkte"></div></div>
    ${u.regler ? '' : `<label class="schalter"><input type="checkbox" id="fingerok" ${fingerMalt ? 'checked' : ''}><i></i>Auch mit dem Finger zeichnen</label>`}${stimmSchalter()}`;
  hebAb();
  const werte = []; let A, strich = [], phase = 'aus', zeit = null;
  const cv = $('#cv'), c = cv?.getContext('2d'), next = $('#lnext');
  raeumAuf.push(() => { clearTimeout(zeit); flieger.stopp(); });
  const mal = ph => { c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, ...GROESSE); u.zeichne(c, A, ph); if (strich.length > 1) strichMalen(c, strich); };
  const stand = () => { $('#lstand').textContent = booster ? `Booster: noch ${booster}× doppelt` : ''; $('#lpunkte').innerHTML = Array.from({ length: RUNDE }, (_, i) => `<i style="--h:${werte[i] ?? 0}%" class="${i < werte.length ? 'an' : ''}">${werte[i] ?? ''}</i>`).join(''); };
  const urteil = ({ p, text }) => {
    phase = 'fertig'; werte.push(p);
    $('#lp').textContent = p; $('#lt').textContent = text;
    gewinn(Math.max(1, Math.round(p / 12))); if (booster) booster--;
    serie = p >= 75 ? serie + 1 : 0;
    if (serie && serie % 3 === 0) { booster = 3; toast('<b>Booster!</b> Drei gute Züge in Folge.', 'stark'); klang([[523, .1], [659, .1], [880, .3]]); } else klang(p >= 75 ? [[660, .15]] : [[300, .12]]);
    stand(); hud();
    if (werte.length < RUNDE) flieger.strich(d, p, werte[werte.length - 2], serie);
    if (werte.length === RUNDE) {
      const m = Math.round(werte.reduce((a, b) => a + b) / RUNDE), l = S.labor[d] = S.labor[d] || [], best = Math.max(0, ...l.map(x => x[1]));
      l.push([Date.now(), m]); if (l.length > 200) l.shift();
      $('#lwas').textContent = `Runde fertig: Durchschnitt ${m}${best && m > best ? ', dein neuer Rekord' : best ? `, dein Rekord ist ${best}` : ''}.`;
      flieger.runde(d, m, best && m > best);
      next.textContent = 'Neue Runde'; aktiv();
    } else { next.textContent = 'Nächster'; speichern(); }
  };
  const start = () => {
    if (werte.length === RUNDE) werte.length = 0;
    strich = []; $('#lp').textContent = ''; $('#lt').textContent = ''; stand();
    if (u.regler) {
      const ziel = neueFarbe(u.nurGrau), ich = [u.nurGrau ? 0 : 180, u.nurGrau ? 0 : 50, 50]; phase = 'regler'; next.textContent = 'Vergleichen'; $('#lwas').textContent = u.was;
      const css = f => `hsl(${f[0]} ${f[1]}% ${f[2]}%)`; $('#soll').style.background = css(ziel);
      $('#regler').innerHTML = [['Farbton', 359], ['Sättigung', 100], ['Helligkeit', 100]].map(([t, mx], i) => u.nurGrau && i < 2 ? '' : `<label for="r${i}">${t}<input type="range" id="r${i}" min="0" max="${mx}" value="${ich[i]}"></label>`).join('');
      const zeig = () => { $('#ist').style.background = css(ich); }; zeig();
      $$('#regler input').forEach(r => { r.oninput = () => { ich[+r.id[1]] = +r.value; zeig(); }; });
      A = () => { $$('#regler input').forEach(r => { r.disabled = true; }); return farbWert(ziel, ich); };
      return;
    }
    A = u.neu(); $('#lwas').textContent = A.was || u.was; next.textContent = 'Andere Aufgabe';
    if (u.geist) { phase = 'zeigen'; mal('zeigen'); next.disabled = true; zeit = setTimeout(() => { phase = 'bereit'; next.disabled = false; mal('vor'); $('#lt').textContent = 'Jetzt du.'; }, u.geist); } else { phase = 'bereit'; mal('vor'); }
  };
  next.onclick = () => phase === 'regler' ? urteil(A()) : start();
  if (cv) {
    const ort = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * GROESSE[0], (e.clientY - r.top) / r.height * GROESSE[1]]; };
    let finger = null, gemalt = -1e9, stift = false;
    // Der Finger darf die Seite schieben, solange nicht gezeichnet wird. Sonst kommt man auf dem iPad nicht an der großen Fläche vorbei.
    // Sobald der Stift aufsetzt und bis 15 Sekunden danach gilt jede Berührung als aufliegende Hand.
    const ruht = () => fingerMalt || stift || performance.now() - gemalt < 15000;
    const flaeche = () => cv.classList.toggle('finger', fingerMalt); flaeche();
    $('#fingerok').onchange = e => { fingerMalt = e.target.checked; flaeche(); try { localStorage.setItem(FKEY, fingerMalt ? '1' : '0'); } catch (_) { /* gesperrt */ } };
    // pointerdown kommt vor touchstart; Safari nennt den Stift zusätzlich im Touch-Ereignis
    const halte = e => { if (e.cancelable && (ruht() || [...e.changedTouches].some(t => t.touchType === 'stylus'))) e.preventDefault(); };
    cv.addEventListener('touchstart', halte, { passive: false });
    $('.brett').addEventListener('touchmove', halte, { passive: false });
    const stiftWeg = e => { if (e.pointerType === 'pen') { stift = false; gemalt = performance.now(); } };
    cv.addEventListener('pointerup', stiftWeg); cv.addEventListener('pointercancel', stiftWeg);
    const hoch = e => { if (e.pointerType !== 'touch' || fingerMalt) { flieger.stift(false); flieger.wach(d); } };
    cv.addEventListener('pointerup', hoch); cv.addEventListener('pointercancel', hoch);
    cv.onpointerdown = e => { if (e.pointerType === 'pen') stift = true; if (e.pointerType !== 'touch' || fingerMalt) flieger.stift(true); if (e.pointerType === 'touch' && !fingerMalt) return; if (phase !== 'bereit' || finger !== null) return; e.preventDefault(); finger = e.pointerId; cv.setPointerCapture(finger); strich = [ort(e)]; };
    cv.onpointermove = e => { if (e.pointerId !== finger) return; (e.getCoalescedEvents?.() || []).concat(e).forEach(x => strich.push(ort(x))); mal('vor'); };
    const ende = e => {
      if (e.pointerId !== finger) return; finger = null;
      if (u.tippen) strich = [strich[strich.length - 1]];
      else if (strich.length < 5 || Math.hypot(...['0', '1'].map(i => Math.max(...strich.map(p => p[i])) - Math.min(...strich.map(p => p[i])))) < 40) { strich = []; mal('vor'); return; }
      const r = u.werte(strich, A); mal('auf'); if (u.tippen) { c.fillStyle = '#22d3ee'; c.beginPath(); c.arc(...strich[0], 6, 0, 7); c.fill(); } urteil(r);
    };
    cv.onpointerup = ende; cv.onpointercancel = e => { if (e.pointerId === finger) { finger = null; strich = []; mal('vor'); } };
  }
  start(); flieger.tipp(d);
}
function vBlitz(u, d) {
  let sek = 30, t = null;
  view.innerHTML = `<p class="zurueck"><a href="#labor">← Handlabor</a></p><h1>${u.name}</h1><p class="lead">${u.was}</p>
    <div class="seg" role="group" aria-label="Dauer">${[30, 60, 120].map(s => `<button data-s="${s}" aria-pressed="${s === 30}">${s} Sekunden</button>`).join('')}</div>
    <div class="blitz"><p id="pose">${wahl(POSEN)}</p><b id="bz">30</b><div class="bar"><i id="bb" style="width:100%"></i></div></div>
    <button class="btn p gross" id="bstart">Start</button><p class="leise">Beginne mit einer einzigen Schwunglinie. Heute gezeichnet: <span id="bn"></span></p>${stimmSchalter()}`;
  let ansage = null; hebAb();
  const zahl = () => { $('#bn').textContent = (S.labor[d] || []).filter(x => tag(new Date(x[0])) === tag()).length; }; zahl();
  $$('[data-s]').forEach(b => { b.onclick = () => { if (t) return; sek = +b.dataset.s; $$('[data-s]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#bz').textContent = sek; }; });
  $('#bstart').onclick = () => {
    if (t) { clearInterval(t); t = null; $('#bstart').textContent = 'Start'; flieger.sag('Abgebrochen. Kein Problem, neue Pose?'); return; }
    $('#pose').textContent = wahl(POSEN.filter(p => p !== $('#pose').textContent)); const ende = Date.now() + sek * 1000; $('#bstart').textContent = 'Abbrechen'; ansage = flieger.blitz(sek);
    t = setInterval(() => {
      const r = Math.max(0, ende - Date.now()); $('#bz').textContent = Math.ceil(r / 1000); $('#bb').style.width = r / sek / 10 + '%'; ansage(r / 1000);
      if (!r) { clearInterval(t); t = null; $('#bstart').textContent = 'Nächste Pose'; (S.labor[d] = S.labor[d] || []).push([Date.now(), 100]); if (S.labor[d].length > 200) S.labor[d].shift(); klang([[784, .3], [988, .4]]); gewinn(5, 'Blitz!'); aktiv(); zahl(); }
    }, 100);
  };
  raeumAuf.push(() => { clearInterval(t); flieger.stopp(); });
}

// ---------- Galerie ----------
const kachel = w => `<button class="kachel" data-werk="${esc(w.id)}"><span class="bildplatz" data-bild="${esc(w.id)}"></span><b>${esc(w.titel)}</b><small>${datum(w.zeit)}</small></button>`;
function ladeBilder(el = document) {
  $$('[data-bild]', el).forEach(async p => {
    const w = St.werke.find(x => x.id === p.dataset.bild); if (!w) return;
    const u = await St.bildUrl(w);
    if (!u) { p.textContent = 'Dieses Bild liegt auf einem anderen Gerät.'; return; }
    const im = new Image(); im.alt = w.titel; im.loading = 'lazy'; im.onerror = () => { p.textContent = 'Bild gerade nicht erreichbar.'; }; im.src = u; p.replaceChildren(im);
  });
}
let filter = '';
function vGalerie() {
  const q = St.werke, da = [...new Set(q.map(w => w.sektor))].sort((a, b) => a - b);
  const zeigt = q.filter(w => !filter || (filter === 'frei' ? w.typ === 'frei' : filter === 'kapsel' ? w.typ === 'kapsel' : String(w.sektor) === filter && w.typ !== 'frei'));
  view.innerHTML = `<h1>Galerie</h1>${q.length ? `<p class="lead">${q.length} ${q.length === 1 ? 'Werk' : 'Werke'} seit ${datum(Math.min(...q.map(w => w.zeit)))}.</p>
    ${q.length > 1 ? `<section class="vergleich"><h2>Damals und heute</h2><div class="wahl"><label for="va">Links<select id="va"></select></label><label for="vb">Rechts<select id="vb"></select></label></div><div class="rahmen paar"><div id="ia"></div><div id="ib"></div></div><label class="schieb" for="vs">Schieben<input type="range" id="vs" min="0" max="100" value="50"></label></section>` : ''}
    <div class="ghead"><h2>Alle Werke</h2><label for="gf">Zeigen<select id="gf"><option value="">Alles</option><option value="frei">Freiflug</option><option value="kapsel">Zeitkapseln</option>${da.map(n => `<option value="${n}">Sektor ${n}: ${SEKTOR(n)?.name || ''}</option>`).join('')}</select></label></div>
    <div class="galerie">${zeigt.map(kachel).join('') || '<p>Hier ist noch nichts.</p>'}</div>`
    : `<div class="leer">${avatarSVG(S.eq, { size: 150 })}<div><p class="lead">Noch hängt hier nichts. Fang mit der Zeitkapsel an: 15 Minuten, eine Katze, ein Raumschiff.</p><a class="btn p" href="#kapsel-1">Zeitkapsel zeichnen</a></div></div>`}`;
  const gf = $('#gf'); if (gf) { gf.value = filter; gf.onchange = () => { filter = gf.value; vGalerie(); }; }
  ladeBilder();
  if ($('#va')) {
    const alt = [...q].sort((a, b) => a.zeit - b.zeit), kap = alt.filter(w => w.typ === 'kapsel'), paar = kap.length > 1 ? kap : alt;
    const opt = alt.map(w => `<option value="${esc(w.id)}">${datum(w.zeit)}: ${esc(w.titel)}</option>`).join('');
    const setz = async (sel, ziel) => { const w = alt.find(x => x.id === sel.value), u = w && await St.bildUrl(w); const im = new Image(); im.alt = w.titel; if (u) im.src = u; $(ziel)?.replaceChildren(im); };
    const a = $('#va'), b = $('#vb'); a.innerHTML = b.innerHTML = opt; a.value = paar[0].id; b.value = paar[paar.length - 1].id;
    a.onchange = () => setz(a, '#ia'); b.onchange = () => setz(b, '#ib'); a.onchange(); b.onchange();
    $('#vs').oninput = e => $('.paar').style.setProperty('--t', e.target.value + '%');
  }
}
document.addEventListener('click', e => { const k = e.target.closest('[data-werk]'); if (k) { const w = St.werke.find(x => x.id === k.dataset.werk); if (w) oeffne(w); } });

// Eigene Einschätzung (check: 0 bis 2) und Sterne vom Kater (sterne: 1 bis 3, 0 = auf dem Bild nicht zu erkennen) je Ziel
const WORT = ['noch nicht', 'fast', 'sitzt'];
const SBILD = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 6.6 7 .8-5.2 4.8 1.4 7L12 17.7 5.8 21.2l1.4-7L2 9.4l7-.8z"/></svg>';
function zieleHTML(w) {
  const da = !!w.sterne?.length, selbst = w.check?.some(c => c !== null);
  if (!w.fragen?.length || (!da && !selbst)) return '';
  if (!da) return `<ul class="checks">${w.fragen.map((f, i) => w.check[i] === null ? '' : `<li class="c${+w.check[i]}"><span>${esc(f)}</span><b>${WORT[w.check[i]]}</b></li>`).join('')}</ul>`;
  const paare = w.fragen.map((_, i) => [w.check?.[i], w.sterne[i]?.n]).filter(([c, n]) => c != null && n > 0);
  const diff = paare.reduce((x, [c, n]) => x + n - 1 - c, 0);
  const fazit = !paare.length ? '' : paare.every(([c, n]) => c === n - 1) ? 'Du und der Kater seht das Bild gleich.' : diff > 0 ? 'Du warst strenger mit dir als der Kater.' : diff < 0 ? 'Der Kater war strenger als du.' : 'Ihr seht einzelne Ziele verschieden, insgesamt aber ähnlich.';
  return `<ul class="checks mit">${w.fragen.map((f, i) => {
    const { n = 0, grund = '' } = w.sterne[i] || {}, c = w.check?.[i];
    return `<li><span>${esc(f)}${grund ? `<small>${esc(grund)}</small>` : ''}</span><div>${n ? `<i class="sterne" role="img" aria-label="${n} von 3 Sternen">${[1, 2, 3].map(k => `<u class="${k <= n ? 'an' : ''}">${SBILD}</u>`).join('')}</i>` : '<b>nicht zu erkennen</b>'}${c != null ? `<small>Du: ${WORT[c]}</small>` : ''}</div></li>`;
  }).join('')}</ul>${fazit ? `<p class="leise">${fazit}</p>` : ''}`;
}
// Antwort mit Sternen: erst je Ziel eine Zeile „1 | 2 | Grund“, dann ---, dann die Kritik
function trenne(text, anzahl) {
  const m = /^[ \t]*-{3,}[ \t]*$/m.exec(text);
  if (!m) return { sterne: null, rest: '' };
  const sterne = [];
  for (const z of text.slice(0, m.index).split('\n')) {
    const t = /^\W*(\d+)\s*\|\s*([0-3])\s*\|\s*(.*)$/.exec(z);
    if (t && +t[1] >= 1 && +t[1] <= anzahl) sterne[t[1] - 1] = { n: +t[2], grund: t[3].trim().slice(0, 200) };
  }
  const alle = Array.from({ length: anzahl }, (_, i) => sterne[i]);
  return { sterne: alle.every(Boolean) ? alle : null, rest: text.slice(m.index + m[0].length).trim() };
}

function oeffne(w) {
  const d = $('#dlg');
  d.innerHTML = `<button class="zu" aria-label="Schließen">×</button><div class="bildplatz gross" data-bild="${esc(w.id)}"></div>
    <div class="pruef" role="group" aria-label="Prüftricks">${Object.entries(PRUEF).map(([k, [t]]) => `<button data-p="${k}" aria-pressed="false">${t}</button>`).join('')}</div><p id="ptext" class="leise" aria-live="polite">Diese Prüftricks verändern nur die Ansicht. Dein Bild bleibt, wie es ist.</p><h2>${esc(w.titel)}</h2><p class="leise">${datum(w.zeit)}${w.typ === 'frei' ? ', Freiflug' : w.typ === 'kapsel' ? ', Zeitkapsel' : `, Sektor ${esc(w.sektor)}`}</p>
    ${w.impuls ? `<p>${esc(w.impuls)}</p>` : ''}
    <div id="ziele">${zieleHTML(w)}</div><div id="suche"></div>
    <label class="feld" for="dn">Notiz<textarea id="dn" rows="2" maxlength="600">${esc(w.notiz)}</textarea></label>
    <div id="kritik" class="kritik" ${w.kritik ? '' : 'hidden'}></div>
    <div class="reihe">${cloud.sample ? `<button class="btn p" id="frag">${fragText(w)}</button>` : ''}<button class="btn" id="weg">Löschen</button></div>`;
  if (w.kritik) $('#kritik').textContent = w.kritik;
  ladeBilder(d); fehlersuche(w);
  $$('[data-p]', d).forEach(b => { b.onclick = () => pruefe(b.getAttribute('aria-pressed') === 'true' ? '' : b.dataset.p); });
  $('.zu', d).onclick = () => d.close();
  $('#dn').onchange = e => St.aendereWerk(w, { notiz: e.target.value.trim() });
  const weg = $('#weg'); weg.onclick = async () => {
    if (!weg.dataset.sicher) { weg.dataset.sicher = 1; weg.textContent = 'Wirklich endgültig löschen?'; return; }
    weg.disabled = true;
    try { await St.loescheWerk(w); d.close(); zeichne(); } catch (e) { console.warn(e); weg.disabled = false; weg.textContent = 'Hat nicht geklappt, noch einmal?'; }
  };
  $('#frag')?.addEventListener('click', () => kritik(w));
  if (!d.open) d.showModal();
}
// ---------- Fehlerkatalog (ohne Verbindung zu Claude) ----------
function pruefe(k) {
  const d = $('#dlg'), b = $('.bildplatz', d); if (!b) return;
  b.dataset.pruef = k; $$('[data-p]', d).forEach(x => x.setAttribute('aria-pressed', x.dataset.p === k));
  $('#ptext').textContent = k ? PRUEF[k][1] : 'Diese Prüftricks verändern nur die Ansicht. Dein Bild bleibt, wie es ist.';
}
const hilfe = (id, imBild) => {
  const [, , grund, trick, ue, { lab, p }] = FEHLER[id];
  return `${vergleich(id)}<dl class="hilfe"><dt>Warum</dt><dd>${grund}</dd><dt>Trick</dt><dd>${trick}</dd><dt>Fünf Minuten</dt><dd>${ue}</dd></dl>
    <div class="reihe">${p && imBild ? `<button class="btn klein" data-zeig="${p}">Am Bild prüfen: ${PRUEF[p][0]}</button>` : ''}${lab ? `<a class="btn klein" href="#labor-${lab}">Im Handlabor: ${UEBUNGEN[lab].name}</a>` : ''}</div>${p && !imBild ? `<p class="leise">Prüftrick bei deinen Bildern in der Galerie: ${PRUEF[p][0]}.</p>` : ''}`;
};
// Je Ziel, das noch nicht sitzt: antippen, was man sieht, dann erscheint die Hilfe
function fehlersuche(w) {
  const el = $('#suche'); if (!el) return;
  const ziele = zieleVon(w.key).map((z, i) => ({ ...z, i })).filter(({ i, ids }) => {
    const n = w.sterne?.[i]?.n; return w.check?.[i] !== 2 || (n > 0 && n < 3) || ids.some(id => w.funde?.includes(id));
  });
  if (!ziele.length) { el.innerHTML = ''; return; }
  el.innerHTML = `<h3>Fehlersuche</h3><p class="leise">Tippe an, was du auf deinem Bild siehst. Bist du unsicher, hilft ein Prüftrick unter dem Bild.</p>${ziele.map(z => `<section class="befund"><h4>${esc(w.fragen?.[z.i])}</h4>
    ${z.ids.length ? `<div class="funde">${z.ids.map(id => `<button data-f="${id}" aria-pressed="${!!w.funde?.includes(id)}">${FEHLER[id][1]}</button>`).join('')}</div><div class="hilfen">${z.ids.filter(id => w.funde?.includes(id)).map(id => `<article><h5>${FEHLER[id][1]}</h5>${hilfe(id, true)}</article>`).join('')}</div>` : ''}
    ${z.fragen.length ? `<ul class="denk">${z.fragen.map(f => `<li>${f}</li>`).join('')}</ul>` : ''}</section>`).join('')}
    <p class="leise">Passt nichts davon? Im <a href="#fehler">Fehlerkatalog</a> stehen alle ${Object.keys(FEHLER).length}.</p>`;
  $$('[data-f]', el).forEach(b => {
    b.onclick = () => {
      const id = b.dataset.f, da = w.funde || [], wo = $$('[data-f]', el).indexOf(b);
      St.aendereWerk(w, { funde: da.includes(id) ? da.filter(x => x !== id) : [...da, id] });
      fehlersuche(w); $$('[data-f]', el)[wo]?.focus({ preventScroll: true });
    };
  });
  $$('[data-zeig]', el).forEach(b => { b.onclick = () => { pruefe(b.dataset.zeig); $('#dlg').scrollTo({ top: 0, behavior: 'smooth' }); }; });
}
const standText = l => l.weg ? 'überwunden' : l.frei ? 'zuletzt nicht mehr gesehen' : l.werke.length > 1 ? `${l.werke.length} Mal gefunden` : 'einmal gefunden';
let suchwort = '', thema = '';
function vFehler(id) {
  if (FEHLER[id]) return vEinFehler(id);
  const log = logbuch(St.werke), offenL = log.filter(l => !l.weg), wegL = log.filter(l => l.weg);
  const eintrag = l => `<a href="#fehler-${l.id}" class="${l.weg ? 'weg' : ''}"><b>${FEHLER[l.id][1]}</b><em>${standText(l)}</em></a>`;
  view.innerHTML = `<h1>Fehlerkatalog</h1><p class="lead">${Object.keys(FEHLER).length} typische Stolperstellen, jede mit Grund, Trick und einer kurzen Übung.</p>
    <section><h2>Dein Logbuch</h2>${log.length ? `<div class="flist">${offenL.map(eintrag).join('')}${wegL.map(eintrag).join('')}</div><p class="leise">Überwunden heißt: In zwei späteren Bildern saß das passende Ziel, und der Fehler kam nicht mehr vor.</p>`
    : '<p>Noch leer. Öffne ein Bild in der <a href="#galerie">Galerie</a> und tippe bei der Fehlersuche an, was du siehst. Hier sammelt sich dann, was öfter vorkommt.</p>'}</section>
    <section><h2>Nachschlagen</h2><label class="feld" for="fs">Suchen<input type="search" id="fs" placeholder="zum Beispiel Schatten, steif, Ellipse" value="${esc(suchwort)}"></label>
      <div class="seg" role="group" aria-label="Thema"><button data-t="" aria-pressed="${!thema}">Alle</button>${Object.entries(THEMEN).map(([k, t]) => `<button data-t="${k}" aria-pressed="${thema === k}">${t}</button>`).join('')}</div><div id="fl"></div></section>`;
  const liste = () => {
    const q = suchwort.trim().toLowerCase(), passt = e => (!thema || e[0] === thema) && (!q || e.slice(1, 5).join(' ').toLowerCase().includes(q));
    $('#fl').innerHTML = Object.entries(THEMEN).map(([k, t]) => { const x = Object.entries(FEHLER).filter(([, e]) => e[0] === k && passt(e)); return x.length ? `<h3>${t}</h3><div class="flist">${x.map(([i, e]) => `<a href="#fehler-${i}"><b>${e[1]}</b></a>`).join('')}</div>` : ''; }).join('') || '<p>Dazu steht hier nichts. Versuch ein anderes Wort oder wähle „Alle“.</p>';
  };
  $('#fs').oninput = e => { suchwort = e.target.value; liste(); };
  $$('[data-t]').forEach(b => { b.onclick = () => { thema = b.dataset.t; $$('[data-t]').forEach(x => x.setAttribute('aria-pressed', x === b)); liste(); }; });
  liste();
}
function vEinFehler(id) {
  const e = FEHLER[id], l = logbuch(St.werke).find(x => x.id === id);
  const wo = Object.keys(ZIELE).filter(k => zieleVon(k).some(z => z.ids.includes(id))).filter((k, i, l) => !k.startsWith('form-') || i < l.findIndex(x => x.startsWith('form-')) + 6).map(k => { const [n, m] = k.split('-'), s = SEKTOR(+n); if (n === 'form') return `<a href="#${k}" class="${fertig(k) ? 'ok' : ''}"><small>Formenlabor</small><b>${FORM(m).name}</b><em>${fertig(k) ? HAKEN : ''}</em></a>`; return `<a href="#mission-${k}" class="${fertig(k) ? 'ok' : ''}"><small>Sektor ${n}, ${s.name}</small><b>${m === 'boss' ? s.boss.t : s.missionen[m - 1].t}</b><em>${fertig(k) ? HAKEN : ''}</em></a>`; });
  view.innerHTML = `<p class="zurueck"><a href="#fehler">← Fehlerkatalog</a></p><p class="art">${THEMEN[e[0]]}</p><h1 class="kleiner">${e[1]}</h1><section class="einfehler">${hilfe(id, false)}</section>
    ${l ? `<section><h2>In deinen Bildern</h2><p>${{ true: 'Überwunden. In deinen letzten passenden Bildern kam er nicht mehr vor.', false: l.frei ? 'Im letzten passenden Bild kam er nicht mehr vor. Noch eins, dann gilt er als überwunden.' : 'Hier hast du ihn gefunden:' }[l.weg]}</p><div class="galerie">${[...l.werke].reverse().map(kachel).join('')}</div></section>` : ''}
    ${wo.length ? `<section><h2>Hier kannst du es üben</h2><div class="missionen">${wo.join('')}</div></section>` : ''}`;
  ladeBilder();
}

const mitSternen = w => w.typ !== 'frei' && w.fragen?.length > 0;
const fragText = w => mitSternen(w) ? (w.sterne ? 'Neu bewerten lassen' : 'Vom Kater bewerten lassen') : w.kritik ? 'Noch einmal fragen' : 'Kater um Rat fragen';
async function kritik(w) {
  const k = $('#kritik'), b = $('#frag'), z = $('#ziele'), s = SEKTOR(w.sektor), anzahl = mitSternen(w) ? w.fragen.length : 0;
  k.hidden = false; k.textContent = 'Der Kater setzt seine Brille auf …'; b.disabled = true;
  try {
    const { blob } = await St.verkleinere(await St.bildBlob(w), 1100);
    const gr = await cloud.sample.limits(); if (!gr.images) throw { code: 'keine_bilder' };
    const aufgabe = w.typ === 'frei' ? `Freies Zeichnen ohne Lernziel. Impuls war: ${w.impuls}` : `Aufgabe „${w.titel}“ aus dem Sektor „${s.name}“ (${s.theorie}). Regeln des Sektors: ${s.regeln.join(' ')}`;
    const r = await cloud.sample(`Du bist ein erfahrener Zeichenlehrer für Science-Fiction-Kunst und sprichst als freundlicher, ehrlicher Weltraumkater. Schau dir das Bild genau an. Die Person will fantasievolle Sci-Fi-Bilder zeichnen und kein akademisches Zeichnen. Sie zeichnet schon lange dichte Tuschemuster und kann das gut.
${aufgabe}
Antworte auf Deutsch, per du, ohne Anrede und ohne Geschlecht zu unterstellen, ${anzahl ? `in zwei Teilen.
Teil 1: Bewerte jedes Ziel für sich, nur danach, was auf dem Bild zu sehen ist, und gemessen an jemandem, der diesen Kurs gerade macht.
${w.fragen.map((f, i) => `Ziel ${i + 1}: ${f}`).join('\n')}
3 = sitzt, 2 = fast, 1 = noch nicht, 0 = auf dem Bild nicht zu erkennen, auch wenn ein Ziel nur den Arbeitsweg beschreibt und das Bild ihn nicht verrät. Sei ehrlich, nicht nett: 3 nur, wenn das Ziel klar erreicht ist. Schreibe je Ziel genau eine Zeile in der Form Nummer | Sterne | kurzer Grund mit Stelle im Bild, höchstens zwölf Wörter. Beispiel: 1 | 2 | Das Ohr rechts ist klar, das linke verschwindet im Fell.
Danach eine Zeile nur mit ---
Teil 2: Eine Kritik ` : ''}in genau drei kurzen Absätzen ohne Überschriften, Listen oder Sternchen:
1. Was in diesem Bild konkret funktioniert, mit genauer Stelle im Bild.
2. Der eine Punkt, der am meisten bringen würde, mit Stelle und Grund.
3. Eine Fünf-Minuten-Übung genau dafür.
Lobe nichts, was du nicht siehst. Wenn das Bild nichts Gezeichnetes zeigt, sag das einfach.`, { images: [blob], cache: !w.kritik, onText: ({ text }) => { const t = anzahl ? trenne(text, anzahl).rest : text; if (t) k.textContent = t; } });
    if (r.truncated) throw { code: 'abgeschnitten' };
    const { sterne, rest } = anzahl ? trenne(r.text, anzahl) : { sterne: null, rest: r.text };
    if (anzahl && (!sterne || !rest)) throw { code: 'format', text: r.text };
    k.textContent = rest; St.aendereWerk(w, { kritik: rest, ...(sterne ? { sterne } : {}) });
    z.innerHTML = zieleHTML(w); b.textContent = fragText(w); if (z.isConnected) fehlersuche(w);
  } catch (e) {
    console.warn(e); k.textContent = w.kritik ? 'Die neue Antwort hat nicht geklappt. Hier ist die letzte:\n\n' + w.kritik : (e?.code === 'rate_limited' ? 'Der Kater braucht eine Pause. Versuch es später noch einmal.' : 'Der Kater kann das Bild gerade nicht ansehen. Deine Selbstkritik zählt trotzdem.');
  } finally { if (b.isConnected) b.disabled = false; }
}

// ---------- Kater ----------
const LADEN = { fur: { label: 'Fell', items: FUR, must: true }, weapon: SHOP.weapon, outfit: SHOP.outfit, glasses: SHOP.glasses, hat: SHOP.hat, wig: SHOP.wig, cape: SHOP.cape, pet: SHOP.pet, aura: SHOP.aura };
let regal = 'weapon';
function vKatze() {
  const l = level(), r = LADEN[regal];
  view.innerHTML = `<section class="zwei kat"><div class="buehne">${avatarSVG(S.eq, { size: 260 })}</div><div><h1>Dein Kater</h1><p class="lead">Level ${l.l}, noch ${l.n - l.x} Sternenstaub bis Level ${l.l + 1}.</p>
      <dl class="zahlen"><div><dt>Zeichentage</dt><dd>${Object.keys(S.tage).length}</dd></div><div><dt>Werke</dt><dd>${St.werke.length}</dd></div><div><dt>Drachen besiegt</dt><dd>${SEKTOREN.filter(s => fertig(`${s.n}-boss`)).length}</dd></div></dl>
      <p>Werkzeuge bringen bei jeder Belohnung ein bisschen mehr Sternenstaub. Alles andere ist nur schön.</p></div></section>
    <section><h2>Laden</h2><div class="seg" role="group" aria-label="Regal">${Object.entries(LADEN).map(([k, v]) => `<button data-r="${k}" aria-pressed="${k === regal}">${v.label}</button>`).join('')}</div>
      <div class="laden">${Object.entries(r.items).map(([id, it]) => { const k = `${regal}:${id}`, hat = !it.price || S.besitz.includes(k), an = S.eq[regal] === id; return `<button data-i="${id}" class="${an ? 'an' : ''}" ${!hat && punkte() < it.price ? 'disabled' : ''}>${avatarSVG({ ...S.eq, ...(regal === 'hat' ? { wig: null } : {}), [regal]: id }, { size: 84 })}<b>${it.name}</b><small>${an ? 'angelegt' : hat ? 'gehört dir' : it.price + ' Sternenstaub'}${it.pts ? `, +${it.pts} Bonus` : ''}</small></button>`; }).join('')}</div></section>
    <section class="einst"><h2>Einstellungen</h2>
      ${[['kater', 'Kater fliegt mit und gibt Tipps'], ['stimme', 'Kater spricht beim Skizzieren laut'], ['ton', 'Töne'], ['frei', 'Alle Sektoren sofort öffnen']].map(([k, t]) => `<label class="schalter"><input type="checkbox" id="s-${k}" ${S.set[k] ? 'checked' : ''}><i></i>${t}</label>`).join('')}
      ${S.start ? `<label class="feld" for="startd">Start deiner Reise<input type="date" id="startd" value="${tag(new Date(S.start))}" max="${tag()}"></label>` : ''}
      <p class="leise">${{ konto: 'Spielstand und Bilder sind in deinem Konto gespeichert.', lokal: 'Spielstand und Bilder liegen nur in diesem Browser.', suche: 'Verbindung zum Konto wird gesucht …', fehler: 'Das Konto ist gerade nicht erreichbar. Dein Stand ist in diesem Browser gesichert.' }[cloud.status]}</p></section>`;
  $$('[data-r]').forEach(b => { b.onclick = () => { regal = b.dataset.r; vKatze(); }; });
  $$('[data-i]').forEach(b => {
    b.onclick = () => {
      const id = b.dataset.i, k = `${regal}:${id}`, it = r.items[id];
      if (it.price && !S.besitz.includes(k)) { if (punkte() < it.price) return; S.ausgegeben += it.price; S.besitz.push(k); klang([[659, .1], [880, .2]]); toast(`<b>${it.name}</b> gehört dir.`); }
      S.eq[regal] = S.eq[regal] === id && !r.must ? null : id;
      speichern(); hud(); vKatze(); kater();
    };
  });
  ['kater', 'stimme', 'ton', 'frei'].forEach(k => { $('#s-' + k).onchange = e => { S.set[k] = e.target.checked; speichern(); kater(); }; });
  if ($('#startd')) $('#startd').onchange = e => { const [y, m, d] = e.target.value.split('-').map(Number); if (y) { S.start = new Date(y, m - 1, d).getTime(); speichern(); } };
}

// ---------- Begleiter ----------
const bd = $('#begleiter'); let blase = null;
function kater() {
  const r = location.hash.slice(1);
  bd.hidden = !S.set.kater || /^(labor-|katze)/.test(r) || (innerWidth < 700 && /^(mission|frei|kapsel|form-)/.test(r));
  $('button', bd).innerHTML = avatarSVG({ ...S.eq, cape: 'jetpack', weapon: 'none' }, { size: 58 });
}
function sag(t, ms = 8000) { const p = $('p', bd); p.textContent = t; p.hidden = false; clearTimeout(blase); blase = setTimeout(() => { p.hidden = true; }, ms); }
{
  let zug = null; const b = $('button', bd);
  b.onpointerdown = e => { const r = bd.getBoundingClientRect(); zug = { x: e.clientX, y: e.clientY, l: r.left, t: r.top, weit: false }; b.setPointerCapture(e.pointerId); };
  b.onpointermove = e => { if (!zug) return; const dx = e.clientX - zug.x, dy = e.clientY - zug.y; if (!zug.weit && Math.hypot(dx, dy) < 8) return; zug.weit = true; bd.style.inset = `${Math.max(60, Math.min(innerHeight - 150, zug.t + dy))}px auto auto ${Math.max(4, Math.min(innerWidth - 66, zug.l + dx))}px`; bd.classList.toggle('links', zug.l + dx < innerWidth / 2); };
  b.onpointerup = () => { const w = zug?.weit; zug = null; b.dataset.zog = w ? 1 : ''; };
  b.onpointercancel = () => { zug = null; };
  b.onclick = () => { if (b.dataset.zog) { b.dataset.zog = ''; return; } const m = location.hash.match(/^#(?:sektor|mission)-(\d+)/); sag(m && Math.random() < .6 ? wahl(SEKTOR(+m[1])?.regeln || TIPPS) : wahl(TIPPS)); };
}

// ---------- Navigation ----------
function zeichne() {
  raeumAuf.forEach(f => f()); raeumAuf = []; beschaeftigt = false;
  const r = location.hash.slice(1) || 'karte', [a, b, c] = r.split('-');
  ({ karte: vKarte, sektor: () => vSektor(+b), mission: () => vMission(+b, /^\d$/.test(c) ? +c : c), kapsel: () => [1, 4, 8, 12].includes(+b) ? vKapsel(+b) : vKarte(), frei: vFrei, formen: () => vFormen(+b), form: () => vForm(b, c === 'los'), labor: () => b ? vUebung(b) : vLabor(), galerie: vGalerie, fehler: () => vFehler(b), katze: vKatze }[a] || vKarte)();
  const haupt = { sektor: 'karte', mission: 'karte', kapsel: 'karte', formen: 'karte', form: 'karte' }[a] || a;
  $$('#nav a').forEach(x => x.getAttribute('href') === '#' + haupt ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'));
  hud(); kater();
}
addEventListener('hashchange', () => { $('#dlg').close(); zeichne(); anfang(); });
// Eine Übung passt ab der Überschrift ganz auf den Bildschirm, alles andere beginnt oben
function anfang() { const l = imLabor() && $('.lkopf'); scrollTo(0, l ? Math.max(0, l.getBoundingClientRect().top + scrollY - $('.kopf').offsetHeight - 8) : 0); }
St.beiAenderung(() => { hud(); if (!beschaeftigt && !$('#dlg').open && document.activeElement?.id !== 'fs' && !/^#(labor-|mission|kapsel|frei|form-)/.test(location.hash)) { const y = scrollY; zeichne(); scrollTo(0, y); } });
$('#dlg').addEventListener('click', e => { if (e.target === e.currentTarget) e.currentTarget.close(); });
zeichne(); if (imLabor()) anfang();
// Auf der Website ist die Seite bis zur Anmeldung verborgen und hat vorher keine Maße
if (!document.documentElement.classList.contains('ex-ok')) new MutationObserver((_, o) => { if (document.documentElement.classList.contains('ex-ok')) { o.disconnect(); if (imLabor()) anfang(); } }).observe(document.documentElement, { attributeFilter: ['class'] });
St.verbinde();
