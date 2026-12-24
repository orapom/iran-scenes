import os
# look.py <base | prefix (prefix-body.npz, prefix-head.npz)> out.jpg light(front|low|back) cam[:x,y,w,h] ...
import sys; from vol import *
class Two:
    def __init__(s,p):
        s.g=[]
        for nm in ('body','head'):
            z=np.load(f'{p}-{nm}.npz'); g=Grid(float(z['cell'])); g.lo=z['lo']; g.f=torch.from_numpy(z['f'].astype(np.float32)); g.n=np.array(g.f.shape); s.g.append(g)
        s.cell=s.g[0].cell
    def one(s,g,P):
        q=(P-torch.tensor(g.lo,dtype=torch.float32))/g.cell/torch.tensor(g.n-1,dtype=torch.float32)*2-1; sh=q.shape[:-1]; v=F.grid_sample(g.f[None,None],q.reshape(1,1,1,-1,3).flip(-1),align_corners=True,padding_mode='border').reshape(sh); return torch.where((q.abs()>1).any(-1),torch.tensor(.028),v)
    def sample(s,P,f=None): a=s.one(s.g[0],P); b=s.one(s.g[1],P); y=P[...,1]; w=((y-5.12)/.12).clamp(0,1); return torch.where(y>5.52,b,a*(1-w)+b*w)
    grad=Grid.grad; cast=Grid.cast
if __name__=='__main__':
    p=sys.argv[1]; g=base(.010) if p=='base' else Two(p); C=cams(1.0); c0=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','photo-cams.json')))['cams']['trail']
    y,q,ro=c0['yaw'],c0['pitch'],c0['roll']; f=np.array([-math.sin(y)*math.cos(q),math.sin(q),-math.cos(y)*math.cos(q)]); r=np.array([math.cos(y),0,-math.sin(y)]); u=np.cross(r,f); cr,sr=math.cos(ro),math.sin(ro); r,u=r*cr+u*sr,u*cr-r*sr; R=np.stack([r,-u,f]); C['trail']=Cam('trail',dict(R=R,t=-R@np.array(c0['o']),f=c0['f'],k=0,pp=[0,0]),(1920,1281)); PH['trail']='night-startrail'
    Lg=dict(front=[-.5,.75,.6],low=[.1,-.75,-.8],left=[.8,.5,.5],flat=[.25,.35,1])[sys.argv[3]]; rows=[]
    for a in sys.argv[4:]:
        n,*b=a.split(':'); c=C[n]; x,y,w,h=map(int,b[0].split(',')) if b else (0,0,c.W,c.H); st=h/1100; W,H=int(w/st),1100; r,d=g.cast(c,x,y,W,H,st); ok=~torch.isnan(r); P=torch.tensor(c.o,dtype=torch.float32)+d*torch.nan_to_num(r)[...,None]; N=torch.zeros_like(P); N[ok]=F.normalize(g.grad(P[ok],.005),dim=-1)
        L=F.normalize(torch.tensor(Lg),dim=0); s=(N@L).clamp(min=0)*.75+.22*(N[...,1]*.5+.5); im=(torch.where(ok,s,torch.tensor(.05)).numpy()*255).clip(0,255).astype(np.uint8); ph=cv2.imread(f'refs/{PH[n]}.jpg')[y:y+h,x:x+w]; rows+=[cv2.resize(ph,(W,H),interpolation=cv2.INTER_AREA),cv2.cvtColor(im,cv2.COLOR_GRAY2BGR)]
    o=np.concatenate(rows,1); cv2.imwrite(sys.argv[2],o,[1,90]); print(o.shape)
