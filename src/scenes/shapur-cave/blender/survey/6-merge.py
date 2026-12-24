# measured distances + the volumes (moved to meet them where nothing was measured) -> one field; mesh for looking
import sys; from vol import *; import scipy.ndimage as nd
src,out,TAU,SM=sys.argv[1],sys.argv[2],float(sys.argv[3]),float(sys.argv[4]); z=np.load(src); NEW=len(sys.argv)>5
f=z['f'];c=float(z['cell']);num=z['num'];den=z['den']; lo=z['lo']; TR=max(.022,4*c)
k=den>.15; m=np.where(k,num/np.maximum(den,1e-6),0); near=k&(np.abs(m)<TR*.9)&(np.abs(f)<.16); e=np.where(near,m-f,0); w=near.astype(np.float32)*np.minimum(den,2)
if NEW:      # new volumes for what no photo measured
    b=base(.010); ax=[torch.tensor(lo[i]+c*np.arange(f.shape[i]),dtype=torch.float32) for i in range(3)]
    for i in range(0,f.shape[0],20): f[i:i+20]=b.sample(torch.stack(torch.meshgrid(ax[0][i:i+20],ax[1],ax[2],indexing='ij'),-1)).numpy()
    e=np.where(near&(np.abs(f)<.17),m-f,0); near=near&(np.abs(f)<.17); w=near.astype(np.float32)*np.minimum(den,2)
# coarse grid for the moving of what was not seen
s=int(round(.02/c)); pad=[(0,(-n)%s) for n in f.shape]; dn=lambda a:np.pad(a,pad).reshape(*[v for n in np.pad(a,pad).shape for v in (n//s,s)]).sum((1,3,5)); E=dn(e*w); W=dn(w); tot=np.zeros_like(E); have=np.zeros_like(E)
for r in (.04,.09,.18,.35):
    a=nd.gaussian_filter(E,r/.02); b=nd.gaussian_filter(W,r/.02); q=a/np.maximum(b,1e-9); h=np.clip(b/(b.max()*.004),0,1)*(1-have); tot+=q*h; have+=h
E2=nd.zoom(tot,s,order=1)[:f.shape[0],:f.shape[1],:f.shape[2]]; b2=f+E2
a=den/(den+TAU); a=nd.gaussian_filter(a,1.0)*k; g=a*np.where(k,m,0)+(1-a)*np.clip(b2,-TR,TR) if True else 0; g=np.where((np.abs(b2)>.16)&~k,b2,g)
if SM>0: g=nd.gaussian_filter(g,SM/c)
g=np.clip(g,-.05,.05).astype(np.float32); np.savez(out,f=g,cell=c,lo=lo,seen=nd.gaussian_filter(np.minimum(den,1),1).astype(np.float16))
print('moved where unseen up to',np.abs(E2[np.abs(f)<.02]).max())
