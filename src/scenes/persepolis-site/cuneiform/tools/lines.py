"""lines.py photo.jpg drawing.draw NAME out.js metres_a_pixel "head": letters cut as lines (Kufic, Middle Persian), drawn by hand as the middle of each cut; every point is moved to the darkest place
within 7 pixels across its line (the shaded side of the groove) and 3 pixels on, to the groove's middle; ends keep their length."""
import sys,json,re,cv2,numpy as np
pic,drw,NAME,out,mpp,head=sys.argv[1:7]; g=cv2.GaussianBlur(cv2.imread(pic,0).astype(np.float32),(0,0),2.2); H,W=g.shape; words=[]
def snap(p):
    q=p.copy()
    for i in range(len(p)):
        a=p[max(0,i-1)]; b=p[min(len(p)-1,i+1)]; d=(b-a)/max(np.hypot(*(b-a)),1e-6); n=np.array([-d[1],d[0]]); best=(1e9,0)
        t=[p[i]+(p[j]-p[i])*f for j in (max(0,i-1),min(len(p)-1,i+1)) for f in (.12,.25,.4)]
        for o in range(-7,8):
            v=np.mean([g[int(np.clip(u[1]+n[1]*o,0,H-1)),int(np.clip(u[0]+n[0]*o,0,W-1))] for u in t])+abs(o)*1.2
            if v<best[0]: best=(v,o)
        q[i]=p[i]+n*best[1]*.8
    return q+[2.5,2.5]
for l in open(drw,encoding='utf-8'):
    l=l.strip()
    if l.startswith('='): words.append([l[1:].strip().split(' ',1)[1],[]]); continue
    if not l or l[0]=='#': continue
    for s in l.split('|')[1].split('/'):
        p=snap(np.array([[float(v) for v in q.split(',')] for q in s.split()])); words[-1][1].append([round(float(v)) for v in p.reshape(-1)])
P=np.array([v for w in words for c in w[1] for v in np.reshape(c,(-1,2)).tolist()]); x0,y0=P.min(0)-25; x1,y1=P.max(0)+25; u=1/float(mpp)
for w in words: w[1]=[[round(v-(x0 if i%2==0 else y0)) for i,v in enumerate(c)] for c in w[1]]
open(out,'w',encoding='utf-8').write('// '+head+'\n// Drawn by hand after the stone: tools/'+drw.split('/')[-1]+'; made by tools/lines.py; do not edit.\nexport const '+NAME+f' = {{ w: {(x1-x0)/u:.3f}, h: {(y1-y0)/u:.3f}, unit: {u:.0f}, words: [\n'+'\n'.join('  '+json.dumps(w,ensure_ascii=False,separators=(',',':'))+',' for w in words)+'\n] };\n')
print(len(words),'words',sum(len(w[1]) for w in words),'cuts',round((x1-x0)/u,3),round((y1-y0)/u,3))
