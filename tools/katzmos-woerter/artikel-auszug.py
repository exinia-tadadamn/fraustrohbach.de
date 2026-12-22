#!/usr/bin/env python3
"""Schritt 1 der Artikeldaten: Beugung aller deutschen Hauptwörter und Beispielsätze aus dem Wiktionary.
Aufruf: python3 -I artikel-auszug.py dewiktionary.jsonl.gz large_de.msgpack.gz <ziel>
Schreibt formen.tsv (Form, Maske, Art) und beispiele.txt. Maske: 16 Bit, Genus m f n Plural × Nominativ Genitiv Dativ Akkusativ."""
import gzip, re, sys
import msgpack
try: import orjson; laden = orjson.loads
except ImportError: import json; laden = json.loads
quelle, freq, ziel = sys.argv[1:4]
F = {}
for i, ws in enumerate(msgpack.load(gzip.open(freq))[1:], 1):
    for w in ws: F.setdefault(w, i)
G = {'masculine': 0, 'feminine': 1, 'neuter': 2}; K = {'nominative': 0, 'genitive': 1, 'dative': 2, 'accusative': 3}
AG = {('der', 0): 0, ('die', 0): 1, ('das', 0): 2, ('des', 1): None, ('der', 1): 1, ('dem', 2): None, ('der', 2): 1, ('den', 3): 0, ('die', 3): 1, ('das', 3): 2}
BEUGT = set(); ADJ = set(); INF = set(); M = {}; ORT = {}; NAME = set(); raus = open(ziel + '/beispiele.txt', 'w')
for z in gzip.open(quelle, 'rb'):
    if b'"lang_code": "de"' not in z and b'"lang_code":"de"' not in z: continue
    d = laden(z)
    if d.get('lang_code') != 'de': continue
    if d.get('pos') == 'adj' and re.search('(e|en|er|es|em)$', d['word']): ADJ.add(d['word'])
    if d.get('pos') == 'verb' and re.search('n$', d['word']) and not any(s.get('form_of') for s in d.get('senses', [])): INF.add(d['word'])
    if d.get('pos') not in ('noun', 'name'): continue
    for s in d.get('senses', []):
        for e in s.get('examples', [])[:3]:
            t = re.sub(r'\s+', ' ', e.get('text', '')).strip('„“ ')
            if 20 < len(t) < 400: raus.write(t + '\n')
    if any(s.get('form_of') for s in d.get('senses', [])) and not d.get('forms'): continue
    tags = set(d.get('tags', [])) | {t for s in d.get('senses', []) for t in s.get('tags', [])}
    gen = {G[t] for t in tags if t in G}
    titel = (d.get('pos_title') or '')
    if d['pos'] == 'name' and 'Toponym' not in titel: NAME.add(d['word']); continue
    m = {}
    def dazu(form, g, k): m[form] = m.get(form, 0) | 1 << (4 * g + k)
    for f in d.get('forms', []):
        t = set(f.get('tags', [])); ks = [K[x] for x in t if x in K]; w = f.get('form', ''); a = (f.get('article') or '').strip('()')
        if not a and (y := re.fullmatch(r'\(?(der|die|das|des|dem|den)\)? (\S+)', w)): a, w = y.groups()     # manche Einträge: „der Fall“ in einem Feld
        if not ks or not re.fullmatch(r"[A-ZÄÖÜ][\w'’-]*", w): continue
        for k in ks:
            if 'plural' in t: dazu(w, 3, k)
            else:
                g = AG.get((a, k))
                for x in ({g} if g is not None else {y for y in (gen or {0, 2}) if a not in ('des', 'dem') or y != 1}): dazu(w, x, k)
    if not m and gen:
        for g in gen:
            for k in range(4):
                if k != 1 or g == 1: dazu(d['word'], g, k)
    if d['pos'] == 'name':
        if gen == {2} and len(d['word']) > 3: ORT[d['word']] = 1
    # Der Beamte, ein Beamter: wird wie ein Adjektiv gebeugt
    if d['word'].endswith(('e', 'er')) and {d['word'].removesuffix('r'), d['word'].removesuffix('r') + 'r'} <= set(m) and d['word'].removesuffix('r').endswith('e'): BEUGT.update(m)
    for w, x in m.items():
        if F.get(w.casefold(), F.get(w.lower(), 999)) <= 660: M[w] = M.get(w, 0) | x
for w in M:
    if w[0].lower() + w[1:] in INF: M[w] |= 0xd00                 # das Vermieten
    if w[-1] == 'n' and M.get(w[:-1], 0) & 0x1000: M[w] |= 0x4000       # den Fällen
    if re.search('(chen|lein)$', w) and M[w] & 0xd00: M[w] |= 0xf000
with open(ziel + '/formen.tsv', 'w') as o:
    for w in sorted(M): o.write(f"{w}\t{M[w]:x}\t{'o' if w in ORT else ''}{'e' if w in NAME else ''}{'j' if w[0].lower() + w[1:] in ADJ or w in BEUGT or re.search('(isch|t)(e|en|er|es|em)$', w) and w[0].lower() + w[1:] in ADJ or re.search('(.isch)(e|en|er|es|em)$', w) else ''}\n")
print(len(M), sum(w in ORT for w in M))
