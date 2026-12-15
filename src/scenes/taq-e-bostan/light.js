// Night lighting shared by every lit material: the warm floods inside the iwans and on the big front, a cool white
// on the open relief panel, a faint cool wash up the cliff, and the park lamps along the walk. Each light is a spot
// (position, aim, cone, reach) that only lights its own box of the world, so a flood in the big iwan never lights the
// rock outside it. Added per pixel to the standard material's diffuse light, scaled by uNight.
import { Vector3, Color } from 'three';

export const N_LIGHTS = 16;

export function makeLights() {
  const L = [];
  const add = (p, aim, col, I, range, cin, cout, bmin, bmax, soft = 0.6) => L.push({ p: new Vector3(...p), d: new Vector3(...aim).normalize(), c: new Color(...col).multiplyScalar(I), range, cin, cout, bmin: new Vector3(...bmin), bmax: new Vector3(...bmax), soft });
  const AMBER = [1.0, 0.33, 0.05], GOLD = [1.0, 0.6, 0.24], YEL = [1.0, 0.74, 0.34];
  // the big iwan: floods on its floor at the front, aimed up and back over the reliefs and into the vault
  for (const x of [-2.6, 0, 2.6]) add([x, 0.25, -0.8], [-x * 0.05, 0.65, -0.6], AMBER, 8, 15, 0.5, 0.0, [-4.1, -1, -8], [4.1, 10.5, 0.4]);
  // its front, from the walk: gold, fading up toward the merlons; a little spill on the rock beside it
  add([-3.5, 0.2, 3.2], [0.12, 1, -0.32], GOLD, 8, 15, 0.9, 0.72, [-12, -1, -2.5], [6.2, 19, 4], 2.5);
  add([3.5, 0.2, 3.2], [-0.12, 1, -0.32], GOLD, 8, 15, 0.9, 0.72, [-6.2, -1, -2.5], [12, 19, 4], 2.5);
  // the small iwan: two yellow floods inside
  for (const x of [8.4, 11.4]) add([x, 0.2, 0.3], [0, 0.7, -0.6], YEL, 8, 9, 0.4, -0.2, [6.8, -1, -3.2], [13.0, 6.2, 1.3]);
  // the pier and the rock between and around the fronts: a softer warm wash
  add([7, 0.2, 4.5], [0, 1, -0.35], GOLD, 1.6, 12, 0.85, 0.55, [1, -1, -2], [20, 20, 5], 4);
  // the open relief panel: a cool white flood
  add([26, 0.2, 4.6], [0, 0.75, -0.66], [0.82, 0.95, 1.0], 5.5, 9, 0.8, 0.5, [20, -1, -1], [32, 9, 3], 2.5);
  // a faint cool wash up the cliff around the carved block (the rock reads grey-violet under it)
  add([-12, 0.3, 12], [0.15, 1, -0.5], [0.62, 0.7, 1.0], 3.6, 60, 0.85, 0.2, [-70, -2, -70], [25, 70, 3], 14);
  add([26, 0.3, 12], [-0.1, 1, -0.5], [0.62, 0.7, 1.0], 2.8, 55, 0.85, 0.2, [-5, -2, -70], [70, 60, 3], 14);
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
    return acc;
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
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + DECL(U.uLN.value))
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        if (uNight > 0.01) {
          vec3 nW = normalize((vec4(normal, 0.0) * viewMatrix).xyz);
          reflectedLight.directDiffuse += diffuseColor.rgb * nightLight(vWPos, nW) * uNight * ${(extra.gain ?? 1).toFixed(2)};
        }`);
  };
  const key = 'night' + (extra.key || mat.uuid);
  mat.customProgramCacheKey = () => key;
  return mat;
}
