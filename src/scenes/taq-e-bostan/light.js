// Night lighting shared by every lit material: the warm floods inside the iwans and on the big front, a cool white
// on the open relief panel, a faint cool wash up the cliff, and the park lamps along the walk. Each light is a spot
// (position, aim, cone, reach) that only lights its own box of the world, so a flood in the big iwan never lights the
// rock outside it. Added per pixel to the standard material's diffuse light, scaled by uNight.
import { Vector3, Color } from 'three';

export const N_LIGHTS = 16;

export function makeLights() {
  const L = [];
  const add = (p, aim, col, I, range, cin, cout, bmin, bmax, soft = 0.6) => L.push({ p: new Vector3(...p), d: new Vector3(...aim).normalize(), c: new Color(...col).multiplyScalar(I), range, cin, cout, bmin: new Vector3(...bmin), bmax: new Vector3(...bmax), soft });
  const AMBER = [1.0, 0.46, 0.07], YEL = [1.0, 0.53, 0.12], PALE = [1.0, 0.66, 0.36], COOL = [0.54, 0.6, 1.0];
  // the big iwan: two floods on the bench's lip, thrown in over the reliefs and up into the vault
  for (const x of [-3.1, 2.2]) add([x, 1.7, -2.6], [-x * 0.08, 0.7, -1], AMBER, x < 0 ? 5.2 : 2.6, 12, 0.5, -0.5, [-3.98, 1, -8], [3.98, 10.9, 0.0], 0.15);
  // its front: a paler wash from below, fading toward the merlons, a little of it on the rock beside
  add([-6.2, 1.9, 3.4], [0.24, 1, -0.6], PALE, 5.2, 19, 0.86, 0.35, [-12.5, -1, -1.3], [6.9, 19, 4], 3);
  add([4.6, 1.9, 3.4], [-0.1, 1, -0.6], PALE, 4.2, 19, 0.86, 0.35, [-7, -1, -1.3], [9, 18, 4], 3);
  // the small iwan, yellower; and what spills on the rock round its mouth
  add([8.2, 1.75, 0.9], [0.2, 0.55, -1], YEL, 5.4, 9, 0.5, -0.2, [6.9, 1, -3.4], [12.9, 7.1, 0.84], 0.12);
  add([10.6, 1.8, 4.6], [0, 0.9, -0.8], PALE, 1.5, 13, 0.8, 0.2, [5.5, -1, 0.5], [18, 13, 5], 4);
  // the open relief panel: a softer, cooler light with a wide feathered edge
  add([24.4, 0.6, 5.0], [0.2, 0.75, -1], [0.78, 1.0, 0.86], 2.5, 15, 0.93, 0.45, [17, -1, -2], [36, 12, 5], 5);
  // the cool floods in the park that lift the whole cliff grey-violet
  add([-34, 1, 34], [0.05, 0.62, -1], COOL, 1.25, 150, 0.8, 0.1, [-130, -4, -90], [40, 90, 8], 22);
  add([4, 1, 36], [0, 0.62, -1], COOL, 1.1, 140, 0.85, 0.1, [-70, -4, -90], [80, 90, 8], 22);
  add([40, 1, 30], [-0.1, 0.5, -1], COOL, 1.0, 120, 0.85, 0.1, [-10, -4, -90], [110, 70, 8], 22);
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
