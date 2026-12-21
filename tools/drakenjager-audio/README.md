# Aufnahmen für Drakenjager erzeugen

Alle Wörter und Sätze der App liegen als MP3 unter `fraustrohbach.de/drakenjager/audio/`
(Dateiname = Hash des normalisierten Textes, siehe `audiokey.mjs` und `js/audio.js` – beide müssen gleich bleiben).
Stimme: Piper TTS, `nl_NL-pim-medium`.

Nach neuen Inhalten:

1. `pip install piper-tts`, Stimme `nl_NL-pim-medium.onnx` (+ `.json`) von huggingface.co/rhasspy/piper-voices nach `voices/` laden
2. im Ordner `fraustrohbach.de/` einen Server starten: `python3 -m http.server 3000`
3. `node collect.cjs texts.json` → `node plan.mjs` → `python3 synth.py ../../fraustrohbach.de/drakenjager/audio 4`
   (vorhandene Dateien werden übersprungen)
4. `audio/index.json` neu schreiben: Liste aller Dateinamen ohne `.mp3`
