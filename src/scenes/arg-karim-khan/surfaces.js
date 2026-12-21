import { CanvasTexture, MeshStandardMaterial, SRGBColorSpace, RepeatWrapping, Color } from 'three';
import { rng, noise2 } from '../../tex.js';
import { ornaments } from './ornament.js';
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
  const rubble=kind==='rubble', flagstone=kind==='flagstone';
  const w=tower?768:512,h=tower?1740:512;
  const cols=tower?60:stone?9:ground?8:rubble?22:flagstone?5:18;
  const rows=tower?174:stone?16:ground?10:rubble?33:flagstone?6:54;
  const r=rng(319+rows), n=noise2(rows,32);
  const a=canvas(w,h), b=canvas(w,h), im=a.createImageData(w,h), nm=b.createImageData(w,h);
  const rgb=im.data, norm=nm.data, height=new Float32Array(w*h);
  const base=tower?[189,149,107]:stone?[203,182,155]:ground?[211,196,177]:
    rubble?[150,125,103]:flagstone?[191,185,173]:[191,151,102];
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
    const breakLine=rubble?.26*(n(u*38,v*52)-.5):flagstone?.11*(wave-.5):0;
    const row=v*rows+.036*(wave-.5)+.044*grain+breakLine, j=Math.max(0,Math.min(rows-1,Math.floor(row)));
    const col=u*cols+((j%2&&!tower)?.5:0)+.026*grain+.031*wave+(rubble?.18*(n(u*48,v*37)-.5):0);
    const i=(Math.floor(col)+cols)%cols,[shade,red,voided,edge]=grid[j][i],dy=row-j;
    const fy=Math.min(dy,1-dy),dx=col-Math.floor(col),fx=tower?
      (voided||grid[j][(i+1)%cols][2]||grid[j][(i+cols-1)%cols][2]?Math.min(dx,1-dx):(i%2===j%2?dx:1-dx)):Math.min(dx,1-dx);
    const joint=Math.min(fy*(stone?21:ground?50:flagstone?67:7.3),fx*(tower?10:ground?55:flagstone?67:27));
    const rounding=rubble?.28*Math.max(0,1-7*Math.hypot(fx,fy)):0;
    const rim=Math.min(1,Math.max(0,joint-rounding));
    const k=1+shade+.14*grain+.13*(wave-.5)+.18*(damp-.5);
    const grout=flagstone?.86:.67;
    let l=k*(grout+(1-grout)*rim);
    if(edge) l*=.86;
    if(voided) l=k*(.30+.15*(1-dy)+(dy<.19?.3:0));
    const dark=(tower&&j<34? .89:1);
    rgb[p]=base[0]*l*dark+red*9;
    rgb[p+1]=base[1]*l*dark+(1-rim)*4;
    rgb[p+2]=base[2]*l*dark+(1-rim)*13-red*7;
    rgb[p+3]=255;
    height[ix]=voided?-1.65+.14*rim:(flagstone?.10:.28)*rim+shade*.4+.08*grain+.05*wave;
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

// Citrus bark: dark grey-brown with fine vertical fissures and paler patches.
function barkTexture() {
  const w=128,h=256,g=canvas(w,h),r=rng(6143),n=noise2(19,16),im=g.createImageData(w,h);
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){
    const p=(y*w+x)*4,u=x/w,v=y/h;
    const fissure=Math.pow(Math.abs(Math.sin((u*14+.35*n(u*4,v*3))*Math.PI)),6);
    const patch=n(u*3,v*6), l=.78+.3*(patch-.5)+.08*(r()-.5)-.32*fissure;
    im.data[p]=104*l; im.data[p+1]=94*l; im.data[p+2]=84*l; im.data[p+3]=255;
  }
  g.putImageData(im,0,0);
  return texture(g);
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

function normals(height,w,h,amount) {
  const g=canvas(w,h), nm=g.createImageData(w,h), norm=nm.data;
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){
    const p=(y*w+x)*4;
    const dx=(height[y*w+(x+w-1)%w]-height[y*w+(x+1)%w])*amount;
    const dy=(height[((y+1)%h)*w+x]-height[((y+h-1)%h)*w+x])*amount;
    const l=127/Math.sqrt(1+dx*dx+dy*dy);
    norm[p]=128+dx*l; norm[p+1]=128+dy*l; norm[p+2]=128+l; norm[p+3]=255;
  }
  g.putImageData(nm,0,0);
  return texture(g,false);
}


// Small wind ripples for the water, as a normal map that is scrolled slowly.
function ripples() {
  const w=256, h=new Float32Array(w*w), n=noise2(613,16), m=noise2(614,32);
  for(let y=0;y<w;y++) for(let x=0;x<w;x++) h[y*w+x]=n(x/16,y/16)*.6+m(x/8,y/8)*.4;
  return normals(h,w,w,3);
}

// Water: dark turquoise over a pale stone bottom that shows near the rims,
// with the sky reflected more at grazing angles.
function water(night) {
  const normalMap=ripples();
  const m=new MeshStandardMaterial({color:0x1f4a4f,roughness:.06,normalMap});
  m.normalScale.set(.18,.18);
  const sky={value:new Color(0x9fbfe0)};
  m.userData.sky=sky;
  m.onBeforeCompile=sh=>{
    sh.uniforms.waterSky=sky; sh.uniforms.argNight=night;
    sh.vertexShader='varying vec3 vSite;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSite=position;');
    sh.fragmentShader='varying vec3 vSite; uniform vec3 waterSky; uniform float argNight;\n'+sh.fragmentShader
      .replace('#include <map_fragment>',`#include <map_fragment>
        // Distance in from the stone rim of the channel (3.58 m of water).
        float rim=abs(vSite.x)<2.?1.79-abs(vSite.x):.6;
        float shallow=1.-smoothstep(.0,.55,rim);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.44,.38),shallow*.55);`)
      .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
        float facing=clamp(dot(normal,normalize(vViewPosition)),0.,1.);
        float fr=.03+.97*pow(1.-facing,5.);
        reflectedLight.indirectSpecular+=waterSky*vec3(.82,.95,.97)*fr;
        reflectedLight.directDiffuse*=1.-.5*fr;`);
  };
  return m;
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

function limewash() {
  const g=canvas(512,512),data=g.createImageData(512,512),r=rng(454),n=noise2(454,32);
  for(let y=0;y<512;y++) for(let x=0;x<512;x++){
    const p=4*(512*y+x);
    const light=.7+n(x/64,y/64)*.22+n(x/16,y/16)*.12+n(x/4,y/4)*.06+.12*r();
    data.data[p]=255*light; data.data[p+1]=240*light; data.data[p+2]=212*light;
    data.data[p+3]=255;
  }
  g.putImageData(data,0,0);
  return g;
}

function bathCeiling(){
  const g=limewash(), r=rng(594);
  g.translate(256,256);
  const indigo='#46494acb', ochre='#7859499e';
  function border(radius, points, color, width){
    g.beginPath();
    for(let k=0;k<points;k++){
      const a=k*2*Math.PI/points;
      const d=radius+(k%2===0?0:-radius*.12);
      g.lineTo(d*Math.cos(a),d*Math.sin(a));
    }
    g.closePath(); g.lineWidth=width; g.strokeStyle=color; g.stroke();
  }
  for (const [radius,color] of [[44,indigo],[51,ochre],[66,indigo],[116,indigo],[127,ochre],[153,indigo],[164,indigo],[213,ochre],[228,indigo]]) {
    border(radius,32,color,1.4);
  }
  for(let j=0;j<32;j++){
    g.rotate(Math.PI/16);
    for(const [d,size,c] of [[57,2.9,indigo],[136,4,ochre],[219,4.1,indigo]]){
      g.fillStyle=c;
      g.beginPath(); g.moveTo(d-size,0); g.lineTo(d,size*.87); g.lineTo(d+size,0); g.lineTo(d,-size*.87); g.fill();
    }
    if(j%2!==0) continue;
    g.lineWidth=1.7; g.strokeStyle=indigo;
    g.beginPath(); g.moveTo(64,0); g.bezierCurveTo(82,-19,110,-13,115,0); g.bezierCurveTo(110,13,82,19,64,0); g.stroke();
    for(const sign of [-1,1]){
      g.save(); g.scale(1,sign);
      g.beginPath(); g.moveTo(72,0); g.bezierCurveTo(83,17,101,6,101,3);
      g.moveTo(160,0); g.bezierCurveTo(177,24,190,11,204,0);
      g.moveTo(177,5); g.bezierCurveTo(186,24,193,22,199,14);
      g.stroke(); g.restore();
    }
  }
  // Lightly abrade the ornament, exposing warm plaster through the painted lines.
  for(let i=0;i<1550;i++){
    const shade=176+Math.floor(37*r());
    g.fillStyle=`rgba(${shade},${shade-9},${shade-25},${.09+.11*r()})`;
    g.fillRect(512*r()-256,512*r()-256,.4+4*r(),.4+1.8*r());
  }
  return texture(g);
}

function fluting(){
  const g=canvas(256,512);
  for(let j=-30;j<20;j++) for(let x=0;x<16;x++){
    g.strokeStyle='hsl(33,24%,'+(55+14*Math.sin(.393*x))+'%)';
    g.lineWidth=1.9; g.beginPath(); g.moveTo(j*16+x,0); g.lineTo(j*16+x+304,512); g.stroke();
  }
  return texture(g);
}

function planks(){
  const g=canvas(512,512), r=rng(128);
  for(let j=0;j<16;j++){
    g.fillStyle='hsl(27,55%,'+(35+10*r())+'%)';
    g.fillRect(0,j*32,512,32);
    for(let k=0;k<124;k++){
      g.fillStyle=r()<.5?'#23100529':'#ffe1b124';
      g.fillRect(512*r(),j*32+32*r(),110*r(),.9);
    }
    g.fillStyle='#452314'; g.fillRect(0,j*32,512,1);
  }
  return texture(g);
}

// Static surface weathering and the night floods are evaluated per fragment, so
// long unbroken wall faces need no extra vertices or per-lamp draw passes.
export function surfaces(night) {
  const mat=o=>new MeshStandardMaterial({roughness:1,...o});
  const paving=masonry('paving'), brick=masonry('brick');
  const art=ornaments(), lime=texture(limewash());
  const M={
    floor:mat({...paving,color:0xe5d2b4}), bathfloor:mat(masonry('flagstone')), lime:mat({map:lime,color:0xf2e6d0}), chalk:mat({map:lime}),
    bouquet:mat({map:art.bouquet}), cartouche:mat({map:art.cartouche,color:0xe7e1d7}), garland:mat({map:art.garland}), rug:mat({map:art.rug}),
    sash:mat({map:art.sash,emissive:0xffffff,emissiveMap:art.sash}),
    gilt:mat({map:art.gilt}), cedar:mat({map:planks()}), arabesque:mat({map:bathCeiling()}),
    sky:mat({emissive:0xfff4da}), fluted:mat({map:fluting()}),
    stone:mat({map:lime,color:0x928e85,roughness:.56}), pool:mat({map:landscape(true),color:0x43544a,roughness:.24}),
    brick:mat(brick), tower:mat(masonry('tower')), ashlar:mat(masonry('ashlar')), paving:mat(paving),
    roof:mat({...paving,color:0xdbc39f}), trim:mat({...brick,color:0xe5d1b7}),
    footstone:mat(masonry('rubble')), footbed:mat({...paving,color:0xc5b69d}),
    sheet:mat({color:0xb4cad5,roughness:.58,metalness:.13}),
    asphalt:mat({color:0x6d7075,roughness:.92}),
    sand:mat({...paving,color:0xf9dbb7}), limestone:mat({...paving,color:0xffefd1}),
    glass:mat({map:lattice(),roughness:.43}), wood:mat({color:0x563527}), bark:mat({map:barkTexture(),roughness:.95}), iron:mat({color:0x2b2826}),
    mural:mat({map:mural(),roughness:.53}), water:water(night),
    brass:mat({color:0xe2cf9f,metalness:.21,roughness:.28}), pot:mat({color:0xbd6e43}),
    turf:mat({map:landscape(false),color:0x728c3e})
  };
  for (const [k,m] of Object.entries(M)){
    m.name=k;
    if(['sash','sky','glass','water','foliage','turf','sheet','asphalt'].includes(k)) continue;
    m.customProgramCacheKey=()=>k==='brick'||k==='tower'?k:'site finish';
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
        ${k==='brick'?`
          // Pale local repairs and washes visible on the south curtain wall.
          float south=(1.-smoothstep(.01,.39,abs(vSite.x+46.8)))*(1.-smoothstep(48.,58.,abs(vSite.z)));
          float jointFade=smoothstep(2.49,3.24,h)*(1.-smoothstep(8.82,10.18,h));
          float section=vSite.z+.46*(valueNoise(f*vec2(.88,.44))-.5);
          float fill=smoothstep(-35.9,-35.5,section)*(1.-smoothstep(-30.7,-30.32,section));
          fill=max(fill,smoothstep(-2.1,-1.64,section)*(1.-smoothstep(3.45,4.58,section)));
          fill=max(fill,smoothstep(23.7,24.19,section)*(1.-smoothstep(30.8,31.69,section)));
          float pale=south*jointFade*fill*(.34+.49*valueNoise(f*vec2(.17,.21)));
          diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.12,1.24,1.44),pale);
        `:k==='tower'?`
          float se=step(vSite.x,-39.)*step(54.,vSite.z);
          float rising=smoothstep(2.05,2.88,h)*(1.-smoothstep(3.24,4.41,h));
          float wet=se*rising*(.35+.65*valueNoise(f*vec2(.49,.34)));
          diffuseColor.rgb*=mix(vec3(1.),vec3(.65,.68,.71),wet*.62);
          float restored=se*smoothstep(1.77,2.09,h)*(1.-smoothstep(2.17,2.41,h));
          diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.10,1.14,1.08),restored*.62);
        `:''}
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
        // Soft light from the wells and reflected courtyard light. Restrict
        // these terms to the interiors to keep the elevation lighting intact.
        vec3 site=vSite;
        bool bath=site.x< -7.62 && site.x> -36.4 && site.z>47.86 && site.z<59.4 && site.y<6.;
        if(bath){
          vec2 p=site.xz+(site.x< -24.?vec2(30.7,-53.2):vec2(14.3,-53.025));
          float well=exp(-dot(p,p)*.113);
          float shade=.42+.38*well+.29*smoothstep(-.9,2.9,site.y);
          // Shadow near the marble curb, the changing benches, the
          // column feet and the washing basins.
          float floorWeight=1.-smoothstep(-.88,-.07,site.y);
          float shadow=0.;
          if(site.x< -24.){
            float r=max(max(abs(p.x),abs(p.y)),dot(abs(p),vec2(.707)));
            shadow=.65*exp(-abs(r-1.3)*4.)+.54*smoothstep(2.42,3.56,r);
          }else{
            vec2 col=abs(p)-vec2(2.65,1.875);
            vec2 pool=abs(abs(p)-vec2(4.18,0.))-vec2(1.,1.38);
            shadow=.8*exp(-dot(col,col)*4.)+.48*exp(-2.9*abs(max(pool.x,pool.y)));
          }
          diffuseColor.rgb*=mix(vec3(.89,.939,1.06),vec3(.93,.96,1.03),well)*(1.-floorWeight*shadow);
          reflectedLight.indirectDiffuse*=shade*(1.-floorWeight*shadow)*vec3(.81,.9,1.05);
          float beam=.058+.32*well+.09*smoothstep(1.,3.,site.y);
          beam+=exp(-dot(p+vec2(.68,.56),p+vec2(.68,.56))*2.)*.46;
          float reservoir=smoothstep(57.39,58.04,site.z)*(1.-smoothstep(5.85,6.24,abs(p.x)));
          reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.,.61,.27)*reservoir*2.57;
          reflectedLight.directDiffuse+=diffuseColor.rgb*mix(vec3(1.,.94,.93),sodium,argNight)*beam;
        }
        float deep=max(abs(site.x)-36.4,-site.z-46.8);
        if(deep>1.07 && max(q.x,q.y)<-3. && site.z<46.8 && site.y<8.43){
          float a=abs(site.x)>36.4?site.z:site.x;
          float strip=pow(max(0.,cos((a-10.)*1.284)),4.);
          float rugEdge=smoothstep(.57,1.04,site.y);
          float spill=(.7+.7*strip)*exp(-.31*(deep-1.));
          reflectedLight.indirectDiffuse*=.48+spill*.41+.06*rugEdge;
          reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.,.78,.56)*(.096+spill*.61);
        }
      `);
    };
  }
  return M;
}
