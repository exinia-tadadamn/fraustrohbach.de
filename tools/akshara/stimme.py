#!/usr/bin/env python3
"""Spricht texte.jsonl mit einer Piper-Stimme (Hindi) und packt die Clips in Pakete.
   python stimme.py texte.jsonl pfad/pratham.onnx ziel/audio [prozesse]"""
import sys, json, subprocess, hashlib, os
from multiprocessing import Pool
import numpy as np
V = None
def init(model):
    global V
    import onnxruntime as ort
    from piper import PiperVoice
    V = PiperVoice.load(model)
def one(row):
    from piper import SynthesisConfig
    ids = V.phonemes_to_ids(list(row['ipa'] + '.'))
    short = len(row['ipa']) < 7; om = row['t'] == 'oṃ'
    cfg = SynthesisConfig(length_scale=2.6 if om else 1.35 if short else 1.22, noise_scale=0.4, noise_w_scale=0.5)
    a = V.phoneme_ids_to_audio(ids, cfg)
    a = a[0] if isinstance(a, tuple) else a
    a = np.asarray(a, dtype=np.float32).reshape(-1)
    pk = np.abs(a).max() or 1; a = a / pk * 0.85
    on = np.where(np.abs(a) > 0.012)[0]; sr = V.config.sample_rate
    if len(on): a = a[max(0, on[0] - int(.03 * sr)):on[-1] + int(.09 * sr)]
    f = min(len(a) // 4, int(.02 * sr)); a[-f:] *= np.linspace(1, 0, f)
    pcm = (a * 32767).astype('<i2').tobytes()
    mp3 = subprocess.run(['ffmpeg', '-v', 'error', '-f', 's16le', '-ar', str(sr), '-ac', '1', '-i', '-', '-map_metadata', '-1', '-write_xing', '0', '-id3v2_version', '0', '-b:a', '32k', '-f', 'mp3', '-'], input=pcm, stdout=subprocess.PIPE, check=True).stdout
    return row['k'], mp3, len(a) / sr
if __name__ == '__main__':
    src, model, out = sys.argv[1:4]; n = int(sys.argv[4]) if len(sys.argv) > 4 else 4
    rows = [json.loads(l) for l in open(src, encoding='utf-8')]
    os.makedirs(out, exist_ok=True); [os.remove(os.path.join(out, f)) for f in os.listdir(out)]
    packs, clips, buf, sec = [], {}, b'', 0
    def flush():
        global buf
        if buf: name = 'p-' + hashlib.sha1(buf).hexdigest()[:10] + '.bin'; open(os.path.join(out, name), 'wb').write(buf); packs.append(name); buf = b''
    with Pool(n, init, (model,)) as p:
        for i, (k, m, d) in enumerate(p.imap(one, rows, 8)):
            if len(buf) + len(m) > 1_200_000: flush()
            clips[k] = [len(packs), len(buf), len(m)]; buf += m; sec += d
            if i % 500 == 0: print(i, len(rows), round(sec), flush=True)
    flush()
    json.dump({'packs': packs, 'clips': clips}, open(os.path.join(out, 'index.json'), 'w'), separators=(',', ':'))
    print('fertig', len(clips), 'Clips', round(sec), 's', len(packs), 'Pakete')
