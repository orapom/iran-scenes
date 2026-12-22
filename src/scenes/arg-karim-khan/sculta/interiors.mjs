// Local range coordinates: u along the facade, v from the garden into the
// building. On the east side u increases to the south (right on the plan).
import { hammam } from './hammam.mjs';
import { WINGS, EAST, HALLS, WIDE, DOOR, FLOOR, LINTEL, TALAR } from '../wing-layout.js';
import { TOWERS, NE_HALL, CENTRE, CLOSET, PASS, WALLSTAIR, wayAngle } from '../tower-layout.js';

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
  edging('border','bathScroll',4.2,1.72,.145);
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

  // A wall `len` long and `t` thick, middle at (u,v), with one opening [width, height] at `at` along it; r turns it.
  function pierced(f,finish,u,v,r,len,t,z,top,hole,at=0,frame=true){
    const g=f.sub(u,v,r);
    if(!hole) return g.b(finish,0,0,z,len,t,top-z);
    const [w,h]=hole, l=at-w/2+len/2, q=len/2-at-w/2;
    if(l>.02) g.b(finish,-len/2+l/2,0,z,l,t,top-z);
    if(q>.02) g.b(finish,len/2-q/2,0,z,q,t,top-z);
    g.b(finish,at,0,z+h,w,t,top-z-h);
    if(!frame) return;
    for(const s of [-1,1]) g.b('wood',at+s*(w/2-.03),0,z,.06,t+.04,h);
    g.b('wood',at,0,z+h-.06,w,t+.04,.06);
  }
  // A plain plastered room between u0..u1, v0..v1: floor at z, linings with openings { side, at, size }, ceiling, roof.
  function chamber(f,u0,u1,v0,v1,z,holes=[],roof=true){
    const t=.24,top=8.52,U=(u0+u1)/2,V=(v0+v1)/2,w=u1-u0,d=v1-v0,on=k=>holes.find(h=>h.side===k)||{};
    f.b('floor',U,V,.02,w,d,Math.max(.03,z-.02));
    pierced(f,'lime',U,v0+t/2,0,w,t,z,top,on('v0').size,(on('v0').at??U)-U,!on('v0').bare);
    pierced(f,'lime',U,v1-t/2,0,w,t,z,top,on('v1').size,(on('v1').at??U)-U);
    pierced(f,'lime',u0+t/2,V,90,d-2*t,t,z,top,on('u0').size,(on('u0').at??V)-V,!on('u0').bare);
    pierced(f,'lime',u1-t/2,V,90,d-2*t,t,z,top,on('u1').size,(on('u1').at??V)-V);
    f.b('lime',U,V,top,w,d,.12);
    f.b('chalk',U,v0+t+.03,z+2.5,w-2*t,.06,.07); f.b('chalk',U,v1-t-.03,z+2.5,w-2*t,.06,.07);
    if(roof) f.b('roof',U,V,8.65,w,d,.2);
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
    if(!west) b('roof',0,D/2,8.65,2*m,D,.2);
    // The lintel on the columns: a plastered soffit; its face is brick (north, south) or red-brown timber (west).
    b('lime',0,.45,LINTEL,2*h0,.88,.5);
    b(west?'eavesWood':'courtBrick',0,.005,LINTEL+.01,2*h0,.03,.6);
    // The wooden eaves and the brick parapet above them run level over the talar and the wings; both are runtime
    // parts (parts/eaves.js, parts/brick-parapet.js).
    b('sand',0,Math.min(D,7.9)/2,8.49,2*m,Math.min(D,7.9),.17);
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
      const stair=true;      // a roof stair opens at the back of the first passage on each side (Fig. 4)
      if(west) b('brick',s*(9.3+L)/2,(D+back)/2,0,L-9.3,D-back,8.65); else b('roof',c,D/2,8.65,L-m,D,.2);
      pierced(F,'lime',c,back-.16,0,L-m,.32,Z,8.65,[1.1,2.15],s*(west?8.3:WALLSTAIR.door)-c);
      const hall=HALLS[side][s];
      for(const [x,hole] of [[e+.18,hall.e],[L-.18,hall.l]]) pierced(F,'lime',s*x,(back+1.1)/2,90,back-1.1,.36,Z,8.65,hole,4-(back+1.1)/2);
      b('lime',s*(e+L)/2,(back+1.1)/2,8.5,L-e,back-1.1,.14);
      b('chalk',s*(e+L)/2,rear-.03,Z+2.5,L-e-.7,.06,.07);
    }
    // Beyond the last room the front is blind to the corner.
    for(const {u,kind,k,half,open} of blind){
      const K=kind==='wide'?'Wide':'Door', W=2*half;
      for(const t of ['pier','jamb','head','back']) p(t+K,u,0,0,0,k);
      if(!open) { b('courtBrick',u,.62,0,W-.1,.7,8.6); b('lime',u,1.04,Z,W,.14,7.5); continue; }
      // a small door with steps in its depth leads into the corner hall (Fig. 4)
      const w=1.24,h=2.2;
      for(const t of [-1,1]) b('courtBrick',u+t*(W+w)/4,.62,0,(W-w)/2-.05,.7,8.6);
      b('courtBrick',u,.62,Z+h,w+.02,.7,8.6-Z-h);
      pierced(F,'lime',u,1.04,0,W,.14,Z,8.6,[w,h]);
      for(const t of [-1,1]) b('eavesWood',u+t*(w/2+.05),.31,Z-.02,.1,.12,h+.1);
      b('eavesWood',u,.31,Z+h,w+.36,.14,.14);
      for(let i=0;i<3;i++) b('floor',u,(.75-.24+.33*i)/2,0,w-.02,.99-.33*i,.275*(i+1));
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
    if(west) roofStairs(F,L,D,m); else for(const s of [1,-1]) wallStair(F,s);
    // From the roof up to the walk behind the breastwork of the outer wall.
    for(let i=0;i<5;i++) b('wallstair',west?13:12,(D-1.5+.3*i+D)/2,8.7,1.6,1.5-.3*i,.15+.253*(i+1));
  }
  // The stairs to the roof (Fig. 4 shows one on each side of every shahneshin; the 1:500 plan too): two flights of fourteen
  // risers in the thickness behind the west talar, coming out on the roof under an open hatch with low walls.
  function roofStairs({b:wide},L,D,m){
   wide('brick',0,10.25,0,5.5,4.7,8.51);
   for(const s of [1,-1]){
    const b=(k,u,...q)=>wide(k,s*u,...q);
    const Z=FLOOR,r=(8.85-Z)/28,g=.27,A=[8.95,10.05],B=[10.25,11.45],mid=7.7-14*g;
    b('brick',(2.75+9.3)/2,12.1,0,6.55,1,8.51); b('brick',(2.7+m)/2,8.4,0,m-2.8,1,8.51);
    b('floor',(mid+9.3)/2,9.45,.02,9.3-mid,1.2,Z-.02);
    b('lime',(2.75+9.3)/2,11.53,Z,6.55,.16,7.41); b('lime',2.8,10.2,Z,.1,2.6,7.41); b('lime',9.25,9.45,Z,.1,1.2,7.41); b('lime',(m+2.75)/2,8.92,Z,m-2.75,.06,7.41);
    b('lime',(mid+9.3)/2,10.15,Z,9.3-mid,.2,7.41); b('lime',8.5,10.85,Z,1.6,1.2,7.41);
    for(let i=0;i<14;i++) b('stair',7.7-g*(i+.5),(A[0]+A[1])/2,Z-.02,g,A[1]-A[0],r*(i+1)+.02);
    b('stair',(2.85+mid)/2,(A[0]+B[1])/2,Z,mid-2.85,B[1]-A[0],14*r);
    for(let i=0;i<14;i++) b('stair',mid+g*(i+.5),(B[0]+B[1])/2,Z,g,B[1]-B[0],r*(15+i));
    // the roof round the hatch
    const h0=4.3,h1=7.7;
    b('roof',h0/2,D/2,8.65,h0,D,.2); b('roof',(h1+L)/2,D/2,8.65,L-h1,D,.2);
    b('roof',(h0+h1)/2,B[0]/2,8.65,h1-h0,B[0],.2); b('roof',(h0+h1)/2,(B[1]+D)/2,8.65,h1-h0,D-B[1],.2);
    for(const v of [B[0]-.09,B[1]+.09]) b('brick',(h0+h1)/2-.09,v,8.85,h1-h0+.18,.18,.9);
    b('brick',h0-.09,(B[0]+B[1])/2,8.85,.18,1.2,.9);
   }
  }
  // Behind the north and south talars the plans draw the same stair along the outer wall. The model's ranges are 1.3 m
  // shallower than the plan's, so it stands wholly in the wall's thickness: a small lobby behind the passage, up along the outer
  // lane, back along the inner one, and out through a gap in the wall's inner face onto the roof.
  function wallStair({b:wide},s){
    const b=(k,u,...q)=>wide(k,s*u,...q), Z=FLOOR,r=(8.85-Z)/28,g=.27,{u0,u1,start:S}=WALLSTAIR,mid=S-14*g,U=(u0+u1)/2,W=u1-u0,h0=4.3;
    b('floor',(S+u1)/2,8.5,.02,u1-S,2.25,Z-.02);
    for(let i=0;i<14;i++) b('stair',S-g*(i+.5),9.12,Z-.02,g,1.02,r*(i+1)+.02);
    b('stair',(u0+mid)/2,8.55,Z,mid-u0,2.2,14*r);
    for(let i=0;i<14;i++) b('stair',mid+g*(i+.5),8.0,Z,g,1.0,r*(15+i));
    // the skins: outer, both ends, the inner face with the door from the passage, the wall between the flights
    b('lime',U,9.63,Z,W,.05,7.4); for(const u of [u0+.03,u1-.03]) b('lime',u,8.55,Z,.06,2.2,7.4);
    b('brick',(u0+S)/2,7.45,0,S-u0,.1,9.75); b('lime',(u0+S)/2,7.52,Z,S-u0,.04,7.5);
    b('lime',(S+u1)/2,7.45,Z+2.15,u1-S,.1,5.35); for(const [p,q] of [[S,WALLSTAIR.door-.55],[WALLSTAIR.door+.55,u1]]) if(q-p>.02) b('lime',(p+q)/2,7.45,Z,q-p,.1,2.2);
    b('lime',(mid+S)/2,8.56,Z,S-mid,.12,7.4); b('lime',(S+u1)/2,8.5,4.2,u1-S,2.2,.1);
    // the walk behind the breastwork goes on above the outer lane; the hatch over the inner one is open to the sky
    b('brick',U,9.09,8.4,W,1.18,1.97); b('brick',(u0+h0)/2,8.0,8.65,h0-u0,1.2,1.72);
    b('roof',(S+u1)/2,7.95,8.65,u1-S,1.1,.2);
    b('brick',(h0+u1)/2,8.56,10.3,u1-h0,.12,.6); for(const u of [h0-.06,u1+.06]) b('brick',u,7.95,10.3,.12,1.1,.6);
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
  // North of the hashti: two plain rooms, the inner one with a sunken basin (Fig. 4), then the small open court with a
  // tree, entered from both sides.
  b('brick',-6.4,6.85,0,.9,11.5,8.65);
  chamber(east,-26.1,-16.5,1.1,12.6,.05,[{side:'u0',at:6.1,size:[1.4,2.3]},{side:'u1',at:6.1,size:[1.4,2.3]}]);
  chamber(east,-16.5,-6.85,1.1,12.6,.05,[{side:'u0',at:6.1,size:[1.4,2.3]}]);
  b('roof',-16.4,.55,8.65,19.4,1.1,.2);
  b('roof',-6.58,6.3,8.65,.58,12.6,.2);
  for(const t of [-1,1]) { b('limestone',-11,6.3+t*1.15,.05,5.1,.2,.24); b('limestone',-11+t*2.45,6.3,.05,.2,2.1,.24); }
  b('pool',-11,6.3,.05,4.7,2.1,.1);
  for(const [u,v,w,d] of [[-30.1,1.31,8,2.62],[-30.1,11.08,8,3.04]]){
    const front=v-d/2<.1?1.1:0;
    b('brick',u,v+front/2,0,w,d-front,8.65);
    b('roof',u,v,8.65,w,d,.2);
  }
  b('brick',-35.25,3.29,0,2.3,4.38,8.65); b('brick',-35.25,9.65,0,2.3,5.9,8.65); b('brick',-35.25,6.09,FLOOR+2.2,2.3,1.24,8.65-FLOOR-2.2);
  for(let i=0;i<4;i++) b('floor',-34.02-(2.35-.36*i)/2-.36*i+0,6.09,0,2.35-.36*i,1.24,.275*(i+1));
  b('roof',-35.25,6.3,8.65,2.3,12.6,.2);
  // a small brick drip edge round the court; it also lets explore mode find the roof right at the walls' faces
  for(const u of [-26.02-.12,-34.18+.12]) b('roof',u,6.09,8.65,.3,7.1,.2);
  for(const t of [-1,1]){
    b('sand',-30.1+t*4.1,6.09,8.83,.22,7.34,.48);
    b('sand',-30.1,6.09+t*3.57,8.83,8,.22,.48);
  }
  b('stone',-30.1,6.09,.001,4.4,4.36,.18);
  b('turf',-30.1,6.09,.181,3.96,3.9,.024);
  b('brick',6.95,6.85,0,1.3,11.5,8.65);
  for(let i=0;i<5;i++) b('wallstair',-20,(11.1+.3*i+12.6)/2,8.7,1.6,1.5-.3*i,.15+.253*(i+1));
  // Corner halls (Fig. 4), plain plaster: nothing is known of their finish. The north-west one joins both wings.
  const plan=frame(0,0,0);
  // They end where the plan has them end, well short of the towers; the ways into the towers run through the mass between
  // (tower-layout.js). Offsets there count from the tower's centre toward the court.
  const [CX,CY]=CENTRE, f=v=>+v.toFixed(4);
  // (cut right down through the mass: the floors are runtime parts, and a face under a floor would stop the walker)
  function mass(k,finish,top,extra=null,cuts=[]){
    const t=TOWERS[k],[ha,hc]=t.hall,A=8.8,C=14,at=(a,c)=>[-t.x*a,-t.y*c];
    const slab=(a0,a1,c0,c1,z0,z1)=>box(a1-a0,c1-c0,z1-z0,...at((a0+a1)/2,(c0+c1)/2),(z0+z1)/2);
    const prism=(p,z0,z1)=>`extrude2d([${(t.x*t.y<0?[...p].reverse():p).map(q=>'('+at(...q).map(f).join(',')+')').join(',')}],${z0},${z1})`;
    const solid='union(['+[slab(1,A,1,hc,-.05,top),slab(1,ha,hc-.05,C,-.05,top),...(extra?[prism(extra,-.05,top)]:[])].join(',')+'])';
    part('corner'+k,finish,cut(solid,`cyl(2.55,${t.z+9.2},segs=48,at=(0,0,${(t.z+8.8)/2}))`,box(t.to,2*PASS.half,t.z+PASS.h+.2,t.to/2,0,(t.z+PASS.h-.2)/2)+' | rot(0,0,'+f(wayAngle(t)*180/Math.PI)+')',...cuts.map(q=>slab(...q))));
    put('corner'+k,t.x*CX,t.y*CY);
  }
  mass('nw','lime',8.5,null,[[...CLOSET.a,...CLOSET.c,-.2,FLOOR+2.6],[...CLOSET.door,CLOSET.c[0]+.5,4.3,-.2,FLOOR+2.2]]);
  mass('sw','brick',8.62);
  { const [a,c]=TOWERS.se.hall; mass('se','lime',8.5,[[a-.1,c-.1],[a+2,c-.1],[a-.1,c+2]]); }
  const far=(k)=>[CX-TOWERS[k].hall[0],CY-TOWERS[k].hall[1]], mainRoof=(x,y)=>block('roof',x*40.1,y*53.1,8.65,7.4,12.6,.2);
  mainRoof(1,1); mainRoof(1,-1); mainRoof(-1,-1);
  chamber(plan,36.4,far('nw')[0],46.8,far('nw')[1],FLOOR,[{side:'u0',at:50.8,size:[2.4,3.4]},{side:'v0',at:40.4,size:[2.4,3.4]},{side:'v1',at:CX-4.2,size:[1.4,2.2]}],false);
  const NX=CX-NE_HALL[0],NY=CY-NE_HALL[1];
  chamber(plan,36.4,NX,-NY,-46.8,FLOOR,[{side:'v1',at:40.4,size:[1.24,2.2]},{side:'u0',at:-52.89,size:[1.24,2.2]}],false);
  block('brick',(NX+43.8)/2,-(46.8+NY)/2,0,43.8-NX,NY-46.8,8.6); block('brick',40.1,-(NY+59.4)/2,0,7.4,59.4-NY,8.6);
  const [SX,SY]=far('se');
  chamber(plan,-SX,-36.4,-SY,-46.8,FLOOR,[{side:'v1',at:-40.4,size:[1.24,2.2]},{side:'v0',at:-SX+.8,size:[1.6,2.6],bare:true},{side:'u0',at:-SY+.8,size:[1.6,2.6],bare:true}],false);
  // The southwest service court is visible between the roof and the outer wall in the overhead photograph. A door with
  // steps joins it to the south wing's last hall; its outer walls are the mass round the tower's way in (mass('sw')).
  block('brick',-36.66,53.1,0,.52,12.6,8.64);
  pierced(plan,'brick',-40.1,47.06,0,6.36,.52,FLOOR,8.64,[1.24,2.2],-.3); 
  for(const t of [-1,1]) block('brick',-40.4+t*1.91+(t>0?.15:-.13),47.06,0,t>0?2.86:2.26,.52,FLOOR);
  for(let i=0;i<4;i++) block('floor',-40.4,46.8+(1.6-.36*i)/2,0,1.24,1.6-.36*i,.275*(i+1));
  block('limestone',-40.1,53.1,0,6.36,11.56,.08);
  hammam({...kit,lintel},east);
}
