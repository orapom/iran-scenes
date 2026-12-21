// The standing-seam covers follow the overhead photograph.
// Pitches, supports and heights are estimates. x and y are plan axes.
export function roofs({part,put,block,box}) {
  const high=(x,y)=>(Math.abs(x)<7.72&&y>46)||(Math.abs(y)<7.72&&Math.abs(x)>36);
  const base=(x,y)=>high(x,y)?10.32:Math.abs(x)>36.4&&Math.abs(y)>46.8?8.64:8.85;
  function cover(x,y,w,d,across=false) {
    // u along eaves, v up the pitch. The change in level at the iwans
    // means the legs on one frame can stand on two different roofs.
    const xy=(u,v)=>across?[x-v,y+u]:[x+u,y+v];
    const pitch=.072, angle=Math.atan(pitch)*180/Math.PI, slope=Math.hypot(1,pitch);
    const h=high(x,y)?10.95:10.46;
    const beam=(name,u,z,width,height)=>block(name,...xy(u,0),z,
      across?d*slope:width,across?width:d*slope,height,across?[0,angle,0]:[angle,0,0]);
    for(const t of [-1,1]) {
      const v=t*(d*.5-.28),top=h+v*pitch;
      const bays=Math.ceil(w/5);
      for(let i=0;i<=bays;i++){
        const [a,b]=xy((i/bays-.5)*(w-.56),v);
        const z=base(a,b);
        block('iron',a,b,z,.087,.087,top-z);
      }
      block('iron',...xy(0,v),top-.12,w-.15,.113,.12,across?90:0);
    }
    beam('sheet',0,h,w,.075);
    const n=Math.ceil(w/.78);
    for(let i=1;i<n;i++) beam('sheet',(i/n-.5)*w,h+.068,.046,.05);
  }
  for(const x of [-41.5,41.5]){
    cover(x,-6.1,6.5,4.1,true);
    cover(x,5.6,6.6,4.1,true);
  }
  cover(-40.1,39.45,13.9,7.36,true);
  cover(40.1,43.1,16.8,6.3,true);
  // A narrow cantilever over the inner edge of the southwest service court.
  for(const y of [47.06,51.73,56.4]){
    block('iron',-36.65,y,8.64,.14,.14,1.82);
    block('iron',-38.04,y,10.32,3.12,.13,.14);
  }
  block('sheet',-38.04,51.73,10.46,3.15,9.88,.075);
  for(let i=-6;i<=6;i++) block('sheet',-38.04,51.73+i*.72,10.535,3.15,.044,.04);
  cover(25.46,57.15,6.56,4.4);
  cover(-6.35,57.04,6.84,4.48);
  cover(-17.6,56.77,6.8,5.15);
  cover(41.47,-54.74,5.84,3.08,true);
  cover(-6.6,-49.2,4.12,2.24);

  // Short edge walls around the gate vault, bath skylights and service yards.
  for(const x of [-36.37,-6.4,6.34,16.1,36.38])
    block('sand',x,-53.1,8.84,.24,12.6,.49);
  block('sand',-21.4,-56.78,8.84,29.7,.27,.58);
  block('sand',12.84,-56.78,8.84,12.55,.26,.38);
  for(const s of [-1,1]) {
    block('sand',s*36.47,53.1,8.64,.28,12.6,.7);
    for(const side of [-1,1])
      block('sand',s*40.1,side*46.75,8.62,7.42,.24,.72);
  }
  // Low square vents with a stone head and shaded throat.
  part('vent','sand',box(.99,.99,.48)+' | cut('+box(.63,.63,.54,0,0,.32)+')');
  for(const [x,y] of [[-40.28,21],[-41,-22],[39.75,-24],[23.61,52.58],[-30.1,52.77],[13,-52.08]]){
    put('vent',x,y,8.84);
    block('iron',x,y,8.894,.65,.65,.03);
  }
}
