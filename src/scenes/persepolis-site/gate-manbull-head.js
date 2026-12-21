// The east man-bulls' heads as built (the complete state), in place of the plain blocks of the face, beard and crown
// in manBullPrims(): brow and nose, eyes under heavy lids, a swept moustache, a square beard in four fluted registers
// ending in rolled locks, side whiskers and tiers of hair rolled at the nape, the tall crown with ribbed horns, a band
// of daisies and a palisade of rounded leaves. The faces are broken away today; the crowns' ornament is from photos.
import {ell,box,cap,tor,cut,tilt,ridge,curl,eye} from './gate-head-carving.js';

function crown(P) {
  const ring=(y,r,h,rr,reg=5)=>P.push({t:'cyl',c:[.083,y,0],r,h,rr,k:.006,reg});
  const rim=(y,R,r)=>P.push(tor([.083,y,0],[0,1,0],R,r,.005,5));
  ring(5.306,.521,.466,.034);
  ring(4.856,.556,.06,.025);
  rim(4.904,.533,.022);
  ring(5.676,.538,.085,.012,6);
  rim(5.59,.54,.014);
  rim(5.761,.54,.014);
  ring(5.831,.523,.074,.019);
  // Low relief daisies framed by fillets, then a palisade of rounded leaves.
  for(let i=0;i<18;i++) {
    const a=i*Math.PI/9, u=Math.cos(a), v=Math.sin(a);
    const pt=(r,y,t=0)=>[.083+r*u-t*v,y,r*v+t*u];
    P.push(ell(pt(.55,5.676),[.024,.024,.024],.003,6));
    for(let j=0;j<8;j++) {
      const b=j*Math.PI/4;
      const petal=r=>pt(.541,5.676+r*Math.cos(b),r*Math.sin(b));
      P.push(cap(petal(.033),petal(.055),.012,.017,.003,6));
    }
    for(const b of [a,a+Math.PI/18]) {
      const tip=(r,y)=>[.083+r*Math.cos(b),y,r*Math.sin(b)];
      P.push(cap(tip(.516,5.793),tip(.524,5.903),.044,.041,.004,5));
    }
  }
  // Two ribbed horns hug the circlet at the sides and curl up the front.
  for(const s of [-1,1]) for(let j=0;j<3;j++) {
    const pts=[];
    for(const [a,y,r] of [[2.83,4.922,.052],[2.44,4.926,.055],[2.05,4.931,.055],
      [1.66,4.938,.056],[1.29,4.95,.056],[.97,4.986,.053],[.69,5.058,.049],
      [.47,5.169,.044],[.32,5.316,.037],[.24,5.485,.014]]) {
      const t=a+j*.145*Math.min(1,Math.max(0,(1.25-a)));
      // Seat a broad root in the crown. As it turns up, both the
      // width and projection diminish towards the point.
      const width=r*(1.04+.29*Math.min(1,a));
      const R=.547-.34*width;
      pts.push([.083+R*Math.cos(t),y+j*.106*Math.min(1,a+.04),s*R*Math.sin(t),width]);
    }
    ridge(P,pts,.018,5);
  }
}

function beard(P) {
  // A square fall with a shallow bow across the front. Each register of
  // fluting rolls up at the foot, separated by a second course of volutes.
  P.push(box([.275,3.474,0],[.315,.62,.38],.071,.048,4),
         box([.412,4.035,0],[.193,.166,.347],.106,.047,4));
  for(let j=0;j<4;j++) {
    const y=3.957-.302*j;
    for(let i=0;i<8;i++) {
      const z=(i-3.5)*.092, x=.593+.006*j-.24*z*z;
      P.push(cap([x-.009,y+.088,z],[x-.006,y-.046,z],.052,.05,.006,4));
      curl(P,[x+.042,y-.064,z],[1,0,0],.047,4);
      curl(P,[x+.034,y-.155,z],[1,0,0],.047,4);
    }
    for(const s of [-1,1]) for(let i=0;i<5;i++) {
      const x=.502-i*.093;
      P.push(cap([x,y+.092,s*.353],[x,y-.048,s*.355],.052,.05,.006,4));
      curl(P,[x,y-.065,s*.404],[0,0,s],.047,4);
      curl(P,[x,y-.155,s*.4],[0,0,s],.047,4);
    }
  }
  for(const s of [-1,1]) {
    // Side whiskers climb the jaw. The upper row turns out below the ear.
    ridge(P,[[.528,4.065,.278*s,.104],[.37,4.143,.359*s,.077],
      [.267,4.26,.405*s,.065],[.214,4.448,.426*s,.051]],.03,4);
    for(let i=0;i<5;i++) {
      const t=i/4;
      curl(P,[.484-.27*t,4.107+.302*t*t,s*(.392+.074*t)],[0,0,s],.058,4);
    }
    // Four tiers of nape hair, ending in a wide, turned-under roll.
    P.push(box([-.192,4.071,s*.55],[.387,.529,.24],.207,.088,1));
    for(let j=0;j<6;j++) for(let i=0;i<5;i++) {
      const x=.084-i*.143-.12*j/5, y=4.444-.142*j-.19*x;
      const z=.803-.31*(x+.26)**2-.023*(j-2.5)**2/6;
      P.push(ell([x,y,s*(z-.057)],[.09,.092,.068],.021,1));
      curl(P,[x,y,s*z],[0,0,s],.077);
    }
    for(let j=0;j<6;j++) for(let i=0;i<2;i++) {
      const x=.236-.006*j-i*.037, y=4.399-.139*j, z=.532+i*.131;
      P.push(ell([x-.061,y,s*z],[.078,.086,.076],.018,1));
      curl(P,[x,y,s*z],[1,0,0],.072);
    }
  }
}

// Replace the old east beard through crown, keeping the neck, chest and wing.
export function manBullHeadPrims() {
  const P=[
    box([.071,4.507,0],[.494,.422,.465],.22,.116),
    ell([.363,4.447,0],[.249,.416,.398],.087),
    box([.412,4.235,0],[.195,.223,.314],.149,.086),
    box([.408,4.712,0],[.192,.134,.353],.117,.044),
    // Continuous brow to nose line. The base turns back sharply above the lip.
    box([.651,4.499,0],[.084,.201,.069],.044,.046,0,tilt(.314)),
    ell([.739,4.362,0],[.099,.078,.079],.026),
    ell([.618,4.179,0],[.087,.083,.198],.033),
    ell([.682,4.135,0],[.056,.036,.13],.009)
  ];
  for(const s of [-1,1]) {
    const side=pts=>pts.map(([x,y,z,r])=>[x,y,s*z,r]);
    P.push(ell([.433,4.38,s*.222],[.169,.135,.168],.053),
           ell([.67,4.35,s*.074],[.082,.056,.06],.021),
           cut(ell([.714,4.314,s*.079],[.041,.027,.025],.007)));
    eye(P,s,.587,4.541,.204,.304,.153);
    ridge(P,side([[.702,4.182,0,.027],[.705,4.19,.042,.031],
      [.698,4.177,.093,.027],[.652,4.166,.175,.014]]),.008);
    ridge(P,side([[.738,4.162,0,.014],[.72,4.158,.083,.014],
      [.68,4.158,.155,.011]]),.003,0,true);
    // Swept moustache, with a tightly rolled terminal on the cheek.
    for(let j=0;j<2;j++) ridge(P,side([[.698,4.271-.032*j,.012,.026],
      [.713,4.268-.032*j,.064,.029],[.693,4.247-.032*j,.147,.032],
      [.651,4.201-.032*j,.22,.038],[.612,4.145-.032*j,.272,.035]]),.008,4);
    curl(P,[.625,4.108,s*.277],[1,0,0],.061,4);
    ridge(P,side([[.149,4.545,.404,.112],[.081,4.577,.589,.122],
      [-.01,4.634,.743,.098],[-.152,4.756,.894,.018]]),.03);
    ridge(P,side([[.198,4.579,.551,.064],[.144,4.613,.673,.078],
      [.032,4.674,.794,.053],[-.079,4.741,.859,.018]]),.011,0,true);
    for(let i=0;i<6;i++) {
      const a=.107+i*.206;
      curl(P,[.115+.522*Math.cos(a),4.769,s*.51*Math.sin(a)],
           [Math.cos(a),0,s*Math.sin(a)],.052);
    }
  }
  beard(P);
  crown(P);
  return P;
}
