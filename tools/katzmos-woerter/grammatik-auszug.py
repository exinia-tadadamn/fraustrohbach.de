#!/usr/bin/env python3
"""Daten für die Grammatikprüfung: Verbformen und Adjektivstämme aus dem deutschen Wiktionary.
Aufruf: python3 -I grammatik-auszug.py dewiktionary.jsonl.gz large_de.msgpack.gz <ziel/grammatik-de.txt>
Drei Blöcke: Verben (Grundform ich du er ihr Präteritum KonjunktivII PartizipII), Adjektive (Stämme vor der Endung),
und Verbformen, die auch etwas anderes sein können (laut, lange, weit)."""
import gzip, re, sys
import msgpack
try: import orjson; laden = orjson.loads
except ImportError: import json; laden = json.loads
quelle, freq, ziel = sys.argv[1:4]
F = {}
for i, ws in enumerate(msgpack.load(gzip.open(freq))[1:], 1):
    for w in ws: F.setdefault(w, i)
haeufig = lambda w, n: F.get(w.casefold(), F.get(w, 999)) <= n
V = {}; A = {}; ANDERE = set(); klein = re.compile(r"[a-zäöüß]+").fullmatch
for z in gzip.open(quelle, 'rb'):
    if b'"lang_code": "de"' not in z and b'"lang_code":"de"' not in z: continue
    if b'"pos": "noun"' in z or b'"pos": "name"' in z: continue
    d = laden(z); w, pos = d['word'], d.get('pos')
    if d.get('lang_code') != 'de' or not klein(w): continue
    form = any(s.get('form_of') for s in d.get('senses', []))
    if pos == 'verb':
        if form or not w.endswith('n'): continue
        f = {}
        for x in d.get('forms', []):
            t = set(x.get('tags', [])); p = x.get('pronouns', []); k = x.get('form', '')
            if x.get('source'): continue
            if 'present' in t and p: f.setdefault({'i': 'ich', 'd': 'du'}.get(p[0][0], 'er'), k)
            elif 'past' in t: f.setdefault('prät', k)
            elif 'subjunctive-ii' in t: f.setdefault('konj', k)
            elif 'imperative' in t and 'plural' in t: f.setdefault('ihr', k.rstrip('!'))
            elif 'participle-2' in t: f.setdefault('part', k)
        if 'part' not in f or not klein(f['part']): continue
        l = [f.get(k, '') if klein(f.get(k, '')) else '-' for k in ('ich', 'du', 'er', 'ihr', 'prät', 'konj', 'part')]
        if w not in V and max(0, min(F.get(x.casefold(), F.get(x, 999)) for x in [w] + l)) <= 640: V[w] = l
    elif pos == 'adj' and not form:
        fs = d.get('forms', []); st = []
        for grad in ('positive', 'comparative', 'superlative'):
            for x in fs:
                t = x.get('tags', [])
                if grad in t and 'strong' in t and 'feminine' in t and 'nominative' in t and x['form'].endswith('e') and klein(x['form']):
                    if x['form'][:-1] not in st: st.append(x['form'][:-1])
        if st and haeufig(w, 660) and not re.search('[aiou]$', w): A[w] = st
        ANDERE.add(w)
    elif pos not in ('unknown', 'abbrev', 'phrase', 'prefix', 'suffix', 'affix', 'character') : ANDERE.add(w)
beugung = {s + e for st in A.values() for s in st for e in ('e', 'en', 'er', 'es', 'em')}
vf = {x for w, l in V.items() for x in [w] + l}
for w, l in V.items():
    if l[0] != '-': vf |= {l[0]}
doppelt = sorted(x for x in vf if x in ANDERE or x in beugung)
with open(ziel, 'w') as o:
    for w in sorted(V): o.write(' '.join([w] + V[w]) + '\n')
    o.write('\n')
    for w in sorted(A): o.write(' '.join([w] + A[w]) + '\n')
    o.write('\n' + ' '.join(doppelt) + '\n')
print(len(V), len(A), len(doppelt)); print(' '.join(sorted(doppelt, key=lambda x: F.get(x, 999))[:260]))
