import { planters, plots, bedCenter, bedWidth, sidePool, channel, serviceBasin } from '../courtyard-layout.js';

// Dimensions and proportions from the courtyard survey (figs. 1–2).
// North is +x. The three pools have their long sides parallel to each iwan.
export function waterworks({part,put,block,lathe,list}) {
  const prism=(p,z,top)=>'extrude2d('+list(p)+','+z+','+top+')';
  // Mirror one quarter of the 4.60 m fluted coping. Four circular lobes
  // lead from the straight 7.94 m run to the concave pointed end.
  function pointed(inset) {
    const a=2.3-inset, end=6.72-inset*1.8;
    const quarter=[[a,3.97]];
    for(let j=0;j<4;j++) for(let k=1;k<=4;k++){
      const t=k*Math.PI/8;
      quarter.push([a-.23*(j+1-Math.cos(t)),3.97+.23*(j+Math.sin(t))]);
    }
    for(let j=1;j<8;j++){
      const t=j/8;
      quarter.push([(a-.92)*(1-t)*(1-.42*t),4.89+t*(end-4.89)]);
    }
    const half=[...quarter,[0,end],...quarter.slice().reverse().map(([x,y])=>[-x,y])];
    return [...half,...half.map(([x,y])=>[-x,-y])];
  }
  const outer=[[2.6,4.25],[0,7],[-2.6,4.25],[-2.6,-4.25],[0,-7],[2.6,-4.25]];
  part('poolPlinth','limestone',prism(outer,.001,.065));
  part('poolLip','limestone',prism(pointed(0),.064,.204)+' | cut('+prism(pointed(.225),.05,.22)+')');
  part('poolMirror','water',prism(pointed(.22),.065,.15));
  part('nozzle','stone',lathe([[0,0],[.108,0],[.067,.242],[.058,.25],[.026,.25],[.02,.21],[0,.21]],16),26);
  part('jet','brass',lathe([[0,0],[.087,0],[.057,.068],[.036,.072],[.03,.05],[0,.05]],12));
  // The two narrow eastern outlets end in small receiving tanks.
  // Widths and depths of these recesses and the service pool are estimated.
  function tank(x,y,w,d,h,z=0){
    block('stone',x,y,z,w,d,.045);
    for(const s of [-1,1]){
      block('limestone',x+s*(w-.16)/2,y,z+.045,.16,d,h);
      block('limestone',x,y+s*(d-.16)/2,z+.045,w-.32,.16,h);
    }
    block('pool',x,y,z+.045,w-.32,d-.32,h-.04);
  }
  for(const x of [-sidePool,sidePool]){
    for(const m of ['poolPlinth','poolLip','poolMirror']) put(m,x,0);
    for(const y of [-4.14,0,4.14]) put('nozzle',x,y,.065);
    block('stone',x,-20.0525,.001,.44,26.105,.036);
    for(const s of [-1,1]) block('limestone',x+s*.16,-20.0525,.037,.12,26.105,.065);
    block('pool',x,-20.0525,.037,.2,26.105,.028);
    tank(x,-34.72,1.93,3.23,.068);
  }
  tank(...serviceBasin,.26,.08);

  // The stone surround joins the channel and the rectangular western
  // basin as a single T. Its upper edge has a half-round stone roll.
  const {east,west,width,basinWidth,basinDepth}=channel;
  function outline(inset){
    const a=width/2-inset,b=basinWidth/2-inset,c=west+inset,d=west+basinDepth-inset,e=east+inset;
    return [[a,e],[a,c],[b,c],[b,d],[-b,d],[-b,c],[-a,c],[-a,e]];
  }
  part('channelRim','limestone',prism(outline(0),.001,.161)+' | cut('+prism(outline(.16),.055,.21)+')');
  part('channelWater','water',prism(outline(.156),.055,.15));
  put('channelRim',0,0); put('channelWater',0,0);
  part('roll','limestone',lathe([[0,0],[.08,0],[.08,1],[0,1]],16),28);
  const edge=outline(.08);
  edge.forEach(([x,y],i)=>{
    const [u,v]=edge[(i+1)%edge.length];
    const xAxis=x!==u;
    put('roll',Math.min(x,u),Math.min(y,v),.16,xAxis?[0,90,0]:[-90,0,0],[1,1,Math.hypot(u-x,v-y)]);
  });
  for(let i=0;i<28;i++) put('jet',0,east+(i+.5)*(west-east)/28,.092);
  for(const x of [-2.83,0,2.83]) put('nozzle',x,west+basinDepth/2,.055);
  part('urn','pot',lathe([[0,0],[.145,0],[.25,.254],[.264,.254],[.264,.29],[.205,.29],[.205,.26],[0,.26]],14),25);
  planters((x,y,i,h)=>put('urn',x,y,h));
  for(const s of [-1,1]) for(const {east,west} of plots){
    const y=(east+west)/2,d=west-east;
    block('trim',s*bedCenter,y,0,bedWidth,d,.075);
    block('turf',s*bedCenter,y,.075,bedWidth-.38,d-.38,.018);
  }
}
