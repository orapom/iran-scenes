// Shader pieces shared by the Damavand scene's materials: one set of uniforms (time, night, haze), the wind that
// bends grass and flowers, and aerial perspective (haze that thickens with distance, like the real valley air).
import { Color, Vector3 } from 'three';

export const U = {
  uTime: { value: 0 },
  uNight: { value: 0 },
  uHaze: { value: new Color() },   // haze colour (the sky at the horizon)
  uHazeK: { value: 0.0011 },       // haze per unit of distance
  // the sun: high on the left of the view (we look east-north-east), raking across the cone and the hills
  uSunDir: { value: new Vector3(0.29, 0.82, -0.5).normalize() },  // the light we shade with (set by the scene)
  uSkyHi: { value: new Color('#3f74b8') }, uSkyLo: { value: new Color('#b9cfe4') }, uSunCol: { value: new Color(1, 1, 1) },   // the sky the water mirrors
  uSnow: { value: 4300 },          // the altitude the snow breaks up at (June)
  uSunSeen: { value: new Vector3(0, 0.3, -1).normalize() },         // where the disc is drawn on screen (set by the scene)
};

// Wind: slow gusts rolling across the plain from the left plus a quicker flutter. Returns the tip offset (xz) for a
// plant at world position p; callers scale it by height².
export const WIND = /* glsl */`
uniform float uTime;
vec2 windAt(vec3 p) {
  float gust = sin(dot(p.xz, vec2(0.16, 0.05)) - uTime * 1.25) * 0.5 + 0.5;
  gust = gust * gust * (0.6 + 0.4 * sin(p.x * 0.031 + p.z * 0.047 + uTime * 0.23));
  float fl = sin(uTime * 2.6 + p.x * 1.7 + p.z * 1.3) * 0.6 + sin(uTime * 4.1 + p.x * 3.1 - p.z * 2.3) * 0.4;
  return vec2(0.94, -0.34) * (0.12 + 0.75 * gust) + vec2(0.35, 0.6) * fl * (0.10 + 0.12 * gust);
}`;

// Replace three's fog with exponential aerial perspective (and a touch more at night so far ridges sink into the dark).
export function hazeFrag(src) {
  return src.replace('#include <fog_fragment>', `
  #ifdef USE_FOG
    float hz = 1.0 - exp(-uHazeK * vFogDepth);
    gl_FragColor.rgb = mix(gl_FragColor.rgb, uHaze, clamp(hz, 0.0, 0.92));
  #endif`).replace('#include <common>', '#include <common>\nuniform vec3 uHaze; uniform float uHazeK; uniform float uNight;');
}

export function addUniforms(sh) { Object.assign(sh.uniforms, U); }
