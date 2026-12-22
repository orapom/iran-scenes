// The east doorway's winged man-bulls as solids for gate-sculpt.js, both eras: the bull's trunk and legs of
// gate-bull-body.js, and on the passage side the wing. Fix pass 1: the wing after cm-g05 and cm-lamassus: small
// coverts in rows wrap the shoulder from the breast's panel, lengthen down the flank, and the flight feathers sweep
// back, the upper ones rising in a fan that turns over at 6.1 m. The stone carries only the wing's body and its
// scalloped edge; the feathers are a lattice (kind 2) the shader carves. The head and crown are gate-manbull-head.js.
import {ell,box,tilt} from './gate-head-carving.js';
import {animal,hair,loss,breaks} from './gate-bull-body.js';
import {skin} from './gate-bull-surface.js';
import {manBullHeadPrims} from './gate-manbull-head.js';

// stations across the open wing, each a cubic on the flank from the shoulder's turn to the feather's free tip:
// [feather, x0,y0, x1,y1, x2,y2, x3,y3] (tips measured on cm-g05 against the jamb's 4.9 m)
const flight=[
  [0,-.77,2.17,-1.05,2.14,-1.4,2.1,-1.78,2.1],
  [5,-.77,2.55,-1.2,2.5,-1.8,2.35,-2.42,2.36],
  [10,-.77,2.92,-1.4,2.9,-2.4,2.65,-3.15,2.88],
  [14,-.80,3.22,-1.6,3.25,-2.9,3.05,-3.88,3.48],
  [17,-.85,3.42,-1.8,3.5,-3.2,3.45,-4.4,4.15],
  [20,-.92,3.6,-1.9,3.75,-3.3,3.85,-4.55,4.95],
  [23,-1.0,3.76,-2.0,3.98,-3.35,4.3,-4.22,5.66],
  [26,-1.1,3.9,-2.1,4.2,-3.15,4.7,-3.6,6.06],
  [28,-1.2,3.98,-2.15,4.35,-2.85,4.75,-3.0,5.7]
];
const NF=29, NT=24;
function path(i){
  const k=Math.max(1,flight.findIndex(v=>v[0]>=i)), a=flight[k-1], b=flight[k], f=(i-a[0])/(b[0]-a[0]);
  const v=a.map((x,j)=>x+f*(b[j]-x));
  return t=>[1,2].map(j=>(1-t)**3*v[j]+3*t*(1-t)**2*v[j+2]+3*t*t*(1-t)*v[j+4]+t**3*v[j+6]);
}
const relief=(poly,z0,z1,rr,k)=>({t:'poly',poly,z0,z1,rr,k,reg:0});
// the wing's body from feather i0 to i1, its tips rounded one by one
function blade(i0,i1,z0,z1,k){
  const out=[], lo=path(i0), hi=path(i1);
  for(let j=0;j<=6;j++) out.push(lo(j/6*.94));
  for(let i=i0;i<=i1;i++){
    const p=path(i),a=p(.93),b=p(1),l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l,(b[1]-a[1])/l];
    const q=path(Math.min(28,i+.5))(1), o=path(Math.max(0,i-.5))(1), w=Math.hypot(q[0]-o[0],q[1]-o[1])*.5*(i===0||i===28?2:1), n=[u[1],-u[0]];
    const side=((q[0]-o[0])*n[0]+(q[1]-o[1])*n[1])>0?1:-1;
    for(const [s,d] of [[-.96,-.09],[-.6,-.015],[0,.02],[.6,-.015],[.96,-.09]]) out.push([b[0]+n[0]*w*s*side+u[0]*d,b[1]+n[1]*w*s*side+u[1]*d]);
  }
  for(let j=6;j>=0;j--) out.push(hi(j/6*.94));
  return relief(out,z0,z1,.03,k);
}
function wing(P,surface){
  // around the shoulder's turn from the breast's panel (a .36 rad off the front), then along the flight's cubic
  const p=new Array(NT*NF*3);
  for(let i=0;i<NF;i++){
    const xy=path(i), pts=[], y0=xy(0)[1];
    for(let j=0;j<=8;j++){ const a=.36+(Math.PI/2-.36)*j/8; pts.push(surface(-.77,y0+.05*(1-j/8),0,Math.cos(a),Math.sin(a))); }
    for(let j=1;j<=26;j++){ const [x,y]=xy(j/26); pts.push(surface(x,y,.45,0,1)); }
    const D=[0]; for(let j=1;j<pts.length;j++) D.push(D[j-1]+Math.hypot(...pts[j].map((v,c)=>v-pts[j-1][c])));
    for(let j=0,k=0;j<NT;j++){ const d=D.at(-1)*j/(NT-1); while(k<D.length-2&&d>D[k+1]) k++; const f=(d-D[k])/(D[k+1]-D[k]);
      for(let c=0;c<3;c++) p[(i*NT+j)*3+c]=pts[k][c]+(pts[k+1][c]-pts[k][c])*f; }
  }
  P.push({t:'lat',kind:2,n:[NT,NF],p,k:0});
}
let MAN = null;
export function manBullIntact(){
  if(MAN) return MAN;
  const P=animal(true);
  P.push(ell([-1.0,3.35,.42],[.8,.8,.52],.2));
  P.push(blade(0,16,.25,1.0,.05), blade(13,28,.25,.72,.07), {...ell([-2.2,3.62,.42],[1.5,.5,.45],.2)});
  const surface=skin(P);
  hair(P,surface,true); wing(P,surface);
  P.push(...manBullHeadPrims());
  return MAN=P;
}
// Today: the faces broken away, the crown's rim chipped, pieces out of the wing, the flank below it broken through.
export function manBullLosses(which=0){
  const P=[], s=which?-1:1;
  P.push(loss(box([.93,4.88,.026*s],[.4,.34,.5],.1,.026,0,tilt(-.1*s)),.1,4.5),
    loss(ell([.72,4.36,-.06*s],[.15,.13,.22],.023),.04),
    loss(ell([.55,6.38,-s*.3],[.26,.17,.22],.028),.05,5),
    loss(ell([-1.75,3.45,1.08],[.3,.17,.2],.03),.09,5), loss(ell([-3.05,4.55,.86],[.1,.34,.17],.02),.05,6),
    loss(ell([-4.3,3.72,.92],[.3,.14,.26],.03),.05,5));
  if(which) P.push(loss(ell([-.75,3.95,.88],[.24,.3,.2],.03),.09,4), loss(box([-3.4,6.1,.7],[.6,.25,.4],.05,.02),.1,4));
  else P.push(loss(box([.1,2.02,-.62],[.3,.24,.4],.05,.03),.1,4));
  breaks(P,true,which);
  return P;
}
export function manBullBodyPrims(era='complete',which=0){
  return era==='today' ? [...manBullIntact(),...manBullLosses(which)] : [...manBullIntact()];
}
