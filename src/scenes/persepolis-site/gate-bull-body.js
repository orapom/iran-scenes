// The colossi's bodies as solids for gate-sculpt.js, both eras: trunk, neck and legs as lofts through sections measured
// for fix pass 1 (PLAN.md "Fix pass 1"): the fronts from the excavation report's measured 1:100 elevation of the west
// doorway, the sides from photographs whose standpoints were solved. Two forelegs side by side under a chest 1.8 m
// wide, two hind legs striding along the passage face, the tail falling at the jamb's far end; no fifth leg (none on
// any photograph). The hide is smooth; its rows of locks are lattices (kind 1) the shader carves.
// Figure coordinates in metres: x forward, y up from the plinth's top, z across, +z the passage. The jamb begins at
// x = -1.6 and its passage face is z = .39. The west bulls' head is gate-bull-head.js.
import {box,cap,ell,cut,tilt,ridge} from './gate-head-carving.js';
import {skin} from './gate-bull-surface.js';
import {bullHeadPrims} from './gate-bull-head.js';

export const loft=(ax,st,o={})=>({t:'loft',ax,st,k:.05,rf:.8,...o});
// a section given by its front and back (or top and bottom) edges
const fb=(s,f,b,h,z=0)=>[s,(f+b)/2,z,Math.abs(f-b)/2,h];

// ------------------------------------------------------------------ the legs
// stations up the leg: [height, centre x, centre z, half length, half width]
const FORE=[[0,-.33,.37,.43,.315],[.12,-.34,.37,.42,.305],[.27,-.37,.37,.33,.25],[.37,-.395,.375,.25,.19],[.46,-.415,.375,.235,.185],
  [.6,-.435,.375,.205,.15],[.85,-.46,.375,.2,.15],[1.06,-.49,.38,.225,.168],[1.2,-.515,.385,.262,.2],[1.33,-.52,.385,.275,.21],
  [1.47,-.53,.39,.27,.205],[1.7,-.565,.4,.32,.245],[2.0,-.625,.42,.385,.295],[2.35,-.68,.44,.44,.35],[2.7,-.72,.46,.44,.36]];
const HIND1=[[0,-2.95,.5,.42,.29],[.12,-2.96,.5,.41,.285],[.27,-3,.5,.33,.24],[.37,-3.035,.5,.255,.19],[.47,-3.07,.5,.235,.175],
  [.65,-3.13,.5,.195,.145],[.9,-3.24,.5,.195,.15],[1.1,-3.35,.505,.225,.175],[1.28,-3.45,.51,.275,.205],[1.45,-3.51,.515,.275,.215],
  [1.7,-3.62,.52,.35,.27],[1.95,-3.76,.52,.44,.33],[2.25,-3.93,.5,.52,.38],[2.6,-4.1,.45,.55,.42]];
const HIND2=[[0,-5.2,.46,.42,.28],[.12,-5.21,.46,.41,.275],[.27,-5.25,.46,.32,.23],[.37,-5.28,.46,.25,.18],[.47,-5.3,.46,.23,.17],
  [.65,-5.33,.46,.19,.14],[.9,-5.35,.46,.19,.145],[1.1,-5.34,.46,.22,.17],[1.28,-5.3,.465,.27,.2],[1.45,-5.22,.47,.28,.21],
  [1.7,-5.08,.47,.34,.26],[1.95,-4.98,.46,.43,.31],[2.25,-4.92,.44,.52,.36],[2.6,-4.9,.4,.55,.4]];
// the lofts' heights read off a table at any height
const atY=(S,y,k)=>{let i=0;while(i<S.length-2&&y>S[i+1][0])i++;const a=S[i],b=S[i+1],t=(y-a[0])/(b[0]-a[0]);return a[k]+(b[k]-a[k])*t;};
function leg(P,S,s,hind){
  const st=S.map(v=>[v[0],v[1],v[2]*s,v[3],v[4]]);
  P.push(loft(1,st,{k:.1,rf:.86,re:.02}));
  const X=(y,f)=>atY(S,y,1)+f*atY(S,y,3), Z=(y,f)=>s*(atY(S,y,2)+f*atY(S,y,4));
  const line=(pts,k=.02,inc=false)=>ridge(P,pts.map(([y,fx,fz,r])=>[X(y,fx),y,Z(y,fz),r]),k,0,inc);
  if(!hind){
    // the knee: a square block of bone standing out in front, its lower edge sharp; the pisiform behind
    P.push(ell([X(1.27,.62),1.27,Z(1.27,0)],[.13,.17,.15],.06), ell([X(1.27,-.92),1.33,Z(1.27,.1)],[.1,.13,.1],.05));
    // the elbow under the chest and the long muscle from it down to the knee
    P.push(ell([X(2.05,-.95),2.09,Z(2.05,.55)],[.17,.2,.15],.07));
    line([[2,-.55,.86,.07],[1.72,-.55,.86,.06],[1.45,-.5,.86,.045]],.06);
  }else{
    // the hock's point behind, the tendon standing off the bone above it
    P.push(ell([X(1.36,-.95),1.42,Z(1.36,.1)],[.13,.16,.12],.06));
    line([[1.95,-.62,.8,.06],[1.65,-.72,.75,.05],[1.45,-.8,.6,.05]],.05);
  }
  // the tendons down the cannon, cut free by a groove on either face; dewclaws; the coronet's rim; the cleft hoof
  line([[1.12,-.35,.98,.024],[.85,-.3,1.02,.022],[.52,-.3,1,.022]],.012,true);
  line([[1.05,.35,1,.016],[.85,.36,1.02,.016],[.56,.4,1,.014]],.012,true);
  for(const q of [-.45,.45]) P.push(ell([X(.4,-.98),.4,Z(.4,q)],[.07,.085,.065],.02));
  for(let i=-2;i<2;i++){const a=i*.62,b=(i+1)*.62,q=(t)=>[X(.3,.86*Math.cos(t)),.31-.05*Math.cos(t),Z(.3,1.0*Math.sin(t))];
    P.push(cap(q(a),q(b),.026,.026,.02));}
  P.push(cut(cap([X(0,1.03),.0,Z(0,0)],[X(.25,1.05),.27,Z(.25,0)],.05,.018,.012)));
}

// ------------------------------------------------------------------ the trunk
// the forequarters, the neck's root and (the bulls) the neck and skull in one loft up y: front, back, half width
const FOREQ=[fb(1.93,-.1,-1.1,.6),fb(2.12,-.03,-1.3,.72),fb(2.4,.03,-1.55,.815),fb(2.8,.07,-1.72,.88),fb(3.18,.05,-1.8,.9),
  fb(3.5,.0,-1.78,.865)];
const BULLNECK=[...FOREQ,fb(3.8,-.02,-1.68,.8),fb(4.07,0,-1.55,.745),fb(4.35,.02,-1.4,.71),fb(4.62,.02,-1.22,.68),
  fb(4.9,.0,-1.0,.61),fb(5.12,-.06,-.8,.5),fb(5.32,-.18,-.58,.32)];
const MANNECK=[...FOREQ,fb(3.8,-.12,-1.6,.76),fb(4.05,-.22,-1.4,.62),fb(4.4,-.25,-1.1,.5)];
// the barrel along x: bottom, top, half width (from the axis: the passage flank stands .5 m off the jamb's face)
const bt=(x,b,t,h)=>[x,(b+t)/2,0,(t-b)/2,h];
const BARREL=[bt(-5.82,2.35,2.95,.44),bt(-5.7,2.12,3.14,.58),bt(-5.45,1.92,3.32,.7),bt(-5.05,1.84,3.46,.79),bt(-4.6,1.8,3.55,.84),
  bt(-4.1,1.84,3.58,.85),bt(-3.6,1.9,3.56,.86),bt(-3.1,1.7,3.55,.88),bt(-2.6,1.585,3.55,.93),bt(-2.1,1.56,3.6,.95),bt(-1.6,1.6,3.68,.93),bt(-1.1,1.75,3.6,.86)];
export function animal(man=false){
  const P=[loft(0,BARREL,{k:.12,rf:.97,re:.1}),loft(1,man?MANNECK:BULLNECK,{k:.16,rf:.78,re:.06})];
  // the brisket: the square fall of locks between the forelegs, ending at 1.85 m
  P.push(loft(1,[fb(1.85,.03,-.5,.36),fb(1.95,.09,-.6,.4),fb(2.4,.12,-.6,.41),fb(2.9,.135,-.6,.41),fb(3.36,.1,-.6,.39)],{k:.025,rf:.4,re:.04}));
  // the stone left standing behind the forelegs, from the jamb's end forward: they grow out of the block (fk-06, fk-08)
  P.push(box([-1.24,1.0,-.16],[.5,1.1,.545],.012,.03));
  // the shoulder's blade and its point, the thigh, the hollow before the stifle, the hip
  P.push(ell([-.62,2.55,.52],[.42,.58,.43],.18), ell([-1.12,2.95,.5],[.5,.62,.49],.2),
    ell([-.62,2.55,-.52],[.42,.58,.43],.18),
    ell([-4.35,2.45,.42],[.72,.8,.5],.2), ell([-4.95,3.05,.42],[.42,.36,.38],.16),
    cut(ell([-3.32,2.1,1.12],[.3,.55,.26],.12)));
  leg(P,FORE,1,false); leg(P,FORE,-1,false); leg(P,HIND1,1,true); leg(P,HIND2,1,true);
  // the tail: off the rump in a loop, falling clear of the thigh to a long tuft at the fetlock
  ridge(P,[[-5.3,3.34,.46,.13],[-5.7,3.24,.48,.12],[-5.92,2.94,.46,.115],[-5.98,2.4,.44,.11],[-5.98,1.7,.43,.105],[-5.97,1.35,.42,.105]],.06);
  P.push(loft(1,[[.42,-5.92,.43,.1,.1],[.55,-5.93,.43,.16,.14],[.95,-5.95,.43,.17,.15],[1.3,-5.97,.42,.12,.12]],{k:.03,rf:1,re:.05}));
  return P;
}

// ------------------------------------------------------------------ the carved locks as lattices
// a band of 'rows' rows along a path (x, y on the passage flank, or any (a, b) that 'on' puts on the hide), 7 cm apart
export const PITCH=.07;
export function band(path,rows,on,{pitch=PITCH,kind=1,mid=(rows-1)/2}={}){
  // resample the path evenly
  const D=[0]; for(let i=1;i<path.length;i++) D.push(D[i-1]+Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]));
  const n=Math.max(2,Math.round(D.at(-1)/pitch)+1), at=d=>{let i=0;while(i<D.length-2&&d>D[i+1])i++;const t=(d-D[i])/(D[i+1]-D[i]),a=path[i],b=path[i+1];return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];};
  // smooth the polyline's corners
  const q=Array.from({length:n},(_,i)=>at(D.at(-1)*i/(n-1))); for(let r=0;r<6;r++) for(let i=1;i<n-1;i++) q[i]=[(q[i-1][0]+2*q[i][0]+q[i+1][0])/4,(q[i-1][1]+2*q[i][1]+q[i+1][1])/4];
  const p=[];
  for(let j=0;j<rows;j++) for(let i=0;i<n;i++){
    const a=q[Math.max(0,i-1)],b=q[Math.min(n-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,o=(j-mid)*pitch;
    p.push(...on(q[i][0]-(b[1]-a[1])/l*o,q[i][1]+(b[0]-a[0])/l*o));
  }
  return {t:'lat',kind,n:[n,rows],p,k:0};
}
export function hair(P,surface,man){
  const side=(x,y)=>surface(x,y,.05,0,1);
  // the belly's four rows from the elbow back, turning up before the stifle; the haunch's behind the thigh
  P.push(band([[-1.24,1.95],[-1.8,1.96],[-2.4,2.03],[-2.85,2.17],[-3.2,2.4],[-3.46,2.78]],4,side));
  if(!man) P.push(band([[-5.6,2.52],[-5.3,2.17],[-4.95,1.96],[-4.55,1.86]],5,side));
  else {   // the man-bulls' haunch: two square panels of locks (cm-g05, fk-04)
    P.push(band([[-4.62,2.62],[-4.62,3.18]],6,side), band([[-3.72,2.62],[-3.72,3.2]],6,side));
  }
  // the carved outlines of the shoulder's blade and the haunch, a low roll
  for(const L of [[[-1.02,3.38],[-1.36,3.12],[-1.5,2.8],[-1.42,2.46],[-1.16,2.2]],[[-3.95,3.22],[-3.68,2.96],[-3.6,2.62],[-3.7,2.3]]])
    ridge(P,L.map(([x,y])=>{const q=side(x,y); return [q[0],q[1],q[2]-.012,.034];}),.035);
  // the tail's tuft
  P.push(band([[-5.92,.5],[-5.93,.8],[-5.96,1.25]],4,side));
  // two rows along the spine
  P.push(band([[-5.3,3.27],[-4.7,3.38],[-3.6,3.4],[-2.5,3.4],[-1.85,3.46]],2,side));
  // the breast: ten across (43% of the chest's width: fk-06, cm-allnations), from the collar to the brisket's end
  const pn=[]; for(let j=0;j<20;j++) for(let i=0;i<10;i++) pn.push(...surface(-.45,1.9+.0775*j,(i-4.5)*.0775,1,0));
  P.push({t:'lat',kind:1,n:[10,20],p:pn,k:0});
}
function mane(P,surface){
  const side=(x,y)=>surface(x,y,.02,0,1);
  // the mane: a border of two rows down the crest from the poll to the withers, one more pair ending it on the shoulder
  P.push(band([[-.6,5.12],[-.9,4.84],[-1.17,4.5],[-1.36,4.2],[-1.5,3.9],[-1.64,3.66]],2,side));
  P.push(band([[-1.0,3.52],[-1.18,3.34],[-1.32,3.14]],2,side), band([[-.78,3.6],[-.96,3.42],[-1.1,3.22]],2,side));
  // the hair round the cheek: a crescent of two rows of locks from the brow back and under the jaw
  const arc=[]; for(let i=0;i<=12;i++){const a=1.3+i*.235; arc.push([-.1+.44*Math.cos(a),4.46+.56*Math.sin(a)]);}
  P.push(band(arc,2,side));
}
function collar(P,surface){
  // a band of twelve-petalled flowers between two fillets round the neck's root (kind 4), rising toward the nape
  const n=27, p=[];
  for(let j=0;j<3;j++) for(let i=0;i<n;i++){
    const a=(i-13)*.15, y=3.55+.42*(1-Math.cos(Math.min(1.5,Math.abs(a))));
    p.push(...surface(-.75,y+(j-1)*.075,0,Math.cos(a),Math.sin(a)));
  }
  P.push({t:'lat',kind:4,n:[n,3],p,k:0});
}

// ------------------------------------------------------------------ what is lost today (photographs of all four)
export const loss=(p,rough=.076,rf=4)=>({...cut(p),rough,rf,reg:9,fac:1});   // fac: broken in flat facets
// the hooves' fronts broken off, the odd bite out of a leg
function legLosses(P,which){
  const s=which?-1:1;
  P.push(loss(box([.17,.2,.36],[.19,.2,.36],.05,.02,0,tilt(-.42)),.08,7), loss(box([.13,.16,-.4],[.18,.24,.34],.05,.02,0,tilt(-.3)),.08,7),
    loss(ell([.0,which?.5:.24,s*.62],[.24,.22,.14],.02),.06,6), loss(ell([-2.52,.12,.72],[.16,.17,.24],.02),.05,7));
}
// the west bulls' flank: great pieces gone from the shoulder and along the back, leaving the belly with its locks and
// the spine whole between; the broken stone lies deep and blocky, not as a rash over all
function flankLosses(which){
  const P=[];
  if(!which) P.push(loss(box([-1.3,3.02,1.02],[.3,.2,.22],.06,.03,0,tilt(.5)),.13,3.2), loss(ell([-.92,3.18,.98],[.17,.1,.24],.02),.05,5),
    loss(ell([-.98,3.44,.9],[.1,.085,.2],.02),.02,5), loss(box([-1.62,2.78,1.12],[.42,.22,.26],.08,.03,0,tilt(-.55)),.14,3),
    loss(box([-2.35,3.13,1.08],[.62,.2,.25],.08,.03,0,tilt(-.12)),.13,3.4), loss(box([-2.05,2.62,1.14],[.42,.2,.2],.06,.03,0,tilt(-.3)),.1,4),
    loss(box([-3.55,3.0,1.03],[.5,.27,.24],.07,.03,0,tilt(-.2)),.15,3), loss(box([-4.55,3.0,1.1],[.55,.2,.25],.08,.03,0,tilt(.1)),.14,3.2),
    loss(ell([-5.05,2.62,1.06],[.42,.24,.24],.03),.12,4));
  else P.push(loss(box([-1.45,2.9,1.06],[.44,.32,.24],.06,.03,0,tilt(.3)),.15,3), loss(box([-2.7,3.12,1.08],[.75,.17,.27],.08,.03,0,tilt(.06)),.13,3.2),
    loss(box([-2.2,2.66,1.13],[.5,.2,.2],.07,.03,0,tilt(.2)),.11,4), loss(ell([-3.75,3.1,1.02],[.42,.26,.26],.03),.12,3.4),
    loss(box([-4.95,2.86,1.05],[.5,.25,.25],.08,.03,0,tilt(-.25)),.14,3.2));
  return P;
}
// the man-bulls' flank under the wing: broken right through to the jamb's block from the belly to the haunch
export function manFlankLosses(which){
  const s=which?.12:0;
  return [loss(box([-2.7+s,2.02,1.16],[1.0,.5,.5],.06,.02,0,tilt(-.08)),.2,2.1), loss(box([-4.0+s,2.12,1.12],[.8,.58,.5],.06,.02,0,tilt(.14)),.21,2.1),
    loss(box([-1.95,1.86,1.05],[.42,.22,.3],.08,.03),.14,3.2), loss(ell([-3.15,2.55,1.1],[.4,.32,.28],.03),.15,3.2),
    loss(box([-4.95,2.2,1.12],[.35,.5,.3],.08,.03),.13,3), loss(ell([-3.35,1.25,.86],[.3,.3,.14],.03),.06,4)];
}
export function breaks(P,man,which){ legLosses(P,which); P.push(...(man?manFlankLosses(which):flankLosses(which))); }

// The intact bull, head included (both eras: today's losses are cut from it by bullLosses()). Built once: the rows of
// locks are laid on the hide by sampling it, which takes a moment.
let BULL = null;
export function bullIntact(){
  if(BULL) return BULL;
  const P=animal(false), surface=skin(P);
  hair(P,surface,false); mane(P,surface);
  collar(P,surface);
  P.push(...bullHeadPrims());
  return BULL=P;
}
// What the west bulls have lost today (fk-06, fk-08, fk-14, cm-g02: 'which' 0 the north one, 1 the south one): the
// whole face, horns and ears gone on a nearly upright plane through the front of the neck. The north one's crest still
// rises to a point at 5.2 m with the hair round the cheek standing; the south one is broken lower and blunter.
export function bullLosses(which=0){
  const P=[];
  P.push(loss(box([which?1.42:1.47,4.7,0],[1.5,1.24,1.8],.04,.03,0,tilt(which?.05:-.02)),.07,3.4));
  // the horns and ears beside the neck, the poll's lump
  for(const s of [-1,1]) P.push(loss(box([-.1,5.28,s*1.19],[.9,.85,.56],.05,.02,0),.05,4));
  if(which) P.push(loss(box([-.4,5.78,0],[1.3,.62,1.5],.05,.03,0,tilt(-.05)),.12,3), loss(box([.05,4.6,-.72],[.3,.6,.25],.05,.03),.12,3.4));
  else P.push(loss(box([-.4,5.88,-.1],[1.3,.62,1.5],.04,.02,0,tilt(-.1)),.05,4), loss(box([.0,4.4,-.62],[.24,.75,.3],.05,.03),.1,3.4), loss(ell([.05,4.15,.12],[.16,.3,.36],.03),.08,4));
  breaks(P,false,which);
  return P;
}
export function bullBodyPrims(era='complete',which=0){
  return era==='today' ? [...bullIntact(),...bullLosses(which)] : [...bullIntact()];
}
