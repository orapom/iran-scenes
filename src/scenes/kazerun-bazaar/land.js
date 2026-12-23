// The land round the town: earth under it all, the plain, the outer town as plain blocks, and the mountains from the
// elevation data (dem.js), hazy with distance (com-view-of-kazerun-19).
import { Group, Mesh, BufferGeometry, BufferAttribute, MeshLambertMaterial, InstancedMesh, BoxGeometry, Matrix4, Quaternion, Vector3, Color, PlaneGeometry } from 'three';
import { N, STEP, DATA } from './dem.js';
import { mats } from './mats.js';
import { rng, noise2, fbm } from '../../tex.js';
import { skyline } from './skyline.js';

export const meta = {
  id: 'kazerun-bazaar/land', name: { fa: 'دشت و کوه‌های کازرون', en: 'Plain and mountains of Kazerun' }, kind: 'terrain', place: 'kazerun-bazaar', made: 'code',
  size: { w: 30000, d: 30000, h: 1800 }, sources: ['places/kazerun-bazaar/SOURCES.md (SRTM)'], budget: { tris: 60000 },
};
export function land(M, old) {
  const g = new Group(); g.name = 'land';
  const base = new Mesh(new PlaneGeometry(1500, 1500, 1, 1).rotateX(-Math.PI / 2), M.earth.clone()); base.position.y = -0.16; const uv = base.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 1500, uv.getY(i) * 1500);
  base.geometry.setAttribute('color', new BufferAttribute(new Float32Array(12).fill(0.95), 3)); base.geometry.setAttribute('aLight', new BufferAttribute(new Float32Array([1, 0.05, 1, 0.05, 1, 0.05, 1, 0.05]), 2)); base.material.onBeforeCompile = M.earth.onBeforeCompile; base.material.customProgramCacheKey = M.earth.customProgramCacheKey; base.receiveShadow = true; base.name = 'earth'; g.add(base);
  const raw = atob(DATA), H = new Int16Array(N * N); for (let i = 0; i < N * N; i++) H[i] = raw.charCodeAt(i * 2) | (raw.charCodeAt(i * 2 + 1) << 8);
  const n = noise2(3, 256), h = (x, z) => { const u = Math.min(N - 1.001, Math.max(0, x / STEP + (N - 1) / 2)), v = Math.min(N - 1.001, Math.max(0, z / STEP + (N - 1) / 2)), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j; return (H[j * N + i] * (1 - a) + H[j * N + i + 1] * a) * (1 - b) + (H[(j + 1) * N + i] * (1 - a) + H[(j + 1) * N + i + 1] * a) * b; };
  // the town is built level; beyond it the ground takes its true height within 350 m
  const lift = (x, z) => { const f = Math.min(1, Math.max(0, (Math.hypot(x, z) - 880) / 350)); return h(x, z) * f - 0.3 - (1 - f) * 2; };
  const pos = new Float32Array(N * N * 3), col = new Float32Array(N * N * 3), idx = [], c = new Color(), hill = new Color('#a3967f'), scree = new Color('#968c7c'), cliff = new Color('#aca294'), plain = new Color('#9c9272'), green = new Color('#6f7a45');
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const k = j * N + i, x = (i - (N - 1) / 2) * STEP, z = (j - (N - 1) / 2) * STEP, y = h(x, z), sl = Math.hypot(h(x + 125, z) - h(x - 125, z), h(x, z + 125) - h(x, z - 125)) / 250, m = fbm(n, x / 900 + 50, z / 900 + 50, 4);
    pos.set([x, lift(x, z), z], k * 3); c.copy(plain).lerp(green, Math.min(1, Math.max(0, (m - 0.42) * 4)) * 0.8).lerp(hill, Math.min(1, sl * 7)).lerp(scree, Math.min(1, Math.max(0, (y - 150) / 350))).lerp(cliff, Math.min(1, Math.max(0, sl - 0.55) * 3)); const q = 0.9 + 0.2 * fbm(n, x / 260, z / 260, 3); col.set([c.r * q, c.g * q, c.b * q], k * 3);
    if (i < N - 1 && j < N - 1) idx.push(k, k + N, k + 1, k + 1, k + N, k + N + 1);
  }
  const geo = new BufferGeometry(); geo.setAttribute('position', new BufferAttribute(pos, 3)); geo.setAttribute('color', new BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  // gullies down the slopes, beds of rock in the cliffs, dots of scrub: drawn per pixel, for the grid is 125 m
  const mat = new MeshLambertMaterial({ vertexColors: true }); mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying vec3 vNw;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = position; vNw = normal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vW; varying vec3 vNw;
float hs(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hs(i), hs(i + vec2(1, 0)), f.x), mix(hs(i + vec2(0, 1)), hs(i + vec2(1, 1)), f.x), f.y); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{ vec3 nw = normalize(vNw); float st = 1.0 - nw.y; vec2 dn = normalize(nw.xz + 1e-4), ac = vec2(-dn.y, dn.x); float along = dot(vW.xz, ac), w = vn(vW.xz / 210.0) * 90.0;
  float gul = vn(vec2((along + w) / 38.0, vW.y / 170.0)) * 0.6 + vn(vec2((along - w) / 15.0, vW.y / 60.0)) * 0.4;
  float bed = vn(vec2(vW.y / 13.0 + w * 0.03, along / 420.0));
  float k = smoothstep(0.03, 0.22, st), cl = smoothstep(0.17, 0.34, st);
  diffuseColor.rgb *= 1.0 + k * (gul - 0.5) * 0.85 + cl * (bed - 0.5) * 0.5;
  float sc = smoothstep(0.66, 0.8, vn(vW.xz / 9.0)) * (1.0 - cl) * k * smoothstep(9000.0, 2500.0, length(vW.xz)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.13, 0.13, 0.07), sc * 0.55); }`); };
  const far = new Mesh(geo, mat); far.name = 'mountains'; g.add(far); if (!old) g.add(skyline(M, lift));
  // the outer town: 330 to 1000 m out (in the 1920s only a ring of houses, then palms and fields)
  const r = rng(12), R1 = old ? 430 : 900, st = 15.5, L = [], TH = Math.atan2(162.5, 190), q = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), TH), pal = ['#d8c9aa', '#cdbb98', '#e0d8c6', '#c4b597', '#bfa987', '#cfc8ba'].map((x) => new Color(x));
  for (let a = -R1; a < R1; a += st) for (let b = -R1; b < R1; b += st) { const x = a * Math.cos(TH) + b * Math.sin(TH), z = -a * Math.sin(TH) + b * Math.cos(TH), d = Math.hypot(x - 20, z + 60); if (d < 342 || d > R1 || Math.abs(((a + 5000) % 81) - 40) < 5 || Math.abs(((b + 5000) % 54) - 27) < 4 || r() < 0.1 + (d / R1) * 0.2) continue; const hh = 3.5 + Math.floor(r() * (old ? 1.3 : 2.4)) * 3; L.push([new Matrix4().compose(new Vector3(x, hh / 2 - 0.2, z), q, new Vector3(9 + r() * 4.5, hh, 9 + r() * 4.5)), pal[Math.floor(r() * 6)]]); }
  const box = new InstancedMesh(new BoxGeometry(1, 1, 1), new MeshLambertMaterial(), L.length); L.forEach(([m, k], i) => { box.setMatrixAt(i, m); box.setColorAt(i, k); }); box.frustumCulled = false; box.name = 'outer town'; g.add(box);
  return g;
}
export function build(ctx) { return land(mats(ctx), false); }
