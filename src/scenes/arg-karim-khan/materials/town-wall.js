// Walls, glass and shop fronts of the town's nearest buildings: one material, told apart by the attribute `wall` (u, v in metres or panes; kind; glow).
// Kinds: 0 render, 1 cut stone, 2 brick, 3 roller shutter, 4 corrugated sheet, 5 glass in a grid of bars, 6 plain dark, 7 water, 8 cobbles,
// 9 grass, 10 paving slabs. `glow` lights glass, water and floodlit walls by night. Joints fade to their mean when far.
import { MeshLambertMaterial } from 'three';

export const meta = {
  id: 'arg-karim-khan/town-wall', name: { fa: 'دیوار و شیشهٔ ساختمان‌های نزدیک', en: 'Walls and glass of the near buildings' },
  kind: 'material', place: 'arg-karim-khan', made: 'code',
  sources: ['pass 2 photo 020', 'refs/commons-municipality.jpg', 'refs/commons-justice.jpg'],
};
export function build() {
  const m = new MeshLambertMaterial({ vertexColors: true, side: 2 }), night = { value: 0 }; m.userData.night = night;
  m.onBeforeCompile = (s) => {
    s.uniforms.townNight = night;
    s.vertexShader = 'attribute vec4 wall; varying vec4 vWall;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvWall=wall;');
    s.fragmentShader = `varying vec4 vWall; uniform float townNight; vec3 wallLit=vec3(0.);
      float wh(vec2 v){ vec3 h=fract(v.xyx*.1031); h+=dot(h,h.yzx+33.33); return fract((h.x+h.y)*h.z); }
      float wn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(wh(i),wh(i+vec2(1,0)),f.x),mix(wh(i+vec2(0,1)),wh(i+1.),f.x),f.y); }
      float rule(float x,float w,float f){ float d=min(fract(x),1.-fract(x)); return clamp((w+f*.5-d)/f,0.,1.)*min(1.,2.*w/f); }\n` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      {
        vec2 p=vWall.xy, f=max(fwidth(p),vec2(.0008)); float k=floor(vWall.z+.5), fine=1.-smoothstep(.15,.6,max(f.x,f.y));
        if(k<2.5) diffuseColor.rgb*=.93+.14*wn(p*vec2(.45,.22)+k*7.)-.1*smoothstep(.55,.95,wn(p*vec2(1.7,.12)))+.05*fine*(wn(p*4.)-.5);
        if(k==1.){ vec2 q=p/vec2(1.1,.5); q.x+=.5*mod(floor(q.y),2.); diffuseColor.rgb*=(1.+.1*(wh(floor(q))-.5))*(1.-.24*max(rule(q.x,.008,f.x/1.1),rule(q.y,.018,f.y/.5))); }
        else if(k==2.){ vec2 q=p/vec2(.24,.075); q.x+=.5*mod(floor(q.y),2.); float a=1.-smoothstep(.25,.8,max(f.x/.24,f.y/.075)); diffuseColor.rgb*=1.+a*(.2*(wh(floor(q))-.5)+.16*max(rule(q.x,.03,f.x/.24),rule(q.y,.08,f.y/.075))); }
        else if(k==3.) diffuseColor.rgb*=1.-.3*rule(p.y/.1,.16,f.y/.1);
        else if(k==4.) diffuseColor.rgb*=.86+.26*mix(.5,.5+.5*sin(p.x*39.),1.-smoothstep(.04,.1,f.x));
        else if(k==5.){
          float r=wh(floor(p)+floor(vWall.w*37.)), bar=max(rule(p.x,.045,f.x),rule(p.y,.045,f.y));
          vec3 pane=diffuseColor.rgb*(.75+.5*r); diffuseColor.rgb=mix(pane,vec3(.42,.42,.4),bar*.55);
          if(townNight>0.) wallLit=mix(vec3(1.,.56,.24),vec3(1.,.8,.55),r)*(vWall.w*(1.-bar)*(.25+.3*r)*townNight);
        }
        else if(k==7.){ float r=wn(p*2.3)+.5*wn(p*5.1+3.); diffuseColor.rgb*=.8+.3*r; wallLit=vec3(1.,.8,.3)*(vWall.w*(.3+.25*r)*townNight); }
        else if(k==8.){ vec2 q=p/.13; q.x+=.5*mod(floor(q.y),2.); float a=1.-smoothstep(.25,.8,max(f.x,f.y)/.13); diffuseColor.rgb*=(.92+.16*wn(p*.7))*(1.+a*(.3*(wh(floor(q))-.5)-.3*max(rule(q.x,.07,f.x/.13),rule(q.y,.07,f.y/.13)))); }
        else if(k==9.) diffuseColor.rgb*=.78+.3*wn(p*.6)+.22*fine*wn(p*9.);
        else if(k==10.){ vec2 q=p/vec2(1.2,.8); q.x+=.5*mod(floor(q.y),2.); diffuseColor.rgb*=(1.+.12*(wh(floor(q))-.5))*(.95+.1*wn(p*.3))*(1.-.2*max(rule(q.x,.006,f.x/1.2),rule(q.y,.009,f.y/.8))); }
        if(k<2.5&&vWall.w>0.&&townNight>0.) wallLit=diffuseColor.rgb*vec3(1.,.62,.32)*(vWall.w*(.45+.75*exp(-max(p.y,0.)*.3))*townNight);
      }`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=wallLit;');
  };
  m.customProgramCacheKey = () => 'arg town wall';
  return m;
}
