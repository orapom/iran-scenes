// The west bulls' heads as built (the complete state), on the neck of gate-bull-body.js: after the excavation report's
// measured reconstruction of the doorway (poll 5.36 m over the plinth, eyes at 4.42, the muzzle's foot at 3.35 against
// the collar, 1.04 m across the brow, .56 at the muzzle, horns 2.3 m from tip to tip rising to 5.55 m) and the bull
// capitals of the site for the carving: planes meeting at edges, a heavy brow, a squared jaw, wrinkles over the eye, a
// panel of locks down the forehead. The faces are lost on all four bulls.
import {ell,box,cap,cut,ridge,eye} from './gate-head-carving.js';

const loft=(ax,st,o={})=>({t:'loft',ax,st,k:.05,rf:.8,...o});
const fb=(s,f,b,h)=>[s,(f+b)/2,0,(f-b)/2,h];
export function bullHeadPrims() {
  // the skull and the long face: front, back, half width at each height; flat planes with tight edges
  const P=[
    loft(1,[fb(3.4,.72,.12,.255),fb(3.5,.8,.1,.29),fb(3.68,.815,.1,.292),fb(3.86,.77,.05,.262),fb(4.05,.72,0,.29),
      fb(4.25,.66,-.05,.37),fb(4.45,.6,-.1,.45),fb(4.68,.55,-.15,.5),fb(4.9,.47,-.2,.485),fb(5.12,.36,-.3,.42),fb(5.3,.2,-.35,.32),fb(5.38,.06,-.3,.2)],{k:.05,rf:.34,re:.03}),
    // the jaw's plate, squared off behind under the ear, and the throat's folds into the collar
    loft(1,[fb(3.62,.5,.05,.2),fb(3.75,.5,-.12,.33),fb(4.0,.48,-.2,.42),fb(4.3,.4,-.22,.47),fb(4.5,.35,-.2,.48)],{k:.05,rf:.3,re:.04}),
    // the bridge of the nose, a flat ridge down the middle
    loft(1,[[3.72,.72,0,.12,.135],[4.0,.655,0,.12,.13],[4.35,.55,0,.13,.15],[4.6,.47,0,.14,.17]],{k:.03,rf:.3,re:.03}),
    // chin
    box([.6,3.43,0],[.17,.075,.2],.05,.04)
  ];
  for(const s of [-1,1]) {
    const side=pts=>pts.map(([x,y,z,r])=>[x,y,s*z,r]);
    // the brow: a heavy overhanging bar from the bridge out to the temple, two wrinkles over it
    ridge(P,side([[.62,4.5,.2,.045],[.58,4.6,.32,.07],[.47,4.65,.45,.08],[.28,4.62,.53,.07],[.12,4.52,.54,.04]]),.03);
    for(const h of [.12,.2]) ridge(P,side([[.55,4.58+h,.27,.018],[.46,4.63+h,.42,.026],[.28,4.62+h,.5,.024],[.12,4.53+h,.51,.014]]),.01);
    P.push(cut(ell([.52,4.42,s*.5],[.17,.12,.12],.04)));          // the socket under it
    eye(P,s,.43,4.42,.4,.95,.15);
    // the cheekbone running down into the muzzle's side, the tear line
    ridge(P,side([[.2,4.3,.47,.05],[.42,4.22,.4,.045],[.56,4.05,.31,.03]]),.07);
    // the nostril: a comma cut deep, its wing rolled over it; the lip's line round the muzzle
    P.push(ell([.75,3.62,s*.21],[.1,.11,.1],.03), cut(ell([.83,3.61,s*.2],[.06,.045,.05],.012)));
    ridge(P,side([[.82,3.55,.12,.018],[.85,3.62,.13,.022],[.84,3.69,.2,.026],[.76,3.7,.285,.026],[.68,3.64,.3,.02]]),.012);
    ridge(P,side([[.83,3.49,0,.012],[.81,3.485,.16,.014],[.7,3.49,.27,.016],[.5,3.52,.3,.016],[.3,3.6,.31,.012]]),.008,0,true);
    // the ear, a hollow leaf standing out below the horn
    ridge(P,side([[-.1,4.72,.46,.1],[-.14,4.72,.66,.13],[-.2,4.77,.86,.1],[-.28,4.84,1.0,.02]]),.03);
    ridge(P,side([[-.03,4.73,.6,.045],[-.06,4.74,.74,.07],[-.13,4.79,.9,.03]]),.014,0,true);
    // the horn: a thick root out of the skull's side, out level, then up to the point
    ridge(P,side([[-.12,5.08,.3,.15],[-.1,5.14,.5,.145],[-.06,5.13,.68,.125],[-.01,5.13,.84,.1],[.03,5.2,.98,.076],[.06,5.34,1.08,.05],[.07,5.53,1.14,.016]]),.03);
    ridge(P,side([[-.1,5.1,.4,.16],[-.09,5.13,.45,.16]]),.02);
  }
  // the forehead's panel: a raised bed of locks from the poll down between the eyes, bordered
  const face=y=>{ const T=[[4.35,.665],[4.5,.63],[4.68,.575],[4.9,.495],[5.12,.385],[5.3,.225],[5.38,.09]]; let i=0; while(i<T.length-2&&y>T[i+1][0]) i++; const a=T[i],b=T[i+1]; return a[1]+(b[1]-a[1])*(y-a[0])/(b[0]-a[0]); };
  for(let k=0;k<7;k++){ const y=4.5+k*.13; P.push(box([face(y)-.035,y,0],[.055,.09,.185],.03,.04)); }
  const p=[]; for(let j=0;j<13;j++) for(let i=0;i<5;i++) p.push(face(4.46+j*.068)+.012,4.46+j*.068,(i-2)*.07);
  P.push({t:'lat',kind:1,n:[5,13],p,k:0});
  return P;
}
