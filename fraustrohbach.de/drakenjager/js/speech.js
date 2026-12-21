// Aussprache: Sprachausgabe (nl-NL) über die Stimmen des Geräts und
// optional Spracherkennung zum Nachsprechen (nur online, nicht überall).

const synth = window.speechSynthesis || null;
let voices = [];
let chosen = null;
let prefs = { voiceURI: null, rate: 0.9 };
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
  supported: !!synth,
  onChange(fn) { listeners.add(fn); },
  setPrefs(p) { prefs = { ...prefs, ...p }; refresh(); },
  voices() { return voices; },
  voice() { return chosen; },
  hasDutch() { return !!chosen; },

  stop() { if (synth) synth.cancel(); },

  say(text, { rate = 1, onend } = {}) {
    if (!synth || !text) return Promise.resolve();
    synth.cancel();
    return new Promise(resolve => {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = chosen ? chosen.lang : 'nl-NL';
      if (chosen) u.voice = chosen;
      u.rate = Math.max(0.4, Math.min(1.4, prefs.rate * rate));
      u.pitch = 1;
      let done = false;
      const fin = () => { if (!done) { done = true; onend && onend(); resolve(); } };
      u.onend = fin; u.onerror = fin;
      // Sicherheitsnetz, falls ein Browser onend verschluckt
      setTimeout(fin, 1500 + text.length * 180 / u.rate);
      synth.speak(u);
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

export const listen = {
  available() { return !!SR && navigator.onLine !== false; },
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
      r.onerror = e => { if (!got) reject(new Error(e.error || 'error')); };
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
