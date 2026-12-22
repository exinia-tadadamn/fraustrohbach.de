# Werkzeuge für Akṣara (Sanskrit-App unter `fraustrohbach.de/akshara/`)

Alle Sanskrit-Inhalte stehen in den Daten als **IAST-Umschrift**; Devanāgarī, Silbengewichte und Lautschrift
werden in `js/sanskrit.js` daraus erzeugt.

| Datei | Zweck |
| --- | --- |
| `pruefen.mjs` | Prüft alle Lektionen, Quests, Bücher (`-v` listet Wörter, die die Lupe nicht kennt) |
| `sammeln.mjs` | Schreibt alle vertonbaren Texte mit Lautschrift als JSON-Zeilen |
| `stimme.py` | Spricht sie mit Piper mehrfach, prüft sie mit einer Sanskrit-Spracherkennung und packt die besten nach `akshara/audio/` |
| `striche/` | Erzeugt `js/data/striche.js` (Strichfolge) aus dem Skelett von Noto Sans Devanagari Thin |

## Nach neuen Inhalten

```bash
node tools/akshara/pruefen.mjs
node tools/akshara/sammeln.mjs > texte.jsonl
pip install piper-tts soxr
python tools/akshara/stimme.py texte.jsonl voices/hi_IN-pratham-medium.onnx asr fraustrohbach.de/akshara/audio 4
```

Die Stimme liegt bei huggingface.co/rhasspy/piper-voices (`hi/hi_IN/pratham/medium`), die Erkennung (Ordner `asr`)
bei huggingface.co/gnumanth/sushrota-sanskrit-asr-onnx. `stimme.py` ersetzt die Pakete im Zielordner (knapp eine Stunde mit
4 Prozessen, Abbruch ohne Verlust). `texte.jsonl.bericht.json` nennt je Clip, was die Erkennung gehört hat. Danach in `akshara/sw.js` die Cache-Version erhöhen.
Der Schlüssel eines Clips (`audioKey`/`audioHash` in `js/audio.js`) muss in App und Werkzeug gleich bleiben.

## Lizenzen

- Schriften: Tiro Devanagari Sanskrit, Noto Sans Devanagari – SIL Open Font License (Texte in `akshara/fonts/`)
- Stimme: Datensatz von Piper „pratham“ – CC BY-NC-SA 4.0, also nur **nicht kommerziell**
- Sanskrit-Texte: gemeinfrei
