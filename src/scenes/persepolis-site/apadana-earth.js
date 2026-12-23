// The Apadana platform's top as it is today (part 3, pass 2), one material: packed earth, uneven, with patches of
// gravel along the ways, grass in spring patches (thicker in the hollows and at the foot of the bases and blocks),
// scattered stones; at night it takes the Apadana's floodlights. From photographs (cm-08, cm-12, cm-15: the north
// edge and the hall green in spring, bare buff earth and grey gravel between, fallen blocks lying in the grass).
import { MeshStandardMaterial } from 'three';
import { noiseTex, lampU } from './stone.js';
import { apaLampU, NLAMP } from './apadana-stone.js';
import { GRAIN_GLSL, grainU } from './ground-grain.js';

export function apaEarthMaterial() {
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0 });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { nTex: { value: noiseTex() } }, grainU(), apaLampU, { lampK: lampU.lampK });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec3 vWn;')
      .replace('#include <project_vertex>', `#include <project_vertex>
      vWp = (modelMatrix * vec4(transformed, 1.0)).xyz; vWn = normalize(mat3(modelMatrix) * objectNormal);`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D nTex; uniform float lampK; uniform vec4 aLampP[${NLAMP}]; uniform vec4 aLampD[${NLAMP}]; uniform vec3 aLampCol;
      varying vec3 vWp; varying vec3 vWn;
      float h2(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
      vec4 NZ(vec2 p) { return texture2D(nTex, p); }
      ${GRAIN_GLSL}
      vec3 apaLamps(vec3 P, vec3 Nw) { vec3 acc = vec3(0.0);
        for (int i = 0; i < ${NLAMP}; i++) { vec4 L = aLampP[i]; if (L.w <= 0.0) continue;
          vec3 d = L.xyz - P; float r2 = max(dot(d, d), 0.5); vec3 l = d * inversesqrt(r2);
          acc += L.w * 0.25 * max(dot(Nw, l), 0.0) * inversesqrt(r2) / max(1.0, sqrt(r2) * 0.3); }
        return acc; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      // red-brown earth, grey gravel along the ways and in drifts, last spring's grass dry in the hollows with a little green left (ground-grain.js)
      vec2 p = vWp.xz, bG, bE; float fw = max(length(fwidth(vWp)), 1e-4), gG, gE; vec4 a = ggSlow(p, 0.019), b = ggSlow(p, 0.11); ggSet(p);
      float grav = smoothstep(0.47, 0.6, a.r * 0.6 + b.g * 0.4); vec3 gv = vec3(0.4), ea = vec3(0.4); bG = bE = vec2(0.0); if (grav > 0.01) gv = ggGravel(p, fw, bG, gG); if (grav < 0.99) ea = ggEarth(p, fw, 0.4, 0.6, 0.45, bE, gE); vec3 c = mix(ea, gv, grav); vec2 bump = mix(bE, bG, grav);
      diffuseColor.rgb *= c;`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal = normalize((viewMatrix * vec4(ggNormal(normalize(vWn), bump, vec3(1.0, 0.0, 0.0), vec3(0.0, 0.0, 1.0)), 0.0)).xyz);')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        if (lampK > 0.001) reflectedLight.directDiffuse += material.diffuseColor * aLampCol * apaLamps(vWp, normalize(vWn)) * lampK;`);
  };
  m.customProgramCacheKey = () => 'apa-earth';
  return m;
}

