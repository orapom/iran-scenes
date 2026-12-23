// The bath N of the columns: two small rooms side by side, each with niches under pointed heads in its walls, a hearth's smoke pipes in the
// wall between them, and a floor carried on brick piers so that hot air could pass below; dug and mended in 1998 (plan 9, sketch 1, f280).
// The vaults have fallen; the first room's floor lies half open on its piers, as sketch 1 drew them (how much of it is open today: assumed).
import { CylinderGeometry, BoxGeometry, Group, InstancedMesh, Matrix4, Color } from 'three';
import { fbm } from '../site.js';
import { xz, K, AXIS } from './plan.js';
import { archWall } from './arch.js';
import { alone } from './assemble.js';

export const meta = { id: 'bishapur/rooms-bath', name: { fa: 'گرمابهٔ کنار ستون‌ها', en: 'Bath by the columns' }, kind: 'building', place: 'bishapur', made: 'code', size: { w: 8.1, d: 7.6, h: 2.9 }, sources: ['p2-plan9', 'p2-sketch1', 'f280'], budget: { tris: 75000 } };
const F = 0.95, PIT = 0.35;   // the rooms' floor, and the ground the piers stand on
export function bath(B, brick) {
  const top = (s, h = 2.75) => (u) => h + (fbm(u * 1.2 + s, 3.3, 2) - 0.5) * 0.7, niche = (x, w, depth, spring = 0.75, rise = 0.75) => ({ x, sill: F + 0.02, w: w / K, spring, rise, pointed: true, depth: depth / K });
  const E = 0.12, face = (x0, y0, x1, y1, holes, s, h, lid = 0) => { const l = Math.hypot(x1 - x0, y1 - y0) / (E * K), ex = (x1 - x0) / l, ey = (y1 - y0) / l; for (const q of holes) if (!q.moved) { q.x += E; q.moved = true; }   // (each runs on into its neighbours, so no slit opens at the corners)
    archWall(B, { a: xz(x0 - ex, y0 - ey), b: xz(x1 + ex, y1 + ey), y0: 0.2, step: 0.055, vault: lid ? 2.42 : 0, top: top(s, h), holes, seed: s, depth: 0.9, lid, earth: 0.2, tone: 1.04 }); };
  // (its three doors have lost their heads and stand open to the top)
  // (each face with its left end first, as one stands in the room before it)
  // room 1: its niches SE and SW, the pipes' wall NE, the back NW
  face(1160, 249, 1092, 249, [niche((1160 - 1125.5) / K, 31, 23)], 21, 2.7, 1.0); face(1092, 249, 1092, 176, [niche((249 - 210.5) / K, 37, 25)], 22, 2.95, 1.0); face(1160, 176, 1160, 249, [{ x: (212.5 - 176) / K, sill: F, w: 19 / K, spring: 2.2, rise: 0.3, depth: 20 / K, open: true }], 23, 2.5); face(1092, 176, 1160, 176, [], 24, 3.0);
  // room 2
  face(1256, 249, 1180, 249, [niche((1256 - 1214.5) / K, 35, 20)], 25, 2.6, 1.0); face(1256, 176, 1256, 249, [niche((213 - 176) / K, 44, 26, 0.7, 0.95)], 26, 2.95, 1.1); face(1180, 249, 1180, 176, [{ x: (249 - 212.5) / K, sill: F, w: 19 / K, spring: 2.2, rise: 0.3, depth: 0.02, open: true }], 27, 2.5); face(1180, 176, 1256, 176, [{ x: (1218.5 - 1180) / K, sill: F, w: 21 / K, spring: 2.3, rise: 0.3, depth: 21 / K, open: true }], 28, 2.9);
  // the masses behind the faces: their tops, seen from above
  for (const [a, b, c, d, t, h] of [[1170, 180, 1170, 198, 14, 2.45], [1170, 228, 1170, 250, 14, 2.45], [1088, 165, 1200, 165, 14, 2.95], [1237, 165, 1270, 165, 14, 2.85]]) { const [x0, z0] = xz(a, b), [x1, z1] = xz(c, d); B.wall(x0, z0, x1, z1, t / K, h, 0.22, 3, { top: true }); }
  // ---- the raised floor: square tiles; piers of three bricks
  const G = new Group(), M = new Matrix4(), R = new Matrix4().makeRotationY(AXIS), T = [], Q = [], c = new Color(), r = B.rnd;
  const put = (list, x, y, z, sx, sy, sz, t) => { const [X, Z] = xz(x, z); M.makeScale(sx, sy, sz).premultiply(R).setPosition(X, y, Z); list.push([M.clone(), t]); };
  for (const [x0, x1, open] of [[1094, 1158, true], [1182, 1254, false]]) { const nx = Math.round((x1 - x0) / 7.4), nz = 10, sx = (x1 - x0) / nx, sz = 71 / nz; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = x0 + sx * (i + 0.5), z = 177 + sz * (j + 0.5); if (open && j > 3 + (i % 3 === 1 ? 1 : 0) + (i > 6 ? 1 : 0)) continue; if (r() < 0.05) continue; put(T, x, F - 0.03 + (r() - 0.5) * 0.02, z, sx / K - 0.012, 0.05, sz / K - 0.012, 0.8 + r() * 0.35); } }
  put(Q, 1218, F - 0.085, 212, 76 / K, 0.05, 73 / K, 0.95);   // the second room's bed of mortar under its tiles
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = 1101 + i * 16.5, z = 184 + j * 18.5, n = j > 2 ? 2 + (i % 2) : 4; for (let k = 0; k < n; k++) put(Q, x + (r() - 0.5) * 0.4, PIT + 0.05 + k * 0.125, z + (r() - 0.5) * 0.4, 0.26, 0.11, 0.26, 0.75 + r() * 0.4); }
  const box = new BoxGeometry(1, 1, 1); for (const L of [T, Q]) { const im = new InstancedMesh(box, brick, L.length); L.forEach(([m, t], i) => { im.setMatrixAt(i, m); im.setColorAt(i, c.setRGB(t * 1.02, t * (0.82 + (i % 5) * 0.02), t * 0.66)); }); im.castShadow = im.receiveShadow = true; im.computeBoundingSphere(); G.add(im); }
  // the two clay pipes in the wall between the rooms, broken off at its top
  const pipe = new CylinderGeometry(0.09, 0.09, 0.42, 14, 1, true), pm = new InstancedMesh(pipe, brick, 2); [191, 234].forEach((z, i) => { const [X, Z] = xz(1170, z); pm.setMatrixAt(i, M.makeTranslation(X, 2.24, Z)); pm.setColorAt(i, c.setRGB(0.95, 0.7, 0.52)); }); pm.castShadow = pm.receiveShadow = true; pm.computeBoundingSphere(); G.add(pm);
  return G;
}
export function build(ctx) { return alone(bath, ctx); }
