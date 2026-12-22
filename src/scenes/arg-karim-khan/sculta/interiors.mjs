// Local range coordinates: u along the facade, v from the garden into the
// building. On the east side u increases to the south (right on the plan).
import { hammam } from './hammam.mjs';
import { WINGS, WIDE, DOOR, FLOOR, LINTEL } from '../wing-layout.js';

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
  // Folded pendants and cusped soffits in the reception rooms.
  part('pendant','gilt',lathe([[0,0],[.098,.08],[.205,.21],[.26,.41],[.37,.52],[0,.52]],8));
  part('cell','chalk',cut(box(.72,.55,.66),profile(arch(.68,-.2,.05,.49),-.35,.20)));
  function door(F,x,y,span,height=8.65,w=1.8,d=.46,spring=3.63) {
    const {b,p}=F, flank=(span-w)/2;
    for(const s of [-1,1]){
      const u=x+s*(flank+w)/2;
      b('lime',u,y,FLOOR-.01,flank,d,height-FLOOR+.01);
      b('stone',u,y,FLOOR,flank,d+.03,1.02);
      b('garland',u,y,FLOOR+1.01,flank,d+.042,.13);
      b('wood',x+s*(w/2+.015),y,FLOOR,.103,d+.12,spring-FLOOR);
      for(const v of [-1,1]) b('chalk',x+s*(w/2+.135),y+v*d/2,FLOOR,.095,.15,spring-FLOOR);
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

  // The wing fronts: brick piers round a slightly sunk panel, zigzag brick beside the arch head (r0142, r0479).
  for(const [name,A] of [['Door',DOOR],['Wide',WIDE]]){
    const q=A.w+.46, hole=profile(arch(A.w,-.1,A.spring,A.rise),-.6,1.7);
    part('pier'+name,'courtBrick',cut(box(A.cell,.24,8.65,0,.12),box(q,1,8.9,0,.2,3.42)));
    part('jamb'+name,'courtBrick',cut(box(A.cell,1.04,5.1,0,.58),hole));
    part('head'+name,'courtChevron',cut(box(q+.1,1.04,2.78,0,.58,6.49),hole));
    part('back'+name,'courtBrick',cut(box(A.cell,.86,3.55,0,.67,6.875),hole));
  }
  function palace(F,wing,D,west=false){
    const {b,p,sub}=F, {talar:h0,L,bays,blind,end}=wing, Z=FLOOR, up=Z-.57;
    const back=west?8.85:7.4, rear=back-.34, m=h0+.85, q=west?.85:.75, A=2.52*q, a=(A+h0)/2, aw=h0-A;
    // Rooms, passages and talar share one floor; each door bay climbs to it by steps inside its own opening.
    b('floor',0,(.75+back)/2,.02,2*L,back-.75,Z-.02);
    b('floor',0,.39,.02,2*m,.72,Z-.02);
    b('stone',0,0,0,2*m-.02,.08,Z-.02);
    b('roof',0,D/2,8.65,2*m,D,.2);
    // The lintel on the columns: a plastered soffit; its face is brick (north, south) or red-brown timber (west).
    b('lime',0,.45,LINTEL,2*h0,.88,.5);
    b(west?'eavesWood':'courtBrick',0,.005,LINTEL+.01,2*h0,.03,.6);
    // The wooden eaves and the brick parapet above them run level over the talar and the wings; both are runtime
    // parts (parts/eaves.js, parts/brick-parapet.js).
    b('sand',0,D/2,8.49,2*m,D,.17);
    b('cedar',0,3.05,8.38,2*h0+.3,4.6,.12);
    for(const s of [-1,1]){
      // The iwan has doorways in both returns.
      const first=bays.find(x=>x.s===s&&x.j===0), lo=Math.abs(first.u)-first.half;
      b('courtBrick',s*(h0+lo)/2,.15,0,lo-h0,.3,8.65);
      door(sub(s*(h0+.425),3.07,90),0,0,5.54,8.51,1.8,.85);
      b('lime',s*(h0+.425),(5.84+back)/2,Z,.85,back-5.84,7.41);
      b('lime',s*a,5.39,Z,aw,.59,7.41);
      b('stone',s*a,5.08,Z,aw,.06,1.04);
      b('gilt',s*a,5.04,7.36,aw,.06,.88);
      p('painting',s*a,5.035,4.92,0,.55,1,.75);
      b('wood',s*a,4.99,Z,1.25,.095,2.5);
      for(const j of [-1,1]) for(let k=0;k<3;k++)
        b('glass',s*a+j*.29,4.93,2.25+.42*k,.5,.042,.34);
      b('chalk',s*a,4.99,4.66,aw,.19,.13);
      b('lime',s*A,6.1,Z,.2,2.02,5);
      const c=s*(L+m)/2, e=end[s], rooms=s*(e+m)/2, long=e-m;
      if(D>back) b('brick',c,(D+back)/2,0,L-m,D-back,8.65);
      b('roof',c,D/2,8.65,L-m,D,.2);
      b('lime',c,back-.16,Z,L-m,.32,7.55);
      for(const x of [e+.18,L-.18]) b('lime',s*x,(back+1.1)/2,Z,.36,back-1.1,7.55);
      b('stone',rooms,rear,Z,long,.07,1.02);
      b('garland',rooms,rear-.01,Z+1.02,long,.08,.13);
      b('chalk',rooms,rear-.04,4.61,long,.19,.14);
      b('gilt',rooms,rear-.01,7.12,long,.09,.93);
    }
    // Beyond the last room the front is blind to the corner.
    for(const {u,kind,k,half} of blind){
      const K=kind==='wide'?'Wide':'Door';
      for(const t of ['pier','jamb','head','back']) p(t+K,u,0,0,0,k);
      b('courtBrick',u,.62,0,2*half-.1,.7,8.6);
      b('stone',u,0,0,2*half,.08,Z-.02);
    }
    // Wide rooms alternate with narrow entrance passages, with through doors
    // placed on a common axis parallel to the court.
    const vaultY=(rear+1.1)/2, vaultD=rear-1.1;
    for(const {u,s,j,kind,k,half} of bays){
      const K=kind==='wide'?'Wide':'Door', cell=2*half, n=cell/5.3, w=(kind==='wide'?WIDE:DOOR).w*k;
      for(const t of ['pier','jamb','head','back']) p(t+K,u,0,0,0,k);
      if(kind==='wide'){
        b('stone',u,0,0,cell,.08,Z-.02);
        b('floor',u,.53,.02,w,.46,Z-.02);
      }else{
        for(const t of [-1,1]) {
          b('stone',u+t*(cell+w)/4,0,0,(cell-w)/2,.08,Z-.02);
          b('lime',u+t*(w/2-.04),.85,0,.12,1.3,3.96);
        }
        // four risers of 27.5 cm inside the opening, the lowest just out of the wall line (r0479, r0110)
        for(let i=0;i<3;i++) b('floor',u,(.75-.24+.33*i)/2,0,w-.16,.99-.33*i,.275*(i+1));
        b('lime',u,.82,3.9,w,1.44,.1);
      }
      p('painting',u,rear-.014,4.92,0,.84*n,1,.7);
      p('vault',u,vaultY,6.56,0,cell/4.2,vaultD,1.03);
      for(const t of [-1,1]) {
        const v=vaultY+t*vaultD*.29;
        p('vault',u,v,6.28,0,cell/4.2,.31,1.04);
        p('ivory',u,v-.15,6.27,0,cell/4.2);
        for(let i=-2;i<=2;i++) p('pendant',u+i*.64*n,v,7.49-.285*Math.abs(i),0,.82*n,.92,1.15);
        b('gilt',u+t*1.75*n,rear-.056,1.77+up,.43*n,.12,4.8);
      }
      // Painted vault soffit and the upper blind panel opposite each window.
      b('gilt',u,vaultY,8.21,cell,vaultD,.17);
      p('ivory',u,rear-.042,5.97,0,.63*n,1,.59);
      if(j>0) door(sub(u-s*half,vaultY,90),0,0,vaultD+.05);
      if(kind==='wide') b('rug',u,vaultY,Z+.005,3.4,4.28,.024);
    }
    // Central shahneshin, a five-sided recess under a honeycomb half-vault.
    p('alcove',0,5.39,5.26,0,A/2,.63,1.1);
    p('ivory',0,5.05,5.26,0,A/2*.945,1,1.32);
    b('lime',0,5.39,7.55,2*A,.63,.95);
    for(let k=-2;k<=2;k++){
      const lip=sub(0,4.85,-k*27), r=2.54*q;
      lip.b('lime',0,r,Z,1.33*q,.28,7.35);
      lip.b('stone',0,r-.15,Z,1.19*q,.06,1);
      lip.p('painting',0,r-.162,2.54,0,.35*q,1,.6);
      for(let j=0;j<4;j++) for(let i=-1;i<=1;i++)
        lip.p('cell',i*(.38-j*.06)*q,r-(.31+j*.34)*q,5.19+j*.48,0,(.55-j*.08)*q,q);
    }
    b('lime',0,6.41,7.59,2*A+.2,2.6,.92);
    b('stone',0,5.64,Z,2*A-.2,1.13,.16);
    b('stone',0,6.38,Z,2*A-1.2,.6,.16);
    if(west) b('brick',0,9.97,0,2*m,5.26,8.51);
  }
  palace(frame(0,46.8,0),WINGS.west,12.6,true);
  palace(frame(-36.4,0,90),WINGS.south,7.4);
  palace(frame(36.4,0,-90),WINGS.north,7.4);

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
      b('courtInfill',x,.89,0,5.02,.4,8.58);
    }
    b('courtInfill',s*4.1,.33,0,4.43,.65,8.64);
    b('brick',s*4.1,12.22,0,4.43,.76,8.64);
    b('courtInfill',s*2.07,.76,0,.4,.44,8.64);
  }
  b('courtInfill',0,.31,3.14,3.8,.69,5.5);
  // The inward-facing portal reads as three blind arches above a
  // much smaller open doorway seen at the head of the watercourse.
  part('gateSpandrel','courtBrick',cut(box(12.6,.22,8.36),
    ...[-1,0,1].map(i=>profile(arch(i?3.29:3.85,i?.5:-.1,5.33,1.99,4.02*i),-.19,.19))));
  p('gateSpandrel',0,-.143);
  for(const t of [-1,1]){
    b('limestone',t*1.77,-.22,.02,.25,.4,3.13);
    b('wood',t*1.615,-.18,.02,.11,.31,3.1);
  }
  b('limestone',0,-.22,3.12,3.78,.39,.26);
  b('wood',0,-.25,3.03,3.26,.21,.11);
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
