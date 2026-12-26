// What grows in the gorge and what lies in its river: willows, tamarisks and oleanders along the spring's stream (f148, f156, b101), low
// tamarisk on the gravel, reeds at the water, orange trees in rows (today; satellite picture), green grass with yellow flowers at the
// cliffs' feet (f153), bushes in the rock (f151); white limestone cobbles and boulders (f156, f312). Small things only from near by.
import { Group, InstancedMesh, Object3D, Color, MeshStandardMaterial } from 'three';
import { mergeVertices, mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { groundY, fbm } from '../site.js';
import { crownGeo, sprayGeo, trunkGeo, leafMat, tuftGeometry, swayMat, rockGeo } from '../landscape.js';
import { leafTex } from '../tex.js';
import { mulberry } from '../palace/plan.js';
import { scatter } from '../palace/scatter.js';
import { groveSteps, willowGeo } from './willow.js';
import { done } from './impostor.js';
import { broadGeo } from './broadleaf.js';
import { boulderSteps } from './boulders.js';
import { SHRUBS } from '../fortress/plan.js';
import { cragTop, inCrag } from './crag.js';
import { THREAD, STREAM, PATH_N, ROAD, CAUSEWAY, WEIR, WEIR_Y, ORCHARD, BUND, FOOT_N, FOOT_S, RELIEFS, rockN, rockS, nearest, inPoly, mix } from './plan.js';

export const meta = {
  id: 'bishapur/gorge-plants', name: { fa: 'درختان، علف‌ها و سنگ‌های رودخانهٔ تنگ چوگان', en: 'Gorge trees, grass and river stones' },
  kind: 'plant', place: 'bishapur', made: 'code', size: { w: 660, d: 400, h: 8 },
  sources: ['f148', 'f151', 'f153', 'f156', 'b101', 'f312', 'satellite picture z18'], budget: { tris: 900000 },
};
const leafy = (g, r, n) => mergeGeometries([g, sprayGeo(g, r, n)]);   // loose sprays round the crown, or it is a ball
const off = (P, x, z) => Math.abs(nearest(P, x, z).d);
// in steps, so that index.js can rest between them
export function* steps(ctx = {}) {
  let time = performance.now(); const late = () => { const n = performance.now(); if (n - time < 8) return false; time = n; return true; };   // (a rest came between: near enough)
  const G = new Group(); G.name = 'gorge-plants'; const r = mulberry(5151), whole = ctx.era === 'complete', o = new Object3D(), c = new Color(), leaf = leafMat(ctx.leaf || leafTex(256), 0.42), bark = new MeshStandardMaterial({ color: 0x7d6d59, roughness: 1 }), trunks = [], stems = [];
  const line = (P, k) => { const i = Math.min(P.length - 2, Math.floor(k * (P.length - 1))), t = k * (P.length - 1) - i, a = P[i], b = P[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [mix(a[0], b[0], t), mix(a[1], b[1], t), -(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
  const free = (x, z, e = 0) => off(PATH_N, x, z) > 2.6 + e && off(ROAD, x, z) > 5.4 + e && off(CAUSEWAY, x, z) > 1.8 + e && rockN(x, z).d < -2.5 && rockS(x, z).d < -2.5 && x > 640 && x < 1416;
  const clear = (x, z) => x < 925 || x > 1092 || rockN(x, z).d < -19 || RELIEFS.every((q) => { const dx = x - q.at[0], dz = z - q.at[1], e = dx * q.n[0] + dz * q.n[1]; return e < 0 || Math.abs(dx * q.n[1] - dz * q.n[0]) > q.w / 2 + 2 + e * 0.8; }), wide = (x, z) => x < 890 || x > 1010 || off(PATH_N, x, z) > 15;   // the broad gravelled place before III and IV stays clear (b101, f158)
  // before a panel nothing tall may stand
  const open = (x, z, far = 15) => RELIEFS.every((q) => { const dx = x - q.at[0], dz = z - q.at[1], e = dx * q.n[0] + dz * q.n[1], u = Math.abs(dx * q.n[1] - dz * q.n[0]); return e < 0 || e > far || u > q.w / 2 + e * 0.25; });
  const T = { broad: [], willow: [], tamarisk: [], orange: [], bush: [], shrub: [] };
  for (let i = 0; i < 1500 && T.willow.length < 250; i++) { const [x0, z0, nx, nz] = line(STREAM, r()), e = (1.6 + r() * 6.5) * (r() < 0.5 ? -1 : 1), x = x0 + nx * e, z = z0 + nz * e; if (!free(x, z, 0.8) || !open(x, z, 18) || !clear(x, z) || !wide(x, z)) continue; const b = r(); T.willow.push([x, z, 1.1 + b * b * 1.9, 2.4 + b * 3.4]); }
  // the big trees by the path and the river (b101, f138)
  for (const [x, z, w, h] of [[899, -470, 2.6, 6.4], [896, -379, 2.5, 6], [838, -399, 2.9, 7], [1004, -296, 2.4, 5.6], [700, -470, 3, 7.4], [770, -455, 2.6, 6.2], [690, -420, 3.1, 7.8], [664, -436, 2.9, 7]]) T.willow.push([x, z, w, h]);
  T.broad.push(...[[1006, -401.5, 4.1, 8.4], [1022, -398, 3.6, 7.6], [957, -417, 3.3, 7.2], [1085, -391, 3.8, 8.2], [1100, -388, 3.2, 7], [1150, -393.5, 3.7, 8], [1176, -388, 3.3, 7.2], [806, -512, 3.4, 7.4], [742, -514, 3.2, 7], [862, -487, 3.5, 7.6], [716, -508, 2.9, 6.2], [1120, -385, 3.4, 7.5], [1205, -391, 3.6, 7.8]].filter(([x, z]) => free(x, z, 0.5)));
  // the brush W of the weir, between the river and the road (satellite picture)
  for (let i = 0; i < 5000 && T.tamarisk.length < 260; i++) { if (!(i % 1000) && late()) yield; const x = 664 + r() * 215, z = -455 + r() * 130; if (!free(x, z, 1.5) || off(THREAD, x, z) < 16 || fbm(x * 0.03 + 4, z * 0.03, 3) + (r() - 0.5) * 0.12 < 0.47) continue; const b = r(); T.tamarisk.push([x, z, 0.7 + b * b * 1.7, 1]); }
  for (let i = 0; i < 9000 && T.tamarisk.length < 700; i++) { if (!(i % 1000) && late()) yield;
    const [x0, z0, nx, nz] = line(THREAD, r()), e = (r() * 2 - 1) * 64, x = x0 + nx * e, z = z0 + nz * e, q = nearest(THREAD, x, z), W = mix(THREAD[q.k][q.d > 0 ? 2 : 3], THREAD[q.k + 1][q.d > 0 ? 2 : 3], q.t), a = Math.abs(q.d); if (a < 9.5 || a > W + 8 || !free(x, z, 0.6)) continue;
    if (fbm(x * 0.05 + 2, z * 0.05, 2) + 0.2 * (a / W) < 0.52 + 0.08 * r()) continue; if (inPoly(ORCHARD, x, z)) continue; T.tamarisk.push([x, z, 0.5 + r() * r() * 1.4, 0.9 + r() * 1.3]);
  }
  for (let i = 0; i < 9000 && T.tamarisk.length < 1350; i++) { if (!(i % 1000) && late()) yield; const [x0, z0, nx, nz] = line(THREAD, r()), e = (r() * 2 - 1) * 62, x = x0 + nx * e, z = z0 + nz * e, q = nearest(THREAD, x, z), a = Math.abs(q.d), W = mix(THREAD[q.k][q.d > 0 ? 2 : 3], THREAD[q.k + 1][q.d > 0 ? 2 : 3], q.t); if (a < 7.5 || a > W + 2 || !free(x, z, 0.3) || fbm(x * 0.045 + 6, z * 0.045, 2) < 0.42 + 0.15 * r()) continue; T.tamarisk.push([x, z, 0.22 + r() * r() * 0.4]); }   // knee-high weeds all over the gravel (f138, f156)
  // the belt of grey-green shrubs, oleander, willow and thorn, between the gravel and the cliffs' path, higher than a visitor (b097, f308, f148)
  for (let i = 0; i < 9000 && T.shrub.length < 620; i++) { if (!(i % 1000) && late()) yield;
    const S = r(), P = S < 0.5 ? BUND : S < 0.8 ? STREAM : THREAD, [x0, z0, nx, nz] = line(P, r()), q0 = nearest(THREAD, x0, z0), side = S < 0.5 ? r() * 9 - 1 : S < 0.8 ? (r() - 0.5) * 17 : (r() < 0.6 ? 1 : -1) * (mix(THREAD[q0.k][2], THREAD[q0.k + 1][2], q0.t) + 1 + r() * 8), x = x0 - nx * side, z = z0 - nz * side; if (!free(x, z, 0.7) || !open(x, z, 24) || !clear(x, z) || !wide(x, z) || off(THREAD, x, z) < 10 || off(STREAM, x, z) < 1.4) continue;
    if (fbm(x * 0.045 + 8, z * 0.045, 2) < 0.4 + 0.16 * r()) continue; const b = r(); T.shrub.push([x, z, 0.8 + b * b * 1.5, 1.4 + b * 2.2]);
  }
  if (!whole) T.shrub.push(...SHRUBS);   // on the fortress's hill, each where it really stands
  if (!whole) for (let i = 0; i < 100; i++) for (let j = 0; j < 62; j++) { const u = i * 5.4 - 200, v = j * 5.4 - 170, x = 1120 + u * 0.93 - v * 0.36 + (r() - 0.5) * 0.7, z = -310 + u * 0.36 * 0.6 + v * 0.93 + (r() - 0.5) * 0.7; if (x < 1416 && inPoly(ORCHARD, x, z) && r() < 0.95 && off(ORCHARD.concat([ORCHARD[0]]), x, z) > 2.5) T.orange.push([x, z, 1.35 + r() * 0.5, 2.3 + r() * 0.7]); }
  for (let i = 0; i < 3600 && T.bush.length < 900; i++) { const N = r() < 0.6, P = N ? FOOT_N : FOOT_S, k = N ? 0.12 + r() * 0.82 : 0.2 + r() * 0.62, [x0, z0, nx, nz] = line(P, k), e = (N ? -1 : 1) * (5 + r() * (N ? 88 : 27)), x = x0 + nx * e, z = z0 + nz * e; if (x > (N ? 700 : 885) && x < 1410) { const w = 0.3 + r() * r() * 1.0; if (inCrag(x, z)) { if (!whole && r() < 0.5) T.shrub.push([x, z, w * 1.1, w * 1.5]); } else T.bush.push([x, z, w, 0.5 + r() * 0.7]); } }
  // a clear spot on the bank to look up the valley from: no crown closer than its own width
  for (const k of Object.keys(T)) T[k] = T[k].filter(([x, z, w = 1]) => Math.hypot(x - 1396, z + 290) > 7 + w && !(x > 1396 && Math.hypot(x - 1396, z + 290) < 26 && Math.abs((x - 1396) * 0.755 + (z + 290) * 0.656) < 4.5));
  const KIND = { orange: { g: [4, 0.55, 0.45, 0.95, 0], k: [0.13, 0.19, 0.065], lift: 0.55 }, bush: { g: [4, 0.8, 0.35, 0.7, 1], k: [0.33, 0.35, 0.17], lift: 0.3 } };
  const high = (x, z) => cragTop(x, z) ?? groundY(x, z), tree = ([x, z, w, h], k, sink = 0) => { const b = 0.8 + r() * 0.4; return [x, high(x, z) - sink, z, w, h, ...k.map((v) => v * b)]; }, groves = [];
  groves.push(yield* groveSteps(T.broad.map((q) => tree(q, [0.15, 0.185, 0.075])), { seed: 41, make: broadGeo, stretch: 0.55, name: 'gorge-broadleaf' })); yield; groves.push(yield* groveSteps(T.willow.map((q) => tree(q, r() < 0.6 ? [0.25, 0.3, 0.175] : [0.19, 0.25, 0.105])), { seed: 11, range: 20 })); yield;
  groves.push(yield* groveSteps(T.tamarisk.map((q) => tree([q[0], q[1], q[2], q[2] * 1.5 + 0.3], [0.255, 0.285, 0.18], 0.1)), { seed: 23, range: 26, stretch: 0.78, make: (k) => willowGeo(k, { kind: 2, size: 0.24, twigs: 130, per: 6, stems: 8, low: 1 }), name: 'gorge-tamarisk' })); yield;
  groves.push(yield* groveSteps(T.shrub.map((q) => tree(q, r() < 0.65 ? [0.235, 0.28, 0.18] : [0.19, 0.235, 0.11], 0.1)), { seed: 29, range: 26, stretch: 0.85, make: (k) => willowGeo(k, { size: 0.15, twigs: 190, per: 8, stems: 8, low: 1 }), name: 'gorge-shrubs' })); yield;
  if (T.orange.length) groves.push(yield* groveSteps(T.orange.map((q) => tree(q, [0.14, 0.2, 0.065])), { seed: 67, cell: 22, range: 16, stretch: 0.75, make: (k) => broadGeo(k, 0.5, 1.3), name: 'gorge-orange' })); done(); for (const g of groves) G.add(g);
  for (const [x, z] of [...T.willow, ...T.broad, ...T.orange]) stems.push([x, z, 0.35]);
  for (const [k, L] of Object.entries(T)) {
    if (!L.length || k === 'willow' || k === 'broad' || k === 'tamarisk' || k === 'orange' || k === 'shrub') continue; const K = KIND[k], shapes = k === 'orange' ? 2 : 3;
    for (let s = 0; s < shapes; s++) { const own = L.filter((_, i) => i % shapes === s), m = new InstancedMesh(leafy(crownGeo(r, ...K.g), r, k === 'orange' ? 130 : 60), leaf, own.length);
      own.forEach(([x, z, w, h], i) => { const y = groundY(x, z), rock = k === 'bush' ? 0.7 : 0; o.position.set(x, y + h - w * K.lift * 1.3 + rock, z); if (k === 'bush') o.position.y = y + w * 0.45 + rock; o.rotation.set(0, r() * 6.3, 0); o.scale.set(w * (0.85 + r() * 0.3), w * (k === 'bush' ? 1.3 : 0.8 + r() * 0.5), w * (0.85 + r() * 0.3)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.setRGB(...K.k).multiplyScalar(0.75 + r() * 0.55)); if (k === 'orange') trunks.push([x, y, z, h, w]); });
      m.castShadow = m.receiveShadow = true; m.name = 'gorge-' + k; G.add(m); }
  }
  yield; // grass, flowers, reeds
  const low = [], tall = [], reeds = [], flowers = [], stones = [], big = [];
  for (let i = 0; i < 90000; i++) { if (!(i % 1000) && late()) yield;
    const N = r() < 0.68, P = N ? FOOT_N : FOOT_S, [x0, z0, nx, nz] = line(P, N ? 0.17 + r() * 0.76 : 0.05 + r() * 0.8), e = (N ? 1 : -1) * (1.2 + Math.pow(r(), 1.3) * 15), x = x0 + nx * e, z = z0 + nz * e; if (!free(x, z, -0.8 + 0.9 * r()) || x < 700) continue;
    if (Math.hypot(x - 985, (z + 421) * 1.4) < 15 || Math.hypot((x - 1054) * 0.62, z + 191) < 8) { if (r() < 0.94) continue; } const d = fbm(x * 0.13, z * 0.13 + 5, 2) + (r() - 0.5) * 0.2; if (d < 0.44) continue; const y = groundY(x, z);
    if (r() < 0.35) tall.push([x, y, z, 0.9 + r() * 1.1, r() < 0.45 ? 0 : 1]); else low.push([x, y, z, 0.9 + r() * 0.9, r() < 0.75 ? 0 : 1]); if (d > 0.55 && r() < 0.16) flowers.push([x, y + 0.3 + r() * 0.35, z]);
  }
  for (let i = 0; i < 9000; i++) { if (!(i % 1000) && late()) yield; const s = r() < 0.5, [x0, z0, nx, nz] = line(s ? STREAM : THREAD, r()), e = (r() < 0.5 ? -1 : 1) * (s ? 1.7 + r() * 1.6 : 7 + r() * 3.5), x = x0 + nx * e, z = z0 + nz * e; if (!free(x, z) || fbm(x * 0.06, z * 0.06, 2) < 0.52) continue; reeds.push([x, groundY(x, z), z, 1 + r() * 0.8, r() < 0.55 ? 2 : 1]); }
  for (let i = 0; i < 120000 && stones.length < 30000; i++) { if (!(i % 1000) && late()) yield; const [x0, z0, nx, nz] = line(THREAD, r()), e = (r() * 2 - 1) * 60, x = x0 + nx * e, z = z0 + nz * e, q = nearest(THREAD, x, z), W = mix(THREAD[q.k][q.d > 0 ? 2 : 3], THREAD[q.k + 1][q.d > 0 ? 2 : 3], q.t); if (x < 640 || x > 1416 || Math.abs(q.d) > W + 1 || fbm(x * 0.09, z * 0.09 + 7, 2) < 0.4 + 0.2 * r()) continue; const s = 0.05 + Math.pow(r(), 3.2) * 0.4; stones.push([x, groundY(x, z) + s * 0.15, z, s]); }
  yield; // the gravel itself, stone by stone, only from a few steps off
  const grit = []; for (let i = 0; i < 260000 && grit.length < 45000; i++) { if (!(i % 1000) && late()) yield; const [x0, z0, nx, nz] = line(THREAD, r()), e = (r() * 2 - 1) * 60, x = x0 + nx * e, z = z0 + nz * e, q = nearest(THREAD, x, z), W = mix(THREAD[q.k][q.d > 0 ? 2 : 3], THREAD[q.k + 1][q.d > 0 ? 2 : 3], q.t); if (x < 640 || x > 1416 || Math.abs(q.d) > W || Math.abs(q.d) < 3 || fbm(x * 0.21, z * 0.21 + 2, 2) < 0.36 + 0.25 * r()) continue; const s = 0.025 + Math.pow(r(), 2.4) * 0.085; grit.push([x, groundY(x, z), z, s]); }
  // grass and low weeds in drifts on the gravel bars (f138, f156)
  for (let i = 0; i < 60000; i++) { if (!(i % 1000) && late()) yield; const [x0, z0, nx, nz] = line(THREAD, r()), e = (r() * 2 - 1) * 62, x = x0 + nx * e, z = z0 + nz * e, q = nearest(THREAD, x, z), W = mix(THREAD[q.k][q.d > 0 ? 2 : 3], THREAD[q.k + 1][q.d > 0 ? 2 : 3], q.t), a = Math.abs(q.d); if (a < 9 || a > W + 2 || !free(x, z)) continue; if (fbm(x * 0.03 + 7, z * 0.03, 3) * 0.55 + fbm(x * 0.13, z * 0.13 + 5, 2) * 0.45 + 0.1 * (a / W) < 0.485 + r() * 0.1) continue; (r() < 0.6 ? low : tall).push([x, groundY(x, z), z, 0.8 + r() * 1.1, r() < 0.45 ? 0 : r() < 0.6 ? 2 : 1]); }
  yield; // dry grass over the open ground on both banks, W of the weir and by the road
  for (let i = 0; i < 42000; i++) { if (!(i % 1000) && late()) yield; const x = 664 + r() * 400, z = -470 + r() * 285; if (!free(x, z) || inPoly(ORCHARD, x, z)) continue; const q = nearest(THREAD, x, z), W = mix(THREAD[q.k][q.d > 0 ? 2 : 3], THREAD[q.k + 1][q.d > 0 ? 2 : 3], q.t); if (Math.abs(q.d) < W || fbm(x * 0.09, z * 0.09 + 3, 2) + (r() - 0.5) * 0.25 < 0.46) continue; (r() < 0.7 ? low : tall).push([x, groundY(x, z), z, 0.8 + r() * 0.9, r() < 0.62 ? 1 : 2]); }
  yield; // boulders fallen from the cliffs, and in the river; in the complete state a row of them to cross on
  for (let i = 0; i < 900 && big.length < 150; i++) { const w = r() < 0.4; if (w) { const [x0, z0, nx, nz] = line(THREAD, r()), e = (r() * 2 - 1) * 14; big.push([x0 + nx * e, 0, z0 + nz * e, 0.3 + r() * r() * 0.7]); } else { const N = r() < 0.55, [x0, z0, nx, nz] = line(N ? FOOT_N : FOOT_S, 0.2 + r() * 0.55), e = (N ? 1 : -1) * (2.2 + r() * 3), x = x0 + nx * e, z = z0 + nz * e; if (off(PATH_N, x, z) > 2.4 && off(ROAD, x, z) > 5 && open(x, z, 12)) big.push([x, 0, z, 0.35 + r() * r() * 1.3]); } }
  for (let i = big.length - 1; i >= 0; i--) if (big[i][0] < 640 || big[i][0] > 1416) big.splice(i, 1);
  if (!whole) for (let k = 0; k < 900; k++) { const [x0, z0, nx, nz] = line(BUND, r()), e = (r() - 0.72) * 3.6; if (x0 < 1416) big.push([x0 - nx * e, 0, z0 - nz * e, 0.34 + r() * r() * 0.6, 0, Math.max(0, 1 - Math.abs(e) / 1.3) * (0.2 + r() * 0.4)]); }   // the orchard's bank: a heap of white boulders (f156)
  if (!whole) for (let k = 0; k < 90; k++) { const [a, b] = WEIR, t = r(), l = Math.hypot(b[0] - a[0], b[1] - a[1]), e = -1.1 - r() * r() * 4; big.push([mix(a[0], b[0], t) + (b[1] - a[1]) / l * e, 0, mix(a[1], b[1], t) - (b[0] - a[0]) / l * e, 0.25 + r() * r() * 0.6]); }   // the stones that lie under the weir
  for (const b of big) b[1] = groundY(b[0], b[2]) + b[3] * 0.12 + (b[5] || 0); const solid = big.filter((b) => b[3] > 0.45).map((b) => [b[0], b[2], b[3] * 0.85]);
  if (whole) { const [a, b] = WEIR; for (let k = 0; k <= 34; k++) big.push([mix(a[0], b[0], k / 34) + (r() - 0.5) * 0.3, WEIR_Y - 0.42, mix(a[1], b[1], k / 34) + (r() - 0.5) * 0.3, 0.85 + r() * 0.2, 1]); }
  const col = [[0.27, 0.36, 0.11], [0.68, 0.58, 0.34], [0.36, 0.41, 0.19]], sway = swayMat(), set = (sy) => ([x, y, z, s, k], i, m) => { o.position.set(x, y - 0.03, z); o.rotation.set(0, r() * 6.3, 0); o.scale.set(s, s * (sy + r() * 0.5), s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.setRGB(...col[k]).multiplyScalar(0.7 + r() * 0.6)); };
  const parts = []; yield; parts.push(scatter(low, tuftGeometry(r, 12, 0.08, 0.26, 0.012, 0.34), sway, set(0.7), { cell: 16, range: 48, name: 'gorge-grass' })); yield; parts.push(scatter(tall, tuftGeometry(r, 11, 0.25, 0.6, 0.009, 0.22), sway, set(0.8), { cell: 16, range: 70, name: 'gorge-grass' })); yield; parts.push(scatter(reeds, tuftGeometry(r, 20, 0.6, 1.5, 0.009, 0.5), sway, set(0.7), { cell: 24, range: 150, name: 'gorge-reeds' }));
  yield; const petal = tuftGeometry(r, 5, 0.03, 0.05, 0.02, 0.09); parts.push(scatter(flowers, petal, swayMat(0.7), ([x, y, z], i, m) => { o.position.set(x, y, z); o.rotation.set(0, r() * 6.3, 0); o.scale.setScalar(1.1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.setRGB(0.95, 0.75, 0.06)); }, { cell: 16, range: 40, name: 'gorge-flowers' }));
  const pebble = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.92 }); parts.push(scatter(stones, rockGeo(r, 1), pebble, ([x, y, z, s], i, m) => { o.position.set(x, y, z); o.rotation.set(r() * 0.6, r() * 6.3, r() * 0.6); o.scale.set(s, s * 0.8, s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.setRGB(0.9, 0.84, 0.73).multiplyScalar(0.6 + r() * 0.6)); }, { cell: 24, range: 95, name: 'gorge-cobbles' })); yield;
  parts.push(scatter(grit, rockGeo(r, 0), pebble, ([x, y, z, s], i, m) => { o.position.set(x, y + s * 0.2, z); o.rotation.set(r() * 0.6, r() * 6.3, r() * 0.6); o.scale.set(s, s * 0.9, s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.setRGB(0.92, 0.87, 0.79).multiplyScalar(0.5 + r() * 0.65)); }, { cell: 10, range: 17, name: 'gorge-gravel' }));
  yield; for (const p of parts) G.add(p);
  G.add(yield* boulderSteps(big.map(([x, y, z, q, flat], i) => [x, y, z, q, flat, rockN(x, z).d > -9 || rockS(x, z).d > -9 ? 0.15 : 0.9]), ctx.rock));
  G.userData.posts = [...solid, ...stems, ...trunks.map(([x, , z]) => [x, z, 0.35])]; G.userData.near = (cam) => { for (const p of parts) p.userData.near(cam); for (const g of groves) g.userData.near(cam); }; return G;
}
export function build(ctx) { const g = steps(ctx); for (;;) { const q = g.next(); if (q.done) return q.value; } }
