// The beasts' units on the Apadana's columns as built (the complete state), as solids for the gate's sculpting worker
// (gate-sculpt.js): two foreparts back to back, kneeling, the heads out along ±x, the saddle between their necks
// carrying a main beam across (along z). Frame: the centre of the unit's foot (the top of the volute block or of the
// shaft), metres, y up. The highest point 2.10 m over the foot, the saddle about a metre under it (the report's table
// and text), length 3.5 m over the knees.
// Fix pass 1: made as the gate's colossi are: lofts through sections drawn from the bull capital lying whole on the
// site and the one in the museum (looked at only), the locks and feathers as lattices the shader carves.
//  - bullUnit: the double bulls (the hall, the north and west porticoes): the breast in a square panel of locks under a
//    collar of flowers, the forelegs folded under with the hooves turned back, a deep arched neck with a mane, the head
//    carried low with the muzzle drawn in, heavy brow, ears and short horns set into the poll.
//  - griffinUnit: the horned lion-griffins of the east portico (the report: "leonine monsters with horns"): the lion's
//    mask with an open, snarling mouth, round-ended ears, a maned neck, ram-like horns curling back, paws in front.
import {ell,box,cap,cut,ridge,eye} from './gate-head-carving.js';
import {skin} from './gate-bull-surface.js';

export const UNIT_BOUNDS = [-1.95, -0.02, -0.75, 1.95, 2.2, 0.75];
// the saddle's top over the unit's foot: where the main beam sits (apadana-hall.js)
export const SADDLE = 1.04;

const loft=(ax,st,o={})=>({t:'loft',ax,st,k:.04,rf:.8,...o});
// one forepart looking along +x; the other is its mirror (flipX)
export const fb=(s,f,b,h)=>[s,(f+b)/2,0,(f-b)/2,h];
export function flipX(P){ return P.map(p=>{ const q={...p}, f=v=>[-v[0],v[1],v[2]];
  for(const k of p.t==='lat'?[]:['a','b','c','n']) if(q[k]) q[k]=f(q[k]);
  if(q.t==='loft') q.st = q.ax ? q.st.map(v=>[v[0],-v[1],v[2],v[3],v[4]]) : q.st.map(v=>[-v[0],...v.slice(1)]).reverse();
  if(q.t==='lat') q.p=q.p.map((v,i)=>i%3===0?-v:v);
  if(q.m){const m=q.m; q.m=[m[0],-m[1],-m[2],-m[3],m[4],m[5],-m[6],m[7],m[8]];}
  return q; }); }

// the trunk, the breast, the folded legs (the same for both beasts), and the neck by its stations
export function forepart(P,neck,lion){
  const bt=(x,b,t,h)=>[x,(b+t)/2,0,(t-b)/2,h];
  P.push(loft(0,[bt(-.05,.02,.98,.56),bt(.4,.02,1.02,.57),bt(.75,.05,1.16,.575),bt(1.05,.12,1.2,.53),bt(1.24,.26,1.08,.42)],{k:.08,rf:.62,re:.06}));
  P.push(loft(1,neck,{k:.1,rf:.8,re:.04}));
  P.push(ell([.86,.72,.4],[.33,.4,.19],.07),ell([.86,.72,-.4],[.33,.4,.19],.07));                // the shoulders
  for(const s of [-1,1]){
    const S=pts=>pts.map(([x,y,z,r])=>[x,y,z*s,r]);
    // the foreleg folded: the forearm out to the knee at the unit's end, the cannon doubled back under it
    P.push(loft(0,[[.8,.44,.34*s,.2,.15],[1.15,.36,.33*s,.165,.135],[1.45,.3,.32*s,.13,.115],[1.62,.27,.32*s,.115,.11],[1.72,.25,.32*s,.09,.09]],{k:.05,rf:.8,re:.05}));
    if(lion){
      // the lion's foot laid forward, four toes with their claws
      P.push(loft(0,[[1.3,.1,.32*s,.1,.12],[1.6,.1,.32*s,.1,.135],[1.78,.085,.32*s,.085,.14]],{k:.03,rf:.8,re:.05}));
      for(let i=0;i<4;i++) P.push(ell([1.8,.08,s*(.32+(i-1.5)*.068)],[.085,.07,.034],.01),cap([1.86,.07,s*(.32+(i-1.5)*.068)],[1.9,.03,s*(.32+(i-1.5)*.068)],.016,.006,.004));
      P.push(cut(cap([1.0,.215,s*.46],[1.6,.2,s*.46],.018,.014,.008)));
    }else{
      P.push(loft(0,[[1.0,.1,.32*s,.085,.09],[1.3,.105,.32*s,.075,.08],[1.55,.13,.32*s,.085,.09]],{k:.02,rf:.85,re:.03}));
      P.push(loft(0,[[.72,.1,.32*s,.115,.12],[.86,.1,.32*s,.12,.125],[.98,.1,.32*s,.085,.09]],{k:.02,rf:.6,re:.02}));   // the hoof turned back
      P.push(cut(cap([1.02,.2,s*.46],[1.5,.215,s*.46],.02,.014,.008)));
      ridge(P,S([[.82,.6,.5,.045],[1.15,.46,.47,.035],[1.5,.33,.43,.025]]),.03);
    }
  }
}
// the locks' panel on the breast, the collar, the mane down the neck's sides
export function dress(P,neckY,maneRows){
  const on=skin(P), pn=[];
  for(let j=0;j<11;j++) for(let i=0;i<9;i++) pn.push(...on(.6,.34+.068*j,(i-4)*.068,1,0));
  P.push({t:'lat',kind:1,n:[9,11],p:pn,k:0});
  const co=[]; for(let j=0;j<3;j++) for(let i=0;i<13;i++){ const a=(i-6)*.24; co.push(...on(.62,neckY+.12*(1-Math.cos(a))+(j-1)*.075,0,Math.cos(a),Math.sin(a))); }
  P.push({t:'lat',kind:4,n:[13,3],p:co,k:0});
  for(const s of [-1,1]){ const q=[]; const [y0,n]=maneRows;
    for(let j=0;j<4;j++) for(let i=0;i<n;i++){ const y=y0+i*.066, x=.53+.11*j*(1-.2*i/n)+.25*(i/n); q.push(...on(x,y,0,0,s)); }
    P.push({t:'lat',kind:1,n:[n,4],p:q,k:0}); }
}

let BULL2=null; const GRIF2={};
export const block=()=>[loft(0,[[-.75,.17,0,.17,.56],[.75,.17,0,.17,.56]],{k:.05,rf:.12,re:.02}), box([0,.62,0],[.44,.42,.56],.03,.04)];
export function bullUnit(){
  if(BULL2) return BULL2;
  const H=[], neck=[fb(.95,1.2,.44,.45),fb(1.15,1.17,.45,.41),fb(1.35,1.12,.5,.35),fb(1.55,1.12,.58,.31),fb(1.75,1.16,.68,.28),fb(1.92,1.12,.8,.2)];
  forepart(H,neck,false); dress(H,1.13,[1.3,8]);
  // the head: poll 2.0 m, the face falling forward to the muzzle at 1.2 m, planes with edges
  H.push(loft(1,[fb(1.14,1.6,1.36,.1),fb(1.2,1.64,1.32,.13),fb(1.3,1.635,1.26,.135),fb(1.42,1.58,1.14,.13),fb(1.55,1.52,1.06,.175),fb(1.68,1.46,1.0,.215),fb(1.8,1.4,.95,.225),fb(1.92,1.3,.92,.18),fb(1.99,1.18,.95,.1)],{k:.03,rf:.36,re:.02}));
  H.push(box([1.24,1.42,0],[.16,.1,.17],.05,.05));                                                 // the jaw
  for(const s of [-1,1]){
    const S=pts=>pts.map(([x,y,z,r])=>[x,y,z*s,r]);
    ridge(H,S([[1.5,1.71,.08,.022],[1.47,1.765,.15,.034],[1.38,1.785,.205,.036],[1.26,1.75,.225,.022]]),.014);   // the brow
    ridge(H,S([[1.45,1.83,.12,.01],[1.36,1.85,.18,.013],[1.25,1.82,.205,.008]]),.005);
    H.push(cut(ell([1.42,1.68,s*.215],[.075,.05,.05],.018)));
    eye(H,s,1.37,1.68,.18,1.0,.062);
    ridge(H,S([[1.25,1.6,.205,.02],[1.4,1.56,.17,.022],[1.5,1.46,.135,.016]]),.03);                       // the cheekbone
    H.push(ell([1.6,1.25,s*.1],[.045,.045,.045],.014),cut(ell([1.645,1.245,s*.095],[.028,.02,.022],.006)));   // the nostril
    ridge(H,S([[1.65,1.185,0,.006],[1.62,1.18,.09,.007],[1.5,1.19,.13,.007],[1.38,1.23,.14,.005]]),.004,0,true);
    ridge(H,S([[1.12,1.8,.2,.045],[1.09,1.8,.31,.058],[1.05,1.82,.42,.05],[1.02,1.84,.49,.034]]),.014);     // the ear
    ridge(H,S([[1.14,1.81,.28,.022],[1.11,1.82,.36,.028],[1.08,1.85,.43,.012]]),.008,0,true);
    ridge(H,S([[1.13,1.9,.13,.065],[1.14,1.94,.23,.06],[1.19,1.97,.31,.052],[1.27,2.0,.35,.044],[1.35,2.06,.355,.034]]),.014);   // the horn
  }
  const fp=[]; for(let j=0;j<6;j++) for(let i=0;i<4;i++) fp.push(1.475-.105*(j/5)-.12*(j/5)**2,1.7+j*.052,(i-1.5)*.052);   // the forehead's locks
  H.push({t:'lat',kind:1,n:[4,6],p:fp,k:0});
  return BULL2=[...block(),...H,...flipX(H)];
}
// horns: false gives a plain lion (the great hall on the plain: south-great-hall.js)
export function griffinUnit(horns=true){
  if(GRIF2[horns]) return GRIF2[horns];
  const H=[], neck=[fb(.95,1.22,.42,.47),fb(1.15,1.21,.42,.45),fb(1.35,1.17,.46,.41),fb(1.55,1.14,.54,.37),fb(1.75,1.12,.64,.32),fb(1.9,1.06,.74,.22)];
  forepart(H,neck,true); dress(H,1.1,[1.25,9]);
  // the lion's mask: a short square muzzle, the jaws apart, folds of the snarl over it
  H.push(loft(0,[[.92,1.66,0,.24,.25],[1.12,1.67,0,.25,.265],[1.28,1.68,0,.215,.24],[1.42,1.66,0,.15,.185],[1.58,1.64,0,.115,.16],[1.68,1.63,0,.09,.14]],{k:.03,rf:.6,re:.03}));   // skull and upper jaw
  H.push(loft(0,[[1.0,1.4,0,.12,.18],[1.3,1.36,0,.075,.15],[1.52,1.35,0,.06,.13],[1.6,1.36,0,.045,.11]],{k:.03,rf:.6,re:.02}));   // the lower jaw
  H.push(cut(box([1.52,1.475,0],[.22,.055,.2],.02,.02)));                                             // the open mouth
  H.push(loft(0,[[1.25,1.43,0,.03,.08],[1.5,1.425,0,.022,.06],[1.6,1.41,0,.014,.04]],{k:.01,rf:1,re:.01}));   // the tongue
  H.push(ell([1.67,1.7,0],[.05,.045,.07],.014));                                                   // the nose
  for(const s of [-1,1]){
    const S=pts=>pts.map(([x,y,z,r])=>[x,y,z*s,r]);
    for(const [x,l] of [[1.62,.07],[1.36,.05]]) H.push(cap([x,1.53,s*.105],[x+.01,1.53-l,s*.1],.022,.007,.006),cap([x-.05,1.4,s*.1],[x-.045,1.4+l*.9,s*.1],.02,.006,.006));   // the fangs
    for(let i=0;i<4;i++) ridge(H,S([[1.6-.075*i,1.76+.01*i,.04+.015*i,.01],[1.58-.08*i,1.7,.13+.01*i,.014],[1.55-.08*i,1.6,.155+.012*i,.011]]),.006);   // the snarl's folds
    ridge(H,S([[1.44,1.83,.05,.02],[1.4,1.875,.12,.032],[1.3,1.87,.2,.032],[1.18,1.81,.245,.018]]),.012);
    H.push(cut(ell([1.36,1.77,s*.19],[.065,.045,.045],.015))); eye(H,s,1.31,1.77,.165,.9,.062);
    ridge(H,S([[1.2,1.6,.25,.03],[1.32,1.55,.2,.032],[1.42,1.5,.165,.02]]),.03);
    ridge(H,S([[1.02,1.85,.2,.05],[1.0,1.93,.27,.055],[1.0,2.0,.31,.035]]),.014);                         // the ear
    ridge(H,S([[1.05,1.9,.24,.025],[1.04,1.96,.285,.022]]),.008,0,true);
    if(horns) ridge(H,S([[1.16,1.9,.1,.05],[1.08,2.0,.13,.05],[.94,2.055,.17,.045],[.8,2.02,.21,.038],[.73,1.92,.24,.028],[.76,1.84,.26,.014]]),.01);   // the horn, back and round
  }
  return GRIF2[horns]=[...block(),...H,...flipX(H)];
}
