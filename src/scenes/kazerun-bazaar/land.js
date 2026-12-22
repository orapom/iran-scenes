// The land round the town: earth under it all, the plain, the outer town as plain blocks, and the mountains from the
// elevation data (dem.js), hazy with distance (com-view-of-kazerun-19).
import { Group, Mesh, BufferGeometry, BufferAttribute, MeshLambertMaterial, InstancedMesh, BoxGeometry, Matrix4, Quaternion, Vector3, Color, PlaneGeometry } from 'three';
import { N, STEP, DATA } from './dem.js';
import { mats } from './mats.js';
import { rng, noise2, fbm } from '../../tex.js';

export const meta = {
  id: 'kazerun-bazaar/land', name: { fa: 'دشت و کوه‌های کازرون', en: 'Plain and mountains of Kazerun' }, kind: 'terrain', place: 'kazerun-bazaar', made: 'code',
  size: { w: 30000, d: 30000, h: 1800 }, sources: ['places/kazerun-bazaar/SOURCES.md (SRTM)'], budget: { tris: 60000 },
};
export function land(M, old) {
  const g = new Group(); g.name = 'land';
  const base = new Mesh(new PlaneGeometry(1500, 1500, 1, 1).rotateX(-Math.PI / 2), M.earth.clone()); base.position.y = -0.16; const uv = base.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 1500, uv.getY(i) * 1500);
  base.geometry.setAttribute('color', new BufferAttribute(new Float32Array(12).fill(0.95), 3)); base.geometry.setAttribute('aLight', new BufferAttribute(new Float32Array([1, 0.05, 1, 0.05, 1, 0.05, 1, 0.05]), 2)); base.material.onBeforeCompile = M.earth.onBeforeCompile; base.material.customProgramCacheKey = M.earth.customProgramCacheKey; base.receiveShadow = true; base.name = 'earth'; g.add(base);
  const raw = atob(DATA), H = new Int16Array(N * N); for (let i = 0; i < N * N; i++) H[i] = raw.charCodeAt(i * 2) | (raw.charCodeAt(i * 2 + 1) << 8);
  const n = noise2(3, 256), S = 2, K = (N - 1) * S + 1, h = (x, z) => { const u = Math.min(N - 1.001, Math.max(0, x / STEP + (N - 1) / 2)), v = Math.min(N - 1.001, Math.max(0, z / STEP + (N - 1) / 2)), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j; return (H[j * N + i] * (1 - a) + H[j * N + i + 1] * a) * (1 - b) + (H[(j + 1) * N + i] * (1 - a) + H[(j + 1) * N + i + 1] * a) * b; };
  const pos = new Float32Array(K * K * 3), col = new Float32Array(K * K * 3), idx = [], c = new Color(), hill = new Color('#a8977b'), rock = new Color('#8f8574'), plain = new Color('#a79a6c'), green = new Color('#6f7a45');
  for (let j = 0; j < K; j++) for (let i = 0; i < K; i++) {
    const k = j * K + i, x = (i - (K - 1) / 2) * STEP / S, z = (j - (K - 1) / 2) * STEP / S, d = Math.hypot(x, z), f = Math.min(1, Math.max(0, (d - 700) / 1500)), y = h(x, z), sl = Math.min(1, Math.hypot(h(x + 200, z) - h(x - 200, z), h(x, z + 200) - h(x, z - 200)) / 130), m = fbm(n, x / 900 + 50, z / 900 + 50, 4);
    pos.set([x, y * f - 0.3 - (1 - f) * 2 + sl * (m - 0.5) * 90 * f, z], k * 3); c.copy(plain).lerp(green, Math.min(1, Math.max(0, (m - 0.42) * 4)) * 0.8).lerp(hill, Math.min(1, sl * 1.6)).lerp(rock, Math.max(0, sl - 0.5) * 1.4); const q = 0.85 + 0.3 * fbm(n, x / 260, z / 260, 3); col.set([c.r * q, c.g * q, c.b * q], k * 3);
    if (i < K - 1 && j < K - 1) idx.push(k, k + K, k + 1, k + 1, k + K, k + K + 1);
  }
  const geo = new BufferGeometry(); geo.setAttribute('position', new BufferAttribute(pos, 3)); geo.setAttribute('color', new BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const far = new Mesh(geo, new MeshLambertMaterial({ vertexColors: true })); far.name = 'mountains'; g.add(far);
  // the outer town: 330 to 1000 m out (in the 1920s only a ring of houses, then palms and fields)
  const r = rng(12), R1 = old ? 430 : 900, st = 15.5, L = [], TH = Math.atan2(162.5, 190), q = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), TH), pal = ['#d8c9aa', '#cdbb98', '#e0d8c6', '#c4b597', '#bfa987', '#cfc8ba'].map((x) => new Color(x));
  for (let a = -R1; a < R1; a += st) for (let b = -R1; b < R1; b += st) { const x = a * Math.cos(TH) + b * Math.sin(TH), z = -a * Math.sin(TH) + b * Math.cos(TH), d = Math.hypot(x - 20, z + 60); if (d < 342 || d > R1 || Math.abs(((a + 5000) % 81) - 40) < 5 || Math.abs(((b + 5000) % 54) - 27) < 4 || r() < 0.1 + (d / R1) * 0.2) continue; const hh = 3.5 + Math.floor(r() * (old ? 1.3 : 2.4)) * 3; L.push([new Matrix4().compose(new Vector3(x, hh / 2 - 0.2, z), q, new Vector3(9 + r() * 4.5, hh, 9 + r() * 4.5)), pal[Math.floor(r() * 6)]]); }
  const box = new InstancedMesh(new BoxGeometry(1, 1, 1), new MeshLambertMaterial(), L.length); L.forEach(([m, k], i) => { box.setMatrixAt(i, m); box.setColorAt(i, k); }); box.frustumCulled = false; box.name = 'outer town'; g.add(box);
  return g;
}
export function build(ctx) { return land(mats(ctx), false); }
