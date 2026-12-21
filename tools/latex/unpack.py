import json, re, sys, os, lz4.block
js, data, out = sys.argv[1:4]
s = open(js).read()
i = s.index('compressedData = {')
cd, _ = json.JSONDecoder().raw_decode(s, i+len('compressedData = '))
m = s.index('loadPackage({"files"'); 
dec = json.JSONDecoder(); meta, _ = dec.raw_decode(s, m + len('loadPackage('))
raw = open(data, 'rb').read()
CH = 2048
offs, sizes, succ = cd['offsets'], cd['sizes'], cd['successes']
total = meta['files'][-1]['end'] if 'files' in meta else None
total = max(f['end'] for f in meta['files'])
buf = bytearray()
for k in range(len(offs)):
    chunk = raw[offs[k]:offs[k]+sizes[k]]
    usize = min(CH, total - k*CH)
    if succ[k]: buf += lz4.block.decompress(chunk, uncompressed_size=usize)
    else: buf += chunk
assert len(buf) >= total, (len(buf), total)
for f in meta['files']:
    p = os.path.join(out, f['filename'].lstrip('/'))
    os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'wb').write(buf[f['start']:f['end']])
print(len(meta['files']), 'files', total>>20, 'MB')
