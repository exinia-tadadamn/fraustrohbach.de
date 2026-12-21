// Aussprache: Sprachausgabe (nl-NL) über die Stimmen des Geräts und
// optional Spracherkennung zum Nachsprechen (nur online, nicht überall).

import { clipsFor, playText, stopClip, ready as clipsReady, audioDiag } from './audio.js';

const synth = window.speechSynthesis || null;
let voices = [];
let chosen = null;
let prefs = { voiceURI: null, rate: 0.9, source: 'auto' };   // source: auto = eingebaute Aufnahmen zuerst, device = nur Gerätestimme
let current = null, lastError = null, lastOk = 0, unlocked = false, failHook = null;
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

// iPhone/iPad: Sprachausgabe muss einmal direkt durch einen Fingertipp „entsperrt“ werden,
// sonst bleiben spätere (automatische) Wiedergaben stumm.
function unlock() {
  if (unlocked || !synth) return;
  unlocked = true;
  try { const u = new SpeechSynthesisUtterance(''); u.volume = 0; synth.speak(u); } catch (_) {}
}
['pointerdown', 'touchend', 'keydown'].forEach(ev => window.addEventListener(ev, unlock, { capture: true, passive: true }));
const listeners = new Set();

function isDutch(v) { return /^nl([-_]|$)/i.test(v.lang); }

function refresh() {
  if (!synth) return;
  voices = synth.getVoices().filter(isDutch);
  const byPref = prefs.voiceURI && voices.find(v => v.voiceURI === prefs.voiceURI);
  const score = v => (/nl[-_]NL/i.test(v.lang) ? 4 : 0) + (v.localService ? 2 : 0) + (/premium|enhanced|neural|natural/i.test(v.name) ? 1 : 0);
  chosen = byPref || voices.slice().sort((a, b) => score(b) - score(a))[0] || null;
  listeners.forEach(fn => fn());
}

if (synth) {
  refresh();
  if ('onvoiceschanged' in synth) synth.onvoiceschanged = refresh;
  // Manche Browser (Safari) liefern Stimmen erst verzögert
  setTimeout(refresh, 300); setTimeout(refresh, 1500);
}

export const speech = {
  supported: true,
  deviceSupported: !!synth,
  clips: () => clipsReady(),
  onChange(fn) { listeners.add(fn); },
  onFail(fn) { failHook = fn; },
  setPrefs(p) { prefs = { ...prefs, ...p }; refresh(); },
  voices() { return voices; },
  voice() { return chosen; },
  hasDutch() { return !!chosen; },

  stop() { stopClip(); if (synth && (synth.speaking || synth.pending)) synth.cancel(); },

  // Für die Diagnose in den Einstellungen
  diag() {
    return {
      supported: !!synth,
      all: synth ? synth.getVoices().length : 0,
      dutch: voices.map(v => `${v.name} (${v.lang}${v.localService ? ', offline' : ', online'})`),
      chosen: chosen ? chosen.name : null,
      lastError, lastOk, unlocked, source: prefs.source, clips: audioDiag()
    };
  },

  say(text, { rate = 1, onend, voice = true, device = false } = {}) {
    if (!text) return Promise.resolve();
    // 1. Eingebaute Aufnahme (funktioniert auf jedem Handy, auch ohne niederländische Stimme)
    if (!device && prefs.source !== 'device' && clipsFor(text)) {
      if (synth && (synth.speaking || synth.pending)) synth.cancel();
      return playText(text, prefs.rate * rate / 0.9).then(ok => {
        if (ok) { onend && onend(); return; }
        return this.deviceSay(text, { rate, onend, voice });
      });
    }
    return this.deviceSay(text, { rate, onend, voice });
  },

  // 2. Sprachausgabe des Geräts
  deviceSay(text, { rate = 1, onend, voice = true } = {}) {
    if (!synth || !text) { onend && onend(); return Promise.resolve(); }
    return new Promise(resolve => {
      const busy = synth.speaking || synth.pending;
      if (busy) synth.cancel();
      // iOS/Android verschlucken manchmal ein speak() direkt nach cancel() – kurz warten
      const go = () => {
        const u = new SpeechSynthesisUtterance(text);
        current = u; // Referenz halten: sonst räumt Chrome das Objekt weg und onend kommt nie
        u.lang = (chosen ? chosen.lang : 'nl-NL').replace('_', '-');
        if (chosen && voice) u.voice = chosen;
        u.rate = Math.max(0.4, Math.min(1.4, prefs.rate * rate));
        u.pitch = 1; u.volume = 1;
        let done = false;
        const fin = () => { if (!done) { done = true; onend && onend(); resolve(); } };
        let started = false;
        u.onstart = () => { started = true; lastOk = Date.now(); lastError = null; };
        // Startet die Ausgabe gar nicht, melden wir das (statt still nichts zu tun)
        setTimeout(() => { if (!started && !done && current === u) { lastError = lastError || 'kein Start'; failHook && failHook(lastError); } }, 2500);
        u.onend = fin;
        u.onerror = e => {
          if (e.error !== 'interrupted' && e.error !== 'canceled') { lastError = e.error || 'error'; failHook && failHook(lastError); }
          fin();
        };
        setTimeout(fin, 2500 + text.length * 180 / u.rate);
        if (synth.paused) synth.resume();
        synth.speak(u);
      };
      // iOS: sofort sprechen (sonst geht der Fingertipp verloren); Chrome/Android: kurz warten
      if (busy && !IOS) setTimeout(go, 80); else go();
    });
  },

  async sequence(parts, { rate = 0.7, gap = 220 } = {}) {
    for (const p of parts) {
      await this.say(p, { rate });
      await new Promise(r => setTimeout(r, gap));
    }
  }
};

// ---- Spracherkennung ----
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

// Fällt die Erkennung mit einem Dienst-Fehler aus (z. B. „network“), bieten wir das
// Mikrofon in dieser Sitzung nicht mehr an, statt bei jeder Übung erneut zu scheitern.
let blocked = null;

const REASONS = {
  network: 'Der Browser erreicht seinen Spracherkennungs-Dienst nicht. Chrome, Edge und Co. schicken die Aufnahme an einen Server (bei Chrome: Google). Das scheitert offline, mit VPN, Werbe-/Tracking-Blocker oder in Browsern ohne diesen Dienst (z. B. Brave, Opera, Vivaldi, Chromium).',
  'not-allowed': 'Der Mikrofon-Zugriff wurde abgelehnt. Erlaube ihn in den Website-Einstellungen des Browsers (Schloss-Symbol neben der Adresse) bzw. in den Systemeinstellungen.',
  'service-not-allowed': 'Der Browser erlaubt die Spracherkennung hier nicht (z. B. als installierte App oder ohne Siri/Diktierfunktion auf dem iPhone).',
  'audio-capture': 'Es wurde kein Mikrofon gefunden oder ein anderes Programm benutzt es gerade.',
  'language-not-supported': 'Der Browser kennt Niederländisch für die Spracherkennung nicht.',
  unsupported: 'Dieser Browser hat keine Spracherkennung.'
};
export function micReason(code) { return REASONS[code] || `Unbekannter Fehler (${code}).`; }

export const listen = {
  available() { return !!SR && navigator.onLine !== false && !blocked; },
  blocked() { return blocked; },
  unblock() { blocked = null; },
  once(lang = 'nl-NL') {
    return new Promise((resolve, reject) => {
      if (!SR) return reject(new Error('unsupported'));
      const r = new SR();
      r.lang = lang; r.interimResults = false; r.maxAlternatives = 5; r.continuous = false;
      let got = false;
      r.onresult = e => {
        got = true;
        const alts = [];
        for (const res of e.results) for (const a of res) alts.push(a.transcript);
        resolve(alts);
      };
      r.onerror = e => {
        if (got) return;
        const code = e.error || 'error';
        if (code in REASONS) blocked = code;
        reject(new Error(code));
      };
      r.onend = () => { if (!got) resolve([]); };
      try { r.start(); } catch (err) { reject(err); }
      setTimeout(() => { try { r.stop(); } catch (_) {} }, 8000);
    });
  }
};

export function normalize(s) {
  return s.toLowerCase().replace(/[’']/g, '').replace(/y/g, 'ij').replace(/[^a-zäöüëïéè0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
}

function lev(a, b) {
  const m = a.length, n = b.length;
  if (!m) return n; if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
}

export function similarity(target, heard) {
  const a = normalize(target), b = normalize(heard);
  if (!a || !b) return 0;
  return 1 - lev(a, b) / Math.max(a.length, b.length);
}

// Plattform-Hinweis für fehlende niederländische Stimme
export function voiceHelp() {
  const ua = navigator.userAgent;
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && 'ontouchend' in document)) return 'iPhone/iPad: Einstellungen → Bedienungshilfen → Gesprochene Inhalte → Stimmen → Niederländisch → z. B. „Xander“ oder „Claire“ laden (die „Erweitert“-Version klingt am besten). Danach die App neu öffnen.';
  if (/Android/.test(ua)) return 'Android: Einstellungen → System → Sprachen → Sprachausgabe (Text-in-Sprache) → Google-Sprachausgabe → Zahnrad → Sprachdaten installieren → Niederländisch (Nederland) herunterladen. Danach die App neu öffnen.';
  if (/Mac/.test(ua)) return 'Mac: Systemeinstellungen → Bedienungshilfen → Gesprochene Inhalte → Systemstimme → Stimmen verwalten → Niederländisch (z. B. Xander) laden. Safari oder Chrome danach neu starten.';
  if (/Windows/.test(ua)) return 'Windows: Einstellungen → Zeit und Sprache → Sprache und Region → Sprache hinzufügen → Niederländisch (Niederlande) mit „Sprachausgabe“. Danach den Browser neu starten. In Edge gibt es zusätzlich sehr gute Online-Stimmen.';
  return 'Installiere in den Systemeinstellungen deines Geräts eine niederländische Stimme (Niederländisch – Niederlande) und öffne die App neu.';
}
