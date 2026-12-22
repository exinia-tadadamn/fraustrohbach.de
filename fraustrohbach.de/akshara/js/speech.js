// Aussprache: zuerst die eingebauten Aufnahmen; auf Wunsch die Hindi-Stimme des Geräts. Kein Mikrofon.
import { clipsFor, playText, stopClip, audioDiag, loadIndex } from './audio.js';
import { toDeva } from './sanskrit.js';
const synth = window.speechSynthesis || null;
let voices = [], prefs = { voiceURI: null, rate: .9, source: 'auto' }, seq = 0;
function refresh() { if (synth) voices = synth.getVoices().filter(v => /^(sa|hi|mr|ne)([-_]|$)/i.test(v.lang)).sort((a, b) => /^sa/i.test(b.lang) - /^sa/i.test(a.lang)); }
if (synth) { refresh(); if ('onvoiceschanged' in synth) synth.onvoiceschanged = refresh; setTimeout(refresh, 800); }
export const speech = {
  setPrefs(p) { prefs = { ...prefs, ...p }; },
  voices: () => voices,
  voice: () => voices.find(v => v.voiceURI === prefs.voiceURI) || voices[0] || null,
  stop() { seq++; stopClip(); if (synth && (synth.speaking || synth.pending)) synth.cancel(); },
  diag: () => ({ ...audioDiag(), voices: voices.map(v => `${v.name} (${v.lang})`) }),
  async say(text, { rate = 1 } = {}) {
    if (!text) return; this.stop(); const my = seq; await loadIndex(); if (my !== seq) return;
    if (prefs.source !== 'device' && clipsFor(text)) { if (await playText(text, prefs.rate * rate / .9)) return; }
    if (my === seq) return this.device(text, rate);
  },
  device(text, rate = 1) {
    if (!synth || !this.voice()) return Promise.resolve();
    return new Promise(res => { const u = new SpeechSynthesisUtterance(toDeva(text)); this._u = u; u.voice = this.voice(); u.lang = u.voice.lang; u.rate = Math.max(.4, prefs.rate * rate * .85); u.onend = u.onerror = res; setTimeout(res, 2500 + text.length * 220); synth.speak(u); });
  }
};
