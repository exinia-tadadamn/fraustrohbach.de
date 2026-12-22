#!/usr/bin/env python3
"""Spricht texte.jsonl mit einer Piper-Stimme (Hindi), prüft jede Aufnahme mit einer Sanskrit-Spracherkennung und packt die besten.
   python stimme.py texte.jsonl pfad/pratham.onnx pfad/asr ziel/audio [prozesse]
   Je Text entstehen mehrere Fassungen. Behalten wird die, bei der die Erkennung den Text am genauesten wiedergibt.
   pfad/asr: preprocessor.onnx, sushrota_sanskrit_ctc_int8.onnx, sanskrit_vocab.json (huggingface.co/gnumanth/sushrota-sanskrit-asr-onnx)
   Zwischenstand in <texte>.stand/, ein Abbruch kostet also nichts. bericht.json nennt je Text, was die Erkennung gehört hat."""
import sys, json, subprocess, hashlib, os, re
from multiprocessing import Pool
import numpy as np
V = PRE = ASR = VOC = OUT = None
# Kurze Texte klingen allein verwaschen. Nach einem Trägerwort mit Pause spricht die Stimme sie klar, das Trägerwort wird abgeschnitten.
TRAEGER = ('nəmˈʌsteː, ', 'ʃˈaːntɪ, ', 'nəmˈʌsteː, ʃˈaːntɪ, ')
TEMPO, STREU = (1.12, 1.0, 1.25, 1.4), ((.3, .3), (.5, .6), (.4, .8), (.65, .4), (.15, .15))
def init(model, asr, out):
    global V, PRE, ASR, VOC, OUT
    import onnxruntime as ort
    from piper import PiperVoice
    o = ort.SessionOptions(); o.intra_op_num_threads = 1; OUT = out
    V = PiperVoice.load(model); V.session = ort.InferenceSession(model, o)
    PRE = ort.InferenceSession(asr + '/preprocessor.onnx', o); ASR = ort.InferenceSession(asr + '/sushrota_sanskrit_ctc_int8.onnx', o)
    VOC = json.load(open(asr + '/sanskrit_vocab.json', encoding='utf-8'))
    if isinstance(VOC, dict): VOC = [VOC[str(i)] for i in range(len(VOC))]
def norm(s):
    """Gleich klingende Schreibungen gleich machen (Anusvāra, om, Avagraha)."""
    s = s.replace(' ', '').replace('ॐ', 'ओम्').replace('ऽ', '')
    for cl, n in (('कखगघ', 'ङ'), ('चछजझ', 'ञ'), ('टठडढ', 'ण'), ('तथदध', 'न'), ('पफबभ', 'म')): s = re.sub(n + '्(?=[' + cl + '])', 'ं', s)
    return re.sub('म्(?=[यरलवशषसह]|$)', 'ं', s)
def lev(a, b):
    p = list(range(len(b) + 1))
    for i, x in enumerate(a):
        q = [i + 1]
        for j, y in enumerate(b): q.append(min(p[j + 1] + 1, q[j] + 1, p[j] + (x != y)))
        p = q
    return p[-1]
def ctc(lp, ids):
    """Log-Wahrscheinlichkeit, dass genau diese Zeichenfolge zu hören ist."""
    z = [0]
    for i in ids: z += [i, 0]
    a = np.full(len(z), -np.inf); a[0] = lp[0, 0]
    if len(z) > 1: a[1] = lp[0, z[1]]
    for t in range(1, len(lp)):
        b = a.copy(); b[1:] = np.logaddexp(b[1:], a[:-1])
        for k in range(2, len(z)):
            if z[k] and z[k] != z[k - 2]: b[k] = np.logaddexp(b[k], a[k - 2])
        a = b + lp[t, z]
    return np.logaddexp(a[-1], a[-2]) if len(z) > 1 else a[-1]
def tok(s):
    s = '▁' + s.replace('ॐ', 'ओं').replace(' ', '▁'); out = []; i = 0
    while i < len(s):
        n = next((n for n in range(8, 0, -1) if s[i:i + n] in VOC), 0)
        if n: out.append(VOC.index(s[i:i + n]))
        i += n or 1
    return out
def hoeren(a, sr, d):
    import soxr
    w = soxr.resample(a, sr, 16000); w = np.concatenate([np.zeros(4800), w * .7, np.zeros(4800)]).astype('f4')
    f, l = PRE.run(None, {'audio_signal': w[None], 'length': np.array([len(w)], dtype=np.int64)}); L = ASR.run(None, {'audio_signal': f, 'length': l})[0][0].astype('f8')
    L -= np.logaddexp.reduce(L, axis=1, keepdims=True); out, pr = [], -1
    for i in L.argmax(-1):
        if i != pr and i: out.append(VOC[i])
        pr = i
    h = ''.join(out).replace('▁', ' ').strip(); r = norm(d); ids = tok(d)
    return h, lev(r, norm(h)) / max(1, len(r)), (ctc(L, ids) if len(L) > 2 * len(ids) else -999) / max(1, len(ids))
def letztes(a, sr, luecke):
    w = int(.01 * sr); on = np.array([np.abs(a[i:i + w]).max() for i in range(0, len(a) - w, w)]) > .02; i = len(on) - 1
    while i > 0 and not on[i]: i -= 1
    q = 0
    while i > 0 and q < luecke: q = 0 if on[i] else q + 1; i -= 1
    if q < luecke: return None
    return a[(i + q) * w:]
def sprechen(ipa, ls, ns, nw, traeger='', kurz=False):
    from piper import SynthesisConfig
    a = V.phoneme_ids_to_audio(V.phonemes_to_ids(list(traeger + ipa + '.')), SynthesisConfig(length_scale=ls, noise_scale=ns, noise_w_scale=nw))
    a = np.asarray(a[0] if isinstance(a, tuple) else a, dtype=np.float32).reshape(-1)
    a = a / (np.abs(a).max() or 1) * .85
    if traeger:
        a = letztes(a, V.config.sample_rate, 9 if kurz else 14)
        if a is None or len(a) < .08 * V.config.sample_rate: return None, V.config.sample_rate
        a = a / (np.abs(a).max() or 1) * .85
    on = np.where(np.abs(a) > .012)[0]; sr = V.config.sample_rate
    if len(on): a = a[max(0, on[0] - int(.03 * sr)):on[-1] + int(.09 * sr)]
    f = min(len(a) // 4, int(.02 * sr)); a[-f:] *= np.linspace(1, 0, f)
    return a, sr
def one(row):
    ziel = os.path.join(OUT, row['k'])
    if os.path.exists(ziel + '.json'): return json.load(open(ziel + '.json', encoding='utf-8'))
    kurz = len(row['ipa']) < 7; best = None; om = row['t'] == 'oṃ'
    for i in range(48 if kurz else 14):
        ipa = row['ipa'].replace('əɪ', 'ʌɪ').replace('əʊ', 'ʌʊ').replace('əˈɪ', 'ʌˈɪ') if i % 3 == 2 else row['ipa']
        a, sr = sprechen(ipa, (2.6 if om else TEMPO[i % 4] * (1.1 if kurz else 1)), *STREU[i % 5], TRAEGER[i // 2 % 3] if not om and ' ' not in row['ipa'] and (i % 4 or not kurz) and (kurz or i % 2) else '', kurz)
        if a is None: continue
        h, f, p = hoeren(a, sr, row['d'])
        if best is None or (f, -p) < best[0]: best = ((f, -p), h, a, i + 1)
        if f == 0 and (i >= 1 if not kurz else p > -1.5): break
    (f, p), h, a, n = best
    pcm = (a * 32767).astype('<i2').tobytes()
    mp3 = subprocess.run(['ffmpeg', '-v', 'error', '-f', 's16le', '-ar', str(sr), '-ac', '1', '-i', '-', '-map_metadata', '-1', '-write_xing', '0', '-id3v2_version', '0', '-b:a', '32k', '-f', 'mp3', '-'], input=pcm, stdout=subprocess.PIPE, check=True).stdout
    open(ziel + '.mp3', 'wb').write(mp3)
    r = {'k': row['k'], 't': row['t'], 'd': row['d'], 'gehört': h, 'fehler': round(f, 3), 'p': round(-p, 2), 'versuche': n, 's': round(len(a) / sr, 2)}
    json.dump(r, open(ziel + '.json', 'w', encoding='utf-8'), ensure_ascii=False); return r
if __name__ == '__main__':
    src, model, asr, out = sys.argv[1:5]; n = int(sys.argv[5]) if len(sys.argv) > 5 else 4
    rows = [json.loads(l) for l in open(src, encoding='utf-8')]; st = src + '.stand'; os.makedirs(st, exist_ok=True); R = []
    with Pool(n, init, (model, asr, st)) as p:
        for i, r in enumerate(p.imap(one, rows, 4)):
            R.append(r)
            if i % 200 == 199: print(i + 1, len(rows), 'fehlerfrei', sum(x['fehler'] == 0 for x in R), flush=True)
    if len(sys.argv) > 6: sys.exit()
    os.makedirs(out, exist_ok=True); [os.remove(os.path.join(out, f)) for f in os.listdir(out) if re.fullmatch(r'p-[0-9a-f]+\.bin|index\.json', f)]
    packs, clips, buf = [], {}, b''
    def flush():
        global buf
        if buf: name = 'p-' + hashlib.sha1(buf).hexdigest()[:10] + '.bin'; open(os.path.join(out, name), 'wb').write(buf); packs.append(name); buf = b''
    for r in R:
        m = open(os.path.join(st, r['k'] + '.mp3'), 'rb').read()
        if len(buf) + len(m) > 1_200_000: flush()
        clips[r['k']] = [len(packs), len(buf), len(m)]; buf += m
    flush()
    json.dump({'packs': packs, 'clips': clips}, open(os.path.join(out, 'index.json'), 'w'), separators=(',', ':'))
    json.dump(R, open(src + '.bericht.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print('fertig', len(clips), 'Clips', round(sum(r['s'] for r in R)), 's', len(packs), 'Pakete, fehlerfrei', sum(r['fehler'] == 0 for r in R))
