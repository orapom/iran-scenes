import { BufferGeometry, Float32BufferAttribute, Vector3, Quaternion, Mesh } from 'three';
import { geometry, parts } from './sculta/model.js';

function bytes(s,T) {
  const data=atob(s), out=new Uint8Array(data.length);
  for(let i=0;i<data.length;i++) out[i]=data.charCodeAt(i);
  return new T(out.buffer);
}

// Batch the Sculta instances by finish. Cylindrical surfaces use developed
// coordinates before rotation so the courses follow the tilted tower.
export function assembly(root,M) {
  const stream=geometry.map(([lo,scale,p,n,i])=>({
    xyz:Float32Array.from(bytes(p,Uint16Array),(x,j)=>lo[j%3]+x*scale[j%3]),
    normals:bytes(n,Int8Array),index:bytes(i,Uint16Array)
  }));
  const batches={};
  const a=new Vector3(), normal=new Vector3(), rot=new Quaternion();
  for(const [name,{mesh,surface,instances}] of Object.entries(parts)){
    const {xyz,normals,index}=stream[mesh];
    const {pos,nor,uv,idx}=batches[surface]??={pos:[],nor:[],uv:[],idx:[]};
    const radial=['base','crown','drum'].includes(name), repeat=name==='base'?9:6;
    for(const placement of instances){
      const [px,py,pz,,,,,sx,sy,sz]=placement, first=pos.length/3;
      rot.fromArray(placement,3).normalize();
      for(let j=0;j<xyz.length;j+=3){
        const x=xyz[j]*sx,y=xyz[j+1]*sy,z=xyz[j+2]*sz;
        a.set(x,y,z).applyQuaternion(rot);
        pos.push(a.x+px,a.y+py,a.z+pz);
        normal.set(normals[j]/sx,normals[j+1]/sy,normals[j+2]/sz).normalize().applyQuaternion(rot);
        nor.push(normal.x,normal.y,normal.z);
        if(surface==='mural') uv.push(x/3.28+.5,y/4.03);
        else if(surface==='glass') uv.push(x/3.596+.5,(y-.629)/6.621);
        else if(Math.abs(normal.y)>.76) uv.push((a.x+px)/4,(a.z+pz)/4);
        else if(radial) uv.push(repeat*(.5+Math.atan2(x,z)/(2*Math.PI)),y/(name==='drum'?13.13:4));
        else uv.push((Math.abs(normal.x)>.65?a.z+pz:a.x+px)/4,(a.y+py)/4);
      }
      for(let i=0;i<index.length;i+=3){
        let seam=false;
        if(radial){
          const u=uv[(first+index[i])*2],v=uv[(first+index[i+1])*2],w=uv[(first+index[i+2])*2];
          seam=Math.max(u,v,w)-Math.min(u,v,w)>repeat-.6;
        }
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
    }
  }
  const solids=[];
  for(const [finish,{pos,nor,uv,idx}] of Object.entries(batches)){
    const geo=new BufferGeometry();
    for(const [key,array,size] of [['position',pos,3],['normal',nor,3],['uv',uv,2]]) geo.setAttribute(key,new Float32BufferAttribute(array,size));
    geo.setIndex(idx);
    const m=new Mesh(geo,M[finish]); m.name=finish;
    m.castShadow=m.receiveShadow=true; root.add(m);
    if(!['water','turf','roof'].includes(finish)) solids.push(m);
  }
  return solids;
}
