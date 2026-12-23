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
  // the two rooms are hollows in one mass of rubble, earth and turf, its back worn round and sagging (f280, sketch 1): its height over the paving
  const H = (px, py) => 2.98 + (fbm(px * 0.035 + 2, py * 0.035, 3) - 0.5) * 0.9 - 0.5 * Math.exp(-Math.pow((px - 1170) / 12, 2)) + 0.22 * Math.exp(-Math.pow((py - 264) / 16, 2)) - 1.1 * Math.pow(Math.max(0, (py - 268) / 15), 2) - 0.7 * Math.pow(Math.max(0, (1056 - px) / 14), 2);
  const niche = (x, w, depth, spring = 0.7, rise = 0.8) => ({ x, sill: F + 0.02, w: w / K, spring, rise, pointed: true, depth: depth / K });
  // one face of a room, its left end first as one stands before it; e0, e1: how far it runs on past its ends into its neighbours, so that no slit opens at a corner (0 at a doorway)
  const E = 0.12, face = (x0, y0, x1, y1, hole, s, e0 = E, e1 = E) => { const l = Math.hypot(x1 - x0, y1 - y0), ex = (x1 - x0) / l * K, ey = (y1 - y0) / l * K, L = l / K; if (hole) hole.x += e0;
    archWall(B, { a: xz(x0 - ex * e0, y0 - ey * e0), b: xz(x1 + ex * e1, y1 + ey * e1), y0: 0.2, step: 0.055, vault: hole ? 2.56 : 0, top: (u) => { const k = Math.min(1, Math.max(0, (u - e0) / L)); return H(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k); }, holes: hole ? [hole] : [], seed: s, depth: 0.9, earth: 0.35 }); };
  // room 1: its niches SE and SW, the pipes' wall NE with the door through it, the back NW
  face(1160, 249, 1092, 249, niche((1160 - 1125.5) / K, 31, 23), 21); face(1092, 249, 1092, 176, niche((249 - 210.5) / K, 37, 25), 22); face(1160, 176, 1160, 203, null, 23, E, 0); face(1160, 222, 1160, 249, null, 23.7, 0, E); face(1092, 176, 1160, 176, null, 24);
  face(1160, 203, 1180, 203, null, 31, 0, 0); face(1180, 222, 1160, 222, null, 32, 0, 0);   // the door between the rooms: its two sides (its head is gone)
  // room 2, its door NW
  face(1256, 249, 1180, 249, niche((1256 - 1214.5) / K, 35, 20), 25); face(1256, 176, 1256, 249, niche((213 - 176) / K, 44, 26, 0.7, 0.95), 26); face(1180, 249, 1180, 222, null, 27, E, 0); face(1180, 203, 1180, 176, null, 27.7, 0, E); face(1180, 176, 1208, 176, null, 28, E, 0); face(1229, 176, 1256, 176, null, 28.7, 0, E);
  face(1208, 176, 1208, 155, null, 33, 0, 0); face(1229, 155, 1229, 176, null, 34, 0, 0);
  // the back of the mass between and behind the faces, open over the rooms and their doors
  const line = (...stops) => { const out = [stops[0]]; for (let i = 1; i < stops.length; i++) { const n = Math.ceil((stops[i] - stops[i - 1]) / 4.5); for (let k = 1; k <= n; k++) out.push(stops[i - 1] + (stops[i] - stops[i - 1]) * k / n); } return out; };
  const X = line(1042, 1092, 1160, 1180, 1208, 1229, 1256, 1284), Y = line(157, 176, 203, 222, 249, 283), hollow = (x, y) => (y > 176 && y < 249 && ((x > 1092 && x < 1160) || (x > 1180 && x < 1256))) || (x > 1160 && x < 1180 && y > 203 && y < 222) || (x > 1208 && x < 1229 && y < 176);
  B.sheet(X.length - 1, Y.length - 1, (i, j) => { const x = X[i], y = Y[j], [wx, wz] = xz(x, y), rim = hollow(x + 0.1, y + 0.1) || hollow(x - 0.1, y - 0.1); return [wx, H(x, y) + (rim ? 0 : (fbm(x * 0.12, y * 0.12, 2) - 0.45) * 0.22), wz, x / K, y / K, 0.95, Math.min(0.8, 0.3 + Math.max(0, fbm(x * 0.05 + 4, y * 0.05, 2) - 0.4) * 2)]; }, true, (i, j) => hollow((X[i] + X[i + 1]) / 2, (Y[j] + Y[j + 1]) / 2), true);
  const lump = (x, y) => (fbm(x * 0.12, y * 0.12, 2) - 0.45) * 0.22; for (let k = 0; k < 420; k++) { const r = B.rnd, x = 1044 + r() * 238, y = 160 + r() * 121; if (hollow(x, y) || hollow(x + 3, y) || hollow(x - 3, y) || hollow(x, y + 3) || hollow(x, y - 3)) continue; const [wx, wz] = xz(x, y); if (k % 2) B.tuft(wx, H(x, y) + lump(x, y) - 0.04, wz, 0.6 + r() * 0.9, r() < 0.5); else B.stone(wx, H(x, y) + lump(x, y) - 0.03, wz, 0.1 + Math.pow(r(), 2) * 0.28); }
  // ---- the raised floor: square tiles; piers of three bricks
  const G = new Group(), M = new Matrix4(), R = new Matrix4().makeRotationY(AXIS), T = [], Q = [], c = new Color(), r = B.rnd;
  const put = (list, x, y, z, sx, sy, sz, t) => { const [X, Z] = xz(x, z); M.makeScale(sx, sy, sz).premultiply(R).setPosition(X, y, Z); list.push([M.clone(), t]); };
  for (const [x0, x1, open] of [[1094, 1158, true], [1182, 1254, false]]) { const nx = Math.round((x1 - x0) / 7.4), nz = 10, sx = (x1 - x0) / nx, sz = 71 / nz; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = x0 + sx * (i + 0.5), z = 177 + sz * (j + 0.5); if (open && j > 3 + (i % 3 === 1 ? 1 : 0) + (i > 6 ? 1 : 0)) continue; if (r() < 0.05) continue; put(T, x, F - 0.03 + (r() - 0.5) * 0.02, z, sx / K - 0.012, 0.05, sz / K - 0.012, 0.8 + r() * 0.35); } }
  put(Q, 1218, F - 0.085, 212, 76 / K, 0.05, 73 / K, 0.95);   // the second room's bed of mortar under its tiles
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = 1101 + i * 16.5, z = 184 + j * 18.5, n = j > 2 ? 2 + (i % 2) : 4; for (let k = 0; k < n; k++) put(Q, x + (r() - 0.5) * 0.4, PIT + 0.05 + k * 0.125, z + (r() - 0.5) * 0.4, 0.26, 0.11, 0.26, 0.75 + r() * 0.4); }
  const box = new BoxGeometry(1, 1, 1); for (const L of [T, Q]) { const im = new InstancedMesh(box, brick, L.length); L.forEach(([m, t], i) => { im.setMatrixAt(i, m); im.setColorAt(i, c.setRGB(t * 1.02, t * (0.82 + (i % 5) * 0.02), t * 0.66)); }); im.castShadow = im.receiveShadow = true; im.computeBoundingSphere(); G.add(im); }
  // the two clay pipes in the wall between the rooms, broken off at its top
  const pipe = new CylinderGeometry(0.09, 0.09, 0.42, 14, 1, true), pm = new InstancedMesh(pipe, brick, 2); [191, 234].forEach((z, i) => { const [X, Z] = xz(1170, z); pm.setMatrixAt(i, M.makeTranslation(X, H(1170, z) - 0.17, Z)); pm.setColorAt(i, c.setRGB(0.62, 0.42, 0.3)); }); pm.castShadow = pm.receiveShadow = true; pm.computeBoundingSphere(); G.add(pm);
  return G;
}
export function build(ctx) { return alone(bath, ctx); }
