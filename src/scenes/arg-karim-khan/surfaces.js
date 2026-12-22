import { CanvasTexture, MeshStandardMaterial, SRGBColorSpace, RepeatWrapping, Color } from 'three';
import { rng, noise2 } from '../../tex.js';
import { ornaments } from './ornament.js';
import { mural } from './mural.js';
import { canvas, texture } from './materials/canvas.js';
import { masonry } from './materials/masonry.js';
import { limewash } from './materials/limewash.js';
import { limePlaster } from './materials/lime-plaster.js';
import { dadoStone } from './materials/dado-stone.js';
import { courtBrick, courtInfill } from './materials/court-brick.js';
import { bathCeiling } from './materials/bath-ceiling.js';
import { bathMarble } from './materials/bath-marble.js';
import { diamondBand, scrollBand } from './materials/bath-paint.js';
import { COURT_LAMPS } from './materials/night-glow.js';
import { brickGrid } from './materials/brick-grid.js';
import { wornFlag } from './materials/worn-flag.js';
import { eavesTimber } from './materials/eaves-wood.js';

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
        float rim=abs(vSite.x)<2.&&vSite.z>-36.9?1.79-abs(vSite.x):.6;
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
    floor:mat({...paving,color:0xe5d2b4}), stair:mat({...paving,color:0xe5d2b4}), wallstair:mat({...paving,color:0xdbc39f}), bathfloor:bathMarble('floor'), warmfloor:bathMarble('flag'), bathStone:bathMarble('stone'), bathBand:diamondBand(), bathScroll:scrollBand(), bathPool:mat({map:landscape(true),color:0x565845,roughness:.16}), lime:limePlaster(), limeDado:limePlaster(texture(limewash([190,182,160],1.1))), limeSouth:limePlaster(texture(limewash([252,249,241],.25))), limeNorth:limePlaster(texture(limewash([246,234,210],.45))), limeWest:limePlaster(texture(limewash([242,234,217],.6))), chalk:mat({map:lime}),
    bouquet:mat({map:art.bouquet}), cartouche:mat({map:art.cartouche,color:0xe7e1d7}), garland:mat({map:art.garland}), rug:mat({map:art.rug}),
    sash:mat({map:art.sash,emissive:0xffffff,emissiveMap:art.sash}),
    gilt:mat({map:art.gilt}), cedar:mat({map:planks()}), arabesque:bathCeiling(),
    sky:mat({emissive:0xfff4da}), fluted:mat({map:fluting()}),
    stone:dadoStone(), courtBrick:courtBrick(), courtChevron:courtBrick(true), brickGrid:brickGrid(), pool:mat({map:landscape(true),color:0x43544a,roughness:.24}),
    brick:mat(brick), tower:mat(masonry('tower')), ashlar:mat(masonry('ashlar')), paving:mat(paving),
    roof:mat({...paving,color:0xdbc39f}), trim:mat({...brick,color:0xe5d1b7}),
    sheet:mat({color:0xb4cad5,roughness:.58,metalness:.13}),
    asphalt:mat({color:0x6d7075,roughness:.92,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),
    sand:mat({...paving,color:0xf9dbb7}), limestone:mat({...paving,color:0xffefd1}),
    glass:mat({map:lattice(),roughness:.43}), wood:mat({color:0x563527}), eavesWood:mat({map:eavesTimber().map}), bark:mat({map:barkTexture(),roughness:.95}), iron:mat({color:0x2b2826}),
    mural:mat({map:mural(),roughness:.53}), water:water(night),
    brass:mat({color:0xe2cf9f,metalness:.21,roughness:.28}), pot:mat({color:0xbd6e43}),
    turf:mat({map:landscape(false),color:0x728c3e})
  };
  // cut stone of the square: borders, kerbs, the lamp boxes and seats
  const cut=wornFlag([204,190,168],{cracks:0}); M.kerb=mat({map:cut.map,normalMap:cut.normalMap});
  M.courtInfill=courtInfill(M.courtBrick);
  M.hashtiBrick=mat({map:M.courtBrick.map,normalMap:M.courtBrick.normalMap,color:new Color(.84,.94,1.22)});   // greyer, dusty brick (r0469)
  // The same plasters for the runtime relief, which carries its own shading in vertex colours.
  for(const k of ['limeNorth','limeSouth','limeWest','lime']) M[k+'Relief']=mat({map:M[k].map,color:M[k].color,vertexColors:true});
  const finish=(k,m)=>{
    m.name=k;
    if(['sash','sky','glass','water','foliage','turf','sheet','asphalt'].includes(k)) return m;
    m.customProgramCacheKey=()=>k==='brick'||k==='tower'?k:/^(lime|chalk)/.test(k)&&k!=='limestone'?'site plaster':'site finish';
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
      `+COURT_LAMPS+"\n"+s.fragmentShader.replace('#include <map_fragment>',`
        #include <map_fragment>
        vec2 q=abs(vSite.xz)-vec2(46.8,62.4);
        float wall=abs(max(q.x,q.y));
        vec2 e=q+vec2(1.6); float rho=length(e);
        float edge=min(wall,abs(rho-6.));
        float h=max(0.,vSite.y);
        float s=vSite.x*.97+vSite.z*.93;
        vec2 f=vec2(s,h);
        // (each noise and each night light only where it counts: a floor has no wall stains, daylight no floods)
        float surf=1.;
        if(h>.03){
        float stain=valueNoise(f*vec2(2.4,.15))*valueNoise(f*vec2(.56,.1));
        float mottle=valueNoise(f*.216)+.55*valueNoise(f*.73);
        surf=1.+.27*(mottle-.79)-.25*smoothstep(.24,.78,stain);
        ${/^(lime|chalk)/.test(k)&&k!=='limestone'?'surf=1.+.3*(surf-1.);':''}
        }
        float floorAO=smoothstep(.0,1.27,h+edge);
        if(h<.28) surf=mix(1.+.14*(valueNoise(vSite.xz*.25)-.5),surf,smoothstep(.03,.28,h));
        float tunnel=(1.-smoothstep(1.2,3.4,abs(vSite.x)))*smoothstep(46.9,48.6,vSite.z)*(1.-smoothstep(59.,60.6,vSite.z))*(1.-smoothstep(4.5,6.,h));
        diffuseColor.rgb*=surf*mix(.54,1.,floorAO)*(1.-.58*tunnel);
        ${k==='brick'?`
          // Pale local repairs and washes visible on the south curtain wall.
          float south=(1.-smoothstep(.01,.39,abs(vSite.x+46.8)))*(1.-smoothstep(48.,58.,abs(vSite.z)));
          if(south>0.){
          float jointFade=smoothstep(2.49,3.24,h)*(1.-smoothstep(8.82,10.18,h));
          float section=vSite.z+.46*(valueNoise(f*vec2(.88,.44))-.5);
          float fill=smoothstep(-35.9,-35.5,section)*(1.-smoothstep(-30.7,-30.32,section));
          fill=max(fill,smoothstep(-2.1,-1.64,section)*(1.-smoothstep(3.45,4.58,section)));
          fill=max(fill,smoothstep(23.7,24.19,section)*(1.-smoothstep(30.8,31.69,section)));
          float pale=south*jointFade*fill*(.34+.49*valueNoise(f*vec2(.17,.21)));
          diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.12,1.24,1.44),pale);
          }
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
        vec3 sodium=vec3(1.,.527,.235);
        if(argNight>0.){
        float v=q.x>q.y?vSite.z:vSite.x;
        float spacing=7.4;
        float shift=spacing*(fract(v/spacing+.5)-.5);
        float off=abs(shift);
        if(rho<7.8) off=abs(fract(atan(e.y,e.x)*1.27324+.5)-.5)*4.6;
        float radius=1.1+.35*h;
        float glow=(.20+1.24*exp(-off*off/(radius*radius)))*exp(-h*.143)*exp(-edge*.43);
        glow=mix((.4+.42*exp(-off*off*.2))*exp(-edge*.88),glow,smoothstep(.05,.4,h));
        float inner=step(max(q.x,q.y),-4.)*smoothstep(.05,1.5,h);
        reflectedLight.directDiffuse+=argNight*diffuseColor.rgb*sodium*(1.75*glow+.16*inner);
        reflectedLight.directDiffuse+=argNight*diffuseColor.rgb*vec3(1.,.7,.2)*2.6*courtLamps(vSite);
        }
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
          float rugEdge=smoothstep(1.1,1.57,site.y);
          float spill=(.7+.7*strip)*exp(-.31*(deep-1.));
          // the talars are open to the court: whiter, stronger sky light than in the rooms behind the windows
          float open=step(abs(a),5.4);
          reflectedLight.indirectDiffuse*=mix(.48+spill*.41+.06*rugEdge,1.12-.04*deep,open);
          float court=mix(1.,.3,argNight);                          // daylight through the openings fades at night
          reflectedLight.directDiffuse+=diffuseColor.rgb*mix(vec3(1.,.78,.56),vec3(1.,.9,.76),open)*(.096+spill*mix(.61,.42,open))*court;
          float north=step(36.4,abs(site.x));
          // lamps on the shelf at every rib of the wide rooms: on by day and by night (r0255, r0261)
          float rib=(deep-1.32)/mix(1.7425,1.84,north);
          float above=site.y-3.75;
          float lamp=pow(.5+.5*cos(6.2832*rib),5.)*exp(-max(above,0.)*.62)*smoothstep(-.25,.2,above)+.28*exp(-abs(above)*.35);
          reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.,.8,.5)*(1.-open)*lamp*mix(.12,.62,argNight);
          // at night, lamps behind the string course throw yellow light up the talars' side niches (r0168)
          float half0=mix(5.1,4.65,north), wallside=1.-smoothstep(.12,.3,abs(abs(a)-half0));
          float niche=exp(-pow(abs(fract((deep-.3)/1.598)-.5)*1.598/.34,2.));
          reflectedLight.directDiffuse+=argNight*diffuseColor.rgb*vec3(1.,.7,.2)*open*wallside*niche*1.5*exp(-max(site.y-3.7,0.)*1.05)*smoothstep(3.6,3.75,site.y);
        }
      `);
    };
    return m;
  };
  for(const [k,m] of Object.entries(M)) finish(k,m);
  // For runtime parts with their own maps: the same weathering, room light and night light as the model's finishes.
  M.finish=finish;
  return M;
}
