// Inside Ka'ba-ye Zartosht: the one chamber high in the tower, 3.72 x 3.74 m and 5.54 m high, bare walls of large
// blocks blackened by smoke, two great roof slabs for a ceiling, entered only by the door over the stair.
import { Group, Mesh, MeshBasicMaterial, Vector3 } from 'three';
import { KABA } from './site.js';
import { DOORW, DOORH, DOORV } from './kaba.js';
import { carving, floorsOf } from './carve.js';

export const meta = {
  id: 'naqsh-e-rostam/kaba-chamber', name: { fa: 'اتاق درون کعبهٔ زرتشت', en: "Chamber of Ka'ba-ye Zartosht" }, kind: 'building-part', place: 'naqsh-e-rostam', made: 'code',
  size: { w: 3.72, d: 3.74, h: 5.54 }, sources: ['NOTES.md#tomb-interiors'], budget: { tris: 6000 },
};
// local frame: the tower turned round, so the door is at +z as in carve.js; y = 0 at the sill
export function kabaChamber(era, mat, y0) {
  const K = carving(), W = 3.72, D = 3.74, H = 5.54, o = KABA.side / 2, zf = W / 2 + 0.01, w = DOORW / 2, X = [1, 0, 0], XN = [-1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], ZN = [0, 0, -1];
  K.plane([-w, 0, o], X, ZN, DOORW, o - zf); K.plane([-w, 0, zf], Z, Y, o - zf, DOORH); K.plane([w, 0, o], ZN, Y, o - zf, DOORH);
  const n0 = K.G.length; K.plane([-w, DOORH, zf], X, Z, DOORW, o - zf); const lin = K.G.splice(n0, 1);
  K.plane([-W / 2, 0, zf], X, ZN, W, D);
  // walls course by course, each stone set a hair in or out so the joints show
  const course = (org, eu, en, len, holes) => { let y = 0, k = 0; while (y < H - 0.01) { const h = Math.min(0.55, H - y), off = ((k * 37) % 7 - 3) * 0.004, L = 1.4 + (k % 3) * 0.35; for (let u = -(k % 2) * 0.7; u < len; u += L) { const a = Math.max(0, u), b = Math.min(len, u + L); if (b - a < 0.02) continue; const e = off + (((k * 13 + Math.round(u * 7)) % 5) - 2) * 0.004; K.plane([org[0] + eu[0] * (a + 0.006) + en[0] * e, y + 0.006, org[2] + eu[2] * (a + 0.006) + en[2] * e], eu, Y, b - a - 0.012, h - 0.012, (holes || []).map((q) => [q[0] - a, q[1] - y, q[2] - a, q[3] - y])); } y += h; k++; } };
  course([-W / 2, 0, zf - D], X, Z, W); course([W / 2, 0, zf], XN, ZN, W, [[W / 2 - w, 0, W / 2 + w, DOORH]]); course([-W / 2, 0, zf], ZN, X, D); course([W / 2, 0, zf - D], Z, XN, D);
  K.plane([-W / 2, H, zf - D], X, Z, W, D / 2 - 0.008); K.plane([-W / 2, H, zf - D / 2 + 0.008], X, Z, W, D / 2 - 0.008);
  const n1 = K.G.length; for (const [a, b, c] of [[[-W / 2 - 0.02, 0, zf - D - 0.02], X, W + 0.04], [[W / 2 + 0.02, 0, zf - D - 0.02], Z, D + 0.04], [[-W / 2 - 0.02, 0, zf + 0.02], ZN, D + 0.04]]) K.plane(a, b, Y, c, H);   // the dark behind the joints
  K.plane([W / 2 + 0.02, 0, zf + 0.03], XN, Y, W + 0.04, H, [[W / 2 + 0.02 - w, 0, W / 2 + 0.02 + w, DOORH]]);
  const dark = K.G.splice(n1);
  const today = era === 'today', L = today ? [{ p: [0, 1, o], k: 1.3, dir: ZN, see: (x, y, z) => 1 - 0.75 * Math.min(1, Math.max(0, (o - z) / 3)) }, { p: [0, 0.4, zf - 1], k: 0.3 }] : [{ p: [0.6, 0.5, 0], k: 2.6, c: [1, 0.72, 0.42] }];
  const m = new Mesh(K.finish(L, 0.16, today ? 1 : 0.2), mat); K.G.length = 0; K.G.push(...lin); const l2 = new Mesh(K.finish(L, 0.16, 0.5), mat); l2.userData.noCollide = true;
  K.G.length = 0; K.G.push(...dark); const l3 = new Mesh(K.finish([], 0.05, 1), mat); l3.userData.noCollide = true;
  const g = new Group(); const floors = floorsOf(m.geometry); g.add(m, l2, l3, floors); g.position.set(KABA.x, y0 + KABA.base + DOORV, KABA.z); g.rotation.y = Math.PI; g.name = 'interior-kaba';
  return { group: g, walls: m, floors, key: new Vector3(0, 0.1, -1) };
}
export const chamberBounds = () => { const { x, z } = KABA; return [[x - 2.3, z - 4.2], [x + 2.3, z - 4.2], [x + 2.3, z + 2.3], [x - 2.3, z + 2.3]]; };
export const build = (ctx = {}) => { const o = kabaChamber(ctx.era || 'today', new MeshBasicMaterial({ vertexColors: true }), 0).group; o.position.set(0, 0, 0); const g = new Group(); g.add(o); return g; };
