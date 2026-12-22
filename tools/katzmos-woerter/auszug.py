import gzip,json,sys
from collections import Counter
src,out=sys.argv[1:]
try:
    import orjson; L=orjson.loads
except ImportError: L=json.loads
want=[b'"lang_code": "%s"'%c for c in (b'de',b'en',b'nl')]+[b'"lang_code":"%s"'%c for c in (b'de',b'en',b'nl')]
c=Counter(); keys=Counter()
o=open(out,'w')
for line in gzip.open(src,'rb'):
    if not any(w in line for w in want): continue
    d=L(line)
    l=d.get('lang_code')
    if l not in('de','en','nl') or 'word' not in d: continue
    c[l,d.get('pos')]+=1
    for k in d: keys[l,k]+=1
    r={'w':d['word'],'l':l,'p':d.get('pos'),'s':[]}
    for s in d.get('senses',[]):
        r['s'].append({'g':s.get('glosses',[]),'t':s.get('tags',[])+s.get('raw_tags',[]),'i':s.get('sense_index'),'f':[f.get('word') for f in s.get('form_of',[])]})
    for k in('synonyms','hypernyms','hyponyms','coordinate_terms','antonyms'):
        if d.get(k): r[{'synonyms':'syn','hypernyms':'ober','hyponyms':'unter','coordinate_terms':'neben','antonyms':'gegen'}[k]]=[(x.get('word'),x.get('sense_index') or x.get('sense'),(x.get('tags')or[])+(x.get('raw_tags')or[])) for x in d[k]]
    ip=[x['ipa'] for x in d.get('sounds',[]) if x.get('ipa')]
    if ip: r['ipa']=ip[:3]
    if d.get('hyphenations'): r['h']=d['hyphenations'][0]
    elif d.get('hyphenation'): r['h']=d['hyphenation']
    tr=[(x['lang_code'],x.get('word'),x.get('sense_index') or x.get('sense')) for x in d.get('translations',[]) if x.get('lang_code') in('de','en','nl') and x.get('word')]
    if tr: r['tr']=tr
    o.write(json.dumps(r,ensure_ascii=False)+'\n')
print(c.most_common(40)); print([k for k in keys.most_common(70)])
