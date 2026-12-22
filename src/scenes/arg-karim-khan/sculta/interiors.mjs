// Local range coordinates: u along the facade, v from the garden into the
// building. On the east side u increases to the south (right on the plan).
import { hammam } from './hammam.mjs';

export function interiors(kit) {
  const {part,put,block,box,cut,profile,lathe,range,arch,turn}=kit;
  function frame(X,Y,a) {
    const t=a*Math.PI/180,c=Math.cos(t),s=Math.sin(t);
    const xy=(u,v)=>[X+u*c-v*s,Y+u*s+v*c];
    return {
      b:(m,u,v,z,w,d,h,r=0)=>block(m,...xy(u,v),z,w,d,h,a+r),
      p:(m,u,v,z=0,r=0,w=1,d=1,h=1)=>put(m,...xy(u,v),z,a+r,[w,d,h]),
      sub:(u,v,r=0)=>frame(...xy(u,v),a+r)
    };
  }
  // Separate piers and springing course. The walking grid sees only the
  // actual reveals in the body band, including at the narrow internal doors.
  function lintel(name,finish,width,rise){
    part(name,finish,box(width,1,rise+.025)+' | cut('+profile(arch(width+.002,-.1,.002,rise),-.6,.6)+')');
  }
  lintel('doorHead','lime',2,.88);
  lintel('alcove','lime',4,2.08);
  lintel('vault','lime',4.2,1.72);
  lintel('gateHead','brick',3.8,2.04);
  // Thin painted archivolts follow both slopes of the pointed head.
  function edging(name,finish,w,h,th){
    const arc=(width,rise)=>arch(width,-.1,0,rise).slice(1,-1);
    part(name,finish,profile([...arc(w,h),...arc(w+2*th,h+th).reverse()],-.028,.028));
  }
  edging('border','garland',4.2,1.72,.145);
  edging('ivory','chalk',4.2,1.72,.07);
  edging('doorTrim','chalk',2,.88,.11);
  part('painting','bouquet',profile(arch(3,0,1.8,1.2),-.01,.01));
  part('panel','cartouche',profile(arch(3,0,1.8,1.2),-.01,.01));
  // Courtyard bay: brick piers to the springing, then the zigzag-brick panel round the arch head.
  part('bay','courtBrick',cut(box(4.8,1.1,5.16,0,.55),profile(arch(3.63,-.1,5.16,2.12),-.18,1.21)));
  part('spandrel','courtChevron',cut(box(4.8,1.1,3.49,0,.55,6.905),profile(arch(3.63,-.1,5.16,2.12),-.18,1.21)));
  part('orosi','glass',profile(arch(3.595,.59,5.16,2.09),-.03,.035));
  part('sash','sash',profile(arch(3.595,.59,5.16,2.09),-.01,.01));
  part('fan','sash',profile(arch(3.595,3.62,5.16,2.09),-.01,.01));
  part('column','wood',lathe([[0,.55],[.49,.55],[.49,.84],[.42,.89],[.41,1.04],[.35,1.08],[.27,1.22],
    [.245,1.35],[.22,7.77],[.275,7.87],[.28,8.04],[.45,8.28],[.48,8.37],[0,8.37]],12));
  // Folded pendants and cusped soffits in the reception rooms.
  part('pendant','gilt',lathe([[0,0],[.098,.08],[.205,.21],[.26,.41],[.37,.52],[0,.52]],8));
  part('cell','chalk',cut(box(.72,.55,.66),profile(arch(.68,-.2,.05,.49),-.35,.20)));
  function door(F,x,y,span,height=8.65,w=1.8,d=.46,spring=3.1) {
    const {b,p}=F, flank=(span-w)/2;
    for(const s of [-1,1]){
      const u=x+s*(flank+w)/2;
      b('lime',u,y,.56,flank,d,height-.56);
      b('stone',u,y,.57,flank,d+.03,1.02);
      b('garland',u,y,1.58,flank,d+.042,.13);
      b('wood',x+s*(w/2+.015),y,.57,.103,d+.12,spring-.57);
      for(const v of [-1,1]) b('chalk',x+s*(w/2+.135),y+v*d/2,.57,.095,.15,spring-.57);
    }
    p('doorHead',x,y,spring,0,w/2,d,1);
    b('lime',x,y,spring+.899,w,d,height-spring-.899);
    for(const v of [-1,1]) {
      p('doorTrim',x,y+v*d/2,spring,0,w/2);
      p('painting',x,y+v*(d/2+.03),spring+1.24,0,.74,1,.63);
      b('chalk',x,y+v*d/2,spring+1.08,span,.12,.106);
      b('gilt',x,y+v*d/2,6.44,span,.13,.43);
    }
  }

  // A linked brick diamond course continues across the heads of the
  // courtyard bays, stepping up over the three reception iwans.
  const diamond=r=>profile([[0,r],[-r,0],[0,-r],[r,0]],-r*.16,r*.16);
  part('knot','brick',diamond(.51)+' | cut('+profile([[0,.419],[-.419,0],[0,-.419],[.419,0]],-.16,.16)+')');
  function frieze({b,p},x,v,z,w,h){
    const n=Math.round(w/(1.28*h)),pitch=w/n;
    b('sand',x,v+.095,z-h*.53,w,.19,h*1.06);
    for(let i=0;i<n;i++) p('knot',x+(i-(n-1)/2)*pitch,v,z,0,pitch,1,h);
    for(const t of [-1,1]) b('trim',x,v-.04,z+t*h*.52-.04,w,.17,.08);
  }

  function palace(F,L,D,west=false){
    const {b,p,sub}=F, m=7.6, n=west?6:8, pitch=(L-m)/n;
    const back=west?8.85:7.4, rear=back-.34;
    // A single continuous stone platform connects the iwan and all suites.
    b('floor',0,back/2-.39,.02,2*L,back+.78,.55);
    b('floor',0,-.99,0,10,.46,.38);
    b('floor',0,-1.43,0,10,.44,.19);
    b('roof',0,D/2-.18,10.07,15.44,D+.36,.25);
    b('wood',0,-.065,8.31,12.8,.75,.48);
    b('trim',0,-.15,9.64,15.23,.5,.22);
    b('sand',0,D/2,8.49,15.2,D,1.58);
    frieze(F,0,-.18,9.23,15.2,.91);
    b('cedar',0,2.58,8.38,13.16,5.28,.12);
    for(const s of [-1,1]){
      p('column',s*2.8,.48);
      b('wood',s*2.8,.48,8.09,1.21,1.24,.27);
      b('ashlar',s*2.8,.48,.56,1.1,1.1,.49);
      // The wide centre iwan has doorways in both returns.
      door(sub(s*7,2.92,90),0,0,5.84,8.51,2.04,1.2,3.42);
      b('lime',s*7,(5.84+back)/2,.57,1.2,back-5.84,7.95);
      b('gilt',s*6.38,2.54,7.36,.08,5.1,.88);
      b('chalk',s*6.33,2.54,4.36,.16,5.1,.13);
      b('lime',s*4.46,5.39,.57,3.89,.59,7.94);
      b('stone',s*4.46,5.08,.57,3.89,.06,1.04);
      b('gilt',s*4.46,5.04,7.36,3.89,.06,.88);
      p('painting',s*4.46,5.035,4.52,0,.75,1,.89);
      b('wood',s*4.46,4.99,.57,1.69,.095,2.72);
      for(const j of [-1,1]) for(let k=0;k<3;k++)
        b('glass',s*4.46+j*.389,4.93,1.87+.445*k,.67,.042,.36);
      b('chalk',s*4.46,4.99,4.36,3.89,.19,.13);
      b('lime',s*2.52,6.1,.57,.2,2.02,5);
      const c=s*(L+m)/2;
      if(D>back) b('brick',c,(D+back)/2,0,L-m,D-back,8.65);
      b('roof',c,D/2,8.65,L-m,D,.2);
      b('sand',c,.18,8.8,L-m,.35,.46);
      frieze(F,c,-.09,7.94,L-m,.74);
      b('trim',c,-.18,8.35,L-m,.53,.24);
      b('lime',c,back-.16,.57,L-m,.32,8.08);
      b('lime',s*(L-.18),back/2,.57,.36,back,8.08);
      b('stone',c,rear,.57,L-m,.07,1.02);
      b('garland',c,rear-.01,1.59,L-m,.08,.13);
      b('chalk',c,rear-.04,4.31,L-m,.19,.14);
      b('gilt',c,rear-.01,7.12,L-m,.09,.93);
      // Alternating broad rooms and narrower passages, with through doors
      // placed on a common axis parallel to the court.
      for(let j=0;j<n;j++){
        const u=s*(m+(j+.5)*pitch), passage=j===2||(!west&&j===5);
        p('bay',u,0,0,0,pitch/4.8); p('spandrel',u,0,0,0,pitch/4.8);
        if(!passage){
          p('orosi',u,.72,0,0,pitch/4.8);
          p('sash',u,.768,0,0,pitch/4.8);
          for(const h of [.61,4.77]) b('wood',u,.75,h,pitch*.75,.18,.11);
          for(const offset of [-.29,-.145,0,.145,.29]) b('wood',u+offset*pitch,.76,.61,.062,.17,4.23);
        }else{
          p('fan',u,.72,0,0,pitch/4.8);
          b('wood',u,.72,3.55,pitch*.75,.21,.14);
          for(const t of [-1,1]) b('wood',u+t*pitch*.304,.72,.57,pitch*.145,.18,3);
          b('floor',u,-.99,0,3.25,.46,.38);
          b('floor',u,-1.43,0,3.25,.44,.19);
        }
        p('painting',u,rear-.014,4.62,0,.84,1,.78);
        // Raised architraves, a painted dado and successive transverse ribs.
        const vaultY=(rear+1.1)/2, vaultD=rear-1.1;
        p('vault',u,vaultY,6.56,0,pitch/4.2,vaultD,1.03);
        for(const t of [-1,1]) {
          const v=vaultY+t*vaultD*.29;
          p('vault',u,v,6.28,0,pitch/4.2,.31,1.04);
          p('ivory',u,v-.15,6.27,0,pitch/4.2);
          for(let k=-2;k<=2;k++) p('pendant',u+k*.64,v,7.49-.285*Math.abs(k),0,.82,.92,1.15);
          b('gilt',u+t*1.65,rear-.056,1.77,.43,.12,5.3);
        }
        // Painted vault soffit and the upper blind panel opposite each sash.
        b('gilt',u,vaultY,8.21,pitch,vaultD,.17);
        p('ivory',u,rear-.042,5.97,0,.63,1,.59);
        for(const t of [-1,1]) b('chalk',u+t*1.34,rear-.042,4.44,.06,.11,1.58);
        if(j>0 && (j===2||j===3||j===5||j===6)){
          door(sub(s*(m+j*pitch),vaultY,90),0,0,vaultD+.05);
        }
        if(j===0||j===3||j===6){
          b('rug',u+s*pitch/2,vaultY,.575,6.6,4.28,.024);
        }
      }
    }
    // Central shahneshin, a five-sided recess under a honeycomb half-vault.
    p('alcove',0,5.39,5.26,0,1.26,.63,1.1);
    p('ivory',0,5.05,5.26,0,1.19,1,1.32);
    b('lime',0,5.39,7.55,5.04,.63,.95);
    for(let k=-2;k<=2;k++){
      const lip=sub(0,4.5,-k*27), r=2.54;
      lip.b('lime',0,r,.57,1.33,.28,7.88);
      lip.b('stone',0,r-.15,.57,1.19,.06,1);
      lip.p('painting',0,r-.162,2.04,0,.35,1,.65);
      for(let j=0;j<4;j++) for(let i=-1;i<=1;i++)
        lip.p('cell',i*(.38-j*.06),r-.31-j*.34,5.19+j*.48,0,.55-j*.08);
    }
    b('lime',0,6.41,7.59,5.25,2.6,.92);
    b('stone',0,5.64,.575,4.84,1.13,.16);
    b('stone',0,6.48,.575,3.61,.6,.16);
    if(west) b('brick',0,9.97,0,15.2,5.26,8.51);
  }
  palace(frame(0,46.8,0),36.4,12.6,true);
  palace(frame(-36.4,0,90),46.8,7.4);
  palace(frame(36.4,0,-90),46.8,7.4);

  // East range. The two axial openings lead into an octagonal hashti.
  const east=frame(0,-46.8,180), {b,p,sub}=east;
  const R=5.12, W=2*R*Math.tan(Math.PI/8);
  for(let i=0;i<8;i++){
    const side=sub(0,6.3,45*i);
    if(i%4===0){
      for(const t of [-1,1]) side.b('brick',t*1.86,R+.58,0,1.19,1.18,5.72);
      side.b('brick',0,R+.58,3.14,2.54,1.18,2.58);
      for(const t of [-1,1]) side.b('limestone',t*1.34,R-.04,0,.13,.17,3.12);
    }else{
      side.b('brick',0,R+.76,0,W+.25,.38,5.72);
      side.b('ashlar',0,R+.37,.01,W,.43,.43);
      for(const t of [-1,1]) side.b('brick',t*(W+3.8)/4,R+.26,0,(W-3.8)/2+.14,.66,3.69);
      side.p('gateHead',0,R+.28,3.68,0,1,.61);
      side.p('border',0,R-.034,3.68,0,.9,1,1.19);
      for(const t of [-1,1]) side.b('trim',t*1.926,R-.054,.02,.118,.168,3.67);
    }
    side.b('brick',0,R+.3,5.72,W+.3,.61,1.14);
    side.b('trim',0,R,5.84,W,.25,.26);
  }
  part('capVault','brick',lathe([[5.08,0],[4.87,.54],[4.21,1.33],[3.34,2],[2.26,2.53],
    [.79,2.92],[.53,3],[.53,3.39],[1.48,3.26],[3.56,2.51],[4.8,1.68],[5.43,.64],[5.68,0],[5.08,0]],32),24);
  p('capVault',0,6.3,6.05);
  b('sky',0,6.3,9.4,1.06,1.06,.03);
  part('gateRoof','roof',cut(box(12.6,12.6,.2),lathe([[0,-.1],[3.11,-.1],[3.11,.4],[0,.4]],32)));
  p('gateRoof',0,6.3,8.65);
  for(const s of [-1,1]){
    for(let j=0;j<6;j++){
      const x=s*(6.3+(j+.5)*30.1/6);
      if(s===1&&j===5) continue;
      p('bay',x,0,0,0,30.1/28.8); p('spandrel',x,0,0,0,30.1/28.8);
      b('brick',x,.89,0,5.02,.4,8.58);
    }
    b('trim',s*21.35,-.18,8.35,30.1,.53,.24);
    b('sand',s*21.35,.18,8.8,30.1,.35,.46);
    b('brick',s*4.1,.33,0,4.43,.65,8.64);
    b('brick',s*4.1,12.22,0,4.43,.76,8.64);
    b('brick',s*2.07,.76,0,.4,.44,8.64);
  }
  b('brick',0,.31,3.14,3.8,.69,5.5);
  // The inward-facing portal reads as three blind arches above a
  // much smaller open doorway seen at the head of the watercourse.
  part('gateSpandrel','courtBrick',cut(box(12.6,.22,8.38),
    ...[-1,0,1].map(i=>profile(arch(i?3.29:3.85,i?.5:-.1,5.33,1.99,4.02*i),-.19,.19))));
  p('gateSpandrel',0,-.143);
  for(const t of [-1,1]){
    b('limestone',t*1.77,-.22,.02,.25,.4,3.13);
    b('wood',t*1.615,-.18,.02,.11,.31,3.1);
  }
  b('limestone',0,-.22,3.12,3.78,.39,.26);
  b('wood',0,-.25,3.03,3.26,.21,.11);
  b('sand',0,.13,8.65,12.6,.32,.65);
  b('trim',0,-.18,8.35,12.6,.53,.24);
  frieze(east,0,-.3,7.94,72.8,.74);
  b('brick',0,12.25,3.14,3.8,.7,5.5);
  // A tree rises through a small open court in the northeast range.
  for(const [u,v,w,d] of [[-16.2,6.3,19.8,12.6],[-35.25,6.3,2.3,12.6],
    [-30.1,1.31,8,2.62],[-30.1,11.08,8,3.04]]){
    const front=v-d/2<.1?1.1:0;
    b('brick',u,v+front/2,0,w,d-front,8.65);
    b('roof',u,v,8.65,w,d,.2);
  }
  for(const t of [-1,1]){
    b('sand',-30.1+t*4.1,6.09,8.83,.22,7.34,.48);
    b('sand',-30.1,6.09+t*3.57,8.83,8,.22,.48);
  }
  b('stone',-30.1,6.09,.001,4.4,4.36,.18);
  b('turf',-30.1,6.09,.181,3.96,3.9,.024);
  b('brick',6.95,6.85,0,1.3,11.5,8.65);
  for(const [x,y] of [[40.1,53.1],[40.1,-53.1],[-40.1,-53.1]]) {
    block('brick',x,y,0,7.4,12.6,8.64);
  }
  // The southwest service court is visible between the roof and the outer wall in the overhead photograph.
  // Keep the adjacent suites sealed and let daylight reach the basin inside the court.
  for(const sign of [-1,1]) {
    block('brick',-40.1+sign*3.44,53.1,0,.52,12.6,8.64);
    block('brick',-40.1,53.1+sign*6.04,0,6.36,.52,8.64);
  }
  block('limestone',-40.1,53.1,0,6.36,11.56,.08);
  hammam({...kit,lintel},east);
}
