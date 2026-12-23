// The stairs behind the front porch (grade D: only their doors are on a photo, the two small arched ones at the back of the
// porch's inner bays, c2017-1): one on each side, two lanes round a thin wall, 24 risers of 26 cm from the porch to the galleries;
// the east one goes on by 24 more to a hatch on the roof. Plain plaster, stone treads, a lamp at every landing: nothing invented.
import { Group, SphereGeometry } from 'three';
import { Bag, arch, box, face, mirrorX, quads } from './kit.js';
import { shared } from './context.js';
import { inside } from './inside.js';
import { STAIR, UP } from './rooms-plan.js';
import { roomLight, sheet } from './room-kit.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/stairs', name: { fa: 'پله‌های غرفه‌ها و بام', en: 'The stairs to the galleries and the roof' },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 18.2, d: 1.9, h: 12.2 },
  sources: ['src/scenes/alaeddin-hossein-shrine/PLAN.md#the-other-rooms', 'reference photo c2017-1 (its door)'],
  budget: { tris: 4000 },
};
const Q = STAIR, G0 = 0.02, uv = [[0, 0], [1, 0], [1, 1], [0, 1]];
// a flight along x from xa (at height ya) to xb (at height yb) with n risers; solid under each tread by `t`
function flight(F, B, tread, wall, xa, xb, ya, yb, z0, z1, n) {
  const dx = (xb - xa) / (n - 1), h = (yb - ya) / n; for (let i = 0; i < n - 1; i++) { const a = xa + i * dx, b = a + dx, y = ya + (i + 1) * h; F.add(tread, box(Math.min(a, b) - (dx < 0 ? 0 : 0.02), Math.max(a, b) + (dx < 0 ? 0.02 : 0), y - 0.05, y, z0, z1)); B.add(wall, box(Math.min(a, b), Math.max(a, b), y - h - 0.02, y - 0.05, z0, z1)); }
  // the sloping underside
  const o = 0.3; B.add(wall, quads([[[xa, ya - o + h, z0], [xb, yb - o, z0], [xb, yb - o, z1], [xa, ya - o + h, z1], [0, -1, 0], uv]]));
}
// (each flight is a piece of its own: the walk has a grid per floor, and flights that lie over one another go to different floors)
function half(M, I, toRoof) {   // the east stair; local frame = the scene's
  const top = toRoof ? Q.roof : UP + 3.0, F = new Bag('flight-1'), F2 = new Bag('flight-2'), F3 = new Bag('flight-3'), F4 = new Bag('flight-4'), B = new Bag('stair'), [za, zb] = Q.zm;
  const P = M.plaster, T = M.slabs, d = Q.door, inX = (x0, x1, y0, y1, z, dir) => { const g = face([[0, y0], [x1 - x0, y0], [x1 - x0, y1], [0, y1]], []); return dir > 0 ? g.translate(x0, 0, z) : g.rotateY(Math.PI).translate(x1, 0, z); };
  // outer walls: north, west, east; the south one with the doors to the porch and to the galleries
  B.add(P, inX(Q.x0, Q.x1, 0, top, Q.z0, 1)); const S = face([[0, 0], [Q.x1 - Q.x0, 0], [Q.x1 - Q.x0, top], [0, top]], [arch({ x: Q.x1 - d.x, w: d.w, y0: 0.001, spring: 2.05, apex: 2.65 }), arch({ x: Q.x1 - d.x, w: 1.1, y0: UP + 0.001, spring: UP + 2.0, apex: UP + 2.5 })]); B.add(P, S.rotateY(Math.PI).translate(Q.x1, 0, Q.z1));
  for (const [x, ry] of [[Q.x0, Math.PI / 2], [Q.x1, -Math.PI / 2]]) B.add(P, face([[0, 0], [Q.z1 - Q.z0, 0], [Q.z1 - Q.z0, top], [0, top]]).rotateY(ry).translate(x, 0, ry > 0 ? Q.z1 : Q.z0));
  // the wall between the lanes, open at both ends
  B.add(P, box(Q.a, Q.b - 0.12, 0, top - (toRoof ? 1.0 : 0), za, zb));
  // ground, the flights, the landings
  F.add(T, box(Q.x0, Q.a + 0.02, -0.06, G0, zb - 0.1, Q.z1)); F.add(T, box(Q.x0, Q.a, -0.06, G0, Q.z0, zb)); const m = G0 + (UP - G0) / 2;
  flight(F, B, T, P, Q.a, Q.b, G0, m, zb, Q.z1, 12); const land = (F, x0, x1, y) => { F.add(T, box(x0, x1, y - 0.06, y, Q.z0, Q.z1)); B.add(P, box(x0, x1, y - 0.24, y - 0.06, Q.z0, Q.z1)); };
  land(F, Q.b, Q.x1, m); flight(F2, B, T, P, Q.b, Q.a, m, UP, Q.z0, za, 12); land(F3, Q.x0, Q.a, UP);
  B.add(P, box(Q.a - 0.06, Q.a, 0, UP - 0.24, Q.z0, za));   // the space under the second flight is walled up
  if (toRoof) { const m2 = UP + (Q.roof - UP) / 2; flight(F3, B, T, P, Q.a, Q.b, UP, m2, zb, Q.z1, 12); land(F3, Q.b, Q.x1, m2); flight(F4, B, T, P, Q.b, Q.a, m2, Q.roof, Q.z0, za, 12); B.add(P, quads([[[Q.x0, top - 0.2, zb], [Q.x1, top - 0.2, zb], [Q.x1, top - 0.2, Q.z1], [Q.x0, top - 0.2, Q.z1], [0, -1, 0], uv]])); F4.add(T, box(Q.x0, Q.a, Q.roof - 0.02, Q.roof + 0.01, Q.z0, za)); }
  else B.add(P, quads([[[Q.x0, top, Q.z0], [Q.x1, top, Q.z0], [Q.x1, top, Q.z1], [Q.x0, top, Q.z1], [0, -1, 0], uv]]));
  // a handrail of iron tube on the wall side, a globe at each landing
  const lamp = (x, y) => { B.add(I.bulb, new SphereGeometry(0.09, 10, 8).translate(x, y, Q.z0 + 0.12)); B.add(I.brass, box(x - 0.04, x + 0.04, y + 0.06, y + 0.12, Q.z0, Q.z0 + 0.14)); };
  lamp(3.6, 2.35); lamp(Q.x1 - 0.45, m + 2.2); lamp(3.6, UP + 2.35); if (toRoof) lamp(Q.x1 - 0.45, UP + (Q.roof - UP) / 2 + 2.2);
  return [B, F, F2, F3, F4];
}
export function build(ctx) {
  const I = inside(ctx).M, G = new Group(), P = sheet('plaster'), S = sheet('slabs'), fl = { g: [], u: [], r: [] }, walls = new Group(); void shared; G.name = 'stairs'; walls.name = 'stair-walls';
  for (const s of [1, -1]) { const R = roomLight(ctx, { box: [s > 0 ? Q.x0 : -Q.x1, s > 0 ? Q.x1 : -Q.x0, -3, 15, Q.z0, Q.z1], amb: 0.13, win: [[s * Q.door.x, 1.2, 8.2, 0.1], [s * Q.door.x, UP + 1.2, 8.6, 0.35], ...(s > 0 ? [[6.8, 13, 6.0, 1.3]] : [])], lamp: [[s * 3.6, 2.3, 6, 0.75], [s * 8.6, 5.3, 6, 0.75], [s * 3.6, UP + 2.3, 6, 0.3], [s * 8.6, 11, 6, s > 0 ? 0.75 : 0]] });
    const [B, ...F] = half({ plaster: R.mat(P, { per: [2, 2], col: '#c9bfae' }), slabs: R.mat(S, { per: [1.6, 1.6], col: '#e6ded0' }) }, I, s > 0); for (const q of [B, ...F]) if (s < 0) for (const [m, L] of q.m) q.m.set(m, L.map((g) => mirrorX(g)));
    const f = F.filter((q) => q.m.size).map((q) => { const g = q.group(false); G.add(g); return g; }); fl.g.push(f[0], f[1]); fl.u.push(f[1], f[2]); if (s > 0) fl.r.push(f[2], f[3]); walls.add(B.group(false)); }
  G.add(walls); G.userData.floors = fl.g; G.userData.upper = fl.u; G.userData.roof = fl.r; G.userData.walls = walls; return G;
}
