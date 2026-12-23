// The Apadana platform's top as it is today (part 3, pass 2), one material: packed earth, uneven, with patches of
// gravel along the ways, grass in spring patches (thicker in the hollows and at the foot of the bases and blocks),
// scattered stones; at night it takes the Apadana's floodlights. From photographs (cm-08, cm-12, cm-15: the north
// edge and the hall green in spring, bare buff earth and grey gravel between, fallen blocks lying in the grass).
import { MeshStandardMaterial } from 'three';
import { noiseTex, lampU } from './stone.js';
import { apaLampU, NLAMP } from './apadana-stone.js';

export function apaEarthMaterial() {
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0 });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { nTex: { value: noiseTex() } }, apaLampU, { lampK: lampU.lampK });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec3 vWn;')
      .replace('#include <project_vertex>', `#include <project_vertex>
      vWp = (modelMatrix * vec4(transformed, 1.0)).xyz; vWn = normalize(mat3(modelMatrix) * objectNormal);`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D nTex; uniform float lampK; uniform vec4 aLampP[${NLAMP}]; uniform vec4 aLampD[${NLAMP}]; uniform vec3 aLampCol;
      varying vec3 vWp; varying vec3 vWn;
      float h2(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
      vec4 NZ(vec2 p) { return texture2D(nTex, p); }
      vec3 apaLamps(vec3 P, vec3 Nw) { vec3 acc = vec3(0.0);
        for (int i = 0; i < ${NLAMP}; i++) { vec4 L = aLampP[i]; if (L.w <= 0.0) continue;
          vec3 d = L.xyz - P; float r2 = max(dot(d, d), 0.5); vec3 l = d * inversesqrt(r2);
          acc += L.w * 0.25 * max(dot(Nw, l), 0.0) * inversesqrt(r2) / max(1.0, sqrt(r2) * 0.3); }
        return acc; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec2 p = vWp.xz; float fw = max(length(fwidth(vWp)), 1e-4), nearK = 1.0 - smoothstep(0.004, 0.03, fw);
      vec4 a = NZ(p * 0.011 + 0.21), b = NZ(p * 0.047 + 0.63), d = NZ(p * 0.23 + 0.11), e = NZ(p * 1.1 + 0.37);
      // buff earth, darker and redder in the hollows (vWp.y over its local mean is not known: use the noise as damp)
      vec3 c = mix(vec3(0.6, 0.53, 0.43), vec3(0.52, 0.45, 0.36), smoothstep(0.4, 0.7, a.g * 0.6 + b.r * 0.4));
      // grey gravel spread along the ways and in drifts
      float grav = smoothstep(0.5, 0.72, a.r * 0.55 + b.g * 0.45);
      c = mix(c, vec3(0.66, 0.65, 0.61) * (0.92 + 0.16 * d.r), grav * 0.85);
      // grass: spring patches, broken into tufts close up
      float gr = smoothstep(0.44, 0.64, a.b * 0.5 + b.b * 0.35 + d.g * 0.15) * (1.0 - grav * 0.8);
      float tuft = mix(0.75, smoothstep(0.35, 0.65, e.r * 0.7 + d.b * 0.3), nearK);
      c = mix(c, mix(vec3(0.33, 0.39, 0.2), vec3(0.45, 0.47, 0.27), d.r) * (0.85 + 0.3 * e.g), gr * tuft * 0.9);
      // small stones close up
      vec2 q = p * 6.0, cell = floor(q), f = fract(q) - 0.5; float st = smoothstep(0.3, 0.18, length(f)) * step(0.8, h2(cell)) * nearK;
      c = mix(c, vec3(0.7, 0.68, 0.63) * (0.8 + 0.3 * h2(cell + 2.0)), st * 0.8);
      c *= 0.9 + 0.2 * d.a;
      diffuseColor.rgb *= c;`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        if (lampK > 0.001) reflectedLight.directDiffuse += material.diffuseColor * aLampCol * apaLamps(vWp, normalize(vWn)) * lampK;`);
  };
  m.customProgramCacheKey = () => 'apa-earth';
  return m;
}

