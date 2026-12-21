import json, os, sys, wave, io, subprocess
from multiprocessing import Pool
OUT = sys.argv[1]
jobs = [j for j in json.load(open('jobs.json')) if not os.path.exists(f"{OUT}/{j['h']}.mp3")]
voice = None
def init():
    global voice
    from piper import PiperVoice, SynthesisConfig
    voice = (PiperVoice.load('voices/nl_NL-pim-medium.onnx'), SynthesisConfig(length_scale=1.05))
def run(j):
    v, cfg = voice
    buf = io.BytesIO()
    with wave.open(buf, 'wb') as w: v.synthesize_wav(j['say'], w, syn_config=cfg)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '-', '-af',
      'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,apad=pad_dur=0.08',
      '-ac', '1', '-ar', '22050', '-b:a', '24k', f"{OUT}/{j['h']}.mp3"], input=buf.getvalue(), check=True)
    return 1
if __name__ == '__main__':
    print(len(jobs), 'offen', flush=True)
    with Pool(int(sys.argv[2]) if len(sys.argv) > 2 else 4, initializer=init) as p:
        for i, _ in enumerate(p.imap_unordered(run, jobs, chunksize=8)):
            if i % 500 == 0: print(i, flush=True)
    print('fertig', flush=True)
