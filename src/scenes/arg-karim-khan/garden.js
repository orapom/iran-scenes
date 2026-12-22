import {
  CanvasTexture, MeshStandardMaterial, Mesh, DoubleSide, Color, BufferGeometry,
  Float32BufferAttribute, SRGBColorSpace, BoxGeometry, Matrix4, CylinderGeometry, Vector3
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { planters, plots, bedCenter, bedWidth, basinPosts } from './courtyard-layout.js';
import { build as oranges } from './parts/orange-tree.js';
import { rng } from '../../tex.js';

// A spray of glossy citrus leaves with a more sunlit upper surface. The cutouts
// share one sheet in the orchard, the clipped cypresses and the street trees.
function sprayTexture() {
  const canvas=document.createElement('canvas'); canvas.width=canvas.height=384;
  const g=canvas.getContext('2d'), r=rng(3181);
  for(let i=0;i<2800;i++){
    const a=r()*6.283, d=Math.sqrt(r())*(.72+r()*.26), u=d*Math.sin(a), v=d*Math.cos(a);
    const x=192+u*181, y=192+v*182;
    const l=.67+.26*r()-.19*v-.13*Math.abs(u);
    g.fillStyle='rgb('+Math.floor(232*l)+','+Math.floor(259*l)+','+Math.floor(185*l)+')';
    g.beginPath(); g.ellipse(x,y,4+7*r(),2+4*r(),a*.5+r()*2,0,6.284); g.fill();
  }
  return new CanvasTexture(canvas);
}

export function garden(root,M) {
  const r=rng(8422), posts=[], soil=[], border=[], trunks=[], orchard=[], colors=[], uv=[], xyz=[], idx=[];
  function box(list,x,y,z,w,h,d) {
    list.push(new BoxGeometry(w,h,d).translate(x,y,z));
  }
  function rod(a,b,rad,list=trunks) {
    const A=new Vector3(...a),B=new Vector3(...b), dir=B.clone().sub(A);
    const m=new Matrix4().lookAt(B,A,new Vector3(0,0,1)).multiply(new Matrix4().makeRotationX(Math.PI/2));
    const g=new CylinderGeometry(rad*.57,rad,dir.length(),6,1,true).applyMatrix4(m);
    list.push(g.translate(...A.lerp(B,.5).toArray()));
  }
  function leaves(x,y,z,w,h,azimuth,incline,c) {
    const i=xyz.length/3;
    const ux=Math.cos(azimuth)*w, uz=Math.sin(azimuth)*w;
    const vx=-Math.sin(azimuth)*h*Math.sin(incline), vy=Math.cos(incline)*h, vz=Math.cos(azimuth)*h*Math.sin(incline);
    for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      xyz.push(x+ux*u+vx*v,y+vy*v,z+uz*u+vz*v);
      uv.push(u*.5+.5,v*.5+.5);
      const k=v>0?1.36:.51;
      colors.push(k*c.r,k*c.g,k*c.b);
    }
    idx.push(i,i+1,i+2,i,i+2,i+3);
  }

  // The orange trees are their own part (parts/orange-tree.js); the numbers the old crowns drew are passed over, so that every other
  // plant stays as it was.
  function citrus(x,z,h) { orchard.push({x,z,h:4.15+.5*(h-3.84)}); for(let j=0;j<138;j++) r(); }
  function tree(x,z,h,kind) {
    const spire=kind==='cypress';
    const col=new Color(spire?0x38553a:0x607739).multiplyScalar(.73+.48*r());
    const R=h*(spire?.115:.32), Y=h*(spire?.42:.296);
    const base=h-Y, radius=.025*h;
    posts.push([x,z,radius]);
    const lean=(r()-.5)*.09*h, fork=h*.31;
    rod([x,0,z],[x+lean,base,z],radius);
    for(let j=0;j<4;j++){
      const a=j*1.57+r()*.3;
      rod([x+lean*fork/base,fork,z],[x+Math.sin(a)*R*.69,base,z+Math.cos(a)*R*.69],radius*.57);
    }
    // Rotate each spray independently of the planting grid.
    const twist=r()*Math.PI;
    for(let j=0;j<6;j++){
      leaves(x,base,z,R,Y,twist+Math.PI*j/6,.18*(r()-.5),col);
    }
    for(let j=0;j<25;j++){
      const a=twist+j*2.39996, t=2*r()-1, k=Math.sqrt(1-t*t)*(spire?.62-.28*t:.71);
      leaves(x+Math.cos(a)*R*k,base+t*Y*.78,z+Math.sin(a)*R*k,
        R*(.34+r()*.25)*(spire?1-.36*t:1),Y*(.3+r()*.21),a+Math.PI/2+.6*(r()-.5),spire?.33:t*1.1+.1,
        col.clone().multiplyScalar(.72+r()*.48+t*.21));
    }
    if(!spire) leaves(x,base+Y*.76,z,R*.63,R*.64,0,1.51,col);
  }
  function bed(x,z,w,d) {
    box(border,x,.072,z,w,.146,d);
    box(soil,x,.142,z,w-.46,.072,d-.46);
  }
  function flowers(x,z,w,d,color,count=100){
    const c=new Color(color);
    for(let k=0;k<count;k++){
      const a=k*2.4,b=Math.sqrt(k/count);
      const px=x+b*w*Math.cos(a),pz=z+b*d*Math.sin(a);
      const py=.38+.2*(1-b)+r()*.12;
      leaves(px,.33,pz,.29,.24,a,.22+r(),new Color(0x6d882c));
      leaves(px,py,pz,.14,.12,a,.2+r(),c.clone().multiplyScalar(.7+r()*.66));
    }
  }
  function hedge(x,z,w,d,top=.77){
    const n=Math.ceil(Math.max(w,d)/.32),c=new Color(0x5f8529);
    for(let j=0;j<n;j++){
      const t=(j+.5)/n-.5, u=x+t*w,v=z+t*d;
      const y=top*.58+r()*.083;
      for(let k=0;k<3;k++)
        leaves(u,y,v,.48,y-.08,1.047*k,.24,c.clone().multiplyScalar(.78+r()*.55));
      leaves(u,y*1.75,v,.44,.42,0,1.54,c.clone().multiplyScalar(.98+r()*.39));
    }
  }
  // The two central parterres repeat the pointed pool outline, rotated
  // across the main water axis. Citrus surrounds the inset on four sides.
  basinPosts(posts);
  for(const s of [-1,1]){
    const x=s*bedCenter;
    for(const {east,west,rows} of plots){
      const depth=west-east;
      for(let i=0;i<7;i++) for(let j=0;j<rows;j++){
        if(rows===3&&j===1&&i>0&&i<6) continue;
        const px=s*(bedCenter+bedWidth*((i+.5)/7-.5)+.64*(r()-.5));
        const pz=-east-depth*(j+.5)/rows+.53*(r()-.5);
        citrus(px,pz,3.84+r()*1.94);
      }
      hedge(s*(bedCenter-bedWidth/2+.54),-(west+east)/2,0,depth-1.2,.46);
    }
    for(const t of [-1,1]){
      hedge(x,t*2.32,8.56,0,.53);
      for(const u of [-1,1]) hedge(x+u*5.64,t*1.16,u*2.72,-t*2.32,.53);
      flowers(x+t*3.3,0,1.42,1.58,0xf2e9c3,83);
    }
    flowers(x,0,2.18,1.62,s>0?0xc9cd89:0xc4ba5b,145);

    // The planted islands in the forecourt flank a clear entry approach.
    bed(s*15.6,73.74,10.6,7.55);
    flowers(s*15.6,73.74,3.45,2.37,0x9d473b,165);
    for(const t of [-1,1]) tree(s*(15.6+4.36*t),73.74,2.83,'cypress');
    for(const z of [84.3,98.62]){
      const depth=z<90?7.5:13.3;
      bed(s*26,z,39.2,depth);
      for(const t of [-1,1]) hedge(s*26,z+t*(depth/2-.66),37.6,0,.51);
      for(let j=0;j<5;j++){
        const x=s*[11.3,19.6,25.9,32.3,40.6][j];
        if(j===0||j===4) flowers(x,z,3.2,2.26,0xcc4538,192);
        else {
          const tint=j===2?0xf9eed9:0xffce24;
          for(let u=-3;u<=3;u++) for(let v=-3;v<=3;v++)
            flowers(x+u*.57,z+v*.5,.32,.32,tint,3);
          if(j===2) flowers(x,z,1.08,1.08,0x9d2733,52);
        }
        if(z>90) for(const t of [-1,1]) tree(x,z+t*4.32,2.76,'cypress');
      }
    }
  }
  // A single high canopy projects above the northeast service yard.
  tree(30.1,52.89,11.72,'plane');
  for(let j=-2;j<=2;j++){
    const z=j*20.5;
    bed(-54.48,z,5.56,19.24);
    for(let k=-2;k<=2;k++) tree(-54.6,z+k*3.78,2.34+r()*.93,'plane');
    bed(-68.15,z,5.22,19.26);
    for(let k=-2;k<=2;k++) tree(-68.15,z+k*3.77,4.92+r()*4,k%2?'cypress':'plane');
  }
  for(let j=-5;j<=5;j++){
    bed(51.21,j*9.3,3.54,8.34);
    hedge(51.21,j*9.3,0,6.9,.56);
  }
  for(let j=-7;j<=7;j++) tree(56.5,j*7.26,4.42+r()*3,'plane');
  for(let j=-5;j<=5;j++){
    bed(j*7.41,-69,6.86,3.95);
    tree(j*7.41,-69.3,4.2+r()*3,'plane');
  }
  // Flowering pots beside the long channel and the scalloped side pools.
  planters((x,y,i,base)=>{
    posts.push([x,-y,.244]);
    for(let k=0;k<26;k++){
      const a=k*2.4,d=.213*Math.sqrt(k/26),px=x+d*Math.cos(a),pz=-y+d*Math.sin(a);
      const h=.53+.19*r()-.37*d;
      leaves(px,base+(h+.25)/2,pz,.097,(h-.2)/2,a,.32,new Color(0x699436));
      leaves(px,base+h,pz,.052,.054,a,.32+r(),new Color([0xfffbea,0xffadc9,0xf85e94][(i+k)%3]));
    }
  });
  const geo=new BufferGeometry();
  geo.setAttribute('position',new Float32BufferAttribute(xyz,3));
  geo.setAttribute('uv',new Float32BufferAttribute(uv,2));
  geo.setAttribute('color',new Float32BufferAttribute(colors,3));
  geo.setIndex(idx); geo.computeVertexNormals();
  const map=sprayTexture(); map.colorSpace=SRGBColorSpace;
  const mat=new MeshStandardMaterial({map,vertexColors:true,side:DoubleSide,alphaTest:.47,roughness:.92});
  mat.name='Citrus foliage';
  const crown=new Mesh(geo,mat); crown.name='Orchard and street planting'; crown.castShadow=crown.receiveShadow=true;
  root.add(crown);
  for(const [list,surface] of [[trunks,'wood'],[soil,'turf'],[border,'limestone']]){
    const o=new Mesh(mergeGeometries(list),M[surface]); o.castShadow=o.receiveShadow=true;
    o.name=surface+' - garden'; root.add(o);
  }
  const orange=oranges(null,orchard,M.bark); root.add(orange); posts.push(...orange.userData.posts);
  return posts;
}
