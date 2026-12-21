// The west bulls' bodies as solids for gate-sculpt.js, both eras: a deep chest and shoulder, the belly low and full,
// the haunch, legs with broad forearms and thighs, knees, tapering cannons and big cloven hooves, the rows of locks
// along the belly, haunch and breast, the collar of rosettes; carved out of the jamb's own block (a backing return
// behind the forequarters and a web under the flank that runs into the jamb). The head is gate-bull-head.js.
// Figure coordinates in metres. The wall begins at x=-1.6 and its inner
// face is z=.39. Everything aft of the shoulder is carved on that face.
import {box,cap,ell,cut,tor,tilt,ridge} from './gate-head-carving.js';
import {skin} from './gate-bull-surface.js';
import {bullHeadPrims} from './gate-bull-head.js';

function leg(P,x,knee,foot,z,hind=false){
  const y=hind?1.26:1.17, s=Math.sign(z);
  // The forearm and the back of the knee are offset. The tendon continues
  // past the hollow behind the knee, then fans out over the fetlock.
  P.push(cap([x,2.26,z],[knee,y+.06,z],hind?.38:.365,.221,.18),
    ell([knee+(hind?-.066:.051),y,z],[.233,.209,.224],.074),
    cap([knee,y,z],[foot,.43,z],.194,.158,.061),
    cap([knee-.159,y+.09,z],[foot-.127,.44,z],.108,.074,.05),
    ell([foot,.421,z],[.232,.17,.209],.063));
  ridge(P,[[x-.14,1.91,z+s*.26,.07],[knee-.117,y+.085,z+s*.158,.059],
    [knee-.11,y-.11,z+s*.144,.045],[foot-.075,.49,z+s*.133,.039]],.025);
  ridge(P,[[knee+.089,y-.071,z+s*.163,.042],[foot+.07,.554,z+s*.14,.032],
    [foot+.144,.385,z+s*.131,.046]],.018);
  // Curved coronet over two broad, flattened toes.
  P.push(ell([foot+.048,.297,z],[.272,.121,.235],.045));
  for(const side of [-1,1]){
    P.push(box([foot+.067,.145,z+side*.119],[.311,.14,.132],.096,.023,8,tilt(-.036)),
      ell([foot+.068,.182,z+side*.112],[.272,.161,.13],.038,8));
  }
  P.push(cut(cap([foot+.391,.014,z],[foot+.294,.273,z],.063,.023,.012,8)));
}

// The pair at the entrance and the walking relief share the leading hoof.
// The return leg is left in shallower relief on the stone behind the pair.
export function animal(east){
  const L=east?.15:0, P=[
    box([-2.86,1.196,-.093],[2.291+L,1.2,.556],.046,.045),
    box([-1.12,1.97,-.054],[.598,1.973,.524],.083,.09),
    box([-2.91-L/2,2.619,.08],[1.97+L/2,.765,.726],.55,.26),
    ell([-2.74-L/2,2.563,.18],[1.9+L/2,.976,.795],.29),
    // Broad square return under the neck, with a round leading edge.
    box([-.936,2.737,0],[.934,.91,.883],.562,.34),
    ell([-.67,2.65,0],[.774,.992,.935],.31),
    ell([-.36,2.124,0],[.476,.496,.504],.24),
    ell([-1.275,2.76,.56],[.865,.849,.5],.24),
    ell([-1.286,2.154,.559],[.491,.481,.351],.178),
    ell([-4.217-L,2.648,.233],[.862,.874,.784],.296),
    ell([-4.427-L,2.173,.482],[.544,.753,.454],.208),
    ell([-3.84-L,2.119,.542],[.445,.585,.39],.213)
  ];
  for(const s of [-1,1]){
    P.push(ell([-.534,2.196,.473*s],[.486,.643,.389],.23));
    leg(P,-.488,-.345,-.372,s*.449);
  }
  leg(P,-1.129,-1.352,-1.552,.483);
  leg(P,-3.85-L,-3.682-L,-3.391-L,.496,true);
  leg(P,-4.342-L,-4.651-L,-4.775-L,.49,true);
  // The switch follows the outer curve of the thigh before returning
  // to the wall. The end of the tail is fluted.
  ridge(P,[[-4.38-L,3.316,.548,.128],[-4.829-L,3.089,.657,.119],
    [-4.997-L,2.739,.643,.11],[-5.04-L,2.063,.523,.102],
    [-5.067-L,1.396,.489,.086],[-5.043-L,.975,.493,.115]],.049);
  for(let i=-1;i<=1;i++) P.push(cap([-5.043-L+.052*i,1.14,.56],[-5.04-L+.083*i,.702,.501],.055,.061,.022));
  return P;
}

// A continuous bed under each turned end. The core sits a little to one
// side of the turn, leaving a crescent in the stone.
function lock(P,[x,y,z],[a,,b],r=.055){
  P.push(ell([x-.59*r*a,y,z-.59*r*b],[r,r,r],.012),
    tor([x+.133*r*a,y,z+.133*r*b],[a,0,b],.67*r,.32*r,.004),
    ell([x+(.302*a-.13*b)*r,y-.07*r,z+(.302*b+.13*a)*r],[.36*r,.36*r,.36*r],.005));
}

export function hair(P,surface,east){
  // Follow the fall of the belly, turning the last courses up the haunch.
  for(let j=0;j<3;j++){
    const n=east?27:26;
    for(let i=0;i<n;i++){
      const t=(i+.32*(j%2))/n,x=-1.086-t*(2.74+(east?.15:0));
      const y=1.753+.421*(t-.55)**2+.442*t**6+.106*j;
      const q=surface(x,y,0);
      P.push(ell([x,y,q[2]-.066],[.091,.081,.084],.02));
      lock(P,q,[0,0,1]);
    }
    for(let i=0;i<9;i++){
      const a=.127*i;
      const q=surface(-4.006-(east?.15:0)-(.866-.061*j)*Math.sin(a),
        1.81+.102*j+.86*(1-Math.cos(a)),0);
      P.push(ell([q[0],q[1],q[2]-.06],[.088,.081,.081],.017));
      lock(P,q,[0,0,1],.053);
    }
  }
  const rows=east?10:15;
  for(let j=0;j<rows;j++){
    const n=j<2?5:j<6?7:9;
    for(let i=0;i<n;i++){
      const z=(i-(n-1)/2)*.102;
      const y=1.73+.107*j+.34*z*z;
      lock(P,surface(-.38,y,z,1,0),[1,0,.85*z],.054);
    }
  }
}

function collar(P,surface){
  // Narrow fillets and a low band of eight-petalled flowers.
  const point=(a,y)=>surface(-.817,y,0,Math.cos(a),Math.sin(a));
  for(let i=-12;i<=12;i++){
    const a=i*.194, y=3.405+.079*(1-Math.cos(a));
    const [x,,z]=point(a,y), u=Math.cos(a),v=Math.sin(a);
    const pt=(offset,h,d)=>[x-v*offset+u*d,y+h,z+u*offset+v*d];
    P.push(box(pt(0,0,-.039),[.06,.089,.106],.018,.014,0,[u,0,v,0,1,0,-v,0,u]));
    for(const h of [-.086,.086]) P.push(cap(point(a-.099,y+h),point(a+.099,y+h),.026,.026,.009));
    P.push(ell(pt(0,0,.023),[.026,.026,.026],.004));
    for(let k=0;k<8;k++){
      const b=k*Math.PI/4, p=r=>pt(r*Math.cos(b),r*Math.sin(b),.021);
      P.push(cap(p(.034),p(.056),.012,.019,.004));
    }
  }
  for(let j=0;j<2;j++) for(let i=0;i<12;i++){
    const t=i/11;
    lock(P,surface(-1.21-.124*j-.86*t,3.53-.81*t+.17*t*t,0),[0,0,1]);
  }
}

export const loss=(p,rough=.076,rf=4)=>({...cut(p),rough,rf,reg:9});
export function breaks(P,east,which){
  const s=which?-1:1;
  P.push(loss(box([.079,.109,.465],[.206,.217,.362],.04,.02,0,tilt(-.347)),.075,7),
    loss(box([.054,.085,-.447],[.206,.244,.327],.069,.023,0,tilt(-.466)),.074,7),
    loss(ell([-.38,which?.91:1.38,s*.704],[.353,.292,.168],.026)),
    loss(ell([-4.432,2.72,1.09],[.572,.48,.337],.04),.124),
    loss(ell([-3.41,1.99,1.06],[.552,.348,.268],.04),.1));
  if(east){
    P.push(loss(box([-2.89,2.246,1.07],[.948,.478,.406],.162,.04,0,tilt(.135)),.123,3),
      loss(ell([-3.96,2.17,.957],[.644,.609,.402],.04),.15),
      loss(ell([-.31,1.22,-s*.545],[.256,.367,.253],.022)));
  }else{
    P.push(loss(box([-2.731,2.979,1.039],[1.017,.552,.39],.081,.023,0,tilt(.048)),.139,4.7),
      loss(ell([-.88,2.794,1.11],[.493,.351,.319],.031),.124,6),
      loss(ell([-1.74,2.74,.986],[.49,.273,.46],.027),.099));
  }
}

// The intact bull, head included (both eras: today's losses are cut from it by bullLosses()). Built once: the rows of
// locks are laid on the hide by sampling it, which takes a moment.
let BULL = null;
export function bullIntact(){
  if(BULL) return BULL;
  const P=animal(false);
  P.push(box([-.8,4.1,0],[.8,1.1,.82],.5,.3),
    ell([-.75,3.55,0],[.85,.7,.86],.31),
    box([-.325,4.625,0],[.625,.825,.78],.4,.25),
    ell([-.45,4.9,0],[.7,.62,.8],.3),
    box([-1.285,3.891,0],[.526,.797,.746],.364,.245,0,tilt(.461)));
  const surface=skin(P), n0=P.length;
  hair(P,surface,false);
  collar(P,surface);
  for(let i=n0;i<P.length;i++) P[i]={...P[i],q:1};   // fine carving: the sculpting worker keeps the weathering off it
  P.push(...bullHeadPrims().map(p=>({...p,reg:0})));
  return BULL=P;
}
// What the west bulls have lost today (photos from the NW, SW and the front): the face sheared off on a plane leaning
// back, the ears, horns and poll gone, chips off the legs, the flank and the back. 'which' picks the other jamb's chips
// (before the usual mirrorZ).
export function bullLosses(which=0){
  // (the photos from the NW and the front put the battered top ~5.2 m over the plinth, near the whole poll's 5.15:
  // the face is gone, the skull and the mane's ridge mostly stand)
  const P=[], a=.5+.05*which;   // the broken face leans back ~30 deg (fl-bulls, cm-nw-colossus)
  P.push(loss(box([.084+1.44*Math.cos(a),3.62+1.44*Math.sin(a),0],
    [1.44,2.253,1.54],.052,.043,0,tilt(a)),.103,3),
    loss(ell([-.6,6.08,0],[1.17,.711,1.487],.055),.14,2.8));
  for(const s of [-1,1]) P.push(loss(box([-.15,5.55,s*1.113],[.683,.838,.572],.227,.036,0,tilt(-.243)),.087));
  breaks(P,false,which);
  return P;
}
export function bullBodyPrims(era='complete',which=0){
  return era==='today' ? [...bullIntact(),...bullLosses(which)] : [...bullIntact()];
}
