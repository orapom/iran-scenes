// Uniforms and shader snippets shared by the Takht-e Soleyman materials: time (wind, water), night 0..1, the group's
// turn (site -> world, for normals worked out in site space) and the night lamps: small warm uplights set on the
// ground at the foot of the iwan and the main ruins, as the site is lit (strong pools, most walls left dark).
import { Color, Matrix3, Vector4 } from 'three';

export const LAMPS = [
  // site x, y (lamp height), z, strength: in front of the iwan's piers and its south block, on the shore walk
  [-60.5, 0.4, -36.5, 1.0], [-60.8, 0.4, -24.6, 0.9], [-59.5, 0.4, -30.5, 0.55], [-61, 0.4, -15, 0.5],
  // the north side: under the tall gallery piers, the Anahita temple wall
  [6, 0.4, -72.5, 0.6], [24, 0.4, -72.5, 0.65], [42, 0.4, -96, 0.7], [-30, 0.4, -74.5, 0.5],
];
export const U = {
  uTime: { value: 0 }, uNight: { value: 0 }, uRotM: { value: new Matrix3() },
  uLamp: { value: LAMPS.map(([x, y, z, s]) => new Vector4(x, y, z, s)) }, uLampOn: { value: 0 }, uLampCol: { value: new Color(1.0, 0.62, 0.3) },
};
export function addUniforms(sh, extra = {}) { Object.assign(sh.uniforms, U, extra); }

export const HEAD = `uniform float uTime; uniform float uNight; uniform mat3 uRotM; uniform vec4 uLamp[${LAMPS.length}]; uniform float uLampOn; uniform vec3 uLampCol;
  float hash12(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
  vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }
  // the warm uplights: each a pool on the ground that climbs the wall in front of it and fades with height
  float lampLight(vec3 P, vec3 N) {
    float s = 0.0;
    for (int i = 0; i < ${LAMPS.length}; i++) {
      vec3 d = P - uLamp[i].xyz; float dd = dot(d, d);
      float face = clamp(dot(N, -normalize(d)) * 0.8 + 0.25, 0.0, 1.0);
      float up = smoothstep(-0.5, 0.6, d.y);
      s += uLamp[i].w * face * (0.25 + up) * 28.0 / (1.0 + dd * 0.9) * exp(-max(d.y, 0.0) / 11.0) * (1.0 - smoothstep(9.0, 22.0, length(d.xz)));
    }
    return s * uLampOn;
  }`;

export const WIND = `
  vec2 windAt(vec3 p) {
    float g = sin(p.x * 0.05 + uTime * 0.8) * 0.5 + sin(p.z * 0.07 - uTime * 0.6 + p.x * 0.02) * 0.5;
    float f = sin(p.x * 0.8 + p.z * 0.6 + uTime * 3.0) * 0.25;
    return vec2(0.8, 0.4) * (0.35 + 0.45 * g + f);
  }`;
