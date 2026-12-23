import sys,numpy as np,cv2,os,json
sys.path.insert(0,'src/lib/script/bake');sys.path.insert(0,'.work');import draw,pvec
src=open('.work/fil/route.py',encoding='utf-8').read()
A=src[:src.index("ink=np.load")];Bf=src[src.index("def route"):src.index("out=[]")]
exec(A.replace("sys.path.insert(0,'src/lib/script/bake')",""));exec("S=4\n"+Bf)
def main():
    global ink,C
    cells={};cur=None
    for l in open('.work/nm/notes.txt',encoding='utf-8'):
        l=l.strip()
        if not l:continue
        if l[0]=='@':n,f,_=l[1:].split();cur=cells[n]=dict(f=float(f),w=[]);continue
        if l[0]=='=':cur['w'].append((l[1:].strip(),[]));continue
        cur['w'][-1][1].append(l)
    for n,c in cells.items():
        I,_=pvec.ink(n);ink=I
        G=gaussian_filter(ink,3)[::S,::S];G2=gaussian_filter(ink,9)[::S,::S];C=1/(0.04+np.clip(G,0,1)**2*0.5+np.clip(G2,0,1)**3);globals()['C']=C
        W=[];z=1000/I.shape[0]
        for word,L in c['w']:
            T=[]
            for l in L:
                p=[q.strip() for q in l.split('|')];nm=p[0];o=set(p[2].split()) if len(p)>2 else set();parts=[[tuple(float(v)*(c['f'] if i<2 else 1) for i,v in enumerate(q.split(','))) for q in s.split()] for s in p[1].split('/')]
                if nm in('drop','v'):T.append(dict(name=nm,parts=[[[float(v) for v in q.split(',')] for q in s.split()] for s in mark(nm,parts[0][0]).split(' / ')],opt={'whole'}));continue
                if draw.ISDOT(nm):T.append(dict(name=nm,parts=[[[q[0],q[1],21] for q in s] for s in parts],opt=o));continue
                if 'area' in o:
                    from scipy.interpolate import splprep,splev
                    P=np.array([v[:2] for v in parts[0]]+[parts[0][0][:2]]).T;t,_u=splprep(P,s=40,per=1);x,y=splev(np.linspace(0,1,25)[:-1],t);T.append(dict(name=nm,parts=[[[a,b] for a,b in zip(x,y)]],opt=o));continue
                R=[]
                for s in parts:
                    if draw.small(nm):R.append([[*q[:2],17] for q in s]);continue
                    if 'st' in o:R.append([[*q[:2],27] for q in s]);continue
                    s=[s[0]]+[snap(q,9) for q in s[1:-1]]+[s[-1]];Q=[s[0]]
                    for a,b in zip(s,s[1:]):Q+=route(a,b)[1:]
                    Q=smooth(Q,4);Q=np.c_[Q,np.full(len(Q),30.)];Q=draw.thin(draw.curve(Q,4.),2.5);R.append([list(map(float,q[:2])) for q in Q])
                T.append(dict(name=nm,parts=R,opt=o))
            W.append(dict(ref='said',word=word,strokes=T))
        for w in W:
            for s in w['strokes']:s['word']=w['strokes']
        draw.fit([dict(ref='',word='',strokes=[s for w in W for s in w['strokes'] if not draw.ISDOT(s['name']) and 'area' not in s['opt'] and not draw.small(s['name']) and 'st' not in s['opt']])],I)
        for w in W:
            for s in w['strokes']:s['opt'].discard('st')
        for w in W:
            for s in w['strokes']:s['parts']=[[[v*z for v in q] for q in p] for p in s['parts']]
        draw.write(W,f'.work/nm/{n}.draw','# a name on the front\'s piers, drawn stroke by stroke after c2017-1 and c2018 laid over each other (letters/names-fuse.py): letter | x,y,breadth ... in thousandths of the cell\'s height')
        A2=I>.5;import PIL.Image as PI,PIL.ImageDraw as PD
        im=PI.new('L',(I.shape[1],I.shape[0]));
        for w in W:
            for s in w['strokes']:
                for p in draw.rings(draw.shape(s)):
                    t=PI.new('L',im.size);e=PD.Draw(t);e.polygon([(x/z,y/z) for x,y in p[0]],fill=255);[e.polygon([(x/z,y/z) for x,y in r],fill=0) for r in p[1:]];im.paste(255,(0,0),t)
        B=np.asarray(im)>0;from scipy.ndimage import distance_transform_edt as E;print(n,'ours by the photo %.3f, photo by ours %.3f'%((E(~A2)[B]<=16).mean(),(E(~B)[A2]<=16).mean()))
        a=cv2.resize(cv2.imread(f'.work/pi/{n}.png'),None,fx=.75,fy=.75,interpolation=cv2.INTER_AREA);b=cv2.cvtColor(cv2.resize(np.asarray(im),None,fx=.75,fy=.75,interpolation=cv2.INTER_AREA),cv2.COLOR_GRAY2BGR);cv2.imwrite(f'.work/nm/{n}.png',np.hstack([a,b]));cv2.imwrite(f'.work/nm/{n}-o.png',cv2.resize(np.asarray(im),(900,int(900*I.shape[0]/960)),interpolation=cv2.INTER_AREA))
main()
