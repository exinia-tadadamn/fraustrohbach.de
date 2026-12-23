// Der Astronautenkater fliegt beim Skizzieren mit und sagt Nützliches oder Bestätigendes an.
// Er fängt keine Berührung ab, sucht sich freie Stellen und schweigt, solange der Stift aufliegt.
import { avatarSVG } from './avatar.js';

const LOB = ['Wow, der saß.', 'Genau so.', 'Astrein. Den merk dir.', 'Der Strich gehört ins Museum.', 'Volltreffer.', 'Schnurr. Sehr sicher gezogen.'];
const GUT = ['Schöner Zug.', 'Das wird richtig sicher.', 'Gute Hand heute.', 'Ja, das sieht nach dir aus.', 'Stark, weiter so.'];
const MUT = ['Jeder Strich trainiert mit.', 'Macht nichts, die Hand lernt gerade.', 'Schiefe Linien sind Treibstoff.', 'Mutig gezogen, das zählt.', 'Kein Problem, der nächste kommt gleich.'];
const TIPP = {
  gerade: ['Schau auf den Zielpunkt, nicht auf die Stiftspitze.', 'Fahr die Strecke erst in der Luft ab.', 'Zieh aus der Schulter, das Handgelenk bleibt ruhig.', 'Etwas schneller, dann zittert es weniger.'],
  kreis: ['Kreise zweimal in der Luft, dann aufsetzen.', 'Der ganze Arm fährt mit, nicht nur die Finger.', 'Peile schon die nächste Marke an.', 'Ein flotter Kreis wird runder als ein vorsichtiger.'],
  ellipse: ['Die Enden sind rund, niemals spitz.', 'Beide Hälften sind gleich dick.', 'Folge der langen Achse mit dem ganzen Arm.', 'Übe die Kippung erst in der Luft.'],
  echo: ['Schau auf die Lücke, nicht auf den Stift.', 'Jeder Bogen der Nachbarlinie kommt mit.', 'Ruhig weiteratmen, gleichmäßig ziehen.', 'Der Abstand bleibt gleich, auch in der Kurve.'],
  geist: ['Merk dir den höchsten und den tiefsten Punkt.', 'Sprich die Kurve mit: hoch, runter, hoch.', 'Wo kreuzt sie die Mitte? Das hilft beim Erinnern.', 'Fahr sie mit den Augen nach, solange sie da ist.'],
  flucht: ['Schau beim Ziehen nur auf den Fluchtpunkt.', 'Leg den Stift erst in der Luft auf die Richtung.', 'Alle Linien in die Tiefe haben dasselbe Ziel.', 'Lieber zügig zielen als langsam lenken.'],
  teilen: ['Such zuerst die Mitte, dann teile weiter.', 'Kneif die Augen zusammen und vergleiche beide Stücke.', 'Dein erster Eindruck ist oft der beste.', 'Miss mit dem Blick, wie oft das kurze Stück passt.'],
  grau: ['Blinzle. Dann siehst du nur Hell und Dunkel.', 'Schau auf die Kante zwischen beiden Feldern.', 'Geh erst zu weit, dann wieder zurück.'],
  farbe: ['Erst die Helligkeit, dann den Farbton.', 'Blinzle, dann verrät sich die Helligkeit.', 'Wirkt es zu bunt? Nimm Sättigung weg.', 'Schau auf die Kante zwischen beiden Feldern.'],
  blitz: ['Eine Schwunglinie zuerst, vom Kopf bis zum Schwanz.', 'Große Formen zuerst, Details sind verboten.', 'Nicht absetzen, nicht radieren.']
};
const PAPIER = ['Lehn dich zurück und schau aus der Entfernung.', 'Dreh das Blatt, dann ziehst du leichter.', 'Schultern locker? Und einmal durchatmen.', 'Blinzle: Stimmen Hell und Dunkel?', 'Trau dich an eine richtig dunkle Stelle.', 'Lass ruhig eine Fläche leer.', 'Nicht radieren, einfach daneben neu ansetzen.'];
const NUR_MUT = ['Du bist mittendrin, schön.', 'Ich seh dich zeichnen. Das ist schon der wichtigste Teil.', 'Bleib dran, das wird deins.', 'Hier gibt es kein Falsch.', 'Deine Hand weiß mehr, als du denkst.', 'Ich flieg noch eine Runde für dich.'];

let zuletzt = '';
const wahl = l => { const q = l.filter(x => x !== zuletzt); return zuletzt = (q.length ? q : l)[Math.floor(Math.random() * (q.length || l.length))]; };
const BLOECKE = [['#cv', 12], ['.ergebnis', 9], ['.farben', 2], ['#regler', 8], ['.blitz', 6], ['.uhr', 6], ['.wuerfel', 4], ['.lkopf', 3], ['.lead', 3], ['#lwas', 3], ['h1', 3], ['.schritte', 3], ['#abgabe', 2], ['.schalter', 3], ['.btn', 5], ['.lpunkte', 2]];

let el = null, an = false, laut = () => false, flug = null, leerlauf = null, blase = null, ort = null, stift = false, warten = null;

function baue() {
  el = document.createElement('div'); el.id = 'flieger'; el.hidden = true;
  el.innerHTML = '<p role="status" hidden></p><div class="kater"></div>'; document.body.append(el);
}
function stimme(text) {
  const s = window.speechSynthesis; if (!s || !laut()) return;
  const alle = s.getVoices(), de = alle.find(v => /^de\b/i.test(v.lang) && v.localService) || alle.find(v => /^de\b/i.test(v.lang));
  if (alle.length && !de) return; // ohne deutsche Stimme lieber nur lesen
  s.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'de-DE'; if (de) u.voice = de; u.rate = 1.02; u.pitch = 1.25; u.volume = .9; s.speak(u);
}
// Sucht unter vielen Zufallsorten den, der am wenigsten verdeckt
function fliege() {
  if (!an || stift) return;
  const b = el.offsetWidth, h = el.offsetHeight, oben = (document.querySelector('.kopf')?.getBoundingClientRect().bottom || 0) + 4, unten = (document.querySelector('#nav')?.getBoundingClientRect().top || innerHeight) - 4;
  const kaesten = BLOECKE.flatMap(([q, g]) => [...document.querySelectorAll('#view ' + q)].map(e => [e.getBoundingClientRect(), g])).filter(([r]) => r.width);
  const cv = document.querySelector('#cv')?.getBoundingClientRect(), trifft = (x, y) => cv && x < cv.right && x + b > cv.left && y < cv.bottom && y + h > cv.top;
  let beste = null;
  for (let i = 0; i < 90; i++) {
    const x = 6 + Math.random() * Math.max(0, innerWidth - b - 12), y = oben + Math.random() * Math.max(0, unten - oben - h);
    let k = Math.random() * 900; if (ort && Math.hypot(x - ort[0], y - ort[1]) < 90) k += 2500;
    if (ort && [.25, .5, .75].some(f => trifft(ort[0] + (x - ort[0]) * f, ort[1] + (y - ort[1]) * f))) k += 60000; // nicht quer über die Zeichenfläche
    for (const [r, g] of kaesten) k += g * Math.max(0, Math.min(x + b, r.right) - Math.max(x, r.left)) * Math.max(0, Math.min(y + h, r.bottom) - Math.max(y, r.top));
    if (!beste || k < beste[0]) beste = [k, x, y];
  }
  const [, x, y] = beste, weit = ort ? Math.hypot(x - ort[0], y - ort[1]) : 0;
  el.style.transitionDuration = ort ? Math.max(1.4, Math.min(4.5, weit / 170)) + 's' : '0s';
  el.style.setProperty('--neigung', ort ? Math.max(-16, Math.min(16, (x - ort[0]) / 18)) + 'deg' : '0deg');
  el.style.transform = `translate(${x.toFixed(0)}px,${y.toFixed(0)}px)`; ort = [x, y];
}
const naechster = () => { clearTimeout(flug); flug = setTimeout(() => { fliege(); naechster(); }, 6000 + Math.random() * 4000); };

export const flieger = {
  // spricht: Funktion, die sagt, ob laut angesagt werden soll
  start(eq, spricht) {
    if (!el) baue(); laut = spricht; an = true; stift = false; ort = null; el.hidden = false; el.classList.remove('leise');
    el.querySelector('.kater').innerHTML = avatarSVG({ ...eq, cape: 'jetpack', weapon: 'none', hat: 'helmet', wig: null }, { size: innerWidth < 700 ? 52 : 78 });
    el.style.visibility = 'hidden'; // erst nach dem Scrollen an die Übung ist klar, wo Platz ist
    requestAnimationFrame(() => { if (!an) return; fliege(); el.style.visibility = ''; }); clearTimeout(flug); flug = setTimeout(() => { fliege(); naechster(); }, 1500);
  },
  stopp() {
    an = false; [flug, leerlauf, blase, warten].forEach(clearTimeout); if (!el) return;
    el.hidden = true; el.querySelector('p').hidden = true; window.speechSynthesis?.cancel();
  },
  sag(text, { freude = false } = {}) {
    if (!an) return;
    clearTimeout(warten); if (stift) { warten = setTimeout(() => flieger.sag(text, { freude }), 700); return; }
    const p = el.querySelector('p'), k = el.querySelector('.kater'); p.textContent = text; p.hidden = false; stimme(text);
    clearTimeout(blase); blase = setTimeout(() => { p.hidden = true; }, 3500 + text.length * 65);
    if (freude) { k.classList.remove('salto'); void k.offsetWidth; k.classList.add('salto'); }
  },
  stift(liegt) { stift = liegt; el?.classList.toggle('leise', liegt); if (liegt) { clearTimeout(leerlauf); if (window.speechSynthesis?.speaking) window.speechSynthesis.cancel(); } },
  stumm() { window.speechSynthesis?.cancel(); },
  tipp(d) { flieger.sag(wahl(TIPP[d] || PAPIER)); flieger.wach(d); },
  // Nach einer Weile ohne Strich kommt ein Tipp
  wach(d) { clearTimeout(leerlauf); if (an) leerlauf = setTimeout(() => flieger.tipp(d), 25000); },
  strich(d, p, vorher, serie) {
    const besser = vorher !== undefined && p - vorher >= 12, tipp = wahl(TIPP[d]);
    flieger.sag(p >= 90 ? wahl(LOB) : serie === 3 ? 'Drei gute Züge in Folge. Du bist im Fluss.' : besser ? `${p - vorher} Punkte besser als eben. ${p < 75 ? tipp : 'Weiter so.'}` : p >= 75 ? wahl(GUT) : `${wahl(MUT)} ${tipp}`, { freude: p >= 90 || serie === 3 });
    flieger.wach(d);
  },
  runde(d, m, rekord) { flieger.sag(rekord ? `Neuer Rekord: ${m} im Durchschnitt. Ich bin mächtig stolz auf dich.` : m >= 75 ? `Runde geschafft, ${m} im Durchschnitt. Deine Hand ist warm, ab ans Blatt.` : `Runde geschafft, ${m} im Durchschnitt. Schon sechs Striche mehr im Arm.`, { freude: true }); clearTimeout(leerlauf); },
  // Zeichnen auf Papier: gesamt und rest in Sekunden, tipps vom Sektor, ohneTipps für die Zeitkapsel
  papier(gesamt, tipps, ohneTipps) {
    const takt = Math.max(150, gesamt / 12), gesagt = new Set(); let letzte = gesamt;
    const einmal = (k, t, o) => { if (gesagt.has(k)) return false; gesagt.add(k); flieger.sag(t, o); return true; };
    return rest => {
      if (!gesagt.has('los')) einmal('los', ohneTipps ? 'Los geht’s. Zeichne einfach drauflos, ich schau nicht streng.' : 'Los geht’s. Ich flieg mit und melde mich ab und zu.');
      else if (!rest) einmal('ende', 'Zeit ist um. Stark, dass du drangeblieben bist.', { freude: true });
      else if (gesamt > 180 && rest <= 60) { if (einmal('eine', 'Noch eine Minute. Setz den letzten Akzent.')) letzte = rest; }
      else if (rest <= gesamt / 2 && !gesagt.has('halb')) { einmal('halb', ohneTipps ? 'Halbzeit. Du machst das prima.' : 'Halbzeit. Schau kurz aufs ganze Bild, dann weiter.'); letzte = rest; }
      else if (letzte - rest >= takt) { letzte = rest; flieger.sag(wahl(ohneTipps || Math.random() < .4 ? NUR_MUT : [...tipps, ...PAPIER])); }
    };
  },
  blitz(sek) {
    let halb = false, kurz = false; flieger.sag(wahl(TIPP.blitz));
    return rest => {
      if (!rest) return flieger.sag(wahl(['Fertig! Die Bewegung steckt drin.', 'Zeit um. Genau so mutig weiter.', 'Geschafft. Nächste Pose?']), { freude: true });
      if (!kurz && rest <= 8) { kurz = true; flieger.sag('Gleich vorbei. Ein letzter Schwung.'); } else if (!halb && rest <= sek / 2) { halb = true; flieger.sag('Halbzeit. Jetzt die großen Formen.'); }
    };
  }
};
