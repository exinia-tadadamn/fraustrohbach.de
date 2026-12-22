from skel import *
import heapq
out={};lines=[l.split() for l in open('strokes.txt') if l.strip()]
assert [l[0] for l in lines]==CHARS,[a for a,b in zip(CHARS,lines) if a!=b[0]]
def sp(P,nb,a,b):
    D={a:0};pr={};h=[(0,a)]
    while h:
        d,c=heapq.heappop(h)
        if c==b:break
        if d>D[c]:continue
        for q in nb(c):
            e=d+(1.414 if q[0]!=c[0] and q[1]!=c[1] else 1)
            if e<D.get(q,1e9):D[q]=e;pr[q]=c;heapq.heappush(h,(e,q))
    if b not in D: raise Exception('no path')
    r=[b]
    while r[-1]!=a:r.append(pr[r[-1]])
    return r[::-1]
def simp(p,eps=1.3):
    if len(p)<3:return p
    a,b=np.array(p[0],float),np.array(p[-1],float);q=np.array(p,float);n=b-a;L=np.hypot(*n)
    d=np.hypot(*(q-a).T) if L<1 else abs(n[0]*(q[:,1]-a[1])-n[1]*(q[:,0]-a[0]))/L
    i=int(d.argmax())
    return simp(p[:i+1],eps)[:-1]+simp(p[i:],eps) if d[i]>eps else [p[0],p[-1]]
cols=['#d11','#16c','#0a0','#e80','#a0c','#0aa','#840']
fn=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',15)
cw=200;W=10;im=Image.new('RGB',(W*cw,((len(lines)+W-1)//W)*cw),'white');dr=ImageDraw.Draw(im)
for i,(ch,*ss) in enumerate(lines):
    P,nodes,kinds,nb=graph(ch);cov=set();st=[]
    def res(t):
        if t[0]=='@':
            x,y=map(int,t[1:].split(','));x+=60;y+=85
            return min(P,key=lambda p:(p[0]-y)**2+(p[1]-x)**2)
        return nodes[int(t)]
    for s in ss:
        w=[res(t) for t in s.split('-')];path=[w[0]]
        for a,b in zip(w,w[1:]):
            try:path+=sp(P,nb,a,b)[1:]
            except Exception as e:print(ch,s,a,b,e)
        cov|={(r+a,c+b) for r,c in path for a in range(-7,8) for b in range(-7,8)}
        arr=np.array(path,float)
        if len(arr)<12: arr=arr.mean(0)[None]; st.append([round(arr[0][1]),round(arr[0][0])]);continue
        k=5;pad=np.vstack([arr[:1]]*k+[arr]+[arr[-1:]]*k);sm=np.array([pad[j:j+2*k+1].mean(0) for j in range(len(arr))]);sm[0]=arr[0];sm[-1]=arr[-1]
        q=simp([tuple(v) for v in sm]); st.append([round(v) for r,c in q for v in(c,r)])
    miss=[p for p in P if p not in cov]
    if miss: print(ch,'uncovered',len(miss),miss[:2])
    out[ch]=st
    ox,oy=(i%W)*cw,(i//W)*cw;f=cw/SIZE
    for n,s in enumerate(st):
        pts=[(ox+s[j]*f,oy+s[j+1]*f) for j in range(0,len(s),2)];c=cols[n%7]
        if len(pts)==1:x,y=pts[0];dr.ellipse((x-4,y-4,x+4,y+4),fill=c)
        else:
            dr.line(pts,fill=c,width=3);x,y=pts[0];dr.ellipse((x-4,y-4,x+4,y+4),outline=c)
            m=pts[len(pts)//2];
        dr.text((pts[0][0]+4,pts[0][1]-16),str(n+1),font=fn,fill=c)
im.save('built.png');json.dump(out,open('strokes.json','w'),ensure_ascii=False,separators=(',',':'));print(len(json.dumps(out)))
