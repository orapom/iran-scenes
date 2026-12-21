// The east doorway's winged man-bulls as solids for gate-sculpt.js, both eras: the bull's body of gate-bull-body.js,
// the breast in small feathers, and on the passage side the wing: long overlapping primaries sweeping up and back
// along the flank, shorter secondaries over them, courses of small coverts over the shoulder (photos from the
// passage and the east). The head and crown are gate-manbull-head.js.
import {ell,box,cap,tilt} from './gate-head-carving.js';
import {animal,hair,loss,breaks} from './gate-bull-body.js';
import {skin} from './gate-bull-surface.js';
import {manBullHeadPrims} from './gate-manbull-head.js';

const relief=(poly,z0,z1,rr,k=.009)=>({t:'poly',poly,z0,z1,rr,k,reg:0});

// Stations across the open wing. Each defines a cubic from the shoulder
// to a free tip. The upper vanes turn past vertical, folding back towards
// the crown. Depth recedes as the stone rises above the animal's back.
const flight=[
  [0,-.77,2.68,-1.31,2.46,-1.75,2.15,-2.44,2.12,1.069],
  [4,-.84,2.99,-1.67,2.74,-2.47,2.25,-3.18,2.48,1.086],
  [9,-.99,3.32,-2.01,3.24,-3.03,2.5,-3.976,3.067,1.066],
  [13,-1.115,3.57,-2.31,3.49,-3.601,2.947,-4.371,3.694,.994],
  [16,-1.201,3.759,-2.445,3.649,-3.934,3.256,-4.419,4.273,.877],
  [19,-1.296,3.916,-2.546,3.787,-4.015,3.691,-4.166,4.86,.8],
  [22,-1.354,4.035,-2.61,3.938,-3.933,4.115,-3.68,5.292,.753],
  [25,-1.416,4.158,-2.46,4.079,-3.693,4.631,-3.073,5.468,.709]
];
function path(i){
  const k=flight.findIndex(v=>v[0]>=i), a=flight[Math.max(k-1,0)], b=flight[k];
  const f=(i-a[0])/(b[0]-a[0]||1);
  const v=a.map((x,j)=>x+f*(b[j]-x));
  const xy=t=>[1,2].map(j=>(1-t)**3*v[j]+3*t*(1-t)**2*v[j+2]+3*t*t*(1-t)*v[j+4]+t**3*v[j+6]);
  return {xy,z:v[9]};
}

function feather(P,i,stop,raise){
  const {xy,z}=path(i), front=z+raise;
  const left=[],right=[],shaft=[];
  const n=stop===1?13:6;
  for(let j=0;j<=n;j++){
    const t=stop*(1-(1-j/n)**1.27),[x,y]=xy(t),[xx,yy]=xy(t+.001);
    const r=(.077+.036*t)*(.84+.16*Math.sin(Math.PI*j/n));
    const scale=r/Math.hypot(xx-x,yy-y), u=(xx-x)*scale, v=(yy-y)*scale;
    left.push([x-v,y+u]);right.unshift([x+v,y-u]);
    if(j===n) left.push([x+.66*u-.65*v,y+.66*v+.65*u],[x+1.05*u,y+1.05*v],[x+.66*u+.65*v,y+.66*v-.65*u]);
    shaft.push([x,y,front-.009]);
  }
  P.push(relief(left.concat(right),.345,front,.035));
  for(let j=1;j<=n;j++) P.push(cap(shaft[j-1],shaft[j],.023,j===n?.011:.023,.005));
}

function wing(P){
  // The stone retained at the root and between the feather blades.
  P.push(relief([[-.69,2.46],[-2.48,2.17],[-3.46,2.751],[-4.265,3.57],[-4.31,4.215],
    [-4.047,4.802],[-3.651,5.187],[-3.24,5.322],[-3.206,4.926],[-2.81,4.58],
    [-2.055,4.336],[-1.129,4.209],[-.65,3.791]],.28,.675,.069,.042));
  for(let i=0;i<=25;i++) feather(P,i,1,0);
  // Shorter, overlapping secondaries, their ends staggered across the shafts.
  for(let i=0;i<25;i++) feather(P,i+.51,.446+.123*Math.sin(i*.169),.048);

  // Maintain a bed of stone as the vanes turn the corner onto the
  // breast. The first scales start on the return and the last are cut
  // directly into the shoulder ends of the secondaries.
  P.push(ell([-1.249,3.078,.812],[.848,1.04,.337],.109),
    ell([-1.187,3.78,.728],[.782,.512,.267],.144));
  const side=skin(P.filter(p=>p.t!=='cap'||p.ra>.05));
  for(let j=0;j<15;j++){
    const y=2.155+j*.134;
    // Arc length along the round corner, then along the flat flank.
    function pt(t){
      const a=Math.min(t,Math.PI/2);
      const h=y+.063*Math.sin(2*a)-Math.max(0,t-1.42)*(.195+.091*Math.sin(j*.24));
      if(t<1.57) return side(-.773,h,0,Math.cos(a),Math.sin(a));
      return side(-.773-(t-Math.PI/2),h,0);
    }
    for(let k=0;k<17;k++){
      const t=.516+.149*k-.069*(j%2);
      const [x,h,z]=pt(t);
      if(h<2.076||h>4.094||h>3.55&&t<1.13||x< -1.87-.325*Math.sin(j*.174)) continue;
      // Round tips, broad roots buried in the preceding course.
      const point=(dt,dy,d)=>{
        const [x,y,z]=pt(t+dt),b=Math.min(t+dt,Math.PI/2);
        return [x-d*Math.cos(b),y+dy,z-d*Math.sin(b)];
      };
      P.push(cap(point(-.117,.047,.063),point(.074,-.015,.033),.084,.072,.007));
    }
  }
}
let MAN = null;
export function manBullIntact(){
  if(MAN) return MAN;
  const P=animal(true);
  P.push(box([-.8,3.8,0],[.8,.7,.74],.3,.2),
    ell([-1.03,3.4,.437],[.787,.78,.538],.237));
  const surface=skin(P), n0=P.length;
  hair(P,surface,true);
  wing(P);
  for(let i=n0;i<P.length;i++) P[i]={...P[i],q:1};   // fine carving: the sculpting worker keeps the weathering off it
  // the wing's box, meshed again at 3.6 cm in the near mesh (its edges on the 5 cm grid's seams at x -0.85, y 2.75:
  // 100 and 20 cells from its corner)
  P.push({t:'fine',c:[-2.65,3.89,.75],h:[1.8,1.86,.5],cell:.036});
  P.push(...manBullHeadPrims().map(p=>({...p,reg:0})));
  return MAN=P;
}
// Today: the faces broken away, the beard's front, the crown's rim, the wing's worn top, the flank and the forelegs.
export function manBullLosses(which=0){
  const P=[], s=which?-1:1;
  P.push(loss(box([.865,4.451,.026*s],[.422,.352,.556],.116,.026,0,tilt(-.097*s)),.091,5),
    loss(ell([.718,4.068,-.06*s],[.217,.18,.24],.023),.047),
    loss(ell([.558,5.933,-s*.29],[.286,.176,.205],.028)),
    loss(ell([-3.454,5.709,.724],[.727,.428,.42],.035),.118,4),
    loss(ell([-2.947,3.639,1.109],[.411,.174,.293],.029),.086),
    loss(ell([-4.239,3.535,1.01],[.28,.197,.284],.029)));
  breaks(P,true,which);
  return P;
}
export function manBullBodyPrims(era='complete',which=0){
  return era==='today' ? [...manBullIntact(),...manBullLosses(which)] : [...manBullIntact()];
}
