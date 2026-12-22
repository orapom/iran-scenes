// Night lighting shared by every lit material: today the warm floods out in the plaza that wash the face amber
// gold and the two floods on the Ka'ba; in 400 BC only torches and a fire. Each light is a spot
// (position, aim, cone, reach) that only lights its own box of the world, so a flood on one stretch of the cliff
// never lights the rock beyond it. Added per pixel to the standard material's diffuse light, scaled by uNight.
import { Vector3, Color } from 'three';
import { KABA } from './site.js';
import { at } from './path.js';

export const N_LIGHTS = 16;

export function makeLights(era = 'today') {
  const L = [];
  const add = (p, aim, col, I, range, cin, cout, bmin, bmax, soft = 0.6) => L.push({ p: new Vector3(...p), d: new Vector3(...aim).normalize(), c: new Color(...col).multiplyScalar(I), range, cin, cout, bmin: new Vector3(...bmin), bmax: new Vector3(...bmax), soft });
  if (era === 'today') {
    // floods set well out in the plaza and aimed up and back at the face: wide overlapping cones that give one
    // continuous amber wash with the stone's tone showing (web_3001119), a little warmer and stronger mid-height
    const AMBER = [1.0, 0.44, 0.13], GOLD = [1.0, 0.52, 0.19];
    for (const [sp, I] of [[-64, 2.6], [-44, 3.1], [-20, 2.6], [2, 3.1], [26, 2.8], [48, 3.2], [72, 2.8], [98, 2.4], [150, 3.0], [172, 2.4]]) {
      const p = at(sp, 27), f = at(sp, 0), w = 34; add([p.x, 0.5, p.z], [-Math.sin(p.r), 0.85, -Math.cos(p.r)], Math.abs(sp) % 4 ? AMBER : GOLD, I * 0.36, 130, 0.8, 0.1, [f.x - w, -5, f.z - 45], [f.x + w, 75, f.z + 24], 14);
    }
    // the Ka'ba: two floods from the pit's corners
    add([KABA.x + 9, -2.8, KABA.z + 9], [-0.5, 0.9, -0.5], [1.0, 0.6, 0.3], 3.6, 24, 0.85, 0.4, [KABA.x - 14, -4, KABA.z - 14], [KABA.x + 14, 16, KABA.z + 14], 3);
    add([KABA.x - 9, -2.8, KABA.z + 9], [0.5, 0.9, -0.5], [1.0, 0.6, 0.3], 3.0, 24, 0.85, 0.4, [KABA.x - 14, -4, KABA.z - 14], [KABA.x + 14, 16, KABA.z + 14], 3);
  } else {
    // 400 BC: no electric light. Torches on the precinct wall's towers, a fire before the tower
    const FIRE = [1.0, 0.45, 0.12];
    add([KABA.x + 2, 0.6, KABA.z + 9], [0, 1, 0], FIRE, 1.4, 16, -0.9, -1.0, [KABA.x - 16, -6, KABA.z - 12], [KABA.x + 18, 14, KABA.z + 18], 6);
    for (const x of [-58 + 4.2, -26 - 4.2]) { const z = 82 + (x + 58) * 0.035 + 2.9; add([x, 1.2, z], [0, 1, 0], FIRE, 2.2, 10, -0.9, -1.0, [x - 10, -6, z - 1.2], [x + 10, 12, z + 12], 4); }
    // a herders' camp fire out on the mound before the gate
    add([-6, 1.6, 104], [0, 1, 0], FIRE, 3.4, 16, -0.9, -1.0, [-26, -6, 88], [14, 14, 124], 6);
  }
  return L;
}

// park lamps along the walk (pole tops), each a point light on its own patch of ground and trees
export function addLamps(L, lamps) {
  for (const m of lamps) L.push({ p: new Vector3(m.x, m.y, m.z), d: new Vector3(0, -1, 0), c: new Color(...m.col).multiplyScalar(m.I), range: m.range, cin: -0.9, cout: -1.0, bmin: new Vector3(m.x - m.range, -3, m.z - m.range), bmax: new Vector3(m.x + m.range, m.y + 6, m.z + m.range), soft: m.range * 0.7 });
}

export function lightUniforms(L) {
  const U = {
    uNight: { value: 0 },
    uLP: { value: [] }, uLD: { value: [] }, uLC: { value: [] }, uLR: { value: [] }, uLMin: { value: [] }, uLMax: { value: [] }, uLS: { value: [] }, uLN: { value: 0 },
  };
  for (let i = 0; i < N_LIGHTS; i++) {
    const l = L[i];
    U.uLP.value.push(l ? l.p : new Vector3()); U.uLD.value.push(l ? l.d : new Vector3(0, 1, 0)); U.uLC.value.push(l ? l.c : new Color(0, 0, 0));
    U.uLR.value.push(l ? new Vector3(l.range, l.cin, l.cout) : new Vector3(1, 1, 0)); U.uLMin.value.push(l ? l.bmin : new Vector3()); U.uLMax.value.push(l ? l.bmax : new Vector3()); U.uLS.value.push(l ? l.soft : 1);
  }
  U.uLN.value = Math.min(N_LIGHTS, L.length);
  return U;
}

const DECL = (n) => /* glsl */`
  #define NL_COUNT ${n}
  uniform float uNight; uniform int uLN;
  uniform vec3 uLP[${N_LIGHTS}], uLD[${N_LIGHTS}], uLC[${N_LIGHTS}], uLR[${N_LIGHTS}], uLMin[${N_LIGHTS}], uLMax[${N_LIGHTS}]; uniform float uLS[${N_LIGHTS}];
  varying vec3 vWPos;
  vec3 nightLight(vec3 p, vec3 n) {
    vec3 acc = vec3(0.0);
    for (int i = 0; i < NL_COUNT; i++) {
      vec3 bmin = uLMin[i], bmax = uLMax[i];
      if (any(lessThan(p, bmin)) || any(greaterThan(p, bmax))) continue;
      vec3 d = uLP[i] - p; float dist = length(d); vec3 l = d / max(dist, 1e-3);
      float range = uLR[i].x;
      float att = 1.0 / (1.0 + dist * dist / (range * range) * 6.0) * smoothstep(range, range * 0.6, dist);
      float cone = smoothstep(uLR[i].z, uLR[i].y, dot(-l, uLD[i]));
      // the box's edges fade softly over 0.6 m
      vec3 e = min(p - bmin, bmax - p); float soft = smoothstep(0.0, 1.0, clamp(min(min(e.x, e.y), e.z) / uLS[i], 0.0, 1.0));
      acc += uLC[i] * max(dot(n, l), 0.0) * att * cone * soft;
    }
    return acc / (1.0 + 0.25 * acc);
  }`;

// patch a MeshStandardMaterial: world position varying, and the night lights added to the diffuse term
export function patchNight(mat, U, extra = {}) {
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => {
    if (prev) prev(sh, r);
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWPos;')
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
        vec4 wpN = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          wpN = instanceMatrix * wpN;
        #endif
        vWPos = (modelMatrix * wpN).xyz;`);
    if (extra.baked) { // the light baked per vertex into 'nightL' (static meshes; see bakeNight in the scene file)
      sh.uniforms.uNight = U.uNight;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 nightL; varying vec3 vNL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvNL = nightL;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight; varying vec3 vNL;')
        .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directDiffuse += diffuseColor.rgb * vNL * uNight * ' + (extra.gain ?? 1).toFixed(2) + ';');
      return;
    }
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + DECL(U.uLN.value))
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        if (uNight > 0.01) {
          vec3 nW = normalize((vec4(normal, 0.0) * viewMatrix).xyz);
          reflectedLight.directDiffuse += diffuseColor.rgb * nightLight(vWPos, nW) * uNight * ${(extra.gain ?? 1).toFixed(2)}${extra.foot ? ' * mix(0.3, 1.0, smoothstep(0.5, 7.0, vWPos.y))' : ''};
        }`);
  };
  const key = 'night' + (extra.baked ? 'B' : '') + (extra.key || mat.uuid); if (extra.baked) { mat.userData.bakeNight = true; mat.userData.foot = extra.key === 'relief' || extra.key === 'tomb'; }
  mat.customProgramCacheKey = () => key;
  return mat;
}
