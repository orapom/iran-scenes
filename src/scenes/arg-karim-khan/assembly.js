import { BufferGeometry, Float32BufferAttribute, Vector3, Quaternion, Mesh } from 'three';
import { geometry, parts } from './sculta/model.js';
import { FOOTING_CENTER } from './footing-layout.js';

function bytes(s,T) {
  const data=atob(s), out=new Uint8Array(data.length);
  for(let i=0;i<data.length;i++) out[i]=data.charCodeAt(i);
  return new T(out.buffer);
}

// The floor of a tower's lookout and the edge of its hatch: they are paved like the roofs, not clad in the drum's pattern.
function isLookout(xyz,normals,index,i) {
  let floor=true, edge=true;
  for(let t=i;t<i+3;t++){
    const j=index[t]*3;
    if(xyz[j+1]<12.8) return false;
    if(normals[j+1]<100||xyz[j+1]<13.1) floor=false;
    if(Math.hypot(xyz[j],xyz[j+2])>2.7) edge=false;
  }
  return floor||edge;
}
function pave({pos,nor,uv,idx},list,xyz,normals,[px,py,pz],rot) {
  const a=new Vector3(), n=new Vector3();
  for(const i of list){
    const j=i*3, x=xyz[j], y=xyz[j+1], z=xyz[j+2];
    a.set(x,y,z).applyQuaternion(rot); n.set(normals[j],normals[j+1],normals[j+2]).normalize();
    if(Math.abs(n.y)>.76) uv.push((a.x+px)/4,(a.z+pz)/4); else uv.push(Math.atan2(x,z)*2.5/4,y/4);
    n.applyQuaternion(rot); idx.push(pos.length/3);
    pos.push(a.x+px,a.y+py,a.z+pz); nor.push(n.x,n.y,n.z);
  }
}

// Batch the Sculta instances by finish. Cylindrical surfaces use developed
// coordinates before rotation so the courses follow the tilted tower.
export function assembly(root,M) {
  const stream=geometry.map(([lo,scale,p,n,i])=>({
    xyz:Float32Array.from(bytes(p,Uint16Array),(x,j)=>lo[j%3]+x*scale[j%3]),
    normals:bytes(n,Int8Array),index:bytes(i,Uint16Array)
  }));
  const batches={}, batch=k=>batches[k]??={pos:[],nor:[],uv:[],idx:[]};
  const a=new Vector3(), normal=new Vector3(), rot=new Quaternion();
  for(const [name,{mesh,surface,instances}] of Object.entries(parts)){
    const {xyz,normals,index}=stream[mesh];
    const {pos,nor,uv,idx}=batch(surface);
    const radial=/^(base|crown|drum|capVault)/.test(name), repeat=name.startsWith('base')?9:6;
    for(const placement of instances){
      const [px,py,pz,,,,,sx,sy,sz]=placement, first=pos.length/3, lookout=[];
      rot.fromArray(placement,3).normalize();
      for(let j=0;j<xyz.length;j+=3){
        const x=xyz[j]*sx,y=xyz[j+1]*sy,z=xyz[j+2]*sz;
        a.set(x,y,z).applyQuaternion(rot);
        pos.push(a.x+px,a.y+py,a.z+pz);
        normal.set(normals[j]/sx,normals[j+1]/sy,normals[j+2]/sz).normalize().applyQuaternion(rot);
        nor.push(normal.x,normal.y,normal.z);
        if(surface==='mural') uv.push(x/3.28+.5,y/4.03);
        else if(surface==='glass'||surface==='sash') uv.push(x/sx/3.596+.5,(y/sy-.59)/6.66);
        else if(surface==='cartouche'||surface==='bouquet') uv.push(x/sx/3+.5,y/sy/3);
        else if(surface==='rug') uv.push(x/sx+.5,z/sz+.5);
        else if(surface==='arabesque') uv.push(x/sx*.5+.5,z/sz*.5+.5);
        else if(surface==='fluted') uv.push(.5+Math.atan2(x,z)/(Math.PI*2),y/2.02);
        else if(name==='border'){
          const u=x/sx,v=y/sy,t=Math.atan2(u/2.1,v/1.72);
          // These vertices are on either the inner or outer arc.
          const k=(1.45-Math.sqrt(Math.max(.002,1.45*1.45-1.8*v/1.72)))/.9;
          uv.push(.92*t*sx,Math.abs(u)>2.1*(1-.95*k*k-.05*k)+.05?1:0);
        }
        else if(surface==='garland'||surface==='bathBand') uv.push(x/2,y/sy);
        else if(surface==='gilt') uv.push((Math.abs(normal.x)>.65?a.z+pz:a.x+px)/1.42,(Math.abs(normal.y)>.65?a.z+pz:a.y+py)/1.42);
        else if(Math.abs(normal.y)>.76) uv.push((a.x+px)/4,(a.z+pz)/4);
        else if(name==='retainingWall') uv.push(1.95*Math.atan2(a.z+pz-FOOTING_CENTER[1],FOOTING_CENTER[0]-a.x-px),(a.y+py)/4);
        else if(radial) uv.push(repeat*(.5+Math.atan2(x,z)/(2*Math.PI)),y/(name.startsWith('drum')?13.13:4));
        else uv.push((Math.abs(normal.x)>.65?a.z+pz:a.x+px)/4,(a.y+py)/4);
      }
      for(let i=0;i<index.length;i+=3){
        let seam=false;
        if(radial){
          const u=uv[(first+index[i])*2],v=uv[(first+index[i+1])*2],w=uv[(first+index[i+2])*2];
          seam=Math.max(u,v,w)-Math.min(u,v,w)>repeat-.6;
        }
        if(name.startsWith('drum')&&isLookout(xyz,normals,index,i)){ lookout.push(index[i],index[i+1],index[i+2]); continue; }
        for(let t=i;t<i+3;t++){
          let j=first+index[t];
          if(seam&&uv[j*2]<.6){
            const l=j*3;
            pos.push(pos[l],pos[l+1],pos[l+2]);
            nor.push(nor[l],nor[l+1],nor[l+2]);
            uv.push(uv[j*2]+repeat,uv[j*2+1]); j=pos.length/3-1;
          }
          idx.push(j);
        }
      }
      if(lookout.length) pave(batch('roof'),lookout,xyz,normals,placement,rot);
    }
  }
  const solids=[];
  for(const [finish,{pos,nor,uv,idx}] of Object.entries(batches)){
    const geo=new BufferGeometry();
    for(const [key,array,size] of [['position',pos,3],['normal',nor,3],['uv',uv,2]]) geo.setAttribute(key,new Float32BufferAttribute(array,size));
    geo.setIndex(idx);
    const m=new Mesh(geo,M[finish]); m.name=finish;
    m.castShadow=m.receiveShadow=true; root.add(m);
    if(!['water','turf','roof','floor','stair','wallstair','bathfloor','warmfloor','rug','pool','bathPool','footbed'].includes(finish)) solids.push(m);
  }
  return solids;
}
