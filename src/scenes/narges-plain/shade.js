// Shader pieces shared by the narcissus plain's materials: one set of uniforms (time, night, haze, the sun), the wind
// that rolls across the field and nods the flowers, aerial perspective, and light through thin petals and leaves.
import { Color, Vector3 } from 'three';

export const U = {
  uTime: { value: 0 },
  uNight: { value: 0 },
  uHaze: { value: new Color() },     // haze colour (the sky at the horizon)
  uHazeK: { value: 0.0009 },         // haze per metre
  uSunDir: { value: new Vector3(-0.5, 0.4, -0.7).normalize() },   // toward the sun (by night the moon); set by the scene
  uSunCol: { value: new Color(1, 0.95, 0.86) },                   // its colour x strength, for light through petals
  uGust: { value: 1 },
};

// Wind: broad gusts rolling across the plain from the left (the valley wind) and a quicker flutter on top. Returns
// the sideways push (xz, metres per metre of height) for a plant rooted at p; callers scale it by height².
export const WIND = /* glsl */`
uniform float uTime; uniform float uGust;
vec2 windAt(vec3 p) {
  float w = dot(p.xz, vec2(0.21, 0.06)) - uTime * 1.05;
  float gust = sin(w) * 0.5 + 0.5;
  gust = gust * gust * (0.55 + 0.45 * sin(p.x * 0.043 + p.z * 0.057 + uTime * 0.19));
  float fl = sin(uTime * 2.3 + p.x * 2.1 + p.z * 1.7) * 0.6 + sin(uTime * 3.7 + p.x * 4.3 - p.z * 3.1) * 0.4;
  return (vec2(0.95, -0.3) * (0.05 + 0.6 * gust) + vec2(0.3, 0.7) * fl * (0.05 + 0.1 * gust)) * uGust;
}`;

// Replace three's fog with exponential aerial perspective.
export function hazeFrag(src) {
  return src.replace('#include <fog_fragment>', `
  #ifdef USE_FOG
    float hz = 1.0 - exp(-uHazeK * vFogDepth);
    gl_FragColor.rgb = mix(gl_FragColor.rgb, uHaze, clamp(hz, 0.0, 0.97));
  #endif`).replace('#include <common>', '#include <common>\nuniform vec3 uHaze; uniform float uHazeK; uniform float uNight; uniform vec3 uSunDir; uniform vec3 uSunCol;');
}

export function addUniforms(sh) { Object.assign(sh.uniforms, U); }

// small GLSL helpers (hash, value noise) for the fragment shaders
export const GLSL_NOISE = /* glsl */`
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float fbmN(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * vnoise(p); p = p * 2.03 + 17.1; a *= 0.5; } return s; }`;
