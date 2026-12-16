// Shader pieces shared by the Dasht-e Barm materials: one set of uniforms (time, night, haze, the sun or moon), the
// wind that rolls over the plain and stirs the oak crowns, aerial perspective, and small GLSL noise helpers.
import { Color, Vector3, DataTexture, RGBAFormat, RepeatWrapping, LinearFilter, LinearMipmapLinearFilter } from 'three';

// value noise from a texture: one fetch per octave instead of four hashes (random bytes, tiling, mipmapped)
function noiseTex() {
  const N = 256, d = new Uint8Array(N * N * 4); let x = 1234567;
  for (let i = 0; i < d.length; i++) { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; d[i] = (x >>> 0) & 255; }
  const t = new DataTexture(d, N, N, RGBAFormat); t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter;
  t.generateMipmaps = true; t.needsUpdate = true; return t;
}

export const U = {
  uTime: { value: 0 },
  uNight: { value: 0 },
  uHaze: { value: new Color() },     // haze colour (the sky at the horizon)
  uHazeK: { value: 0.0009 },         // haze per metre
  uSunDir: { value: new Vector3(-0.5, 0.6, -0.6).normalize() },  // toward the sun (by night the moon); set by the scene
  uSunCol: { value: new Color(1, 0.95, 0.86) },                  // its colour x strength (light through leaves and petals)
  uShadeTex: { value: null },       // baked soft shadows of every oak on the plain (see land.js)
  uShadeBox: { value: new Vector3(0, 0, 1) },   // x0, z0, size of that map in metres
  uNoiseTex: { value: noiseTex() },
};

// Wind: broad gusts rolling across the plain from the left and a quicker flutter on top. Returns the sideways push
// (xz, metres per metre of height) for something rooted at p; callers scale it by height².
export const WIND = /* glsl */`
uniform float uTime;
vec2 windAt(vec3 p) {
  float w = dot(p.xz, vec2(0.17, 0.05)) - uTime * 1.1;
  float gust = sin(w) * 0.5 + 0.5;
  gust = gust * gust * (0.55 + 0.45 * sin(p.x * 0.041 + p.z * 0.053 + uTime * 0.21));
  float fl = sin(uTime * 2.4 + p.x * 2.1 + p.z * 1.7) * 0.6 + sin(uTime * 3.9 + p.x * 4.3 - p.z * 3.1) * 0.4;
  return vec2(0.95, -0.3) * (0.06 + 0.6 * gust) + vec2(0.3, 0.7) * fl * (0.05 + 0.1 * gust);
}`;

// Replace three's fog with exponential aerial perspective.
export function hazeFrag(src, mul = '1.0') {
  return src.replace('#include <fog_fragment>', `
  #ifdef USE_FOG
    float hz = 1.0 - exp(-uHazeK * ${mul} * vFogDepth);
    gl_FragColor.rgb = mix(gl_FragColor.rgb, uHaze, clamp(hz, 0.0, 0.97));
  #endif`).replace('#include <common>', '#include <common>\nuniform vec3 uHaze; uniform float uHazeK; uniform float uNight; uniform vec3 uSunDir; uniform vec3 uSunCol;');
}

export function addUniforms(sh) { Object.assign(sh.uniforms, U); }

// small GLSL helpers (hash, value noise, fbm) for the fragment shaders
export const GLSL_NOISE = /* glsl */`
uniform sampler2D uNoiseTex;
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return texture2D(uNoiseTex, (i + f + 0.5) / 256.0).r; }
float fbmN(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * vnoise(p); p = p * 2.03 + 17.1; a *= 0.5; } return s; }`;

// the baked oak shadows on the plain: 1 in light, darker under the crowns
export const GLSL_SHADE = /* glsl */`
uniform sampler2D uShadeTex; uniform vec3 uShadeBox;
float oakShade(vec2 xz) { vec2 uv = (xz - uShadeBox.xy) / uShadeBox.z; if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) return 1.0; return texture2D(uShadeTex, uv).r; }`;
