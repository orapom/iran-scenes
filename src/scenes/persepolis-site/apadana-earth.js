// The Apadana platform's top as it is today (part 3, pass 2), one material: packed earth, uneven, with patches of
// gravel along the ways, grass in spring patches (thicker in the hollows and at the foot of the bases and blocks),
// scattered stones; at night it takes the Apadana's floodlights. From photographs (cm-08, cm-12, cm-15: the north
// edge and the hall green in spring, bare buff earth and grey gravel between, fallen blocks lying in the grass).
// Also the fallen blocks themselves: big rough limestone pieces, their faces partly dressed, partly broken.
import { MeshStandardMaterial, Float32BufferAttribute, IcosahedronGeometry } from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { noiseTex, lampU } from './stone.js';
import { apaLampU, NLAMP } from './apadana-stone.js';
import { rnd } from './apadana-plan.js';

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

// a fallen block: a rough box (w x h x d about 1), some faces flat (dressed), the rest broken; vertex attribute aK:
// 1 on broken faces (honey), 0 on dressed
export function blockGeo(seed) {
  const r = rnd(seed), g = new IcosahedronGeometry(1, 3), p = g.attributes.position, n = p.count, ak = new Float32Array(n);
  const dressed = [r() < 0.7, r() < 0.7, r() < 0.5];   // which axes keep their dressed faces (x, y, z)
  for (let i = 0; i < n; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    // toward a box: push out along the strongest axes (a superellipsoid), then flatten the dressed faces
    const m = Math.max(Math.abs(x), Math.abs(y), Math.abs(z)), s = 1 / (m + 1e-6);
    let bx = x * s, by = y * s, bz = z * s;
    const k = 0.7; x = x + (bx - x) * k; y = y + (by - y) * k; z = z + (bz - z) * k;
    const noise = Math.sin(x * 5.1 + seed) * Math.sin(y * 4.3 + seed * 2) * Math.sin(z * 3.7 + seed * 3) * 0.09 + Math.sin(x * 11 + y * 9 + z * 7 + seed) * 0.03;
    let broken = 1;
    const ax = [Math.abs(x), Math.abs(y), Math.abs(z)];
    for (let j = 0; j < 3; j++) if (dressed[j] && ax[j] > 0.92 && ax[j] >= Math.max(...ax) - 1e-3) broken = 0;
    const f = 1 + noise * broken;
    p.setXYZ(i, x * f, y * f, z * f); ak[i] = broken * (0.1 + 0.25 * (Math.sin(x * 12.9 + y * 78.2 + z * 37.7) * 0.5 + 0.5));
  }
  g.setAttribute('aK', new Float32BufferAttribute(ak, 1));
  g.deleteAttribute('uv'); g.deleteAttribute('normal');
  const gi = mergeVertices(g, 1e-4); gi.computeVertexNormals();
  return gi;
}
