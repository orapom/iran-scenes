import sys,cv2,numpy as np,time,os
from PIL import Image,ImageDraw
sys.path.insert(0,'src/lib/script/bake');sys.path.insert(0,'.work');import draw,pvec
from scipy.ndimage import binary_dilation,label
def trace(name,say,top=([0,5000,10000,24865],[24,34,56,66]),bot=([0,24865],[968,968]),box=None,head=''):
    t0=time.time();I=np.load(f'.work/pi/{name}.npy').copy();H,W=I.shape;y=np.arange(H)[:,None];I[(y<np.interp(np.arange(W),*top)[None])|(y>np.interp(np.arange(W),*bot)[None])]=0
    if box is not None:I[:, :box[0]]=0;I[:, box[1]:]=0
    S=[];D=[];c=2000
    # whole pieces of the band at a time, cut where they overlap: a stroke belongs to the piece its middle lies in
    for x0 in range(0,W,c):
        a,b=max(0,x0-420),min(W,x0+c+420);J=I[:,a:b].copy();s,d=pvec.vec(J,None)
        for l,q in s:
            mid=(q[:,0].min()+q[:,0].max())/2+a
            if x0<=mid<x0+c:q=q.copy();q[:,0]+=a;S.append((l,q))
        D+=[(x+a,y,r) for x,y,r in d if x0<=x+a<x0+c]
    st=[dict(name='stroke',parts=[[list(map(float,v)) for v in q]],opt=set()) for l,q in S]
    W1=[dict(ref='said',word=say,strokes=st)];
    for s in st:s['word']=st
    out=[]
    for k in range(0,W,2500):      # the fit reads the photo's breadth
        part=[s for s in st if k<=np.mean([v[0] for v in s['parts'][0]])<k+2500];draw.fit([dict(ref='',word='',strokes=part)],I)
    for s in st:s['parts']=[[[a,b,min(c,38)] for a,b,c in p] for p in s['parts'] if len(p[0])>2] or [[[q[0],q[1],26] for q in p] for p in s['parts']]
    for x,y,r in D:st.append(dict(name='dot',parts=[[[x,y,max(17,min(23,r))]]],opt=set()) if r>=16 else dict(name='drop',parts=[[[x+9,y-12,4],[x+3,y-5,11],[x-2,y+3,19],[x-3,y+7,17]]],opt={'whole'}))
    print(name,len(S),'strokes',len(D),'dots',round(time.time()-t0),'s')
    # raster of ours, then the pale small signs of a second colour that are left on the photo
    k=.5;im=Image.new('L',(int(W*k),int(H*k)));
    for s in st:
        for p in draw.rings(draw.shape({**s,'word':[]})):
            b=[int(v) for v in (min(x for x,_ in p[0])*k-2,min(y for _,y in p[0])*k-2,max(x for x,_ in p[0])*k+3,max(y for _,y in p[0])*k+3)];t=Image.new('L',(b[2]-b[0],b[3]-b[1]));e=ImageDraw.Draw(t);sh=lambda r:[(x*k-b[0],y*k-b[1]) for x,y in r];e.polygon(sh(p[0]),fill=255);[e.polygon(sh(r),fill=0) for r in p[1:]];im.paste(255,(b[0],b[1]),t)
    R=np.asarray(im)>128;J=cv2.resize(I,(R.shape[1],R.shape[0]),interpolation=cv2.INTER_AREA);left=(J>.3)&~binary_dilation(R,iterations=5);L,n=label(left);dim=[]
    from scipy.ndimage import find_objects
    for i,o in enumerate(find_objects(L),1):
        m=L[o]==i;A=m.sum()
        if not 60<A<2200:continue
        y,x=np.nonzero(m);x=x+o[1].start;y=y+o[0].start;cx,cy=x.mean(),y.mean();C=np.cov(np.c_[x,y].T)+np.eye(2)*.1;w,v=np.linalg.eigh(C);lg,sm=2*np.sqrt(w[1]),2*np.sqrt(w[0]);d=v[:,1]
        if sm>13:continue
        lg=max(lg,4);p=[((cx+d[0]*q*lg*.85)/k,(cy+d[1]*q*lg*.85)/k,max(9,min(26,sm*2/k*z))) for q,z in((-1,.5),(-.3,1),(.4,.95),(1,.55))];dim.append(dict(name='fill',parts=[[list(map(float,q)) for q in p]],opt={'pen=dim'}))
    st+=dim;f=f'src/scenes/alaeddin-hossein-shrine/letters/{name}.draw';draw.write(W1,f,head);A=J[13:487]>.5;B=R[13:487]
    from scipy.ndimage import distance_transform_edt as E
    print('ink near ours %.3f, ours near ink %.3f; dim'%((E(~B)[A]<=5).mean(),(E(~A)[B]<=5).mean()),len(dim),os.path.getsize(f));np.save(f'.work/pi/{name}-r.npy',R)
    n5=5;w5=R.shape[1]//n5;P=[]
    for q in range(n5):P+=[(np.clip(J[:,q*w5:(q+1)*w5],0,1)*255).astype(np.uint8),(R[:,q*w5:(q+1)*w5]*255).astype(np.uint8)]
    cv2.imwrite(f'.work/pi/{name}-cmp.png',cv2.resize(np.vstack(P),None,fx=.74,fy=.74,interpolation=cv2.INTER_AREA))
if __name__=='__main__':
    trace('insan','…',head="# Sura 76 from the middle of verse 11 to its end, and the closing words, on the east face, after c2017-4 at 8320 px (NOTES.md): the pen led along the middle of the photo's ink by letters/band-trace.py, so the strokes bear no letters' names; pen=dim: the pale filling signs. Units: thousandths of the height")
