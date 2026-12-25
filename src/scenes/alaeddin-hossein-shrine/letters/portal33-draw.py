# post.py in.draw out.draw pen dot small: one even pen over the whole band (parts of the photo lie in shade and come out thinner), uprights drawn in one calm sweep
import sys;sys.path.insert(0,'src/lib/script/bake')
import numpy as np,draw
f,o,pen,dr,sm=sys.argv[1],sys.argv[2],*map(float,sys.argv[3:6]);W=draw.read(f)
for w in W:
    for s in w['strokes']:
        n=s['name']
        if draw.ISDOT(n): s['parts']=[[[q[0],q[1],dr] for q in p] for p in s['parts']];continue
        if draw.small(n): s['parts']=[[[q[0],q[1],q[2]*sm] for q in p] for p in s['parts']];continue
        if 'fix' in s['opt']: s['parts']=[[[q[0],q[1],q[2]*.82] for q in p] for p in s['parts']];continue
        A=np.concatenate([[q[2] for q in p] for p in s['parts']]);m=np.median(A)
        for k,p in enumerate(s['parts']):
            Q=draw.curve(p,4.);Q[:,2]=np.clip(pen*(Q[:,2]/m)**.6,pen*.42,pen*1.25)
            if 'lam' in s['opt'] and k==0:
                d=np.abs(np.gradient(Q[:,0]))/(np.abs(np.gradient(Q[:,1]))+1e-6);i=len(Q)
                b=np.where((d>.3)&(Q[:,1]>450))[0]
                if len(b): i=max(b[0]-6,12)
                i=min(i,len(Q));y=Q[:i,1];c=np.polyfit(y,Q[:i,0],3 if y[-1]-y[0]>400 else 2);t=np.polyval(c,y);u=np.clip((i-np.arange(i))/18,0,1) if i<len(Q) else 1
                Q[:i,0]=t*u+Q[:i,0]*(1-u)
                v=pen*1.0;Q[:i,2]=v*u+Q[:i,2]*(1-u)
                if i==len(Q): Q[-14:,2]*=np.linspace(1,.7,min(14,len(Q)))
            s['parts'][k]=draw.thin(Q,.8).tolist()
draw.write(W,o,open(sys.argv[6]).read().rstrip() if len(sys.argv)>6 else '')
