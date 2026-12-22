// Inside the four royal tombs, from the report's plans and sections: the porch floor, the way in under the sham door's
// slab, the vestibule running along the facade, the burial vaults behind it with their floors a metre or more higher,
// the cists sunk in them and their lids. Darius I: three gabled vaults with three cists each, the vestibule reaching far
// to the left of the door; Xerxes I: one wide barrel vault with three cists; Artaxerxes I and Darius II: a low
// vestibule and three small barrel vaults with one cist each. The slight skew of the last two plans is left out.
import { Group, Mesh, Vector3, BufferGeometry, Float32BufferAttribute, MeshBasicMaterial } from 'three';
import { TOMBS, REG } from './site.js';
import { DOOR, ZB, COLS } from './tomb.js';
import { carving, floorsOf, unseen } from './carve.js';

export const meta = {
  id: 'naqsh-e-rostam/tomb-interior', name: { fa: 'درون آرامگاه‌ها: دهلیز و دخمه‌ها', en: 'Tomb interiors: vestibule and vaults' }, kind: 'building-part', place: 'naqsh-e-rostam', made: 'code',
  size: { w: 18.72, d: 7.8, h: 4.2 }, sources: ['NOTES.md#tomb-interiors'], budget: { tris: 16000 },
};
// ves: the vestibule [left end, right end, depth, height, rise of its ceiling]; vaults: c centre, w width, d depth, f floor
// above the vestibule's, top: the ceiling's height above f at the sides, peak at the middle; cists [x, z from the back, len, wid, deep]
const three = (d) => [0.7, 1.98, 3.26].map((z) => [0, z, 2.1, 1.05, d]);
export const PLAN = {
  darius1: { ves: [-12.9, 5.82, 2.13, 3.7, 0], gable: true, vaults: [{ c: 0, w: 2.8, d: 4.57, f: 1.05, side: 2.65, peak: 2.65 }, { c: -4.9, w: 3.0, d: 4.57, f: 1.05, side: 2.65, peak: 3.18 }, { c: -9.8, w: 3.0, d: 4.57, f: 1.05, side: 2.65, peak: 3.0 }], cists: [three(1.05), three(1.05), three(1.05)] },
  xerxes1: { ves: [-3.35, 3.35, 3.0, 2.9, 0.5], vaults: [{ c: 0, w: 6.1, d: 3.65, f: 1.25, side: 0.35, peak: 2.0 }], cists: [[[-1.95, 1.7, 1.23, 2.8, 1.49], [0, 1.7, 1.23, 2.8, 1.49], [1.95, 1.7, 1.23, 2.6, 1.39]]] },
  artaxerxes1: { ves: [-5.32, 5.33, 2.05, 2.4, 0.25], vaults: [[-3.5, 2.6], [0, 2.65], [3.5, 2.57]].map(([c, w]) => ({ c, w, d: 3.1, f: 1.24, side: 0.35, peak: 1.42 })), cists: [[[0, 1.7, 2.25, 1.24, 1.3]], [[0, 1.7, 2.25, 1.38, 1.42]], [[0, 1.7, 2.25, 1.24, 1.3]]] },
  darius2: { ves: [-5.35, 5.35, 2.1, 2.45, 0.25], vaults: [-3.5, 0, 3.5].map((c) => ({ c, w: 2.6, d: 3.1, f: 1.24, side: 0.35, peak: 1.42 })), cists: [0, 1, 2].map(() => [[0, 1.7, 2.25, 1.24, 1.3]]) },
};
const PASS = 1.1, D0 = -DOOR.ow / 2, X = [1, 0, 0], XN = [-1, 0, 0], Y = [0, 1, 0], ZN = [0, 0, -1], Z = [0, 0, 1];

export function tombInterior(id, era, mat) {
  const R = PLAN[id], K = carving(), today = era === 'today', [a, b, dep, H, rise] = R.ves, zf = ZB - PASS, zb = zf - dep, W = b - a, ANT = REG.wMid / 2 - REG.antae, dh = DOOR.open;
  // the porch's floor and the way in
  K.plane([-ANT, 0, 0.04], X, ZN, ANT * 2, 0.04 - ZB);
  K.plane([D0, 0, ZB], X, ZN, DOOR.ow, PASS); K.plane([D0, 0, zf], Z, Y, PASS, dh); K.plane([-D0, 0, ZB], ZN, Y, PASS, dh);
  const G0 = K.G.length; K.plane([D0, dh, zf], X, Z, DOOR.ow, PASS); const lintel = K.G.length - G0;
  // the vestibule: floor, front wall with the door, ends, ceiling
  K.plane([a, 0, zf], X, ZN, W, dep); K.plane([b, 0, zf], XN, Y, W, H, [[b + D0, 0, b - D0, dh]]);
  const roof = (t) => H + rise * Math.sin(Math.PI * t);
  for (const [x, s] of [[a, 1], [b, -1]]) K.surf((u, v) => { const t = s > 0 ? u : 1 - u; return [x + (id === 'darius1' && s < 0 ? Math.sin(v * 9) * 0.06 + (v > 0.55 ? 0.35 : 0) : 0), v * roof(t), zf - t * dep]; }, 8, 12);
  K.surf((u, v) => [a + u * W, roof(1 - v), zf - (1 - v) * dep], Math.round(W / 0.35), 8);
  // the wall to the vaults, and each vault
  const vs = R.vaults.slice().sort((p, q) => p.c - q.c); let x0 = a;
  const top = (v, t) => v.f + (R.gable ? v.side + (v.peak - v.side) * (1 - Math.abs(2 * t - 1)) : v.side + (v.peak - v.side) * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)));
  for (const v of vs) {
    const l = v.c - v.w / 2, r = v.c + v.w / 2, z1 = zb - v.d, cs = R.cists[R.vaults.indexOf(v)];
    if (l > x0) K.plane([x0, 0, zb], X, Y, l - x0, H);
    K.plane([l, 0, zb], X, Y, v.w, v.f);
    K.surf((u, q) => { const y = Math.min(top(v, u), H); return [l + u * v.w, y + (H - y) * q, zb]; }, 24, 3);
    if (R.gable && v.peak > v.side) K.surf((u, q) => [r - u * v.w, H + Math.max(0, top(v, 1 - u) - H) * q, zb], 12, 1);
    K.plane([l, v.f, zb], X, ZN, v.w, v.d, cs.map(([x, z, L, w]) => [v.c + x - L / 2 - l, v.d - z - w / 2, v.c + x + L / 2 - l, v.d - z + w / 2]));
    K.plane([l, v.f, zb], ZN, Y, v.d, v.side); K.plane([r, v.f, z1], Z, Y, v.d, v.side);
    K.surf((u, q) => [l + u * v.w, v.f + (top(v, u) - v.f) * q, z1], 24, 6);
    K.surf((u, q) => [r - u * v.w, top(v, 1 - u), zb - q * v.d], 24, 10);
    cs.forEach(([x, z, L, w, d], i) => {
      const cx = v.c + x, cz = z1 + z, long = L >= w, len = Math.max(L, w) + 0.2, wid = Math.min(L, w) + 0.22, n = (i + Math.round(v.c)) & 3;
      K.cist(cx - L / 2, cx + L / 2, cz - w / 2, cz + w / 2, v.f, d);
      // today some lids lie in place, some are pushed aside or broken
      if (!today || n === 0) K.lid(len, wid, [cx, v.f, cz], [0, long ? 0 : Math.PI / 2, 0], !R.gable);
      else if (n === 1) K.lid(len, wid, [cx + (long ? 0.12 : 0.5), v.f + 0.02, cz + (long ? 0.42 : 0.05)], [0, (long ? 0 : Math.PI / 2) + 0.07, 0], !R.gable);
      else if (n === 2 || n === -2) K.lid(len * 0.55, wid, [cx - (long ? len * 0.2 : 0), v.f + 0.01, cz - (long ? 0 : len * 0.2)], [0, (long ? 0 : Math.PI / 2) - 0.04, 0.0], !R.gable);
    });
    x0 = r;
  }
  if (b > x0) K.plane([x0, 0, zb], X, Y, b - x0, H);
  // the light: day at the door, seen from a vault only through its mouth; a lamp on the floor when the door is shut
  const door = [0, 1.05, ZB + 0.1], see = (x, y, z) => {
    if (z > zb - 0.02) return 1; const t = (zb - door[2]) / (z - door[2]), ux = door[0] + (x - door[0]) * t, uy = door[1] + (y - door[1]) * t; let k = 0.1;
    for (const v of R.vaults) { const e = v.w / 2 - Math.abs(ux - v.c); if (e > -0.5 && Math.abs(x - v.c) <= v.w / 2 + 0.3) k = Math.max(k, Math.min(1, (e + 0.5) / 0.9) * (0.35 + 0.65 * Math.min(1, Math.max(0, (uy - v.f + 0.9) / 0.8)))); } return k;
  };
  const lights = today ? [{ p: door, k: 4.2, dir: ZN, see }, { p: [0, 0.3, zf - dep * 0.5], k: 0.9, see: (x, y, z) => (z > zb ? 1 : 0.5) }] : [{ p: [0.5, 0.4, zf - 0.6], k: 2.4, c: [1, 0.72, 0.42], see: (x, y, z) => (z > zb ? 1 : 0.55) }];
  const G = K.G, lin = G.splice(G0, lintel), g = K.finish(lights, 0.17, today ? 0.75 : 0.1);
  K.G.length = 0; K.G.push(...lin); const m = new Mesh(g, mat), l2 = new Mesh(K.finish(lights, 0.17, 0.4), mat); l2.userData.noCollide = true;
  // where you may stand: the floors, and an unseen ramp to climb from the vestibule into the high vaults
  const grp = new Group(), P = [];
  if (R.gable) for (const v of R.vaults) P.push(v.c - 0.6, v.f, zb - 0.1, v.c - 0.6, 0, zb + 1.5, v.c + 0.6, 0, zb + 1.5, v.c - 0.6, v.f, zb - 0.1, v.c + 0.6, 0, zb + 1.5, v.c + 0.6, v.f, zb - 0.1);
  const rg = new BufferGeometry(); rg.setAttribute('position', new Float32BufferAttribute(P, 3)); const ramp = unseen(rg), floors = floorsOf(g);
  grp.add(m, l2, floors); if (P.length) grp.add(ramp);
  const T = TOMBS.find((t) => t.id === id); grp.position.set(T.x, T.y + REG.low, T.z); grp.rotation.y = T.rot; grp.name = 'interior-' + id;
  return { group: grp, walls: m, floors, ramp: P.length ? ramp : null, key: new Vector3(0, 0.1, 1).applyAxisAngle(new Vector3(0, 1, 0), T.rot) };
}
// a point of a tomb's interior frame in the world
export function inTomb(id, x, y, z) { const T = TOMBS.find((t) => t.id === id), c = Math.cos(T.rot), s = Math.sin(T.rot); return [T.x + x * c + z * s, T.y + REG.low + y, T.z - x * s + z * c]; }
export function tombBounds(id) { const R = PLAN[id], v = R.vaults[0], z1 = ZB - PASS - R.ves[2] - v.d - 0.3, a = Math.min(R.ves[0], -8.3) - 0.3, b = Math.max(R.ves[1], 8.3) + 0.3; return [[a, 0.4], [b, 0.4], [b, z1], [a, z1]].map(([x, z]) => { const p = inTomb(id, x, 0, z); return [p[0], p[2]]; }); }
export const porchPosts = (id) => COLS.map((x) => { const p = inTomb(id, x, 0, ZB + 0.15); return [p[0], p[2], 0.3]; });
export const build = (ctx = {}) => { const o = tombInterior('darius1', ctx.era || 'today', new MeshBasicMaterial({ vertexColors: true })).group; o.position.set(0, 0, 0); o.rotation.y = 0; const g = new Group(); g.add(o); return g; };
