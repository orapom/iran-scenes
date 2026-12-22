// One plain facade for the whole town: rendered or brick wall (vertex colour), a row of windows per storey, shop openings with shutters below,
// a pale edge at each floor and at the roof. Drawn in the shader and faded to its mean where a window is smaller than a pixel.
import { MeshLambertMaterial, DoubleSide } from 'three';

export const meta = {
  id: 'arg-karim-khan/town-facade', name: { fa: 'نمای ساختمان‌های شهر', en: 'Town facade' },
  kind: 'material', place: 'arg-karim-khan', made: 'code',
  sources: ['pass 2 photo 020 (north side of the square)'],
};
export function build() {
  const m = new MeshLambertMaterial({ vertexColors: true, side: DoubleSide });
  const lit = { value: 0 }; m.userData.night = lit;   // 0 by day: a small share of the windows and shops is lit by night
  m.onBeforeCompile = (s) => {
    s.uniforms.townNight = lit;
    s.vertexShader = 'attribute vec3 facade; varying vec3 vFac;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvFac=facade;');
    s.fragmentShader = `varying vec3 vFac; uniform float townNight; vec3 townLit=vec3(0.);
      float fh(vec2 v){ vec3 h=fract(v.xyx*.1031); h+=dot(h,h.yzx+33.33); return fract((h.x+h.y)*h.z); }
      float slot(float x,float a,float b,float w){ return clamp((x-a)/w+.5,0.,1.)*clamp((b-x)/w+.5,0.,1.); }\n` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      vec2 fw=max(fwidth(vFac.xy),vec2(.004));
      if(vFac.z>0.){
        vec2 c=floor(vFac.xy), f=vFac.xy-c; float r=fh(c+vFac.z*3.), shop=step(vFac.y,1.), top=step(vFac.z,vFac.y);
        float win=slot(f.x,.24,.76,fw.x)*slot(f.y,.3,.8,fw.y), door=slot(f.x,.07,.93,fw.x)*slot(f.y,.02,.74,fw.y);
        float far=smoothstep(.35,.9,max(fw.x,fw.y));
        win=mix(win,.26,far); door=mix(door,.62,far);
        vec3 glass=mix(vec3(.075,.085,.09),vec3(.2,.2,.18),r), shutter=mix(vec3(.13,.12,.11),vec3(.34,.32,.28),r);
        float edge=slot(f.y,.93,1.01,fw.y)*(1.-far);
        diffuseColor.rgb*=1.-.1*fh(floor(vFac.xy*vec2(3.,9.)))*(1.-far);
        diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.16,max(edge,top));
        if(townNight>0.){
          float q=fh(c*1.7+vFac.z*11.+5.), on=mix(step(mix(.87,.93,shop),q),.1,far);
          townLit=mix(vec3(1.,.55,.22),vec3(1.,.8,.55),r)*(on*mix(win,door,shop)*(1.-top)*(.3+.45*r)*townNight);
        }
        diffuseColor.rgb=mix(diffuseColor.rgb,mix(glass,shutter,shop),mix(win,door,shop)*(1.-top)*.86);
      }`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=townLit;');
  };
  return m;
}
