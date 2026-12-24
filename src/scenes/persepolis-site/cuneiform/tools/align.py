"""align.py <flat.png[,flat2.png]> <rules.json> <seq.json> <out.json>: which sign of the text stands where. Every sign's wedges are laid over the photo's cuts at every place and
three breadths; the best way through all lines in the text's own order is kept (the order is the edition's, the places are the stone's)."""
import cv2,json,sys,numpy as np
from cun import lex,polys
HH=100; TOP,SG=.17,.74     # the signs' share of a line's height
WS=(.86,.93,1.0,1.08,1.17,1.27)
def cuts(im):
    g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype(np.float32); m=(g>3).astype(np.float32); mean=cv2.GaussianBlur(g,(0,0),30); sd=np.sqrt(cv2.GaussianBlur((g-mean)**2,(0,0),40))+4
    d=np.abs(cv2.GaussianBlur(g,(0,0),1.6)-cv2.GaussianBlur(g,(0,0),14))/sd; return np.clip(cv2.GaussianBlur(d,(0,0),2.5),0,2.5)*cv2.erode(m,np.ones((25,25)))
def strip(F,ya,yb,x0,x1):   # ya, yb: (a,b) of y=a+b*x
    xs=np.arange(x0,x1,dtype=np.float32); t=(np.arange(HH,dtype=np.float32)[:,None]+.5)/HH; A=ya[0]+ya[1]*xs; B=yb[0]+yb[1]*xs
    return cv2.remap(F,np.repeat(xs[None],HH,0),(A[None]+(B-A)[None]*t).astype(np.float32),cv2.INTER_LINEAR)
def tmpl(W,w,s,pad=6):
    sy=HH*SG; sx=sy*s; n=int(w*sx)+2*pad; T=np.zeros((HH-20,n),np.uint8)
    for p in polys(W,sx,sy,pad,HH*TOP-10): cv2.fillPoly(T,[np.round(p*8).astype(np.int32)],255,shift=3)
    return cv2.GaussianBlur(T.astype(np.float32)/255,(0,0),2.5),pad
def learn(flats,rules,A,least=.4,lx=None):
    # what each sign looks like on this very stone: the mean of its surest places
    L=lx or lex(); Fs=[cuts(cv2.imread(f)) for f in flats]; M={}
    st=[[strip(F,rules[l],rules[l+1],0,F.shape[1]) for l in range(len(A))] for F in Fs]
    P={}
    for l,r in enumerate(A):
        for q,k,a,b,s,v in r:
            if v<least: continue
            for f in range(len(Fs)):
                w=int(round(L[k][0]*100)); x=st[f][l][:,max(0,a-10):b+10]
                if x.shape[1]<8 or (x>0).mean()<.5: continue
                x=cv2.resize(x,(w+20,HH)); P.setdefault(k,[]).append((x-x.mean())/(x.std()+.05))
    for k,p in P.items():
        m=np.median(p,axis=0) if len(p)>4 else np.mean(p,axis=0); M[k]=(m,len(p))
    return M
def run(flats,rules,S,x0,x1,verbose=True,guide=None,M=None,ends={},lx=None,WS=WS,gap=(0,46)):
    L=lx or lex(); Fs=[cuts(cv2.imread(f)) for f in flats]; wt=[1]*len(Fs); n=len(S); NL=len(rules)-1; ST=4; X=(x1-x0)//ST+1; names=sorted({s[0] for s in S}); lines=[]
    T={k:[(tmpl(L[k][1],L[k][0],s),s) for s in WS] for k in names if k in L}
    if M:
        for k in names:
            if k not in M or M[k][1]<2: continue
            t2=[]
            for (t,pad),s in T[k]:
                w=int(L[k][0]*HH*SG*s); m=cv2.resize(M[k][0],(w+2*int(round(10*w/(L[k][0]*100))),HH)); c=(m.shape[1]-(w+2*pad))//2; m=np.pad(m,((0,0),(12,12)),mode='edge'); c=(m.shape[1]-t.shape[1])//2; m=m[10:90,c:c+t.shape[1]]; tt=(t-t.mean())/t.std(); g=min(.75,.25+.1*M[k][1]); t2.append(((((1-g)*tt+g*m/(m.std()+1e-3)).astype(np.float32),pad),s))
            T[k]=t2
    for l in range(NL):
        sc={}; st=[strip(F,rules[l],rules[l+1],x0-10,x1+90) for F in Fs]
        for k in T:
            best=[]
            for (t,pad),s in T[k]:
                r=0; c=0
                for q in st:
                    ok=(q>0).mean(); m=cv2.matchTemplate(np.pad(q,((0,0),(0,60))),t,cv2.TM_CCOEFF_NORMED); v=m[8:13].max(0); 
                    if ok<.5: continue
                    r=r+v; c+=1
                r=r/max(c,1); w=t.shape[1]-2*pad; a=np.full(X,-9.,np.float32); idx=10+np.arange(X)*ST-pad; g=(idx>=0)&(idx<len(r)); a[g]=r[idx[g]]
                a[np.arange(X)*ST+w>x1-x0+10]=-9; best.append((a,w/ST,s))
            sc[k]=best
        lines.append(sc)
    NEG=-1e9; D=np.full((NL+1,n+1),NEG); D[0,0]=0; back={}
    avg=n/NL; g0,g1=[int(round(g/ST)) for g in gap]
    for l in range(NL):
        for i in range(n+1):
            if D[l,i]<=NEG/2: continue
            if guide is None and len(ends)<NL-1 and abs(i-l*avg)>24: continue
            # e[x]: best score with the pen at x having set signs i..j
            pen=np.full(X+1,NEG); pen[:(g1 if gap[1]>46 else int(24/ST))+1]=0; tr=[]
            for j in range(i,min(n,i+42)):
                k=S[j][0]; u=np.full(X+1,NEG); fx=np.zeros(X+1,np.int32); fs=np.zeros(X+1,np.int8)
                if k in sc_names(lines[l]):
                    for si,(a,w,s) in enumerate(lines[l][k]):
                        v=pen[:X]+(a[:X]*(.45 if k==':' else 1)-(.0))-(.5*abs(np.log(s/1.03))); wi=int(round(w)); e=np.arange(X)+wi; g=e<=X; ee=e[g]; vv=v[g]; bt=vv>u[ee]; u[ee[bt]]=vv[bt]; fx[ee[bt]]=np.arange(X)[g][bt]; fs[ee[bt]]=si
                else:
                    for x in range(X-15): 
                        if pen[x]-.1>u[x+15]: u[x+15]=pen[x]-.1; fx[x+15]=x
                # the gap after it: free from g0 to g1, dearer beyond
                p2=np.full(X+1,NEG); fr=np.zeros(X+1,np.int32)
                for g in range(g0,g1*2):
                    c=-.002*g*ST/4-(.02*(g-g1) if g>g1 else 0)+0; v=np.full(X+1,NEG); v[g:]=u[:X+1-g]+c; bt=v>p2; p2[bt]=v[bt]; fr[bt]=(np.arange(X+1)-g)[bt]
                tr.append((fx,fs,fr,u)); 
                # this line may end here
                rest=(X-np.arange(X+1)); end=u-.012*np.maximum(rest-6,0); xb=int(end.argmax()); val=D[l,i]+end[xb]
                if end[xb]>NEG/2 and val>D[l+1,j+1] and (l not in ends or j+1==ends[l]): D[l+1,j+1]=val; back[l+1,j+1]=(i,xb,list(tr))
                pen=p2
                if l in ends and j+1>=ends[l]: break
        if verbose: print(l,D[l+1].argmax(),round(D[l+1].max(),2),end=' | ',flush=True)
    out=[]; j=n; print('\ntotal',D[NL,n], 'mean per sign',D[NL,n]/n)
    for l in range(NL,0,-1):
        i,xb,tr=back[l,j]; row=[]; x=xb
        for q in range(j-1,i-1,-1):
            fx,fs,fr,u=tr[q-i]; a=fx[x]; s=WS[fs[x]]; k=S[q][0]; val=[z for z in lines[l-1].get(k,[]) if z[2]==s]; row.append([q,k,int(x0+a*ST),int(x0+x*ST),s,round(float(val[0][0][a]) if val else 0,2)])
            if q>i: x=tr[q-1-i][2][a]
        out.append(row[::-1]); j=i
    return out[::-1]
def sc_names(d): return d
