import json,sys,heapq,math
import numpy as np
from PIL import Image,ImageDraw,ImageFont
from skimage.morphology import skeletonize
F=ImageFont.truetype('f/thin.ttf',300)
SIZE=520; BX,BY=90,360  # baseline
CHARS='अ आ इ ई उ ऊ ऋ ॠ ऌ ए ऐ ओ औ ॐ ऽ क ख ग घ ङ च छ ज झ ञ ट ठ ड ढ ण त थ द ध न प फ ब भ म य र ल ळ व श ष स ह का कि की कु कू कृ के कै को कौ कं कः क् ० १ २ ३ ४ ५ ६ ७ ८ ९ क्ष ज्ञ त्र श्र'.split()
N8=[(-1,-1),(-1,0),(-1,1),(0,-1),(0,1),(1,-1),(1,0),(1,1)]
def graph(ch):
    im=Image.new('L',(SIZE,SIZE),0);d=ImageDraw.Draw(im)
    w=d.textlength(ch,font=F); d.text(((SIZE-w)/2,BY),ch,font=F,fill=255,anchor='ls')
    a=np.array(im)>110
    sk=skeletonize(a)
    P=set(map(tuple,np.argwhere(sk)))
    nb=lambda p:[(p[0]+i,p[1]+j) for i,j in N8 if (p[0]+i,p[1]+j) in P]
    # prune short spurs
    for _ in range(3):
        for e in [p for p in P if len(nb(p))==1]:
            path=[e];cur=e;prev=None
            while True:
                n=[q for q in nb(cur) if q not in path]
                if len(n)!=1 or len(path)>12: break
                cur=n[0]; path.append(cur)
            if len(path)<=9 and len(nb(path[-1]))>2:
                for q in path[:-1]: P.discard(q)
    J=[p for p in P if len(nb(p))>2]; E=[p for p in P if len(nb(p))==1]
    # cluster junctions
    cl=[]
    for p in J:
        for c in cl:
            if any(abs(p[0]-q[0])<=9 and abs(p[1]-q[1])<=9 for q in c): c.append(p);break
        else: cl.append([p])
    nodes=[]
    for c in cl:
        m=np.mean(c,0); nodes.append(min(c,key=lambda q:(q[0]-m[0])**2+(q[1]-m[1])**2))
    kinds=['J']*len(nodes); nodes+=E; kinds+=['E']*len(E)
    # edges: remove junction discs, components
    disc={p for p in P for n in nodes if abs(p[0]-n[0])<=5 and abs(p[1]-n[1])<=5}
    rest=P-disc; seen=set()
    for s in sorted(rest):
        if s in seen: continue
        comp=[s];seen.add(s);st=[s]
        while st:
            c=st.pop()
            for q in nb(c):
                if q in rest and q not in seen: seen.add(q);comp.append(q);st.append(q)
        if len(comp)<14: continue
        cs=set(comp); ends=[p for p in comp if sum(q in cs for q in nb(p))<=1]
        s0=ends[0] if ends else comp[0]
        # order along
        order=[s0];vis={s0};cur=s0
        while True:
            n=[q for q in nb(cur) if q in cs and q not in vis]
            if not n:break
            cur=min(n,key=lambda q:abs(q[0]-cur[0])+abs(q[1]-cur[1]));vis.add(cur);order.append(cur)
        k=max(1,min(3,len(order)//90)) if ends else 4
        for i in range(k): nodes.append(order[int(len(order)*(i+ (1 if ends else 0))/(k+(1 if ends else 0)))] );kinds.append('M')
    idx=sorted(range(len(nodes)),key=lambda i:(kinds[i]=='M',nodes[i][1]//40,nodes[i][0]))
    return P,[nodes[i] for i in idx],[kinds[i] for i in idx],nb
if __name__=='__main__':
    f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',17)
    per=12
    for k in range(0,len(CHARS),per):
        im=Image.new('RGB',(4*400,3*400),'white');d=ImageDraw.Draw(im)
        for i,ch in enumerate(CHARS[k:k+per]):
            P,nodes,kinds,nb=graph(ch); ox,oy=(i%4)*400-60,(i//4)*400-85
            for r,c in P:
                d.point((ox+c,oy+r),fill=(90,90,90));d.point((ox+c+1,oy+r),fill=(90,90,90))
            used=[]
            for n,(r,c) in enumerate(nodes):
                x,y=ox+c,oy+r; col={'J':(220,0,0),'E':(0,140,0),'M':(0,60,220)}[kinds[n]]
                d.ellipse((x-3,y-3,x+3,y+3),fill=col)
                best=None
                for dx,dy in((6,2),(6,-20),(-24,2),(-24,-20),(16,-9),(-34,-9)):
                    if all(abs(x+dx-u)+abs(y+dy-v)>22 for u,v in used): best=(dx,dy);break
                dx,dy=best or (6,2); used.append((x+dx,y+dy)); d.text((x+dx,y+dy),str(n),font=f,fill=col)
            d.rectangle(((i%4)*400,(i//4)*400,(i%4)*400+399,(i//4)*400+399),outline=(200,200,200))
        im.save(f'sk{k//per}.png')
    print(len(CHARS))
