import {
  CanvasTexture, MeshStandardMaterial, Mesh, DoubleSide, Color, BufferGeometry,
  Float32BufferAttribute, SRGBColorSpace, BoxGeometry, Matrix4, CylinderGeometry, Vector3
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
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
  const r=rng(8422), posts=[], soil=[], border=[], trunks=[], colors=[], uv=[], xyz=[], idx=[];
  function box(list,x,y,z,w,h,d) {
    list.push(new BoxGeometry(w,h,d).translate(x,y,z));
  }
  function rod(a,b,rad) {
    const A=new Vector3(...a),B=new Vector3(...b), dir=B.clone().sub(A);
    const m=new Matrix4().lookAt(B,A,new Vector3(0,0,1)).multiply(new Matrix4().makeRotationX(Math.PI/2));
    const g=new CylinderGeometry(rad*.57,rad,dir.length(),6,1,true).applyMatrix4(m);
    trunks.push(g.translate(...A.lerp(B,.5).toArray()));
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

  function tree(x,z,h,kind='citrus') {
    const spire=kind==='cypress', citrus=kind==='citrus';
    const col=new Color(spire?0x38553a:citrus?0x74913b:0x607739).multiplyScalar(.73+.48*r());
    const R=h*(spire?.115:citrus?.44:.32), Y=h*(spire?.42:citrus?.335:.296);
    const base=h-Y, radius=.025*h;
    posts.push([x,z,radius]);
    rod([x,0,z],[x+.03*h,base,z],radius);
    for(let j=0;j<4;j++){
      const a=j*1.57+r()*.3;
      rod([x,h*.31,z],[x+Math.sin(a)*R*.69,base,z+Math.cos(a)*R*.69],radius*.57);
    }
    for(let j=0;j<6;j++){
      leaves(x,base,z,R,Y,3.14159*j/6,.18*(r()-.5),col);
    }
    for(let j=0;j<25;j++){
      const a=j*2.39996, t=2*r()-1, k=Math.sqrt(1-t*t)*(spire?.62-.28*t:.71);
      leaves(x+Math.cos(a)*R*k,base+t*Y*.78,z+Math.sin(a)*R*k,
        R*(.34+r()*.25)*(spire?1-.36*t:1),Y*(.3+r()*.21),a+Math.PI/2+.6*(r()-.5),spire?.33:t*1.1+.1,
        col.clone().multiplyScalar(.72+r()*.48+t*.21));
    }
    if(!spire) leaves(x,base+Y*.76,z,R*.63,R*.64,0,1.51,col);
  }
  for(const s of [-1,1]){
    for(let i=0;i<7;i++) for(let j=-9;j<=9;j++){
      if(i===6&&j===0) continue;
      tree(s*(5.02+i*3.75+r()*.7),j*3.95+r()*.44,4.03+r()*1.62);
    }
    // The entrance square is open, with paired beds and low formal planting
    // on either side of the route from the gate.
    for(const z of [76.6,96.8]){
      box(border,s*25,.072,z,34,.146,5.9); box(soil,s*25,.142,z,33.45,.072,5.4);
      for(let j=0;j<5;j++){
        const x=s*[11.6,18.5,24,28.9,37.4][j];
        if(j%2===0){
          const c=new Color(j===2?0xffdb37:0xe33b34);
          for(let k=0;k<138;k++){
            const a=k*2.4,b=Math.sqrt(k/138)*1.94;
            const px=x+b*Math.cos(a),pz=z+b*Math.sin(a),py=.41+r()*.18;
            leaves(px,.31,pz,.39,.29,a,.22+r(),new Color(0x6d882c));
            leaves(px,py,pz,.14,.12,a,.2+r(),c.clone().multiplyScalar(.7+r()*.66));
          }
        } else tree(x,z,3.1+r()*.3,'cypress');
      }
    }
    for(let j=-2;j<=2;j++){
      const z=j*21;
      box(border,s*56.8,.073,z,4.5,.15,19.4); box(soil,s*56.8,.14,z,4,.078,19);
      for(let k=-1;k<=1;k++) tree(s*56.8,z+k*6,3.2+r()*1.75,'plane');
    }
    for(let j=-6;j<=6;j++) tree(s*(70+r()*3),j*11,5+r()*6,j%3===0?'cypress':'plane');
  }
  for(let j=-6;j<=6;j++) tree(j*9,-74+r()*2,5.4+r()*4,'plane');

  // Flowering pots set beside the channel, below the orchard canopy.
  for(let j=-12;j<=12;j++) for(const side of [-1,1]){
    const x=side*1.86,z=j*3.03;
    for(let k=0;k<26;k++){
      const a=k*2.4,d=.213*Math.sqrt(k/26),px=x+d*Math.cos(a),pz=z+d*Math.sin(a);
      const h=.53+.19*r()-.37*d;
      leaves(px,(h+.25)/2,pz,.097,(h-.2)/2,a,.32,new Color(0x699436));
      leaves(px,h,pz,.052,.054,a,.32+r(),new Color([0xfffbea,0xffadc9,0xf85e94][(j+12+k)%3]));
    }
  }
  for(const s of [-1,1]){
    box(border,s*71.5,.072,0,6.6,.146,140); box(soil,s*71.5,.142,0,6,.072,139.5);
  }
  box(border,0,.072,-73,121,.146,6.1); box(soil,0,.142,-73,120.5,.072,5.6);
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
  return posts;
}
