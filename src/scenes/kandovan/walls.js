// The stuff the houses are built of: rubble of river stones laid in mud, sun-dried and fired brick, mud-and-straw plaster,
// packed-earth and sheet roofs, weathered timber. One material each, its grain sampled in the wall's own metres (uv), so
// courses run level and stones keep their size.
import { MeshStandardMaterial } from 'three';
import { rng, noise2, fbm } from '../../tex.js';
import { dataTile, patch, lampLit, GLSL } from './mats.js';

// rubble: rounded field stones, 2.4 m a tile. r light, g height, b mortar
function rubble() {
  const S = 512, n = 11, r = rng(5501), n2 = noise2(5502, 128), P = [];
  for (let j = 0; j < Math.round(n * 1.35); j++) for (let i = 0; i < n; i++) P.push([(i + 0.5 + (j % 2) * 0.5 + (r() - 0.5) * 0.62) / n, (j + 0.5 + (r() - 0.5) * 0.5) / Math.round(n * 1.35), r(), 0.75 + r() * 0.6]);
  const rows = Math.round(n * 1.35);
  return dataTile(S, (u, v) => {
    let a = 9, b = 9, id = 0; const ci = Math.floor(u * n), cj = Math.floor(v * rows);
    for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) { const p = P[((cj + y + rows) % rows) * n + ((ci + x + n) % n)]; let dx = Math.abs(u - p[0]), dy = Math.abs(v - p[1]); if (dx > 0.5) dx = 1 - dx; if (dy > 0.5) dy = 1 - dy; const q = Math.hypot(dx * n, dy * rows * 1.02) / p[3]; if (q < a) { b = a; a = q; id = p[2]; } else if (q < b) b = q; }
    const e = b - a, g = n2(u * 128, v * 128), m = e < 0.13 ? 1 : 0;
    return m ? [0.42 + g * 0.1, 0.12 + g * 0.06, 1] : [0.36 + id * 0.36 + (g - 0.5) * 0.14, 0.3 + Math.min(0.5, (e - 0.1) * 0.95), 0];
  });
}
// brick: 6.6 cm courses, 1.8 m a tile
function brick() {
  const S = 512, nx = 8, ny = 26, r = rng(5511), n2 = noise2(5512, 128), n1 = noise2(5513, 16), T = Array.from({ length: nx * ny * 2 }, () => r());
  return dataTile(S, (u, v) => { const row = Math.floor(v * ny), fy = v * ny - row, x = u * nx + (row % 2) * 0.5, c = Math.floor(x) % nx, fx = x - Math.floor(x), t = T[row * nx + c], g = n2(u * 128, v * 128), b = fbm(n1, u * 16, v * 16, 3); const wob = (n2(u * 64, v * 64) - 0.5) * 0.05; const m = fy < 0.17 + wob || fx < 0.05 + wob; return m ? [0.6 + g * 0.12, 0.2, 1] : [0.36 + t * 0.26 + (b - 0.5) * 0.3 + (g - 0.5) * 0.12, 0.42 + t * 0.1 + b * 0.08, 0]; });
}
// mud plaster with chopped straw, cracks and lost patches: 3 m a tile
function mud() {
  const S = 512, n1 = noise2(5521, 16), n2 = noise2(5522, 128), n3 = noise2(5523, 32), r = rng(5524);
  return dataTile(S, (u, v) => { const b = fbm(n1, u * 16, v * 16, 4), g = n2(u * 128, v * 128), k = Math.abs(n3(u * 32, v * 32) - 0.5), cr = k < 0.018 ? 1 : 0; return [0.52 + (b - 0.5) * 0.45 + (g - 0.5) * 0.1 - cr * 0.16, 0.5 + (b - 0.5) * 0.7 - cr * 0.12 + g * 0.05, b > 0.63 ? 1 : 0]; }, (h, s) => { for (let k = 0; k < 2600; k++) { const x = r() * s, y = r() * s, a = r() * 6.28, L = 2 + r() * 6; for (let t = 0; t < L; t++) { const i = ((Math.floor(y + Math.sin(a) * t) + s) % s * s + (Math.floor(x + Math.cos(a) * t) + s) % s) * 3; h[i] += 0.13; h[i + 1] += 0.05; } } });
}
const KIND = { rubble: [rubble, 2.4, 0.075, 0.95, 'vec3(0.62, 0.5, 0.37)'], brick: [brick, 1.8, 0.016, 0.9, 'vec3(0.72, 0.62, 0.5)'], mud: [mud, 3.0, 0.03, 0.96, 'vec3(0.8, 0.7, 0.58)'] };
const made = {};
export function wallMaterial(name) {
  if (made[name]) return made[name];
  const [tile, size, bump, rough, lost] = KIND[name], m = new MeshStandardMaterial({ vertexColors: true, roughness: rough, metalness: 0 });
  patch(m, {
    uniforms: { uWall: { value: tile() } }, vHead: 'attribute vec2 uv2w; varying vec2 vUW; varying vec3 vWP;'.replace('attribute vec2 uv2w; ', ''), vMain: 'vUW = uv; vWP = (modelMatrix * vec4(position, 1.0)).xyz;',
    fHead: `varying vec2 vUW; varying vec3 vWP; uniform sampler2D uWall; float kH; ${GLSL}`,
    color: `{ vec3 t = texture2D(uWall, vUW / ${size.toFixed(2)}).rgb; float n = kn3(vWP * 0.55), s = kn3(vec3(vWP.x * 2.6, vWP.y * 0.22, vWP.z * 2.6)), f = kn3(vWP * 1.9 + 11.0);
      vec3 c = vec3(0.32 + 1.36 * t.r); ${name === 'mud' ? 'c = mix(c, c * vec3(0.72, 0.66, 0.58), t.b * smoothstep(0.45, 0.7, n));' : `c = mix(c, c * ${lost}, t.b);`}
      c *= 0.84 + 0.3 * n + 0.1 * (f - 0.5); c *= 1.0 - 0.2 * smoothstep(0.55, 0.85, s);
      diffuseColor.rgb *= c; kH = t.g * ${bump.toFixed(3)}; }`,
    normal: 'normal = kbump(-vViewPosition, normal, kH, 1.0);',
  }, 'wall' + name);
  return (made[name] = lampLit(m, 1.25));
}
// roofs, timber, metal, cloth: the colour is each vertex's own, with grain and dirt from the world
export function plainMaterial() {
  if (made.plain) return made.plain;
  const m = new MeshStandardMaterial({ vertexColors: true, roughness: 0.88, metalness: 0, side: 2 });
  patch(m, { vHead: 'varying vec3 vWP;', vMain: 'vWP = (modelMatrix * vec4(position, 1.0)).xyz;', fHead: `varying vec3 vWP; ${GLSL}`,
    color: 'diffuseColor.rgb *= 0.78 + 0.3 * kn3(vWP * 0.9) + 0.2 * (kn3(vWP * 5.0) - 0.5) + 0.16 * (kn3(vWP * vec3(24.0)) - 0.5) * (1.0 - smoothstep(8.0, 40.0, length(vViewPosition)));' }, 'plain');
  return (made.plain = lampLit(m, 1.25));
}
