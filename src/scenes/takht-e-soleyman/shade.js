// Uniforms and shader snippets shared by the Takht-e Soleyman materials: time (wind, water), night 0..1, the group's
// turn (site -> world, for normals worked out in site space), haze, and the night lamps: small warm uplights sunk in the
// ground at the foot of the walls, their light grazing up the stones to the top (NOTES.md, "Night").
import { Color, Matrix3, Vector4 } from 'three';
import { uv } from './geo.js';

const L = (u, v, s) => { const [x, z] = uv(u, v); return [x, 1.45, z, s]; };
export const LAMPS = [
  // the west iwan: the north pier's inner and front faces, the south block's outer face and its broken front
  L(-51.0, 40.0, 1.0), L(-45.4, 36.4, 0.7), L(-62.0, 56.0, 0.5), L(-55.0, 47.2, 0.9), L(-60.5, 42.5, 0.6),
  // the fire temple's south iwan
  L(-1.0, 35.0, 0.8), L(8.0, 35.0, 0.6),
  // the rooms at the south-west corner, as photographed
  L(-66.0, 171.0, 0.9), L(-72.0, 176.0, 0.8), L(-60.5, 143.0, 0.7),
];
export const U = {
  uTime: { value: 0 }, uNight: { value: 0 }, uRotM: { value: new Matrix3() }, uHazeK: { value: 0.00008 },
  uLamp: { value: LAMPS.map(([x, y, z, s]) => new Vector4(x, y, z, s)) }, uLampOn: { value: 0 }, uLampCol: { value: new Color(1.0, 0.6, 0.27) },
};
export function addUniforms(sh, extra = {}) { Object.assign(sh.uniforms, U, extra); }

// exponential haze (replaces three's fog in our materials): paler and bluer with distance, never quite flat
export function hazeFrag(src) {
  return src.replace('#include <fog_fragment>', `
    #ifdef USE_FOG
      float hzA = 1.0 - exp(-uHazeK * vFogDepth);
      gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, clamp(hzA, 0.0, 0.92));
    #endif`).replace('#include <common>', '#include <common>\nuniform float uHazeK;');
}

export const HEAD = `uniform float uTime; uniform float uNight; uniform mat3 uRotM; uniform vec4 uLamp[${LAMPS.length}]; uniform float uLampOn; uniform vec3 uLampCol;
  vec3 lin(vec3 c) { return pow(max(c, vec3(0.0)), vec3(2.2)); }
  // the warm uplights: brightest at the wall's foot, grazing up it to the top, dying away along it
  float lampLight(vec3 P, vec3 N) {
    if (uLampOn < 0.004) return 0.0;
    float s = 0.0;
    for (int i = 0; i < ${LAMPS.length}; i++) {
      vec3 d = P - uLamp[i].xyz; float r2 = dot(d.xz, d.xz);
      if (r2 > 420.0) continue;
      float dd = r2 + d.y * d.y, l = sqrt(dd);
      float face = clamp(dot(N, -d / max(l, 0.1)) * 1.1 + 0.18, 0.0, 1.0);
      float cone = smoothstep(-0.7, 0.5, d.y) * (0.35 + 0.65 * smoothstep(0.15, 0.75, d.y / max(l, 0.1)));
      s += uLamp[i].w * face * cone * 13.0 / (2.6 + dd * 0.33) * (1.0 - smoothstep(180.0, 420.0, r2));
    }
    return s * uLampOn;
  }`;

export const WIND = `
  vec2 windAt(vec3 p) {
    float g = sin(p.x * 0.05 + uTime * 0.8) * 0.5 + sin(p.z * 0.07 - uTime * 0.6 + p.x * 0.02) * 0.5;
    float f = sin(p.x * 0.8 + p.z * 0.6 + uTime * 3.0) * 0.25;
    return vec2(0.8, 0.4) * (0.35 + 0.45 * g + f);
  }`;
