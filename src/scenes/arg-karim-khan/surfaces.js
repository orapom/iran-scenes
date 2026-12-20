import { CanvasTexture, MeshStandardMaterial, SRGBColorSpace, RepeatWrapping } from 'three';
import { rng, noise2 } from '../../tex.js';
import { mural } from './mural.js';

function canvas(w,h) {
  const c=document.createElement('canvas'); c.width=w; c.height=h;
  return c.getContext('2d');
}
function texture(g,color=true) {
  const t=new CanvasTexture(g.canvas);
  t.wrapS=t.wrapT=RepeatWrapping;
  if(color) t.colorSpace=SRGBColorSpace;
  return t;
}
const distance=(x,n)=>Math.abs(x-n*Math.round(x/n));
// One sixth of a drum flattened onto a 60 x 174 lattice of half-bricks.
// Each successive band has its own bond. The deepest pockets have a dark
// back and a sunlit sill, with a joint shared by the neighbouring bricks.
function pocket(x,y) {
  if(y<52) return 0;
  const d=distance;
  if(y===52||y===68||y===93||y===124) return x%2===0;
  if(y<68){
    const i=d(x,12), j=y-60;
    return (j>=-3 && j<=4 && (Math.abs(i+j-3)===0|| Math.abs(i-j-3)===0)) ||
      (Math.abs(j)===5&&i%6===0) || (i%6===0&&j===0);
  }
  if(y<93){
    const i=d(x,30),j=Math.abs(y-80);
    const a=i+j,b=15-i+j;
    return a===10||b===5||(a<=5&&a%2===1)||b<=1||Math.abs(i-10)+Math.abs(j-6)===1;
  }
  if(y<124){
    const i=d(x,15),j=d(y-116,16);
    const a=i+j,b=Math.abs(7-i)+8-j;
    return a===8||b===7||a===4||(a<=2&&a%2===0)||b===3||b===1;
  }
  if(y<129) return (y===126&&x%3!==1)||(y===127&&x%3===1);
  if(y<172){
    const i=d(x,12), j=y-130;
    if(j>=39) return d(x,6)+Math.abs(j-40)===1;
    const a=j+i;
    return a>=6&&a<=36&&a%6===0 ||
      (a>=6&&a<=36&&i===0&&a%6===1) ||
      i+Math.abs(j-2)===1||Math.abs(i-6)+Math.abs(j-35)===1;
  }
  return 0;
}

function masonry(kind) {
  const tower=kind==='tower', stone=kind==='ashlar', ground=kind==='paving';
  const w=tower?768:512,h=tower?1740:512;
  const cols=tower?60:stone?9:ground?8:18,rows=tower?174:stone?16:ground?10:54;
  const r=rng(319+rows), n=noise2(rows,32);
  const a=canvas(w,h), b=canvas(w,h), im=a.createImageData(w,h), nm=b.createImageData(w,h);
  const rgb=im.data, norm=nm.data, height=new Float32Array(w*h);
  const base=tower?[189,149,107]:stone?[203,182,155]:ground?[211,196,177]:[191,151,102];
  const grid=[];
  for(let j=0;j<rows;j++){
    const col=[], course=(r()-.5)*(ground?.025:.084);
    let shade=0,red=0;
    for(let i=0;i<cols;i++){
      if(!tower||i%2===j%2) { shade=(r()-.5)*(ground?.14:.22); red=r()-.5; }
      col.push([shade+course,red,tower&&pocket(i,j),tower&&(pocket(i-1,j)||pocket(i+1,j)||pocket(i,j+1))]);
    }
    grid.push(col);
  }
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){
    const ix=y*w+x, p=ix*4, u=x/w,v=1-(y+.5)/h;
    const grain=(r()-.5), wave=n(u*32,v*32), damp=n(u*5,v*8);
    const row=v*rows+.036*(wave-.5)+.044*grain, j=Math.max(0,Math.min(rows-1,Math.floor(row)));
    const col=u*cols+((j%2&&!tower)?.5:0)+.026*grain+.031*wave;
    const i=(Math.floor(col)+cols)%cols,[shade,red,voided,edge]=grid[j][i],dy=row-j;
    const fy=Math.min(dy,1-dy),dx=col-Math.floor(col),fx=tower?
      (voided||grid[j][(i+1)%cols][2]||grid[j][(i+cols-1)%cols][2]?Math.min(dx,1-dx):(i%2===j%2?dx:1-dx)):Math.min(dx,1-dx);
    const joint=Math.min(fy*(stone?21:ground?50:7.3),fx*(tower?10:ground?55:27));
    const rim=Math.min(1,Math.max(0,joint));
    const k=1+shade+.14*grain+.13*(wave-.5)+.18*(damp-.5);
    let l=k*(.67+.33*rim);
    if(edge) l*=.86;
    if(voided) l=k*(.30+.15*(1-dy)+(dy<.19?.3:0));
    const dark=(tower&&j<34? .89:1);
    rgb[p]=base[0]*l*dark+red*9;
    rgb[p+1]=base[1]*l*dark+(1-rim)*4;
    rgb[p+2]=base[2]*l*dark+(1-rim)*13-red*7;
    rgb[p+3]=255;
    height[ix]=voided?-1.65+.14*rim:.28*rim+shade*.4+.08*grain+.05*wave;
  }
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){
    const i=y*w+x,p=i*4;
    const dx=(height[y*w+(x+w-1)%w]-height[y*w+(x+1)%w])*1.55;
    const dy=(height[((y+1)%h)*w+x]-height[((y+h-1)%h)*w+x])*1.55;
    const l=127/Math.sqrt(1+dx*dx+dy*dy);
    norm[p]=128+dx*l; norm[p+1]=128+dy*l; norm[p+2]=128+l; norm[p+3]=255;
  }
  a.putImageData(im,0,0); b.putImageData(nm,0,0);
  return {map:texture(a),normalMap:texture(b)};
}

function landscape(water) {
  const g=canvas(512,512),r=rng(842),data=g.createImageData(512,512),n=noise2(521,32);
  for(let y=0;y<512;y++) for(let x=0;x<512;x++){
    const i=(y*512+x)*4;
    const k=water ? .75+.21*n(x/16,y/2)+.19*n(x/32,y/8)+.07*r()
                  : .54+.28*n(x/16,y/16)+.41*r();
    data.data[i]=data.data[i+1]=data.data[i+2]=255*k;
    data.data[i+3]=255;
  }
  g.putImageData(data,0,0);
  return texture(g);
}

function lattice() {
  const g=canvas(360,640), r=rng(409);
  g.fillStyle='#2e1f17'; g.fillRect(0,0,360,640);
  for(let i=0;i<5;i++) for(let j=0;j<9;j++){
    const x=i*72+4,y=j*71+3;
    g.fillStyle='#66432c'; g.fillRect(x,y,64,66);
    g.fillStyle=['#362e26','#344044','#2b3236','#292327'][Math.floor(r()*4)]; g.fillRect(x+4,y+4,56,58);
    if(j<4||j>7) for(let k=0;k<4;k++) for(let l=0;l<4;l++){
      g.fillStyle=['#7a3924','#215962','#2d4b61','#984823','#3b674c'][Math.floor(r()*5)];
      g.save(); g.translate(x+11+k*14,y+11+l*14); g.rotate(.785); g.fillRect(-4,-4,8,8); g.restore();
    }
  }
  return texture(g);
}

// Static surface weathering and the night floods are evaluated per fragment, so
// long unbroken wall faces need no extra vertices or per-lamp draw passes.
export function surfaces(night) {
  const mat=o=>new MeshStandardMaterial({roughness:1,...o});
  const paving=masonry('paving'), brick=masonry('brick');
  const M={
    brick:mat(brick), tower:mat(masonry('tower')), ashlar:mat(masonry('ashlar')), paving:mat(paving),
    roof:mat({...paving,color:0xdbc39f}), trim:mat({...brick,color:0xe5d1b7}),
    sand:mat({...paving,color:0xf9dbb7}), limestone:mat({...paving,color:0xffefd1}),
    glass:mat({map:lattice(),roughness:.43}), wood:mat({color:0x563527}), iron:mat({color:0x2b2826}),
    mural:mat({map:mural(),roughness:.53}), water:mat({map:landscape(true),color:0x5c9977,roughness:.33}),
    brass:mat({color:0xe2cf9f,metalness:.21,roughness:.28}), pot:mat({color:0xbd6e43}),
    turf:mat({map:landscape(false),color:0x728c3e})
  };
  for (const [k,m] of Object.entries(M)){
    m.name=k;
    if(k==='glass'||k==='water'||k==='foliage'||k==='turf') continue;
    m.onBeforeCompile=s=>{
      s.uniforms.argNight=night;
      s.vertexShader='varying vec3 vSite;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSite=position;');
      s.fragmentShader=`
        varying vec3 vSite; uniform float argNight;
        float n2(vec2 v){
          vec3 h=fract(v.xyx*.1031); h+=dot(h,h.yzx+33.33); return fract((h.x+h.y)*h.z);
        }
        float valueNoise(vec2 p) {
          vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
          return mix(mix(n2(i),n2(i+vec2(1,0)),f.x),mix(n2(i+vec2(0,1)),n2(i+1.),f.x),f.y);
        }
      `+s.fragmentShader.replace('#include <map_fragment>',`
        #include <map_fragment>
        vec2 q=abs(vSite.xz)-vec2(46.8,62.4);
        float wall=abs(max(q.x,q.y));
        vec2 e=q+vec2(1.6); float rho=length(e);
        float edge=min(wall,abs(rho-6.));
        float h=max(0.,vSite.y);
        float s=vSite.x*.97+vSite.z*.93;
        vec2 f=vec2(s,h);
        float stain=valueNoise(f*vec2(2.4,.15))*valueNoise(f*vec2(.56,.1));
        float mottle=valueNoise(f*.216)+.55*valueNoise(f*.73);
        float surf=1.+.27*(mottle-.79)-.25*smoothstep(.24,.78,stain);
        float floorAO=smoothstep(.0,1.27,h+edge);
        surf=mix(1.+.14*(valueNoise(vSite.xz*.25)-.5),surf,smoothstep(.03,.28,h));
        float tunnel=step(abs(vSite.x),2.2)*step(47.,vSite.z)*step(vSite.z,60.5)*step(h,6.);
        diffuseColor.rgb*=surf*mix(.54,1.,floorAO)*(1.-.58*tunnel);
      `).replace('#include <lights_fragment_end>',`
        #include <lights_fragment_end>
        float v=q.x>q.y?vSite.z:vSite.x;
        float spacing=7.4;
        float shift=spacing*(fract(v/spacing+.5)-.5);
        float off=abs(shift);
        if(rho<7.8) off=abs(fract(atan(e.y,e.x)*1.27324+.5)-.5)*4.6;
        float radius=1.1+.35*h;
        float glow=(.20+1.24*exp(-off*off/(radius*radius)))*exp(-h*.143)*exp(-edge*.43);
        glow=mix((.4+.42*exp(-off*off*.2))*exp(-edge*.88),glow,smoothstep(.05,.4,h));
        float inner=step(max(q.x,q.y),-4.)*smoothstep(.05,1.5,h);
        vec3 sodium=vec3(1.,.527,.235);
        reflectedLight.directDiffuse+=argNight*diffuseColor.rgb*sodium*(1.75*glow+.16*inner);
      `);
    };
  }
  return M;
}
