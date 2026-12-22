import {
  CanvasTexture, MeshStandardMaterial, Mesh, DoubleSide, Color, BufferGeometry,
  Float32BufferAttribute, SRGBColorSpace, Matrix4, CylinderGeometry, Vector3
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
  const r=rng(8422), posts=[], trunks=[], orchard=[], colors=[], uv=[], xyz=[], idx=[];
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

    // The square's planting is parts/square-planting.js. The numbers its old plants drew are passed over, here and below, so that the
    // court's own plants stay as they were.
    for(let j=0;j<11692;j++) r();
  }
  // A single high canopy projects above the northeast service yard.
  tree(30.1,52.89,11.72,'plane');
  for(let j=0;j<11774;j++) r();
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
  for(const [list,surface] of [[trunks,'wood']]){
    const o=new Mesh(mergeGeometries(list),M[surface]); o.castShadow=o.receiveShadow=true;
    o.name=surface+' - garden'; root.add(o);
  }
  const orange=oranges(null,orchard,M.bark); root.add(orange); posts.push(...orange.userData.posts);
  return posts;
}
