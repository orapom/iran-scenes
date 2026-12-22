// Local range coordinates: u along the facade, v from the garden into the
// building. On the east side u increases to the south (right on the plan).
import { hammam } from './hammam.mjs';
import { WINGS, EAST, WIDE, DOOR, FLOOR, LINTEL, TALAR } from '../wing-layout.js';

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
  for(const [name,w] of [['West',WINGS.west.alcove],['North',WINGS.north.alcove],['South',WINGS.south.alcove]])
    part('alcove'+name,'lime'+name,cut(box(2*w+.02,.59,2.29,0,0,5.855),profile(arch(2*w,-.1,4.75,2.2),-.6,.6)));
  lintel('vault','lime',4.2,1.72);
  lintel('gateHead','hashtiBrick',3.8,2.04);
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
    part('jamb'+name,'courtBrick',cut(box(A.cell,.44,5.1,0,.28),hole));
    part('head'+name,'courtChevron',cut(box(q+.1,.44,2.78,0,.28,6.49),hole));
    part('back'+name,'courtBrick',cut(box(A.cell,.26,3.55,0,.37,6.875),hole));
    // the plastered reveal and inner face of the room behind (r0255)
    part('reveal'+name,'lime',cut(box(A.cell,.6,8.65,0,.8),hole));
  }
  function palace(F,wing,D,side){
    const west=side==='west', north=side==='north', plaster='lime'+(west?'West':north?'North':'South');
    const {b,p,sub}=F, {talar:h0,L,bays,blind,end}=wing, Z=FLOOR;
    const back=west?8.85:7.4, rear=back-.34, m=h0+.85, A=wing.alcove, a=(A+h0)/2, aw=h0-A;
    // Rooms, passages and talar share one floor; each door bay climbs to it by steps inside its own opening.
    b('floor',0,(.75+back)/2,.02,2*L,back-.75,Z-.02);
    b('floor',0,.39,.02,2*m,.72,Z-.02);
    b('roof',0,D/2,8.65,2*m,D,.2);
    // The lintel on the columns: a plastered soffit; its face is brick (north, south) or red-brown timber (west).
    b('lime',0,.45,LINTEL,2*h0,.88,.5);
    b(west?'eavesWood':'courtBrick',0,.005,LINTEL+.01,2*h0,.03,.6);
    // The wooden eaves and the brick parapet above them run level over the talar and the wings; both are runtime
    // parts (parts/eaves.js, parts/brick-parapet.js).
    b('sand',0,D/2,8.49,2*m,D,.17);
    for(const s of [-1,1]){
      // The iwan has doorways in both returns.
      const first=bays.find(x=>x.s===s&&x.j===0), lo=Math.abs(first.u)-first.half;
      b('courtBrick',s*(h0+lo)/2,.15,0,lo-h0,.3,8.65);
      // side walls with a low door into the first door bay; the plasterwork on them is a runtime part (parts/talar-walls.js)
      const [d0,d1]=TALAR.door, sw=(v0,v1,z,h)=>b(plaster,s*(h0+.425),(v0+v1)/2,z,.85,v1-v0,h);
      sw(TALAR.front,d0,Z,7.41); sw(d1,back,Z,7.41); sw(d0,d1,Z+2.25,5.16);
      b(plaster,s*a,5.39,Z,aw,.59,7.41);
      b('eavesWood',s*a,5.06,Z,.98,.09,2.12);
      for(const j of [-1,1]) for(let k=0;k<2;k++) b('glass',s*a+j*.2,5.0,2.2+.4*k,.34,.03,.34);
      b(plaster,s*(A+.12),6.3,Z,.2,1.6,7.4);
      const c=s*(L+m)/2, e=end[s];
      if(D>back) b('brick',c,(D+back)/2,0,L-m,D-back,8.65);
      b('roof',c,D/2,8.65,L-m,D,.2);
      b('lime',c,back-.16,Z,L-m,.32,7.55);
      for(const x of [e+.18,L-.18]) b('lime',s*x,(back+1.1)/2,Z,.36,back-1.1,7.55);
    }
    // Beyond the last room the front is blind to the corner.
    for(const {u,kind,k,half} of blind){
      const K=kind==='wide'?'Wide':'Door';
      for(const t of ['pier','jamb','head','back']) p(t+K,u,0,0,0,k);
      b('courtBrick',u,.62,0,2*half-.1,.7,8.6);
    }
    // Wide rooms alternate with narrow entrance passages, with through doors
    // placed on a common axis parallel to the court.
    const vaultY=(rear+1.1)/2, vaultD=rear-1.1;
    for(const {u,s,j,kind,k,half} of bays){
      const K=kind==='wide'?'Wide':'Door', w=(kind==='wide'?WIDE:DOOR).w*k;
      for(const t of ['pier','jamb','head','back','reveal']) p(t+K,u,0,0,0,k);
      if(kind==='wide'){
        b('floor',u,.53,.02,w,.46,Z-.02);
      }else{
        for(const t of [-1,1]) {
          b('lime',u+t*(w/2-.04),.85,0,.12,1.3,3.96);
        }
        // four risers of 27.5 cm inside the opening, the lowest just out of the wall line (r0479, r0110)
        for(let i=0;i<3;i++) b('floor',u,(.75-.24+.33*i)/2,0,w-.16,.99-.33*i,.275*(i+1));
        b('lime',u,.82,3.9,w,1.44,.1);
      }
      // the wall toward the talar side, plain, with a low door on the rooms' common axis; vaults, niches, doors and
      // ceilings are runtime parts (parts/room-vault.js, room-walls.js, room-door.js, passage-ceiling.js)
      if(j>0) {
        const x=u-s*half, d0=vaultY-.62, d1=vaultY+.62;
        b('lime',x,(1.1+d0)/2,Z,.46,d0-1.1,7.41); b('lime',x,(d1+rear)/2,Z,.46,rear-d1,7.41); b('lime',x,vaultY,Z+2.2,.46,1.24,5.21);
      }
      if(kind==='door') b('lime',u,vaultY,4.25,2*half-.4,vaultD+.1,.12);
      if(kind==='wide') b('rug',u,vaultY,Z+.005,3.4,4.28,.024);
    }
    // The front arch of the shahneshin; the recess and its muqarnas are a runtime part (parts/shahneshin.js).
    p(west?'alcoveWest':'alcove'+(north?'North':'South'),0,5.39,0);
    b(plaster,0,6.41,6.98,2*A+.2,2.6,1.53);
    if(west) b('brick',0,10.25,0,2*m,4.7,8.51);
  }
  palace(frame(0,46.8,0),WINGS.west,12.6,'west');
  palace(frame(-36.4,0,90),WINGS.south,7.4,'south');
  palace(frame(36.4,0,-90),WINGS.north,7.4,'north');

  // East range. The two axial openings lead into an octagonal hashti.
  const east=frame(0,-46.8,180), {b,p,sub}=east;
  const R=5.12, W=2*R*Math.tan(Math.PI/8);
  for(let i=0;i<8;i++){
    const side=sub(0,6.3,45*i);
    if(i%4===0){
      const thick=i===4?.84:1.18;   // on the court side the blind arch's infill stands in front
      for(const t of [-1,1]) side.b('hashtiBrick',t*1.86,R-.01+thick/2,0,1.19,thick,5.72);
      side.b('hashtiBrick',0,R-.01+thick/2,3.14,2.54,thick,2.58);
      for(const t of [-1,1]) side.b('limestone',t*1.34,R-.04,0,.13,.17,3.12);
    }else{
      side.b('hashtiBrick',0,R+.76,0,W+.25,.38,5.72);
      side.b('ashlar',0,R+.37,.01,W,.43,.43);
      for(const t of [-1,1]) side.b('hashtiBrick',t*(W+3.8)/4,R+.26,0,(W-3.8)/2+.14,.66,3.69);
      side.p('gateHead',0,R+.28,3.68,0,1,.61);
      for(const t of [-1,1]) side.b('hashtiBrick',t*1.926,R-.054,.02,.118,.168,3.67);
    }
    side.b('hashtiBrick',0,R+.3,5.72,W+.3,.61,1.14);
    side.b('hashtiBrick',0,R,5.84,W,.25,.26);
  }
  // A closed egg-shaped brick shell; its plaster rib net is a runtime part (parts/hashti-dome.js, r0469).
  part('capVault','hashtiBrick',lathe([[5.08,0],[4.87,.54],[4.21,1.33],[3.34,2],[2.26,2.53],
    [.79,2.92],[0,3],[0,3.39],[1.48,3.26],[3.56,2.51],[4.8,1.68],[5.43,.64],[5.68,0],[5.08,0]],32),24);
  p('capVault',0,6.3,6.05);
  part('gateRoof','roof',cut(box(12.6,12.6,.2),lathe([[0,-.1],[3.11,-.1],[3.11,.4],[0,.4]],32)));
  p('gateRoof',0,6.3,8.65);
  // The court face: blind bays in the rhythm of the wings; the arches nearest the gate are filled with gridded brick
  // above a plain lower part (r0328). The inner gate is a low door in the middle bay.
  const {half:gw,h:gh}=EAST.gate;
  for(const {u,s,j,k,kind,half} of EAST.bays){
    if(s===1&&j===7) continue;
    const K=kind==='wide'?'Wide':'Door';
    for(const t of ['pier','jamb','head','back']) p(t+K,u,0,0,0,k);
    const w=2*half-.1;
    if(j===0){
      for(const t of [-1,1]) b('courtBrick',t*(gw+w/2)/2,.67,0,w/2-gw,.74,4.25);
      b('courtBrick',0,.67,gh,2*gw,.74,4.25-gh);
    }else b(j===1?'courtBrick':'courtInfill',u,.67,0,w,.74,j===1?4.25:8.6);
    if(j<2) { b('brickGrid',u,.7,4.25,w,.74,4.35); b('courtBrick',u,.5,4.2,(kind==='wide'?WIDE:DOOR).w*k,.52,.1); }
  }
  for(const s of [-1,1]) b('brick',s*4.1,12.22,0,4.43,.76,8.64);
  for(const t of [-1,1]) b('wood',t*(gw-.05),.62,.02,.1,.72,gh-.02);
  b('wood',0,.6,gh-.12,2*gw+.5,.78,.2);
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
