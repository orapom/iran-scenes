// The fortress's masonry, drawn in code (no photos): field stones and split stone, 15 to 45 cm long, laid flat in wavering courses with small ones in the
// gaps, the mortar washed back in the joints (q02, f248, f252). One tile is 4 m square: colour, slopes, and the relief itself for the walls' own shape.
// The material lays the tile twice, in drifting patches at two sizes, so that no square repeats to the eye, with broad stains over it.
import { CanvasTexture, RepeatWrapping, SRGBColorSpace, LinearMipmapLinearFilter, MeshStandardMaterial, Color } from 'three';
import { rng, noise2, fbm } from '../../../tex.js';

export const TILE = 4;
export const meta = { id: 'bishapur/fortress-stone', name: { fa: 'لاشه‌سنگ چیدهٔ قلعه دختر', en: 'Coursed rubble of Qal\'eh Dokhtar' }, kind: 'material', place: 'bishapur', made: 'code', size: { w: 4, d: 0.1, h: 4 }, sources: ['q02', 'f248', 'f252', 'NOTES.md#the-fortress'], budget: { tris: 13000 } };
let SET = null, S = 1024;
export function stoneSet() { const g = stoneSteps(); for (;;) { const q = g.next(); if (q.done) return q.value; } }   // all at once
export const stoneMade = () => !!SET;
export function* stoneWork() {   // the numbers, a few rows at a time: here, or beside the page (../gorge/jobs.js)
  const r = rng(7741), n1 = noise2(7742, 32), n2 = noise2(7743, 128), px = S / TILE, H = new Float32Array(S * S), T = new Float32Array(S * S * 3);
  for (let y = 0; y < S; y++) { if (y % 24 === 23) yield; for (let x = 0; x < S; x++) { const i = y * S + x, m = fbm(n1, x / S * 32, y / S * 32, 3), f = n2(x / S * 128, y / S * 128), g = n2(x / S * 512, y / S * 512), v = 0.5 + (m - 0.5) * 0.4 + (g - 0.5) * 0.12; H[i] = m * 0.2 + f * 0.06; T[i * 3] = v; T[i * 3 + 1] = v * 0.92; T[i * 3 + 2] = v * 0.8; } }
  // courses: 17-29 cm, filling the tile's height exactly; their lines waver
  const rows = []; let y0 = 0; while (y0 < TILE - 0.12) { let h = 0.15 + r() * 0.13; if (TILE - y0 - h < 0.14) h = TILE - y0; rows.push([y0, h]); y0 += h; }
  const stone = (cx, cy, a, b) => {   // half sizes in metres
    const seed = r() * 90, an = (r() - 0.5) * 0.24, ca = Math.cos(an), sa = Math.sin(an), k = r(), tone = 0.8 + r() * 0.34, C = k < 0.14 ? [1.03, 1.0, 0.94] : k < 0.34 ? [0.98, 0.89, 0.76] : k < 0.44 ? [0.92, 0.79, 0.63] : k < 0.62 ? [0.84, 0.82, 0.78] : [0.98, 0.92, 0.82];
    const cuts = Array.from({ length: 4 + Math.floor(r() * 4) }, () => [r() * 6.283, 0.74 + r() * 0.24]), sl = [(r() - 0.5) * 0.7, (r() - 0.5) * 0.7], up = 0.5 + r() * 0.5, Rx = a * px, Ry = b * px, Mx = Math.ceil(Rx * 1.1 + 2), My = Math.ceil(Ry * 1.25 + 2), pw = 3 + r() * 2.5;
    for (let j = -My; j <= My; j++) for (let i = -Mx; i <= Mx; i++) {
      const u = (i * ca + j * sa) / Rx, v = (j * ca - i * sa) / Ry, X = ((Math.floor(cx * px) + i) % S + S) % S, Y = ((Math.floor(cy * px) + j) % S + S) % S, f = n2(X / S * 128 + seed, Y / S * 128), rr = Math.pow(Math.pow(Math.abs(u), pw) + Math.pow(Math.abs(v), pw), 1 / pw);
      let m = 1 - rr; for (const [t, d] of cuts) m = Math.min(m, d - Math.cos(t) * u - Math.sin(t) * v); m = m * Math.min(Rx, Ry) + (f - 0.5) * 4; if (m <= 0) continue;
      const w = Math.min(1, m / (0.24 * Math.min(Rx, Ry) + 1.5)), dome = Math.sqrt(1 - (1 - w) * (1 - w)), p = Y * S + X, g = n2(X / S * 512, Y / S * 512), f2 = n1(X / S * 32 + seed, Y / S * 32), h = 0.2 + up * dome * 0.7 + (sl[0] * u + sl[1] * v) * 0.18 + (f - 0.5) * 0.16 + (g - 0.5) * 0.06;
      if (h < H[p]) continue; H[p] = h; const c = tone * (0.7 + 0.3 * w) * (0.82 + (f2 - 0.5) * 0.7 + 0.12) * (f > 0.8 ? 0.8 : 1) * (0.92 + g * 0.16); for (let q = 0; q < 3; q++) T[p * 3 + q] = c * C[q];
    }
  };
  for (const [y, h] of rows) { let x = r() * 0.3; const end = x + TILE; while (x < end - 0.08) { let w = 0.13 + Math.pow(r(), 1.3) * 0.32; if (end - x - w < 0.12) w = end - x; const two = h > 0.2 && r() < 0.2, wv = Math.sin(x / TILE * 6.283 * 2 + y * 3) * 0.025 + (r() - 0.5) * 0.03; if (two) { stone(x + w / 2, y + h * 0.27 + wv, w / 2, h * 0.27); stone(x + w / 2, y + h * 0.77 + wv, w / 2, h * 0.26); } else stone(x + w / 2, y + h / 2 + wv, w / 2 * (0.95 + r() * 0.08), h / 2 * (0.9 + r() * 0.2)); if (r() < 0.45) stone(x, y + r() * h, 0.03 + r() * 0.03, 0.025 + r() * 0.03); x += w; yield; } }
  const R = new Uint8ClampedArray(S * S * 4), N = new Uint8ClampedArray(S * S * 4), at = (x, y) => H[((y + S) % S) * S + ((x + S) % S)];
  for (let y = 0; y < S; y++) { if (y % 24 === 23) yield; for (let x = 0; x < S; x++) {
    const i = y * S + x, dx = (at(x + 1, y) - at(x - 1, y)) * 3.6, dy = (at(x, y + 1) - at(x, y - 1)) * 3.6, l = Math.hypot(dx, dy, 1), a = Math.min(1.08, Math.max(0.4, 0.84 + (H[i] - (at(x, y - 8) + at(x - 7, y - 3) + at(x + 7, y - 3) + at(x, y + 6)) / 4) * 0.95));
    N[i * 4] = (-dx / l * 0.5 + 0.5) * 255; N[i * 4 + 1] = (dy / l * 0.5 + 0.5) * 255; N[i * 4 + 2] = (1 / l * 0.5 + 0.5) * 255; N[i * 4 + 3] = 255; for (let c = 0; c < 3; c++) R[i * 4 + c] = Math.min(1, Math.max(0, T[i * 3 + c] * a)) * 255; R[i * 4 + 3] = 255;
  } } return { R, N, H };
}
export function* stoneSteps(done = null) {   // done: the numbers, when they have been worked out already
  if (SET) return SET; const { R, N, H } = done || (yield* stoneWork()); yield;
  const tex = (d, srgb) => { const c = document.createElement('canvas'); c.width = c.height = S; c.getContext('2d').putImageData(new ImageData(d, S, S), 0, 0); const t = new CanvasTexture(c); if (srgb) t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter; return t; };
  const rel = (u, v) => { const X = Math.floor(u * S), Y = Math.floor((1 - v) * S), a = (x, y) => H[((y % S) + S) % S * S + ((x % S) + S) % S]; return (a(X, Y) * 2 + a(X + 10, Y) + a(X - 10, Y) + a(X, Y + 10) + a(X, Y - 10)) / 6; };
  return SET || (SET = { map: tex(R, true), normalMap: tex(N, false), rel });
}
export const relief = (u, v) => stoneSet().rel(u, v);
export function stoneMat(whole = false) {
  const t = stoneSet(), m = new MeshStandardMaterial({ color: new Color(whole ? '#fff8ea' : '#fbf3e6').multiplyScalar(whole ? 1.3 : 1.12), map: t.map, normalMap: t.normalMap, roughness: 0.96, vertexColors: true }), b = m.userData.bounce = { value: new Color(0, 0, 0) }; m.normalScale.set(1.25, 1.25);
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uBounce = b;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWq;').replace('#include <begin_vertex>', '#include <begin_vertex>\n { vec4 q = vec4(position, 1.0);\n#ifdef USE_INSTANCING\n q = instanceMatrix * q;\n#endif\n vWq = (modelMatrix * q).xyz; }');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      uniform vec3 uBounce; varying vec3 vWq; float wH(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
      float wN(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); vec2 e = vec2(0.0, 1.0); return mix(mix(mix(wH(i), wH(i + e.yxx), f.x), mix(wH(i + e.xyx), wH(i + e.yyx), f.x), f.y), mix(mix(wH(i + e.xxy), wH(i + e.yxy), f.x), mix(wH(i + e.xyy), wH(i + e.yyy), f.x), f.y), f.z); }`)
      .replace('#include <map_fragment>', `float lay = smoothstep(0.44, 0.56, wN(vWq * 0.45) * 0.7 + wN(vWq * 1.7 + 3.0) * 0.3); vec2 uv2 = vMapUv * 0.77 + vec2(0.37, 0.61);
        { vec3 q = mix(texture2D(map, vMapUv).rgb, texture2D(map, uv2).rgb, lay); float big = wN(vWq * vec3(0.16, 0.1, 0.16)), st = wN(vWq * vec3(0.9, 0.16, 0.9) + 5.0); q *= 0.72 + 0.34 * big + 0.24 * wN(vWq * 0.7 + 9.0); ${whole ? 'q = mix(q, vec3(0.6, 0.53, 0.42), 0.3); float gy = smoothstep(0.38, 0.62, wN(vWq * 0.6 + 21.0) * 0.6 + wN(vWq * 2.6) * 0.4); q = mix(q, vec3(0.76, 0.69, 0.57), 0.1 * gy);' : 'q *= mix(vec3(1.0), vec3(0.66, 0.6, 0.55), smoothstep(0.6, 0.8, st) * 0.7); q = mix(q, vec3(dot(q, vec3(0.34))) * vec3(1.05, 1.0, 0.92), 0.45 * smoothstep(0.45, 0.7, big));'} diffuseColor.rgb *= q; }`)
      .replace('#include <normal_fragment_maps>', `{ vec3 mapN = mix(texture2D(normalMap, vNormalMapUv).xyz, texture2D(normalMap, uv2).xyz, lay) * 2.0 - 1.0; mapN.xy *= normalScale; normal = normalize(tbn * mapN); }`)
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n reflectedLight.directSpecular *= 0.2; reflectedLight.indirectDiffuse += diffuseColor.rgb * uBounce;');
  };
  m.customProgramCacheKey = () => 'bsp-fort-stone' + (whole ? 'w' : ''); return m;
}
export function build() { return stoneMat(); }
