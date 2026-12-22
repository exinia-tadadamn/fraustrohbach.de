#!/usr/bin/env python3
"""Baut die Synonym- und Reimdaten für Café Katzmos (schreibcafe/lexikon/*.txt).

Aufruf:  python3 -I build.py <quellen> <ziel> [de|en|nl]
<quellen> enthält:
  dewikt.jsonl, nlwikt.jsonl   Auszug aus kaikki.org (auszug.py)
  openthesaurus.txt            openthesaurus.de, Textversion
  odenet.xml                   Open German WordNet (deutsche Definitionen)
  odwn.xml                     Open Dutch WordNet 1.4, entpackt
  wordnet/                     data.* und index.sense aus WordNet 3.1 (npm wordnet-db)
  ding.txt                     de-en.txt von dict.tu-chemnitz.de
  nl-de.sqlite3                wikdict.com, Niederländisch-Deutsch
  cmudict.js                   npm cmu-pronouncing-dictionary, index.js
  freq/large_{de,en,nl}.msgpack.gz   aus dem PyPI-Paket wordfreq
Lizenzen: schreibcafe/lexikon/LIZENZEN.txt
"""
import collections, gzip, html, json, re, sqlite3, sys
import msgpack
Q, Z = sys.argv[1:3]; NUR = sys.argv[3:] or ['de', 'en', 'nl']
try: import orjson; laden = orjson.loads
except ImportError: laden = json.loads
GRENZE = {'de': 690, 'en': 690, 'nl': 710}      # seltenere Wörter bleiben draußen
D = collections.defaultdict
norm = lambda w: re.sub(r'\s+', ' ', re.sub(r'\([^)]*\)', ' ', w)).strip().lower()

FREQ = {}
for l in ('de', 'en', 'nl'):
    FREQ[l] = {}
    for i, ws in enumerate(msgpack.load(gzip.open(f'{Q}/freq/large_{l}.msgpack.gz'))[1:], 1):
        for w in ws: FREQ[l].setdefault(w, i)
def rang(l, w):                     # kleiner = häufiger; unbekannt = 900, Wortgruppen etwas später
    k = norm(w)
    if ' ' in k: return 700 + 20 * k.count(' ')
    return FREQ[l].get(k, 900)

def lesen(name):
    for z in open(f'{Q}/{name}', encoding='utf-8'): yield laden(z)
EINTR = D(list); TR = D(list); FORM = D(dict); AUS = D(lambda: D(list)); KANON = D(dict)
ART = {'noun': 'n', 'verb': 'v', 'adj': 'a', 'adv': 'r'}
def nrn(i):                         # "1, 2" / "1–3" / 1 -> {1,2}
    if i is None: return set()
    out = set()
    for a, b in re.findall(r'(\d+)(?:\s*[–-]\s*(\d+))?', str(i)): out |= set(range(int(a), min(int(b or a), int(a) + 12) + 1))
    return out
SCHLECHT = {'name', 'abbrev', 'symbol', 'character', 'prefix', 'suffix', 'phrase', 'contraction', 'num'}
for datei, haus in (('dewikt.jsonl', 'de'), ('nlwikt.jsonl', 'nl')):
    for d in lesen(datei):
        l, w, p = d['l'], d['w'], d.get('p') or ''
        gebeugt = bool(d['s']) and all(s['f'] or 'form-of' in s['t'] for s in d['s'])
        if d.get('ipa') and p not in SCHLECHT and (l == haus): AUS[l][w] += [x for x in d['ipa'] if '…' not in x and x not in AUS[l][w]]
        if p not in SCHLECHT: KANON[l].setdefault(w.lower(), w)
        if gebeugt:
            for s in d['s']:
                for f in s['f']:
                    if f and f != w: FORM[l].setdefault(w.lower(), f)
            continue
        if not d['s'] or p in ('name', 'character', 'symbol', 'abbrev', 'prefix', 'suffix'): continue
        d['a'] = ART.get(p, 'x'); d['haus'] = haus
        EINTR[l, haus].append(d)

def sauber(g, n=95):
    g = re.sub(r'\s*\([^()]*\b(?:unter|in|von|wie|aus) \[\d+[a-z]?\][^()]*\)|,? (?:wie|der|die|das)? ?(?:unter|in|von) \[\d+[a-z]?\](?: (?:beschrieben|genannt)\w*)?', '', g or '')
    g = re.sub(r'\s*\[\d+[a-z]?(?:[,–-]\s*\d+)*\]', '', html.unescape(g or ''))
    g = re.sub(r'(?:unter|in)\s+(?=beschrieben)', 'hier ', g)
    g = re.sub(r'\s+', ' ', g.replace('\t', ' ')).strip(' ;:,.')
    if len(g) > n:
        t = re.split(r'[;:]|, (?:wobei|insbesondere|meist|zum Beispiel|oft)', g)[0].strip(' ,.')
        g = t if 12 < len(t) <= n else g[:n].rsplit(' ', 1)[0].rstrip(' ,;(') + ' …'
    if g.count('(') > g.count(')'): g = g.rsplit('(', 1)[0].strip(' ,;') if g.rfind('(') > 20 else g.replace('(', '')
    return g
MARKEN = [('g', r'geh\.|gehoben|literary|formal|bildungsspr'), ('p', r'poetisch|literarisch|dichterisch|poetic'), ('u', r'ugs\.|umgangssprachlich|colloquial|informal|familiar|spreektaal'),
          ('v', r'veralt|altertüm|outdated|archaic|obsolete|dated|verouderd|historisch'), ('f', r'fachspr|jargon|technical|medizin|jurist'), ('d', r'derb|vulg|salopp|schuin'),
          ('a', r'abwertend|derogatory|pejorat|scheldwoord|offensive'), ('r', r'regional|süddt|norddt|österr|schweiz|berlin|landsch|bair|Austrian|Swiss|Noord|Zuid|Belg|dialect'),
          ('b', r'fig\.|figurative|bildlich|übertragen|figuurlijk'), ('s', r'scherzh|humorous|ironis|schertsend')]
def marken(t): return ''.join(k for k, r in MARKEN if re.search(r, t, re.I))

# ---------- deutsche Bedeutungen ----------
SINN = D(list)                      # deutsches Wort -> [Sinn]; Sinn trägt Definition und Verwandte
UEB = {'en': D(list), 'nl': D(list)}   # Fremdwort -> [(deutsches Wort, Sinn)]
def sinne(d):
    aus = []
    for n, s in enumerate(d['s'], 1):
        g = next((x for x in reversed(s['g']) if x), '')
        idx = nrn(s['i']) or {n}
        r = {k: [(x[0], ' '.join(x[2])) for x in d.get(k, []) if x[0] and (idx & nrn(x[1]) or (len(d['s']) == 1 or (d['haus'] == 'nl' and n == 1)) and not nrn(x[1]))] for k in ('syn', 'ober', 'unter', 'neben')}
        aus.append({'w': d['w'], 'a': d['a'], 'g': g, 't': ' '.join(s['t']), 'n': n, 'idx': idx, **r})
    return aus
for d in EINTR['de', 'de']:
    for s in sinne(d):
        SINN[d['w']].append(s)
        for l, w, i in d.get('tr', []):
            if l in UEB and (s['idx'] & nrn(i) or not nrn(i) and len(d['s']) == 1): UEB[l][w.lower()].append((d['w'], s))
ZUDE = {'en': D(list), 'nl': D(list)}  # Fremdwort -> deutsche Wörter aus seinem eigenen Eintrag
for (l, haus), ds in EINTR.items():
    if l == 'de': continue
    for d in ds:
        for x in d.get('tr', []):
            if x[0] == 'de' and x[1] not in ZUDE[l][d['w'].lower()]: ZUDE[l][d['w'].lower()].append(x[1])

def etwa(gld):
    c = collections.Counter(x for g in gld if g[2] for x in g[2].split(', '))
    return ', '.join(x for x, _ in sorted(c.items(), key=lambda t: (-t[1], rang('de', t[0])))[:3])

if 'en' in NUR:
    dingw = lambda x: re.sub(r'\s+', ' ', re.sub(r'\{[^}]*\}|\[[^\]]*\]|\([^)]*\)|/[^/]*/', ' ', x)).strip(' ,.!?')
    for z in open(f'{Q}/ding.txt', encoding='utf-8'):
        if z[0] == '#' or ' :: ' not in z: continue
        a, b = z.strip().split(' :: ', 1)
        a, b = a.split(' | ')[0].split(';'), b.split(' | ')[0].split(';')
        verb = any(re.search(r'\{v', x) for x in a)
        ds = [dingw(re.sub(r'\b(?:etw|jdn|jdm|jds|sich)\.?(?=\s)', ' ', x)) for x in a]
        for e in b:
            e = dingw(re.sub(r'\b(?:sth|sb)\.(?:/sb\.)?|\b(?:sth|sb)\b\.?', ' ', e)); e = re.sub(r'^to ', '', e).lower() if verb else e.lower()
            if not e or e.count(' ') > 2: continue
            for g in ds:
                if g and ' ' not in g and len(g) < 24 and g not in ZUDE['en'][e]: ZUDE['en'][e].append(g)
if 'nl' in NUR:
    for w, ts in sqlite3.connect(f'{Q}/nl-de.sqlite3').execute('select written_rep, trans_list from simple_translation order by max_score desc'):
        for g in ts.split(' | '):
            if g not in ZUDE['nl'][w.lower()]: ZUDE['nl'][w.lower()].append(g)

class Netz:
    def __init__(s, l): s.l = l; s.g = []; s.id = {}
    def neu(s, key, art, gl, glieder, ober=(), orig=False):
        """glieder: [(wort, marken, eigen, rang des Sinns)]"""
        s.id[key] = len(s.g); s.g.append([art, gl, glieder, list(ober), orig])

STOP = set('der die das ein eine einer eines einem einen und oder mit von zu in im an auf für sich nicht als dem den des etwas jemand jemanden sein haben werden'.split())
inhalt = lambda t: {x[:6] for x in re.findall(r'\w{4,}', (t or '').lower())} - STOP
def eigensinn(w, art, gruppe, gl=''):
    """Welche Bedeutung von w ist in dieser Gruppe gemeint? None, wenn es sich nicht belegen lässt."""
    cs = [c for c in SINN.get(w, []) if art in ('x', '', None) or c['a'] == art]
    best, bp = None, 0
    for c in cs:
        verw = {norm(x) for k in ('syn', 'ober', 'unter', 'neben') for x, _ in c[k]}
        p = 3 * len(verw & gruppe) + 2 * len({x for x in re.findall(r'\w+', c['g'].lower())} & gruppe) + len(inhalt(c['g']) & inhalt(gl))
        if p > bp: best, bp = c, p
    # Eindeutige Haupt- und Eigenschaftswörter auch ohne Beleg; Verben haben zu oft übertragene Bedeutungen
    return best or (cs[0] if len(cs) == 1 and cs[0]['a'] in 'na' and len(w) > 5 else None)

RUECK_NL = lambda: {w: {g for g, _ in UEB['nl'].get(w, [])} | set(ZUDE['nl'].get(w, [])) for w in set(UEB['nl']) | set(ZUDE['nl'])}

# ---------- Deutsch ----------
de = Netz('de')
def artvon(ws):
    c = collections.Counter(s['a'] for w in ws for s in SINN.get(w, [])[:1]); return c.most_common(1)[0][0] if c else 'x'
for z in open(f'{Q}/openthesaurus.txt', encoding='utf-8') if 'de' in NUR else ():
    if z[0] == '#' or ';' not in z: continue
    gl = []
    for t in z.strip().split(';'):
        m = re.match(r'(.*?)((?:\s*\([^()]*\))*)$', t.strip()); wort, kl = m.group(1), m.group(2)
        if not wort: wort, kl = t.strip(), ''
        behalten = ''.join(' ' + k for k in re.findall(r'\([^()]*\)', kl) if not marken(k) and 'Hauptform' not in k and re.match(r'\((?:sich|über|von|mit|an|auf|für|etwas|jemand|jmd|zu|in|aus|gegen|um|bei|nach|vor)\b', k))
        gl.append((wort + behalten, marken(kl)))
    namen = {norm(w) for w, _ in gl}; art = artvon([w for w, _ in gl])
    wahl = [(w, m, eigensinn(w, art, namen - {norm(w)})) for w, m in gl]
    # Definition der Gruppe: der Sinn, der am meisten andere Mitglieder nennt
    best, bp = None, 0
    for w, m, s in wahl:
        if not s: continue
        p = len({norm(x) for x, _ in s['syn']} & namen) * 3 + len({norm(x) for x, _ in s['neben'] + s['ober']} & namen)
        p += (len(SINN[w]) == 1) * 1 - rang('de', w) / 1000
        if p > bp: best, bp = s, p
    kopf = sauber(best['g']) if best else ''
    wahl = [(w, m, s or eigensinn(w, art, namen - {norm(w)}, kopf)) for w, m, s in wahl]
    de.neu(('ot', len(de.g)), art, kopf, [(w, m or (marken(s['t']) if s else ''), sauber(s['g']) if s else '', s['n'] if s else 5) for w, m, s in wahl])
for w, ss in SINN.items() if 'de' in NUR else ():
    if rang('de', w) > GRENZE['de']: continue
    for s in ss:
        syn = [(x, t) for x, t in s['syn']]
        if not syn and not s['ober'] and not s['neben'] and not s['unter']: continue
        namen = {norm(w)} | {norm(x) for x, _ in syn}
        gl = [(w, marken(s['t']), sauber(s['g']), s['n'])]
        for x, t in syn:
            e = eigensinn(x, s['a'], namen - {norm(x)}, s['g']); gl.append((x, marken(t) or (marken(e['t']) if e else ''), sauber(e['g']) if e else '', e['n'] if e else 5))
        nah = [(k, x, t) for k in ('ober', 'neben', 'unter') for x, t in s[k] if rang('de', x) < GRENZE['de']]
        nah = [y for k in ('ober', 'neben', 'unter') for y in sorted((z for z in nah if z[0] == k), key=lambda z: rang('de', z[1]))[:5 if k != 'ober' else 3]]
        de.neu(('wi', w, s['a'], s['n'], len(de.g)), s['a'], sauber(s['g']), gl)
        for k, x, t in nah:
            e = eigensinn(x, s['a'], namen, s['g']); gl.append((x, {'ober': '^', 'neben': '=', 'unter': '_'}[k] + marken(t), sauber(e['g']) if e else '', 9))

# ---------- WordNet-Bausteine mit deutschen Definitionen ----------
ODEF = {}
t = open(f'{Q}/odenet.xml', encoding='utf-8').read(); lem = D(list)
for m in re.finditer(r'<LexicalEntry.*?</LexicalEntry>', t, re.S):
    w = html.unescape(re.search(r'writtenForm="([^"]*)"', m.group()).group(1))
    for x in re.findall(r'synset="([^"]*)"', m.group()): lem[x].append(w)
for m in re.finditer(r'<Synset (.*?)(?:/>|>(.*?)</Synset>)', t, re.S):
    i = re.search(r'\bili="(i\d+)"', m.group(1)); a = re.search(r'\bid="([^"]*)"', m.group(1)).group(1)
    g = re.search(r'<Definition>(.*?)</Definition>', m.group(2) or '', re.S)
    if i and i.group(1) not in ODEF: ODEF[i.group(1)] = (g.group(1) if g else '', lem.get(a, []))
t = open(f'{Q}/odwn.xml', encoding='utf-8').read(); OS = {}; GLOSS30 = {}
gkey = lambda art, g: (art, re.sub(r'\W', '', g).lower()[:60])
for m in re.finditer(r'<Synset id="([^"]*)"(?: ili="([^"]*)")?>(.*?)</Synset>', t, re.S):
    gs = [(html.unescape(g), l) for g, l in re.findall(r'gloss="([^"]*)" language="(\w+)"', m.group(3))]
    OS[m.group(1)] = (m.group(2), gs, re.findall(r'relType="has_hyperonym" target="([^"]*)"', m.group(3)))
    for g, l in gs:
        if l == 'en' and m.group(1).startswith('eng'): GLOSS30.setdefault(gkey(m.group(1)[-1].replace('s', 'a'), g), m.group(1))

def deutsch(l, w, gruppe, art, odlem, vieldeutig):
    """Deutsche Entsprechungen von w, belegt durch andere Gruppenmitglieder oder OdeNet."""
    kand = collections.Counter()
    for g, s in UEB[l][w.lower()]:
        if art in 'nvar' and s['a'] in 'nvar' and s['a'] != art and {s['a'], art} != {'a', 'r'}: continue
        kand[g] += 1
    for g in ZUDE[l][w.lower()]:
        if art == 'n' and g[:1].islower() or art in 'vr' and g[:1].isupper() or art == 'a' and g[:1].isupper(): continue
        kand[g] += 1
    od = {norm(x) for x in odlem}
    fest = [g for g in kand if norm(g) in od or any(g in RUECK[l].get(v, ()) for v in gruppe if v != w.lower())]
    wahl = fest or ([] if vieldeutig else list(kand))
    return sorted((g for g in wahl if g != 'wichsen'), key=lambda g: (-sum(g in RUECK[l].get(v, ()) for v in gruppe), -kand[g]))[:3]
RUECK = {l: {w: {g for g, _ in UEB[l][w]} | set(ZUDE[l][w]) for w in set(UEB[l]) | set(ZUDE[l])} for l in ('en', 'nl')}

def deutschdef(l, glieder, art, ili, anzahl):
    if ili in ODEF and ODEF[ili][0]: return sauber(ODEF[ili][0])
    zahl = collections.Counter(); wo = {}
    ms = {w.lower() for w in glieder}
    for w in ms:
        for g, s in UEB[l].get(w, []):
            if art in 'nvar' and s['a'] != art: continue
            zahl[id(s)] += 1; wo[id(s)] = s
    if zahl:
        k, n = zahl.most_common(1)[0]
        if n >= 2 or any(anzahl.get(w, 9) == 1 for w in ms): return sauber(wo[k]['g'])
    return ''

# ---------- Englisch ----------
en = Netz('en'); roh = {}; sinnzahl = collections.Counter(); snr = {}
for f in ('noun', 'verb', 'adj', 'adv'):
    for z in open(f'{Q}/wordnet/data.{f}', encoding='utf-8'):
        if z[0] == ' ': continue
        kopf, gl = z.split(' | ', 1); p = kopf.split(); art = p[2].replace('s', 'a'); n = int(p[3], 16)
        ws = [re.sub(r'\(\w+\)$', '', p[4 + 2 * i]).replace('_', ' ') for i in range(n)]
        r = p[4 + 2 * n:]; rel = [(r[1 + 4 * i], r[2 + 4 * i], r[3 + 4 * i].replace('s', 'a')) for i in range(int(r[0]))]
        roh[art, p[0]] = (art, ws, re.split(r'; "', gl.strip())[0], rel)
        for w in ws: sinnzahl[w.lower()] += 1
for z in open(f'{Q}/wordnet/index.sense', encoding='utf-8'):
    k, off, nr, tag = z.split(); art = ' nvara'[int(k.split('%')[1][0])]; snr[k.split('%')[0].replace('_', ' '), art, off] = (int(nr), int(tag))
for (art, off), (a, ws, gl, rel) in roh.items() if 'en' in NUR else ():
    if all(w[0].isupper() for w in ws) or min(rang('en', w) for w in ws) > GRENZE['en']: continue
    i30 = GLOSS30.get(gkey(art, gl)); ili = OS[i30][0] if i30 else None
    gruppe = {w.lower() for w in ws}
    d = deutschdef('en', ws, art, ili, sinnzahl); od = ODEF.get(ili, ('', []))[1]
    gld = [(w, '', ', '.join(deutsch('en', w, gruppe, art, od, sinnzahl[w.lower()] > 2)), snr.get((w.lower(), art, off), (9, 0))[0] + {'n': 0, 'v': 0, 'a': 0, 'r': 1}[art]) for w in ws]
    d = d or etwa(gld)
    en.neu((art, off), art, d or sauber(gl), gld, [(x[2], x[1]) for x in rel if x[0] in ('@', '&')], not d)

# ---------- Niederländisch ----------
nl = Netz('nl'); mit = D(list); nlz = collections.Counter()
for m in re.finditer(r'<LexicalEntry id="[^"]*" partOfSpeech="(\w+)">(.*?)</LexicalEntry>', t, re.S):
    w = html.unescape(re.search(r'writtenForm="([^"]*)"', m.group(2)).group(1))
    for prov, syn in re.findall(r'provenance="([^"]*)"[^>]*synset="([^"]*)"', m.group(2)):
        if w not in [x[0] for x in mit[syn]]: mit[syn].append((w, 'cdb' in prov)); nlz[w.lower()] += 1
for k, ws in mit.items() if 'nl' in NUR else ():
    if k not in OS or min(rang('nl', w) for w, _ in ws) > GRENZE['nl']: continue
    ili, gs, ober = OS[k]; art = k[-1].replace('s', 'a'); namen = {w.lower() for w, _ in ws}
    od = ODEF.get(ili, ('', []))
    # Automatisch zugeordnete Wörter nur, wenn eine deutsche Übersetzung oder ein zweites Wort sie stützt
    gut = []
    for w, hand in ws:
        e = deutsch('nl', w, namen, art, od[1], nlz[w.lower()] > 2)
        if hand or e or not (UEB['nl'].get(w.lower()) or ZUDE['nl'].get(w.lower())): gut.append((w, '', ', '.join(e), 2 if hand else 4 if e else 6))
    if not gut: continue
    d = deutschdef('nl', [x[0] for x in gut], art, ili, nlz) or etwa(gut)
    gn = next((g for g, l in gs if l == 'nl'), '')
    nl.neu(k, art, d or sauber(gn), gut, ober, not d)
for d in EINTR['nl', 'nl'] if 'nl' in NUR else ():
    if rang('nl', d['w']) > GRENZE['nl']: continue
    for s in sinne(d):
        if not (s['syn'] or s['ober'] or s['neben'] or s['unter']): continue
        w = d['w']; namen = {norm(w)} | {norm(x) for x, _ in s['syn']}
        trs = [x[1] for x in d.get('tr', []) if x[0] == 'de' and (s['n'] in nrn(x[2]) or len(d['s']) == 1)]
        k = [c for g, c in UEB['nl'].get(w.lower(), []) if g in trs and c['a'] == s['a']]
        gde = sauber(k[0]['g']) if k else ''
        tipp = lambda x: ', '.join(deutsch('nl', x, namen, s['a'], trs, nlz[x.lower()] > 2))
        gl = [(w, marken(s['t']), ', '.join(trs[:3]) or tipp(w), s['n'])] + [(x, marken(m), tipp(x), 4) for x, m in s['syn']]
        for kk, z in (('ober', '^'), ('neben', '='), ('unter', '_')):
            gl += [(x, z + marken(m), tipp(x), 9) for x, m in sorted(s[kk], key=lambda y: rang('nl', y[0]))[:3 if kk == 'ober' else 8] if rang('nl', x) < GRENZE['nl']]
        gde = gde or gl[0][2] or etwa(gl[:1 + len(s['syn'])])
    nl.neu(('wi', w, s['a'], s['n'], len(nl.g)), s['a'], gde or sauber(s['g']), gl, (), not gde)

# Mehrere Übersetzungen eines deutschen Sinns sind untereinander Synonyme, mit deutscher Definition
for netz, l in ((en, 'en'), (nl, 'nl')):
    if l not in NUR: continue
    je = D(list)
    for w, xs in UEB[l].items():
        for g, s in xs:
            if w not in je[id(s)]: je[id(s)].append(w)
    nach = {id(s): s for ss in SINN.values() for s in ss}
    for k, ws in je.items():
        s = nach[k]
        if len(ws) < 2 or len(ws) > 14 or s['a'] == 'x' or min(rang(l, w) for w in ws) > GRENZE[l]: continue
        gruppe = set(ws); netz.neu(('px', k), s['a'], sauber(s['g']), [(w, '', ', '.join(dict.fromkeys([s['w']] + deutsch(l, w, gruppe, s['a'], (), True))), 3) for w in ws])

# Niederländisch ist dünner belegt: Wörter mit derselben (eindeutigen) deutschen Übersetzung
if 'nl' in NUR:
    je = D(list)
    for w, gs in RUECK_NL().items():
        if rang('nl', w) <= GRENZE['nl']:
            for g in gs: je[g].append(w)
    for g, ws in je.items():
        ss = SINN.get(g, [])
        if 2 <= len(ws) <= 12 and 1 <= len(ss) <= 2 and ss[0]['a'] != 'x':
            nl.neu(('gp', g), ss[0]['a'], sauber(ss[0]['g']) if len(ss) == 1 else g, [(w, '', g, 6) for w in ws])
    # … und Wörter, deren Übersetzungen im OpenThesaurus in einer Gruppe stehen
    for n, z in enumerate(open(f'{Q}/openthesaurus.txt', encoding='utf-8')):
        if z[0] == '#': continue
        ds = [d for d in dict.fromkeys(re.sub(r'\s*\([^)]*\)', '', x).strip() for x in z.strip().split(';')) if d in je and 1 <= len(SINN.get(d, [])) <= 2]
        ws = {}
        for d in ds:
            for w in je[d]: ws.setdefault(w, []).append(d)
        if len(ds) > 1 and 2 <= len(ws) <= 15: nl.neu(('ot', n), SINN[ds[0]][0]['a'], ', '.join(ds[:3]), [(w, '', ', '.join(g[:3]), 7) for w, g in ws.items()])

# ---------- schreiben ----------
B36 = '0123456789abcdefghijklmnopqrstuvwxyz'
def b36(n):
    s = ''
    while True:
        n, r = divmod(n, 36); s = B36[r] + s
        if not n: return s
def schreibe(netz):
    l = netz.l; texte = {}; koepfe = set(); zeilen = []
    def tx(s):
        if not s: return ''
        return b36(texte.setdefault(s.replace('|', '/').replace('~', ' '), len(texte)))
    lebt = {}; oberziel = {o for g in netz.g for o in g[3]}
    umg = {v: k for k, v in netz.id.items()}
    raus = []
    for n, (art, gl, glieder, ober, orig) in enumerate(netz.g):
        gs = {}
        for w, m, e, r in glieder:
            w = re.sub(r'\s+', ' ', w).strip()
            if not norm(w) or '|' in w or '~' in w or len(w) > 48 or w.endswith(('...', '…')) or re.search(r'\d{3}', w): continue
            if rang(l, w) > max(GRENZE[l], 760 if ' ' in norm(w) else 0): continue
            if w not in gs: gs[w] = (m, e, r)
        if len(gs) < 2 and umg[n] not in oberziel and not any(o in netz.id for o in ober): continue
        if not gs: continue
        lebt[n] = len(raus); raus.append((n, art, gl, sorted(gs.items(), key=lambda x: (x[1][0][:1] in '^=_' and x[1][0] != '', rang(l, x[0]))), ober, orig))
    for n, art, gl, gs, ober, orig in raus:
        for w, x in gs:
            if x[0][:1] not in ('^', '=', '_'): koepfe.add(norm(w))
        hs = [b36(lebt[netz.id[o]]) for o in ober if o in netz.id and netz.id[o] in lebt][:3]
        zeilen.append(f"{art}|{'*' if orig and gl else ''}{tx(gl)}|{','.join(hs)}|" + '|'.join('~'.join((w, m, tx(e), str(min(r, 9)))).rstrip('~') for w, (m, e, r) in gs))
    formen = [f'{f}={norm(z)}' for f, z in FORM[l].items() if f not in koepfe and norm(z) in koepfe and FREQ[l].get(f, 999) < 640]
    open(f'{Z}/syn-{l}.txt', 'w', encoding='utf-8').write('\n'.join(texte) + '\n\n' + '\n'.join(zeilen) + '\n\n' + '\n'.join(sorted(formen)) + '\n')
    print(l, 'Gruppen', len(zeilen), 'Kopfwörter', len(koepfe), 'Texte', len(texte), 'Formen', len(formen), 'nur Originaldefinition', sum(r[5] for r in raus))
for n in (de, en, nl):
    if n.l in NUR: schreibe(n)

# ---------- Reime ----------
V = 'aɑɐəɛeɪiɔoʊuʏyœøæʌɒɜ'
def lautschrift(x, l):
    x = x.strip('[]/ ').replace('ʔ', '').replace('ˑ', '').replace('͡', '').replace('‿', '').replace('·', '.').replace("'", 'ˈ')
    if ' ' in x or '…' in x or '-' in x: return None
    x = x.replace('(n)', '') if l == 'nl' else re.sub(r'\(([^)]*)\)', r'\1', x)
    x = re.sub(r'[()]', '', x).replace('ɡ', 'g')
    x = re.sub(r'i̯(?=[ˈˌ]?[' + V + '])', 'j', x); x = re.sub(r'u̯(?=[' + V + '])', 'w', x)
    x = re.sub(r'([lmnŋrʁ])̩', r'ə\1', x)
    x = re.sub(r'[̯̩̥̬̊̃ʰ̆]', lambda m: '~' if m.group() == '̃' else '', x)
    x = re.sub(r'[ʁʀɾɹrɻ]', 'r', x).replace('ɔʏ', 'ɔɪ').replace('ɔø', 'ɔɪ').replace('ɫ', 'l').replace('χ', 'x')
    if l == 'nl':
        x = x.replace('ː', '').replace('ɣ', 'x').replace('ʌu', 'ɔu').replace('ɑu', 'ɔu').replace('ʌy', 'œy').replace('ɛɪ', 'ɛi').replace('ʋ', 'w').replace('ᵊ', '').replace('ʏ', 'ʉ').replace('ɵ', 'ʉ').replace('œ', 'ʉ').replace('ʉy', 'œy').replace('ʌ', 'ʉ')
        x = re.sub(r'ən$', 'ə', x)
        x = re.sub(r'([ˈˌ][^aɑɐəɛeɪiɔoʊuʏyœøʉ]*)a(?=[lmnrtsdkpfx]{0,1}[.ˈˌ]?$)', r'\1a', x)
    return x
def schluessel(x):
    """(Reim ab letzter betonter Silbe, Anlaut, Reim der letzten vollen Silbe, Silbenzahl)"""
    v = V + 'ʉ'; kerne = [m for m in re.finditer(f'[{v}][{v}ː~]*', x)]
    if not kerne: return None
    st = max(x.rfind('ˈ'), x.rfind('ˌ')); glatt = lambda s: re.sub(r'[.ˈˌ]', '', s)
    voll = [m for m in kerne if m.group().strip('ː~') not in ('ə', 'ɐ')]
    k = next((m for m in kerne if m.start() > st), None) if st >= 0 else (kerne[0] if len(kerne) == 1 or not voll else voll[-1])
    if not k: return None
    vor = x[:k.start()]; an = re.search(r'[^' + v + r'ː~.ˈˌ]*$', vor).group()
    letz = voll[-1] if voll else k
    return glatt(x[k.start():]), an, glatt(x[letz.start():]) if letz.start() > k.start() else '', len(kerne)
def reime(l, grenze):
    K = D(lambda: D(list)); K2 = D(list); n = 0; fertig = set()  # Klang -> Anlaut -> Wörter
    def dazu(w, x):
        nonlocal n
        s = x if isinstance(x, tuple) else (lambda y: schluessel(y) if y else None)(lautschrift(x, l))
        if not s or (w, s[0]) in fertig: return
        fertig.add((w, s[0])); n += 1; K[s[0]][s[1]].append((w, s[3]))
        if s[2]: K2[s[2]].append((w, s[3]))
    if l == 'en':
        for w, ph in re.findall(r'''^\s*["']?([a-z][a-z'-]*)["']?: ["']([A-Z0-9 ]+)["']''', open(f'{Q}/cmudict.js', encoding='utf-8').read(), re.M):
            if FREQ[l].get(w, 999) > grenze or w not in ENOK: continue
            p = ph.split(); vk = [i for i, a in enumerate(p) if a[-1].isdigit()]
            if not vk: continue
            be = [i for i in vk if a_(p[i])] or vk[-1:]; i = be[-1]; j = i
            while j and not p[j - 1][-1].isdigit(): j -= 1
            le = [q for q in vk if q > i and p[q][:-1] not in ('AH', 'ER')]
            z = lambda q: ' '.join(re.sub(r'\d', '', a) for a in p[q:])
            dazu(w, (z(i), ' '.join(p[j:i]), z(le[-1]) if le else '', len(vk)))
    else:
        for w, xs in AUS[l].items():
            if FREQ[l].get(w.lower(), 999) > grenze or len(w) < 2 or not re.fullmatch(r"[^\W\d_]+(?:'s)?", w) or w.isupper(): continue
            if xs: dazu(w, xs[0])
    if l != 'en':                    # Ausreißer aus fehlerhafter Lautschrift: Endbuchstabe passt zu keinem anderen Reimwort
        for v in K.values():
            c = collections.Counter(w[-1] for ws in v.values() for w, _ in ws)
            if sum(c.values()) >= 12:
                for a in list(v):
                    v[a] = [x for x in v[a] if c[x[0][-1]] > 1]
                    if not v[a]: del v[a]
    r = lambda t: (FREQ[l].get(t[0].lower(), 999), t[0] not in LEMMA, t[0])     # „Front“ vor „front“ (von fronen)
    aus = [k + '\t' + '|'.join(a + ':' + ','.join(f'{w}{min(s, 9)}' for w, s in sorted(ws, key=r)) for a, ws in sorted(v.items(), key=lambda t: min(map(r, t[1])))) for k, v in sorted(K.items())]
    aus2 = [k + '\t' + ','.join(f'{w}{min(s, 9)}' for w, s in sorted(ws, key=r)[:150]) for k, ws in sorted(K2.items()) if len(ws) > 1]
    open(f'{Z}/reim-{l}.txt', 'w', encoding='utf-8').write('\n'.join(aus) + '\n\n' + '\n'.join(aus2) + '\n')
    print(l, 'Reimwörter', n, 'Reimklänge', len(aus))
a_ = lambda ph: ph[-1] in '12'
LEMMA = {d['w'] for (l, h), ds in EINTR.items() if l == h for d in ds}
ENOK = {w.lower() for (l, h), ds in EINTR.items() if l == 'en' for d in ds for w in [d['w']]} | set(FORM['en']) | {w for g in roh.values() for w in g[1] if w.islower()}
ENOK |= {w + s for w in list(ENOK) for s in ('s', 'es', 'ed', 'd', 'ing', 'er', 'est', 'ly')}
for l, g in (('de', 640), ('en', 640), ('nl', 660)):
    if l in NUR: reime(l, g)
