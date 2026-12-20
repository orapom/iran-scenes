// ارگ کریم‌خان، شیراز. Metres. +x north along the entrance face, +z east.
import { Vector3, Group, Color, PCFShadowMap, Mesh, PlaneGeometry } from 'three';
import { assembly } from './arg-karim-khan/assembly.js';
import { surfaces } from './arg-karim-khan/surfaces.js';
import { garden } from './arg-karim-khan/garden.js';

const views={
  street:[[-57,3.15,88],[-31.2,7.35,57.4],49.5],
  gate:[[-2.1,2.08,80],[0,5.45,62.3],44],
  garden:[[0,1.52,44.7],[0,3.24,4],48],
  aerial:[[-90,128,111],[0,3,0],47]
};

export default {
  id:'arg-karim-khan',
  label:{province:'فارس',city:'شیراز',place:'ارگ کریم‌خان'},
  build(ctx) {
    const {scene,renderer,lights:{key,back,hemi}}=ctx;
    const [pos,look,fov]=views[new URLSearchParams(location.search).get('view')]||views.street;
    const root=new Group(); root.name='Arg-e Karim Khan'; scene.add(root);
    const night={value:0}, M=surfaces(night);
    const solids=assembly(root,M);
    const g=new PlaneGeometry(200,232).rotateX(-Math.PI/2);
    const uv=g.attributes.uv; for(let i=0;i<uv.count;i++) uv.setXY(i,50*uv.getX(i),58*uv.getY(i));
    const plaza=new Mesh(g,M.paving); plaza.name='Square'; plaza.receiveShadow=true; root.add(plaza);
    const posts=garden(root,M);
    const surround=new Mesh(new PlaneGeometry(1400,1400).rotateX(-Math.PI/2),M.paving);
    const tex=surround.geometry.attributes.uv;
    for(let i=0;i<tex.count;i++) tex.setXY(i,350*tex.getX(i),350*tex.getY(i));
    surround.position.y=-.035; scene.add(surround);
    const cold=new Color(0x8ca6d7);
    ctx.camera.near=.12; ctx.camera.far=2000; ctx.camera.updateProjectionMatrix();
    scene.fog.near=90; scene.fog.far=530;
    renderer.shadowMap.enabled=true; renderer.shadowMap.type=PCFShadowMap;
    renderer.shadowMap.autoUpdate=false; renderer.shadowMap.needsUpdate=true;
    key.position.set(-145,97,42); key.castShadow=true;
    key.shadow.mapSize.set(4096,4096);
    Object.assign(key.shadow.camera,{left:-92,right:92,bottom:-83,top:83,near:5,far:294});
    key.shadow.camera.updateProjectionMatrix(); key.shadow.bias=-.00012; key.shadow.normalBias=.046;
    return {
      camera:{pos:new Vector3(...pos),look:new Vector3(...look),fov},
      sky:{ndc:[-.84,.74]},
      flock:{yMin:26,yMax:38,zMin:7,zMax:35},
      explore:{
        bounds:[[-77,-89],[76,-89],[76,106],[-77,106]],ground:[plaza],solids:()=>solids,posts,
        fly:{maxY:175,up:38},cell:.15
      },
      update(t,dt,cam){
        if(pos===views.street[0]&&cam.aspect<.86) cam.lookAt(-45.7,7.24,60.8);
      },
      applyColors(col,n){
        night.value=n;
        key.color.set(0xfff6e9).lerp(cold,n);
        key.intensity=3.49-3.2*n; back.intensity=.24-.14*n;
        hemi.intensity=1.5-1.16*n;
        hemi.groundColor.set(0xe8d6bd).lerp(cold,n);
        M.glass.emissive.set(0x402514).multiplyScalar(.68*n);
      }
    };
  }
};
