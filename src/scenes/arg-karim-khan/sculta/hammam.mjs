// Bath on the southeast corner of the site plan. Centres, columns and turns
// follow the drawing. Slab levels and the small openings are estimated.
export function hammam({part,lathe,box,lintel},east) {
  const {b,p,sub}=east;
  const F=-.9;
  b('bathfloor',22,6.3,F-.28,29.2,12.6,.28);
  b('roof',21.35,6.3,8.65,30.1,12.6,.2);
  b('brick',21.35,6.3,7.82,30.1,12.6,.83);
  part('cupola','roof',lathe([[0,0],[1,0],[1,.18],[.9,.47],[.7,.67],[.47,.85],[.21,.94],[.14,.95],[.14,1.06],[0,1.06]],24),28);
  for(const [x,v,r] of [[9.6,6.2,1.64],[14.3,6.2,2.6],[19,6.2,1.59],[23.4,3.2,1.3],[30.7,6.4,3.22]])
    p('cupola',x,v,8.83,0,r,r,r*.59);

  // The short stair turns diagonally into the octagon.
  b('brick',33.88,.54,2.43,5.04,1.08,6.22);
  for(const [x,w] of [[32.76,2.96],[36.16,.48]]){
    b('brick',x,.54,1.2,w,1.08,1.23);
    b('ashlar',x,.51,0,w,1.14,1.2);
  }
  for(const s of [-1,1]) b('wood',35.1+s*.79,.025,0,.12,.21,2.43);
  b('wood',35.1,.025,2.32,1.6,.21,.13);
  for(let i=0;i<5;i++) b('bathfloor',35.1,.21+i*.417,F,1.68,.42,.9-i*.18);
  b('lime',35.1,1.11,2.4,1.8,2.22,.22);
  function wall(f,w,h=4.54,depth=.18){
    f.b('stone',0,0,F,w,depth+.025,1.03);
    f.b('garland',0,0,F+1.03,w,depth+.03,.15);
    f.b('lime',0,0,F+1.18,w,depth,h-1.18);
  }
  function path(points){
    for(let i=1;i<points.length;i++){
      const [x,y]=points[i-1],dx=points[i][0]-x,dy=points[i][1]-y;
      wall(sub(x+dx/2,y+dy/2,Math.atan2(dy,dx)*180/Math.PI),Math.hypot(dx,dy)+.08,3.45);
    }
  }
  path([[34.23,0],[34.23,1.6],[32.31,3.52]]);
  path([[35.97,0],[35.97,2.4],[33.55,4.82]]);
  path([[29.07,3.49],[26.74,1.16],[22.16,1.16],[22.16,2.41],[20.42,2.41]]);
  path([[27.81,4.72],[25.92,2.83],[23.84,2.83],[23.84,4.09],[20.42,4.09]]);
  b('lime',24.09,2.63,1.65,7.28,3.25,.45);
  for(const s of [-1,1]) b('lime',30.7+s*3.65,2.73,2.14,2.1,3.9,.34,s*45);

  // Sarbineh. A moulded octagonal curb, spout, four changing platforms
  // with shoe recesses, and four shorter diagonal wall segments.
  const C=sub(30.7,6.4),R=3.25,W=2*R*Math.tan(Math.PI/8);
  part('curb','stone',lathe([[1.21,0],[1.21,.37],[1.25,.42],[1.4,.42],[1.44,.36],[1.44,0],[1.21,0]],8));
  part('pool','pool',lathe([[0,0],[1.23,0],[1.23,.02],[0,.02]],8));
  part('spout','stone',lathe([[0,0],[.1,0],[.075,.43],[.086,.45],[.086,.5],[.036,.5],[.036,.42],[0,.42]],16));
  C.p('curb',0,0,F,22.5);
  C.p('pool',0,0,F+.13,22.5);
  // Thin octagonal pavement inlay around the pool.
  part('inlay','stone',lathe([[1.47,0],[1.47,.014],[1.58,.014],[1.58,0],[1.47,0]],8));
  C.p('inlay',0,0,F,22.5);
  C.p('spout',0,0,F+.145);
  lintel('benchFoot','stone',.8,.15);
  // Painted dome shells rise to a light well. The roof lanterns outside
  // have a separate profile from these internal vaults.
  const shell=lathe([[1,-.22],[.99,.04],[.93,.3],[.82,.53],[.68,.72],[.48,.88],[.22,.983],
    [.14,1],[.14,1.12],[.31,1.12],[.76,.86],[1.07,.34],[1.08,-.22],[1,-.22]],32);
  part('dome','arabesque',shell,28);
  part('sail','arabesque',shell+' | intersect('+box(1.46,1.46,2,0,0,.56)+')',28);
  part('oculus','sky',lathe([[0,0],[.15,0],[.15,.03],[0,.03]],32));
  function dome(f,x,y,z,w,d,h){
    f.p(f===east?'sail':'dome',x,y,z,0,w,d,h);
    f.p('oculus',x,y,z+h*1.08,0,w,d);
  }
  function bow(f,x,y,z,w,depth,h) {
    f.p('vault',x,y,z,0,w/4.2,depth,h/1.72);
    for(const s of [-1,1]) f.p('border',x,y+s*depth/2,z,0,w/4.2,1,h/1.72);
  }
  dome(C,0,0,F+4.22,3.57,3.57,1.69);
  for(let i=0;i<8;i++) {
    const side=C.sub(0,0,45*i);
    side.b('lime',0,R+.099,F+3.89,W+.09,.28,.86);
    if(i%2===0){
      const d=(i===0||i===4)?1.32:1.91;
      wall(side.sub(0,R+d),W+.09,4.36);
      if(i===0||i===4) side.p('panel',0,R+d-.109,F+1.17,0,.835,1,.85);
      else {
        side.p('border',0,R+d-.11,F+2.49,0,.54,1,.63);
        side.p('panel',0,R+d-.122,F+2.08,0,.4,1,.48);
      }
      for(const s of [-1,1]) wall(side.sub(s*W/2,R+d/2,90),d+.07,4.26);
      bow(side,0,R+.1,F+2.71,W-.07,.31,1.25);
      side.p('vault',0,R+d/2,F+2.79,0,W/4.2,d,.73);
      side.b('stone',0,R+d/2,F+.41,W,d-.06,.135);
      for(let k=-1;k<=1;k++) side.p('benchFoot',k*.78,R+.13,F+.24,0,.975,.22);
      for(let k=-1.5;k<=1.5;k++) side.b('stone',k*.78,R+.19,F,.17,.46,.42);
    } else if(i===3||i===5){
      for(const s of [-1,1]) wall(side.sub(s*(W+1.66)/4,R+.04),(W-1.66)/2+.03);
      side.b('lime',0,R+.06,F+2.26,1.67,.22,2.2);
      side.p('panel',0,R-.08,F+2.28,0,.53,1,.49);
      side.b('garland',0,R-.09,F+2.21,1.78,.08,.12);
    } else {
      wall(side.sub(0,R+.065),W+.03);
      side.p('panel',0,R-.05,F+1.18,0,.85,1,.86);
    }
    if(i%2) side.p('border',0,R-.05,F+2.71,0,W/4.2,1,.73);
  }

  // Garmkhaneh. Stone pillars carry a grid of nine vaulted bays, a
  // brighter central dome, and two rectangular washing basins.
  const X=[8.15,11.65,16.95,20.45],Y=[1.57,4.35,8.1,10.88];
  part('shaft','fluted',lathe([[0,0],[.23,0],[.26,.09],[.24,.23],[.195,.31],[.17,1.88],[.23,2.02],[0,2.02]],28),35);
  part('capital','stone',lathe([[0,0],[.195,0],[.234,.04],[.25,.12],[.29,.16],[.3,.21],[.335,.26],[.37,.335],[0,.335]],8));
  for(const x of X.slice(1,3)) for(const y of Y.slice(1,3)){
    p('shaft',x,y,F);
    p('capital',x,y,F+1.91,22.5);
  }
  // Three short flights rise to the warm reservoir. The shallow recess
  // beyond the last riser and the water level are inferred from the photo.
  function reservoir(f,w){
    const door=1.16;
    for(const s of [-1,1]){
      wall(f.sub(s*(w+door)/4,0),(w-door)/2+.015,4.68,.42);
      f.b('garland',s*.62,-.22,F+1.1,.095,.04,1.14);
    }
    f.p('doorHead',0,0,F+2.22,0,door/2,.43,.64);
    f.p('border',0,-.22,F+2.22,0,door/4.2,1,.33);
    f.b('lime',0,0,F+2.791,door,.42,1.89);
    f.p('panel',0,-.225,F+2.83,0,.32,1,.28);
    for(let k=0;k<3;k++){
      f.b('stone',0,-.25+k*.27,F,door,.28,.32*(k+1));
      f.b('brass',0,-.388+k*.27,F+.3+k*.32,door,.03,.021);
    }
    f.b('stone',0,.54,F,w,.28,1.05);
    f.b('pool',0,1.03,F+.92,w,.84,.04);
    f.b('lime',0,1.49,F,w+.01,.18,3.59);
    f.b('sky',0,.83,F+3.05,w,1.36,.09);
  }
  for(const s of [-1,1]) wall(sub(14.3+s*6.15,11.67,90),1.55,3.61);
  for(let i=0;i<3;i++){
    for(const [xs,ys,r] of [[X,Y,0],[Y,X,90]]){
      const w=xs[i+1]-xs[i],mid=xs[i]+w/2,h=w>4?1.78:1.43;
      for(const [j,y] of ys.entries()){
        const f=r?sub(y,mid,r):sub(mid,y);
        bow(f,0,0,F+2.2,w,.38,h);
        if(j===0||j===3){
          if(!r&&j===3) reservoir(f,w);
          else if(r&&j===3&&i===0){
            for(const [a,d] of [[-.98,.89],[1.28,.37]]) wall(f.sub(a,0),d,4.61);
            f.b('lime',.29,0,F+2.22,1.69,.21,2.41);
          }else{
            wall(f,w+.015,4.81);
            const sign=Math.sign(1-j)*(r?-1:1);
            if(i===1){
              f.p('panel',0,sign*.121,F+1.18,0,(w-.11)/3,1,(h+.98)/3);
            }else{
              f.p('border',0,sign*.121,F+1.57,0,(w-.65)/4.2,1,.96);
              for(const s of [-1,1]) f.b('garland',s*(w-.59)/2,sign*.121,F+1.17,.095,.039,.45);
            }
          }
        }
        f.b('lime',0,0,F+2.19+h,w,.39,1.19);
      }
    }
    for(let j=0;j<3;j++){
      const w=X[i+1]-X[i],d=Y[j+1]-Y[j],x=X[i]+w/2,y=Y[j]+d/2;
      dome(east,x,y,F+3.58,w*.69,d*.69,i===1&&j===1?1.59:1.15);
    }
  }
  for(const u of [10.12,18.48]){
    b('pool',u,6.225,F+.07,1.77,2.5,.027);
    b('stone',u,6.225,F+.04,2.07,2.75,.035);
    for(const s of [-1,1]){
      b('stone',u+s*.94,6.225,F,.16,2.77,.19);
      b('stone',u,6.225+s*1.31,F,1.74,.15,.19);
    }
    p('spout',u,6.225,F,0,1,1,.52);
  }
}
