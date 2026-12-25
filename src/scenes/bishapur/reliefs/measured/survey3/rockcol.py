# prints tones of the rock round relief III to lay patches by hand after (../rock3.py, PATCHES). Its table is a small copy of the photos and is not kept in the repo.
# colour readings of the rock round relief III: one every 0.4 m (medians over 0.5 m, so no picture of the stone is in them): how light (from rfine.py, with light and shade taken out), red to green, blue to green (photos in even light)
import json,sys; from rock import *
EV=['d2','d3','d4','d32']; C=cams(EV,'cams3.json'); Z=np.load('rf2.npz'); H=Z['H']/D0; A=Z['A']; h,w=H.shape; P=M(torch.arange(h,device=DEV),torch.arange(w,device=DEV),.01,torch.from_numpy(H.astype(np.float32)).to(DEV)); R=[]
for n in EV:
    im=cv2.imread(f'big/{n}.jpg').astype(np.float32)/255; g,z=proj(C[n],P); ok=(g.abs()<.99).all(-1)&~hidden(C[n],P); a=F.grid_sample(torch.from_numpy(im).permute(2,0,1)[None].to(DEV),g[None],align_corners=False)[0].cpu().numpy()**2.2; a[:,~ok.cpu().numpy()]=np.nan; a[:,(a[1]<.012)|(a.max(0)>.9)]=np.nan; R.append(a)
S=40; out=[]
for j in range(0,h,S):
    row=[]
    for i in range(0,w,S):
        s=(slice(max(0,j-5),j+S+5),slice(max(0,i-5),i+S+5)); q=[(np.nanmedian(r[2][s]/r[1][s]),np.nanmedian(r[0][s]/r[1][s])) for r in R if np.isfinite(r[1][s]).mean()>.3]; row.append([round(float(np.median(A[s])),3),*[round(float(np.median([x[k] for x in q])),3) if q else None for k in (0,1)]])
    out.append(row)
json.dump(out,open(sys.argv[1],'w'),separators=(',',':')); a=np.array(out,dtype=float); print(a.shape,np.nanpercentile(a.reshape(-1,3),[5,50,95],axis=0))
