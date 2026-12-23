// Uniforms and shader snippets shared by every Chogha Zanbil material: the time (wind), night 0..1, the hazy air of
// the Khuzestan plain (aerial perspective toward a pale, dusty horizon), and the ziggurat's turn on the ground, so
// a world-space shader can find the ziggurat's own axes.
import { Color, Vector4 } from 'three';

export const U = {
  uTime: { value: 0 }, uNight: { value: 0 },
  uLamp: { value: Array.from({ length: 6 }, () => new Vector4(0, -999, 0, 1)) },   // oil lamps near the visitor (lamps.js)
  uHaze: { value: new Color() }, uHazeK: { value: 0.0016 },
  uRot: { value: 0 },
};

export function addUniforms(sh, extra = {}) { Object.assign(sh.uniforms, U, extra); }

export const HEAD = `uniform float uTime; uniform float uNight; uniform vec3 uHaze; uniform float uHazeK; uniform float uRot;
  float hash12(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }`;

// exponential haze that begins 130 m off (the brick in r27, seen from 110 to 240 m, has lost none of its red), warmer and paler near the ground; leaves a little contrast even far away
export function hazeFrag(src) {
  return src.replace('#include <fog_fragment>', `
    #ifdef USE_FOG
      float hzA = 1.0 - exp(-uHazeK * max(vFogDepth - 130.0, 0.0));
      gl_FragColor.rgb = mix(gl_FragColor.rgb, uHaze, clamp(hzA, 0.0, 0.97));
    #endif`);
}

// gusts rolling across the plain: a direction and strength (m) at a point
export const WIND = `
  vec2 windAt(vec3 p) {
    float g = sin(p.x * 0.045 + uTime * 0.9) * 0.5 + sin(p.z * 0.06 - uTime * 0.7 + p.x * 0.02) * 0.5;
    float f = sin(p.x * 0.7 + p.z * 0.5 + uTime * 3.1) * 0.25;
    return vec2(0.85, 0.35) * (0.35 + 0.45 * g + f);
  }`;
