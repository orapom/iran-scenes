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
  ...[-1.92,-.76,1.02].map(x=>box(.095,.6,.135,x,0,.69))));
function wall(d,L,angle,entry=false){
  const a=angle*Math.PI/180;
  const at=(x,y)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
  const run=(m,x,y,z,w,t,h)=>block(m,...at(x,-d+y),z,w,t,h,angle);
  const leaves=entry?pair(s=>[s*(L+1.26)/2,L-1.26]):[[0,L*2]];
  for(const [x,w] of leaves) {
    run('ashlar',x,1.46,-.08,w,3.08,2.52);
    run('brick',x,1.5,2.44,w,3,7.93);
    run('trim',x,1.4,2.41,w,3,.09);
  }
  if(entry) run('brick',0,1.5,3.14,2.52,3,7.23);
  const count=Math.round(2*L/bay), pitch=2*L/count;
  for(let i=0;i<count;i++){
    const x=-L+(i+.5)*pitch;
    put('parapet',...at(x,-d+.225),10.37,angle,[pitch/bay,1,1]);
    run('trim',x,.19,10.765,.5,.66,.076);
    for(let k=-2;k<=2;k++) put('tooth',...at(x+k*pitch/5,-d+.22),11.70,angle);
  }
}
wall(62.4,46,0,true);
wall(62.4,46,180);
wall(46.8,62,90);
wall(46.8,62,-90);

// East doorway, stone tympanum and tile recess. The tunnel continues into the east range.
part('portal','limestone',box(3.36,.33,5.035)+' | cut('+profile(arch(2.55,-.1,3.15,1.39),-.25,.25)+')');
put('portal',0,-62.54);
part('tympanum','sand',profile(arch(2.58,3.14,3.154,1.405),-.045,.055));
put('tympanum',0,-62.52);
for (const s of [-1,1]) {
  block('trim',s*1.423,-62.716,.06,.045,.08,3.12);
  block('limestone',s*1.572,-62.711,.04,.067,.057,4.73);
  block('wood',s*1.227,-61.75,.02,.115,1.34,3.08);
  for(const h of [.45,1.4,2.76]) block('iron',s*1.156,-61.75,h,.04,1.34,.063);
  block('trim',s*1.683,-62.445,5.035,.08,.142,4.03);
}
block('limestone',0,-62.711,4.75,3.2,.057,.07);
block('wood',0,-62.33,3.036,2.58,.445,.11);
block('trim',0,-62.445,9.065,3.447,.142,.11);
block('mural',0,-62.474,5.035,3.28,.069,4.03);

// Three slight setbacks follow the change in brick bond. The wall is continuous
// behind the patterned courses, with a hollow rampart and an open lookout on top.
part('base','ashlar',lathe([[0,-.94],[6.09,-.94],[6,1.85],[5.96,1.93],[0,1.93]]),22);
part('drum','tower',lathe([[0,1.93],[5.94,1.93],[5.83,3.86],[5.86,3.9],[5.86,4.01],
  [5.81,4.01],[5.76,5.21],[5.80,5.21],[5.79,5.30],[5.75,5.30],[5.67,6.93],[5.71,6.96],
  [5.7,7.1],[5.66,7.10],[5.55,9.23],[5.6,9.24],[5.6,9.35],[5.54,9.4],[5.35,13.04],
  [5.37,13.04],[5.37,13.13],[0,13.13]],96),17);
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
  for(const m of ['base','drum','crown']) put(m,x,y,0,[0,lean,0]);
  put('diadem',x+14.7*Math.sin(a),y,14.7*Math.cos(a),[0,lean,0]);
}


// Inward-looking rooms around the 72.8 x 93.6 m court. Projected sills,
// paired turned columns and glazed orosi sit inside true vaulted recesses.
part('bay','sand',box(4.8,1.55,8.65,0,.775)+' | cut('+profile(arch(3.63,.62,5.16,2.12),-.18,.83)+')');
part('orosi','glass',profile(arch(3.595,.629,5.16,2.09),-.03,.035));
part('blind','limestone',profile(arch(3.77,.45,4.51,2.48),-.03,.035));
part('column','wood',lathe([[0,.55],[.49,.55],[.49,.84],[.42,.89],[.41,1.04],[.35,1.08],[.27,1.22],
  [.245,1.35],[.22,7.77],[.275,7.87],[.28,8.04],[.45,8.28],[.48,8.37],[0,8.37]],12));
part('portico','sand',box(15.2,5.75,10.07,0,2.875)+' | cut('+box(12.8,5.55,8,0,2.365,4.53)+')');
part('entryVault','brick',cut(box(5.6,12.6,8.64,0,6.3),profile(arch(3.76,-.1,3.21,2.18),.735,12.8),box(2.53,2,3.44,0,.34,1.63),profile(arch(3.86,.55,5.3,2.13),-.3,.58)));
function rangeWall(d,length,depth,a,entry=false){
  const theta=a*Math.PI/180;
  const at=(x,y)=>[x*Math.cos(theta)-(d+y)*Math.sin(theta),x*Math.sin(theta)+(d+y)*Math.cos(theta)];
  const b=(surface,x,y,z,w,t,h)=>block(surface,...at(x,y),z,w,t,h,a);
  const margin=entry?2.8:7.6, n=Math.round((length-margin)/4.8), p=(length-margin)/n;
  for(const s of [-1,1]){
    for(let j=0;j<n;j++){
      const x=s*(margin+(j+.5)*p);
      put('bay',...at(x,0),0,a,[p/4.8,1,1]);
      if(!entry) put('orosi',...at(x,.816),0,a,[p/4.8,1,1]);
      if(entry) continue;
      b('wood',x,.694,.62,.083,.19,6.58);
      for(const y of [.61,4.77]) b('wood',x,.695,y,p*.75,.18,.11);
    }
    b('brick',s*(length+margin)/2,(depth+1.55)/2,0,length-margin,depth-1.55,8.65);
    b('ashlar',s*(length+margin)/2,-.32,.01,length-margin,.85,.56);
    b('trim',s*(length+margin)/2,-.18,8.35,length-margin,.53,.24);
    b('roof',s*(length+margin)/2,depth/2,8.65,length-margin,depth,.2);
    b('sand',s*(length+margin)/2,.18,8.8,length-margin,.35,.46);
  }
  if(entry) {
    put('entryVault',...at(0,0),0,a);
    b('roof',0,depth/2,8.64,5.6,depth,.2);
  } else {
    put('portico',...at(0,0),0,a);
    b('brick',0,(5.75+depth)/2,0,15.2,depth-5.75,10.07);
    b('roof',0,depth/2-.18,10.07,15.44,depth+.36,.25);
    b('wood',0,-.065,8.31,12.8,.75,.48);
    b('trim',0,-.15,9.64,15.23,.5,.22);
    for(const x of [-3.94,3.94]) put('orosi',...at(x,5.105),.14,a);
    put('blind',...at(0,5.096),.14,a);
    for(const s of [-1,1]){
      put('column',...at(s*2.8,.48),0,a);
      b('wood',s*2.8,.48,8.09,1.21,1.24,.27);
      b('ashlar',s*2.8,.48,.56,1.1,1.1,.49);
    }
    b('ashlar',0,-.35,0,15.2,1,.535);
    b('ashlar',0,-1.05,0,10,.4,.355);
    b('ashlar',0,-1.45,0,10,.4,.174);
  }
}
rangeWall(46.8,36.4,12.6,0);
rangeWall(46.8,36.4,12.6,180,true);
rangeWall(36.4,46.8,7.4,90);
rangeWall(36.4,46.8,7.4,-90);
for(const x of [-40.1,40.1]) for(const y of [-53.1,53.1]) block('brick',x,y,0,7.4,12.6,8.64);
part('bath','roof',lathe([[0,0],[1,0],[1,.18],[.9,.47],[.7,.67],[.47,.85],[.21,.94],[.14,.95],[.14,1.06],[0,1.06]],24),28);
for(const [x,r] of [[-6.6,3.48],[-11.2,1.02],[-14.2,1.53],[-18.6,2.15],[-22,1.1],[-26.6,2.36],[-31.6,1.72]])
  put('bath',x,-54.8,8.83,0,[r,r,r*.59]);

// Axial channel, broad western basin, and the two lateral pools.
for(const [x,y,w,d] of [[0,-1.5,2.72,79],[0,40.9,10.8,5.8],[-33,0,3.1,9],[33,0,3.1,9]]){
  block('limestone',x,y,.001,w+.57,d+.57,.18);
  block('water',x,y,.181,w,d,.012);
}
for(const s of [-1,1]) for(const [y,d] of [[-22.75,30.1],[0,12.4],[22.75,30.1]]) {
  block('trim',s*16.77,y,0,26.41,d,.18);
  block('turf',s*16.77,y,.18,25.92,d-.46,.02);
}

// West windcatcher: eleven lancet vents rise above a rhombus band.
part('windcatcher','brick',cut(box(5.9,3.8,6.17),
  ...range(11,i=>profile(arch(.34,2.93,5.68,.31,(i-5)*.46,4),-2.05,2.05))));
put('windcatcher',5.21,54.1,10.07);
block('sand',5.21,54.1,16.24,6.38,4.23,.215);
block('sand',5.21,54.1,12.79,6.05,3.94,.135);
block('trim',5.21,54.1,11.19,6.03,3.91,.12);
part('lozenge','trim',profile([[0,-.35],[.35,0],[0,.35],[-.35,0]],-.045,.045));
for(let i=0;i<8;i++) put('lozenge',2.72+.712*i,52.185,12.02);
part('jet','brass',lathe([[0,0],[.087,0],[.057,.095],[.036,.098],[.03,.075],[0,.075]],12));
for(let i=-15;i<=15;i++) put('jet',0,i*2.47,.192);
part('urn','pot',lathe([[0,0],[.145,0],[.25,.254],[.264,.254],[.264,.29],[.205,.29],[.205,.26],[0,.26]],14),25);
for(let i=-12;i<=12;i++) for(const s of [-1,1]) put('urn',s*1.86,i*3.03,.005);
for(const s of [-1,1]) block('limestone',s*1.41,-1.5,.18,.135,79,.075);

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
