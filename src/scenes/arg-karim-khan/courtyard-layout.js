// Sculta plan in metres (+x north, +y west). The two narrow cross paths
// separate the restored central flower beds from the larger citrus plots.
// Survey, figs. 1, 2 and 12: https://nbsh.basu.ac.ir/article_3527.html
export const sidePool = 31.5;
export const channel = { east:-42.1, west:36.9, width:3.9, basinWidth:11.7, basinDepth:7.1 };
export const plots = [
  { east:-40.4, west:-7.7, rows:8 },
  { east:-6.2, west:6.2, rows:3 },
  { east:7.7, west:channel.west-.45, rows:7 }
];
// Field measurement of the two 1.40 m flanking walks, p. 248.
export const bedWidth=25.2, bedCenter=channel.width/2+1.4+bedWidth/2;

// Leave the central walks clear. The pots are tucked against the stone
// coping, standing on the lower plinth at the two scalloped pools.
export function planters(visit) {
  for(const s of [-1,1]){
    for(let j=-12;j<=12;j++) visit(s*(channel.width/2+.218),j*3.03,j+12,0);
    for(const t of [-1,1]){
      for(const y of [-3.69,-1.32,1.32,3.69]) visit(s*sidePool+t*2.49,y,2,.065);
      for(const u of [-1,1]) visit(s*sidePool+t*1.56,u*5.18,2,.065);
    }
  }
}

// Rims are lower than a walking step. Fill the wet area with overlapping
// collision discs, tapering the ends to leave the side paths passable.
// the service court's basin: middle (plan axes) and size
export const serviceBasin=[-40.1,52.6,4.1,7];
export function basinPosts(posts) {
  const { east,west,width,basinWidth,basinDepth }=channel;
  const row=(x,y,w,d)=>{
    const r=Math.min(w,d)/2, n=Math.ceil(Math.abs(w-d)/.7);
    for(let i=0;i<=n;i++){
      const t=n?i/n-.5:0;
      posts.push([x+t*(w-2*r),-y+t*(d-2*r),r]);
    }
    // Smaller nested discs cover the four square corners.
    for(let a=.4;a<r;a*=1.8) for(const u of [-1,1]) for(const v of [-1,1])
      posts.push([x+u*(w/2-a),-y+v*(d/2-a),a]);
  };
  row(0,(east+west)/2,width,west-east);
  row(0,west+basinDepth/2,basinWidth,basinDepth);
  row(...serviceBasin);
  for(const s of [-1,1]){
    row(s*sidePool,-34.72,1.93,3.23);
    row(s*sidePool,0,4.6,7.94);
    for(const t of [-1,1]) for(const [z,r] of [[4.1,1.48],[5.11,.75],[5.8,.43],[6.33,.23]])
      posts.push([s*sidePool,t*z,r]);
  }
}
