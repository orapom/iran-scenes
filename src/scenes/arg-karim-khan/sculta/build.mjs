// Run node src/scenes/arg-karim-khan/sculta/build.mjs [path-to-save.glb] with sculta 0.4.7.
// North is +x, west is +y, Z up in Sculta. Exported glTF and the browser use Y up, east +z.
import { execFileSync } from 'node:child_process';
import { writeFileSync, mkdtempSync, unlinkSync, rmdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const f = n => +n.toFixed(5);
const tuple = a => '(' + a.map(f).join(',') + ')';
const list = a => '[' + a.map(tuple).join(',') + ']';
const box = (w,d,h,x=0,y=0,z=h/2) => `box(${tuple([w,d,h]).slice(1,-1)},at=${tuple([x,y,z])})`;
const cut = (solid,...cuts) => solid + ' | cut(union([' + cuts.join(',') + ']))';
const profile = (p,a,b) => `extrude2d(${list(p)},${f(-b)},${f(-a)}) | rot(90,0,0)`;
const turn = (solid,a) => solid+' | rot(0,0,'+f(a)+')';
const lathe = (p,n=80) => `revolve(${list(p)},segs=${n})`;
const range = (n,fn) => Array.from({length:n},(_,i)=>fn(i));
const pair = fn => [-1,1].map(fn);
function arch(w,base,spring,h,x=0,n=8) {
  // A nearly vertical abutment rounding into two arcs and a pointed head.
  const side = range(n,i=>{
    const t=i/n;
    return [w/2*(1-.95*t*t-.05*t),spring+h*(1.45*t-.45*t*t)];
  });
  return [[-w/2,base],...side.map(([u,v])=>[-u,v]),[0,spring+h],...side.reverse(),[w/2,base]].map(([u,v])=>[x+u,v]);
}
import { TOWERS, ROOM, WELL, CLOSET, PASS, storeys, sector, wayAngle, WALLSTAIR } from '../tower-layout.js';
const definitions = new Map(), placements = new Map();
function part(name,surface,expr,smooth=0) {
  definitions.set(name,{surface,expr:expr + (smooth?' | smooth('+smooth+')':' | flat()')});
  placements.set(name,[]);
}
function put(name,x,y,z=0,angle=0,scale=[1,1,1]) {
  placements.get(name).push({at:[x,y,z],rot:Array.isArray(angle)?angle:[0,0,angle],scale});
}
function block(type,x,y,z,w,d,h,angle=0) {
  const name = type+'Block';
  if(!definitions.has(name)) part(name,type,box(1,1,1));
  put(name,x,y,z,angle,[w,d,h]);
}
// Curtain walls. The walk is inset under a pierced breastwork, built in short bays so
// opening profiles and the stepped merlons can be shared by all four sides.
const tooth = [[-.30,0],[-.30,.075],[-.22,.075],[-.22,.15],[-.14,.15],[-.14,.225],[-.06,.225],[-.06,.30],
  [.06,.30],[.06,.225],[.14,.225],[.14,.15],[.22,.15],[.22,.075],[.30,.075],[.30,0]];
part('tooth','brick',profile(tooth,-.19,.19)+' | cut('+box(.092,.55,.068,0,0,.111)+')');
const bay=4;
part('parapet','brick',cut(box(bay,.45,1.33),profile(arch(.415,.45,.74,.305,0,4),-.35,.35),
  // three square holes at even steps between one opening and the next; the middle one falls on the joint of two bays
  ...[-2,-1,1,2].map(x=>box(.14,.6,.15,x,0,.7))));
// The support under each opening: a thin slab on brick courses that step back to the wall.
part('support','brick','union(['+[[.48,.3,.055,0],[.42,.25,.075,.055],[.34,.18,.075,.13],[.24,.1,.07,.205]].map(([w,d,h,z])=>box(w,d+.05,h,0,.025-d/2,-z-h/2)).join(',')+'])');
// `steps`: where the steps from the roof reach the walk. The wall is cut into blocks there so that explore mode, which
// judges a face by its middle, sees the low riser at the steps and not the height of the whole face.
// `hollow`: stretches along it that hold a roof stair: only the outer leaf stands there. The bodies end inside the towers' masonry,
// clear of the rooms within.
function wall(d,L,angle,steps,entry=false,hollow=[]){
  const a=angle*Math.PI/180;
  const at=(x,y)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
  const run=(m,x,y,z,w,t,h)=>block(m,...at(x,-d+y),z,w,t,h,angle);
  const E=entry||L===46?42.3:57.9, leaves=entry?pair(s=>[s*(E+1.26)/2,E-1.26]):[[0,E*2]];
  for(const [x,w] of leaves) {
    const cuts=[x-w/2,...[steps-1.1,steps+1.1,...hollow.flat()].filter(c=>c>x-w/2&&c<x+w/2).sort((p,q)=>p-q),x+w/2];
    for(let i=1;i<cuts.length;i++){
      const m=(cuts[i-1]+cuts[i])/2,l=cuts[i]-cuts[i-1],t=WALLSTAIR.leaf;
      if(!hollow.some(([p,q])=>m>p&&m<q)){
        run('ashlar',m,1.46,-.08,l,3.08,2.52); run('brick',m,1.5,2.44,l,3,7.93); run('trim',m,1.4,2.41,l,3,.09);
      }else{
        run('ashlar',m,(t-.08)/2,-.08,l,t+.08,2.52); run('brick',m,t/2,2.44,l,t,7.93); run('trim',m,(t-.1)/2,2.41,l,t+.1,.09);
      }
    }
  }
  if(entry) run('brick',0,1.5,3.14,2.52,3,7.23);
  const count=Math.round(2*L/bay), pitch=2*L/count;
  for(let i=1;i<count-1;i++){      // the first and last bays would stand inside the towers
    const x=-L+(i+.5)*pitch;
    put('parapet',...at(x,-d+.225),10.37,angle,[pitch/bay,1,1]);
    run('trim',x,.19,10.765,.5,.66,.076);
    put('support',...at(x,-d),10.53,angle);
    for(let k=-2;k<=2;k++) put('tooth',...at(x+k*pitch/5,-d+.22),11.70,angle);
  }
}
wall(62.4,46,0,20,true);
wall(62.4,46,180,-13);
const stairs=[[-WALLSTAIR.u1,-WALLSTAIR.u0],[WALLSTAIR.u0,WALLSTAIR.u1]];
wall(46.8,62,90,-12,false,stairs);
wall(46.8,62,-90,-12,false,stairs);

// East doorway, stone tympanum and tile recess. The tunnel continues into the east range.
part('portal','limestone',box(3.36,.33,5.035)+' | cut('+profile(arch(2.55,-.1,3.15,1.39),-.25,.25)+')');
put('portal',0,-62.54);
part('tympanum','sand',profile(arch(2.58,3.14,3.154,1.405),-.045,.055));
put('tympanum',0,-62.52);
for (const s of [-1,1]) {
  block('trim',s*1.423,-62.716,.06,.045,.08,3.12);
  block('limestone',s*1.572,-62.711,.04,.067,.057,4.73);
  block('trim',s*1.683,-62.445,5.035,.08,.142,4.03);
}
block('limestone',0,-62.711,4.75,3.2,.057,.07);
block('wood',0,-62.33,3.036,2.58,.445,.11);
block('trim',0,-62.445,9.065,3.447,.142,.11);
block('mural',0,-62.474,5.035,3.28,.069,4.03);

// Three slight setbacks follow the change in brick bond. The wall is continuous
// behind the patterned courses, with a hollow rampart and an open lookout on top.
const BASE=lathe([[0,-.94],[6.09,-.94],[6,1.85],[5.96,1.93],[0,1.93]]);
const DRUM=lathe([[0,1.93],[5.94,1.93],[5.83,3.86],[5.86,3.9],[5.86,4.01],
  [5.81,4.01],[5.76,5.21],[5.80,5.21],[5.79,5.30],[5.75,5.30],[5.67,6.93],[5.71,6.96],
  [5.7,7.1],[5.66,7.10],[5.55,9.23],[5.6,9.24],[5.6,9.35],[5.54,9.4],[5.35,13.04],
  [5.37,13.04],[5.37,13.13],[0,13.13]],96);
part('base','ashlar',BASE,22); part('drum','tower',DRUM,17);
// The towers that can be entered: the same shells, hollowed from the ground floor to under the top, with the way in cut
// toward the court and the hatch of the last flight in the top. Nothing of this shows on the outside.
for(const [k,t] of Object.entries(TOWERS)){
  const a=wayAngle(t)*180/Math.PI, w=2*PASS.half+(t.lean||k==='sw'?.9:.3), last=storeys(t).flights[2];
  const bore=(z0,z1)=>[`cyl(${f(ROOM+.1)},${f(z1-z0)},segs=48,at=${tuple([0,0,(z0+z1)/2])})`,box(7,w,t.z+PASS.h+1.6,3.5,0,(t.z+PASS.h-.8)/2)+' | rot(0,0,'+f(a)+')',
    // the corner hall reaches into the drum's circle (not in the south-west, where the drum stands free in the open court)
    ...(k==='sw'?[]:[box(8,8,z1>5?8.61-z0+2:z1-z0+.2,-t.x*(1.9+4),-t.y*(1.9+4),z1>5?(8.61+z0-2)/2:(z0+z1)/2)]),
    ...(k==='nw'?[box(CLOSET.a[1]-CLOSET.a[0]+.2,CLOSET.c[1]-CLOSET.c[0]+.2,3.2,-(CLOSET.a[0]+CLOSET.a[1])/2,-(CLOSET.c[0]+CLOSET.c[1])/2,t.z+1.4)]:[])];
  part('base'+k,'ashlar',cut(BASE,...bore(-1.2,2.6)),22);
  part('drum'+k,'tower',cut(DRUM,...bore(1.2,12.86),`extrude2d(${list(sector(last.from,last.to,WELL,ROOM+.02))},12.7,13.4)`),17);
}
const holes = [];
for(let i=0;i<12;i++){
  holes.push(turn(profile(arch(.43,13.191,13.727,.32,0,4),-5.83,-4.56),i*30+1.5));
  for(const d of [7.5,15,22.5]) holes.push(turn(box(.094,1.3,.16,0,-5.21,13.533),i*30+1.5+d));
}
part('crown','brick',cut(lathe([[4.93,13.13],[5.35,13.13],[5.27,14.63],[5.29,14.65],[5.29,14.7],[4.93,14.7],[4.93,13.13]],96),...holes),17);
const cap=profile(tooth,-5.277,-4.94)+' | cut('+box(.093,.6,.063,0,-5.11,.113)+')';
part('diadem','brick','union(['+range(48,i=>turn(cap,7.5*i+1.5)).join(',')+'])');
for(const x of [-45.2,45.2]) for(const y of [-60.8,60.8]){
  const lean = x<0&&y<0?-5.1:0, a=lean*Math.PI/180;
  const k=Object.keys(TOWERS).find(q=>TOWERS[q].x*x>0&&TOWERS[q].y*y>0)||'';
  for(const m of ['base'+k,'drum'+k,'crown']) put(m,x,y,0,[0,lean,0]);
  put('diadem',x+14.7*Math.sin(a),y,14.7*Math.cos(a),[0,lean,0]);
  // two long spouts, one beside each adjoining wall, two metres under the openings
  const g='gutter'+(k||'ne'), one=cut(profile([[5.2,10.99],[6.32,10.89],[6.32,11.05],[5.2,11.17]],-.1,.1),profile([[5.1,11.075],[6.4,10.945],[6.4,11.3],[5.1,11.3]],-.055,.055));
  part(g,'trim','union(['+[[-y,x],[y,-x]].map(([p,q])=>turn(one,Math.atan2(Math.sign(p),Math.sign(q))*180/Math.PI)).join(',')+'])');
  put(g,x,y,0,[0,lean,0]);
}


import { interiors } from './interiors.mjs';
interiors({part,put,block,box,cut,profile,lathe,range,arch,turn});

import { roofs } from './roofs.mjs';
roofs({part,put,block,box});
import { footing } from './footing.mjs';
footing({part,put,list});

import { square } from './square.mjs';
square({block});

import { waterworks } from './water.mjs';
waterworks({part,put,block,lathe,list});

// West windcatcher: eleven lancet vents rise above a rhombus band.
part('windcatcher','brick',cut(box(5.9,3.8,6.17),
  ...range(11,i=>profile(arch(.34,2.93,5.68,.31,(i-5)*.46,4),-2.05,2.05))));
put('windcatcher',5.21,54.1,10.07);
block('brick',5.21,54.1,8.65,5.9,3.8,1.42);
block('sand',5.21,54.1,16.24,6.38,4.23,.215);
block('sand',5.21,54.1,12.79,6.05,3.94,.135);
block('trim',5.21,54.1,11.19,6.03,3.91,.12);
part('lozenge','trim',profile([[0,-.35],[.35,0],[0,.35],[-.35,0]],-.045,.045));
for(let i=0;i<8;i++) put('lozenge',2.72+.712*i,52.185,12.02);
// Export both the human-readable source and compact code for the scene loader.
import { pack } from './pack.mjs';
let source='# Citadel, Shiraz. Metres, Z up, north +X, west +Y. Generated by build.mjs.\n';
for(const [name,{expr,surface}] of definitions) {
  const p=placements.get(name);
  if(!p.length) continue;
  source+='\n# '+surface+'\n_'+name+' = '+expr+'\n';
  source+='inst(_'+name+',at='+list(p.map(x=>x.at))+',rot='+list(p.map(x=>x.rot))+',scale='+list(p.map(x=>x.scale))+',name="'+name+'")\n';
}
const path=fileURLToPath(new URL('./citadel.sculta',import.meta.url));
writeFileSync(path,source);
const temp=mkdtempSync(join(tmpdir(),'arg-mesh-'));
const file=process.argv[2]||join(temp,'citadel.glb');
try {
  execFileSync('sculta',['eval','--strict','--scene','-o',file,path],{stdio:'inherit'});
  pack(file,definitions);
  if(!process.argv[2]) unlinkSync(file);
} finally {
  rmdirSync(temp);
}
