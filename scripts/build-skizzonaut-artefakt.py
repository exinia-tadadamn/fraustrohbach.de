"""Baut aus fraustrohbach.de/skizzonaut die Fassung für ein claude.ai-Artefakt:
dieselben Dateien, in index.html fehlen nur die Teile zwischen
<!-- website:start --> und <!-- website:end --> (Login, Firebase).

Aufruf: python3 scripts/build-skizzonaut-artefakt.py ZIELORDNER
"""
import pathlib, re, shutil, sys

quelle = pathlib.Path(__file__).resolve().parent.parent / 'fraustrohbach.de' / 'skizzonaut'
ziel = pathlib.Path(sys.argv[1])
shutil.copytree(quelle, ziel, dirs_exist_ok=True)
seite = (quelle / 'index.html').read_text()
(ziel / 'index.html').write_text(re.sub(r'<!-- website:start -->.*?<!-- website:end -->\n?', '', seite, flags=re.S))
