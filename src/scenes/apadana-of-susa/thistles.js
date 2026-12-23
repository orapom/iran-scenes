// The tall growth in the sunk courts today: chest-high milk thistle gone to seed, wild carrot with white umbels, mallow stalks
// (refs c014, c052). Cards on thin stems; which plant stands where is inferred from the photos.
import { InstancedMesh, Matrix4, Group, BufferGeometry, BufferAttribute, MeshStandardMaterial, DoubleSide, DataTexture, Quaternion, Vector3, SRGBColorSpace, LinearMipmapLinearFilter, LinearFilter, Color } from 'three';
import { COURTS } from './plan.js';
import { hash } from './tex.js';
import { fbm2 } from './land.js';
import { standalone } from './env.js';
import { evenly } from './beds.js';
export const meta = { id: 'apadana-of-susa/thistles', name: { fa: 'کنگر و هویج وحشی حیاط‌ها', en: 'Thistle and wild carrot in the courts' }, kind: 'plant', place: 'apadana-of-susa', made: 'code', size: { w: 0.9, d: 0.9, h: 1.4 }, sources: ['NOTES.md#plants'], budget: { tris: 40000 } };
const N = 256; const TX = [null, null];
/** kind 0: brown stalks with pale seed heads; 1: green stalks with flat white umbels */
export function stalks(kind) {
  if (TX[kind]) return TX[kind]; const D = new Uint8Array(N * N * 4), base = kind ? [118, 134, 82] : [150, 128, 96]; for (let k = 0; k < N * N; k++) { D[k * 4] = base[0]; D[k * 4 + 1] = base[1]; D[k * 4 + 2] = base[2]; }
  const dot = (x, y, r, c, v, sq = 1) => { for (let j = Math.floor(y - r); j <= y + r; j++) for (let i = Math.floor(x - r); i <= x + r; i++) { if (i < 0 || j < 0 || i >= N || j >= N || (i - x) ** 2 + ((j - y) / sq) ** 2 > r * r) continue; const k = (j * N + i) * 4; for (let q = 0; q < 3; q++) D[k + q] = Math.min(255, c[q] * v); D[k + 3] = 255; } };
  const r = (b, m) => hash(b, m, 401 + kind), stem = kind ? [120, 136, 84] : [146, 120, 90], leaf = kind ? [112, 136, 74] : [156, 140, 104];
  const run = (x0, y0, x1, y1, w, c) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)); for (let k = 0; k <= n; k++) { const t = k / n; dot(x0 + (x1 - x0) * t + Math.sin(t * 4 + x0) * 1.5, y0 + (y1 - y0) * t, w * (1 - t * 0.4), c, 0.62 + 0.4 * (y0 + (y1 - y0) * t) / N); } return [x1, y1]; };
  for (let b = 0; b < 11; b++) { const x0 = 70 + r(b, 1) * 116, lean = (x0 - 128) * 0.55 + (r(b, 2) - 0.5) * 34, h = 128 + r(b, 3) * 104, x1 = x0 + lean; run(x0, 0, x1, h, 1.9, stem);
    for (let q = 0; q < 9; q++) { const t = 0.08 + 0.75 * q / 9, s = q % 2 ? 1 : -1, l = (26 - 18 * t) * (0.7 + 0.6 * r(b, 10 + q)), x = x0 + lean * t, y = h * t; for (let k = 0; k < l; k++) dot(x + s * k, y + k * 0.35 - k * k * 0.012, 2.6 * (1 - k / l) + 0.7 + (k % 5 < 2 ? 0.9 : 0), leaf, 0.6 + 0.4 * t); }
    const top = (x, y) => { if (kind) for (let k = 0; k < 15 && b % 3 === 0; k++) dot(x + (r(b * 40 + k, 30) - 0.5) * 20, y + (r(b * 40 + k, 31) - 0.5) * 5 + 3, 1.3, [204, 202, 178], 0.9 + 0.1 * r(k, 32)); else { const u = 0.5 + 0.75 * r(b * 7 + Math.round(x), 33); dot(x, y, 3.0 * u, [120, 94, 68], 0.9); dot(x, y + 2.2 * u, 2.4 * u, [164, 142, 112], 0.72 + 0.25 * u, 0.9); if (u > 0.8) for (let k = 0; k < 5; k++) dot(x + (k - 2) * 1.8, y + 5.6 + (k % 2) * 1.4, 0.8, [206, 192, 164], 0.95); } };
    top(x1, h); for (let q = 0; q < 3; q++) { const t = 0.55 + 0.13 * q, s = q % 2 ? 1 : -1, [x, y] = run(x0 + lean * t, h * t, x0 + lean * t + s * (16 + 14 * r(b, 40 + q)), h * t + 24 + 16 * r(b, 44 + q), 1.2, stem); top(x, y); } }
  const T = new DataTexture(D, N, N); T.colorSpace = SRGBColorSpace; T.generateMipmaps = true; T.minFilter = LinearMipmapLinearFilter; T.magFilter = LinearFilter; T.anisotropy = 4; T.needsUpdate = true; return (TX[kind] = T);
}
/** three upright cards crossed, 1 m high, their foot at 0 */
export function cards() {
  const p = [], n = [], uv = [], ix = [];
  for (let q = 0; q < 3; q++) { const a = q * 1.05, c = Math.cos(a) * 0.5, s = Math.sin(a) * 0.5, k = q * 4; p.push(-c, -0.04, -s, c, -0.04, s, c, 1, s, -c, 1, -s); for (let i = 0; i < 4; i++) n.push(0, 1, 0); uv.push(0, 0, 1, 0, 1, 1, 0, 1); ix.push(k, k + 1, k + 2, k, k + 2, k + 3); }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(n), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); g.setIndex(ix); return g;
}
export function build(env) {
  env = standalone(env, 'today'); const G = new Group(), M = new Matrix4(), Q = new Quaternion(), P = new Vector3(), S = new Vector3(), up = new Vector3(0, 1, 0), C = new Color(); G.name = 'thistles';
  const g = cards();
  for (const [id, c] of Object.entries(COURTS)) { const east = id === 'east'; const L = [[], []]; for (let k = 0; k < (east ? 7000 : 4200); k++) { const r = (m) => hash(k, m, id === 'west' ? 421 : east ? 423 : 422), x = c[0] + 0.7 + r(1) * (c[2] - c[0] - 1.4), z = c[1] + 0.7 + r(2) * (c[3] - c[1] - 1.4), d = fbm2(x * 0.16, z * 0.16, 77); if (d < 0.40 + 0.16 * r(3) || (east && (z < 105 + 4 * r(7) || x < 38 || z > (x < 56.4 ? 119 : 124)))) continue; L[fbm2(x * 0.11, z * 0.11, 78) + (r(6) - 0.5) * 0.35 > 0.49 ? 1 : 0].push([x, z, r(4), r(5), d]); }
    L.forEach((l, kind) => { if (!l.length) return; const m = new InstancedMesh(g, evenly(new MeshStandardMaterial({ map: stalks(kind), alphaTest: 0.35, side: DoubleSide, roughness: 0.95 }), false, 1.6), l.length); l.forEach(([x, z, a, b, d], i) => { const h = (0.5 + 1.0 * a ** 1.5) * (0.6 + 0.8 * d); m.setMatrixAt(i, M.compose(P.set(x, env.ground(x, z), z), Q.setFromAxisAngle(up, b * 6.28), S.set(h * 0.95, h, h * 0.95))); m.setColorAt(i, C.setRGB(0.82 + 0.4 * b, 0.84 + 0.34 * b, 0.80 + 0.3 * a)); }); m.receiveShadow = true; m.userData.noCollide = true; m.name = 'thistles'; m.computeBoundingSphere(); G.add(m); }); }
  G.userData.update = (c) => { const v = c.position.z > -20 && Math.hypot(Math.max(0, Math.abs(c.position.x) - 72), c.position.z - 107) < 105; for (const m of G.children) m.visible = v; };
  return G;
}
