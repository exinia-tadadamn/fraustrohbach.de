#!/usr/bin/env python3
"""Pack an extracted TeX Live tree (from texlyre-busytex's texlive-extra data
package) into the files the Exinia LaTeX editor serves:

  core.js            emscripten-style data package, preloaded at start
  core.zip           the preloaded files as one blob (entry core.dat)
  core.json          where each preloaded file sits in core.dat
  tl/index.json      basename -> [[bundle, path], ...] for on-demand files
  tl/bNNNN.zip       zip bundles of on-demand files (~2 MB uncompressed each)
The .zip files are uploaded as artifact assets (see assets.json).

Usage: build.py TREE OUT CORELIST BUSYTEX_WASM
  TREE      directory holding the extracted tree (TREE/texlive/..., TREE/bin, TREE/etc)
  CORELIST  text file: one path per line (relative to TREE) to preload; lines
            ending in / preload a whole directory.
"""
import json, os, re, sys, zipfile

TREE, OUT, CORELIST, WASM = sys.argv[1:5]

EXCLUDE = [re.compile(x) for x in [
    r'^texlive/texmf-dist/fonts/(opentype|truetype|afm|source|sfd|misc|cmap|pk|lig)/',
    r'^texlive/texmf-dist/tex/(luatex|lualatex|xelatex|xetex|optex|context|latex-dev|fontinst|luameta|lualatex-dev)/',
    r'^texlive/texmf-dist/texmf-var/(luatex-cache|web2c/(xetex|luahbtex|luatex|tex|mf|mpost))/',
    r'^texlive/icudt',
    r'^texlive/texmf-dist/(doc|source|scripts|xdvi|metapost|metafont|mft|dvips|dvipdfmx|texconfig)/',
    r'^texlive/texmf-dist/tex/generic/(unicode-data|ruhyph)',
    r'^texlive/texmf-dist/tex/generic/hyph-utf8/patterns/',
    r'\.(lua|luc)$',
    r'^texlive/tex/',
]]

def walk():
    for d, _, fs in os.walk(TREE):
        for f in fs:
            p = os.path.relpath(os.path.join(d, f), TREE)
            if not any(x.search(p) for x in EXCLUDE):
                yield p

allfiles = sorted(walk())

# Regenerate texmf-dist/ls-R so kpathsea knows every file, including packages
# added to the tree. Files listed there but absent from the virtual disk are
# fetched on demand by the worker.
LSR = 'texlive/texmf-dist/'
dirs_ = {}
for p in allfiles:
    if p.startswith(LSR) and p != LSR + 'ls-R':
        d, f = os.path.split(p[len(LSR):])
        dirs_.setdefault(d, set()).add(f)
        while d:
            d2, sub = os.path.split(d)
            dirs_.setdefault(d2, set()).add(sub)
            d = d2
with open(os.path.join(TREE, LSR, 'ls-R'), 'w') as fh:
    fh.write('% ls-R -- filename database for kpathsea; do not change this line.\n')
    for d in sorted(dirs_):
        fh.write(('./' + d if d else './') + ':\n' + ''.join(x + '\n' for x in sorted(dirs_[d])) + '\n')
core_spec = [l.strip() for l in open(CORELIST) if l.strip() and not l.startswith('#')]
def in_core(p):
    return any(p == c or (c.endswith('/') and p.startswith(c)) for c in core_spec)

core = [p for p in allfiles if in_core(p)]
lazy = [p for p in allfiles if not in_core(p)]
os.makedirs(OUT + '/tl', exist_ok=True)

# ---- core package -------------------------------------------------------
blob = bytearray(); meta = []
for p in core:
    data = open(os.path.join(TREE, p), 'rb').read()
    meta.append(['/' + p, len(blob), len(blob) + len(data)])
    blob += data
def zwrite(path, entries):
    with zipfile.ZipFile(path, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for name, data in entries: z.writestr(name, data)
    return os.path.getsize(path)
gz_total = zwrite(f'{OUT}/core.zip', [('core.dat', bytes(blob))])
dirs = sorted({os.path.dirname(m[0]) for m in meta})
alld = set()
for d in dirs:
    while d and d != '/':
        alld.add(d); d = os.path.dirname(d)
engine_zip = zwrite(f'{OUT}/engine.zip', [('busytex.wasm', open(WASM, 'rb').read())])
pkg = {'engine_zip': engine_zip, 'size': len(blob),
       'gz': gz_total, 'dirs': sorted(alld, key=lambda d: (d.count('/'), d)), 'files': meta}
loader = r'''var Module = typeof BusytexPipeline != 'undefined' ? BusytexPipeline : {};
(() => {
  // Exinia core package: files are created synchronously from self.__EXCORE,
  // which the worker downloads (with progress) before the engine starts.
  function runWithFS(Module) {
    const P = self.__EXPKG, buf = self.__EXCORE;
    for (const d of P.dirs) { const i = d.lastIndexOf('/'); Module['FS_createPath'](d.slice(0, i) || '/', d.slice(i + 1), true, true); }
    for (const [f, s, e] of P.files) { const i = f.lastIndexOf('/'); Module['FS_createDataFile'](f.slice(0, i) || '/', f.slice(i + 1), buf.subarray(s, e), true, true, true); }
  }
  if (Module['calledRun']) runWithFS(Module);
  else { if (!Module['preRun']) Module['preRun'] = []; Module['preRun'].push(runWithFS); }
})();
'''
open(f'{OUT}/core.js', 'w').write(loader)
json.dump(pkg, open(f'{OUT}/core.json', 'w'), separators=(',', ':'))

# ---- lazy bundles ---------------------------------------------------------
for f in os.listdir(OUT + '/tl'):
    os.remove(os.path.join(OUT, 'tl', f))
TARGET = 2 << 20
index = {}
bundles = []; cur = bytearray(); cur_files = []
def flush():
    global cur, cur_files
    if not cur_files: return
    n = len(bundles)
    zwrite(f'{OUT}/tl/b{n:04d}.zip', [(path, bytes(cur[off:off + ln])) for name, off, ln, path in cur_files])
    bundles.append(len(cur))
    for name, off, ln, path in cur_files:
        index.setdefault(name, []).append([n, path])
    cur = bytearray(); cur_files = []
def group(p):
    q = p.split('/')
    return '/'.join(q[:6])
last = None
for p in lazy:
    g = group(p)
    data = open(os.path.join(TREE, p), 'rb').read()
    if cur_files and (len(cur) + len(data) > TARGET and (g != last or len(cur) > 2 * TARGET)):
        flush()
    cur_files.append([os.path.basename(p), len(cur), len(data), p.replace('texlive/texmf-dist/', '')])
    cur += data
    last = g
flush()
json.dump(index, open(f'{OUT}/tl/index.json', 'w'), separators=(',', ':'))
print(f'core: {len(core)} files, {len(blob) >> 20} MB raw, {gz_total >> 20} MB zipped')
print(f'lazy: {len(lazy)} files in {len(bundles)} bundles, {sum(bundles) >> 20} MB raw')
