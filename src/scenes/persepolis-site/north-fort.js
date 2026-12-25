// The north fortification. Today: the restored footings of the great bastion and of the store rooms along the wall, on the shelf over the Army Road (the satellite; the report: the bastion was dug in the 1930s, the rest only traced), and the
// keepers' hut among them. As built: the bastion and the wall whole, 9 to 12 m over the shelf (the report: 10 to 15 m over the terrace's edge), the corridors and the stair in the bastion's thickness, low stores along its foot, and the wall
// following the terrace's edge in its set-backs to the north-western corner (T for its course: mounds lay there; its thickness and height A, low).
import { BoxGeometry, Group, Mesh } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { topH } from './frame.js';
import { SB } from './tachara-geo.js';
import { cells } from './treasury-mass.js';
import { merlons } from './treasury-timber.js';
import { capLook } from './treasury-stone.js';
import { taPlain } from './tachara-ground.js';
import { NORTH } from './edge-light.js';
import { add, cut, dryEarth, floors, footings, put, ring, roof, whole } from './mudworks.js';
import { pierFace } from './pier-face.js';
import { Slots, slotLook } from './pier-slot.js';
import { BAST, EDGE, NF, STORES, TODAY, northGroup } from './north-fort-plan.js';

const STAIR = BAST.open[2], GALLERY = [88.6, STAIR[1], -3.9, STAIR[2] + 0.02];
export function northFort(era = 'today') {
  const C = era === 'complete', { site, g } = northGroup('north-fort'), fl = new SB();
  floors(fl, [...BAST.open, ...BAST.doors, ...STORES.rooms, ...STORES.doors], 0, { s: C ? 60 : 2, up: 0.05 }); put(g, NORTH, fl, C ? NORTH.ground('plaster', { foot: -50, top: 90, color: 0xcbb9a0 }) : dryEarth(NORTH, { grass: 0.5, red: 0.6 }), 'north-fort-floors', { casts: false });
  if (!C) {
    const mat = (NORTH.mud ??= capLook(NORTH.ground('mud'), NF.y, [0.88, 0.86, 0.85])); for (const [k, [a, c]] of Object.entries(TODAY)) footings(g, NORTH, mat, cells(a, c, { tol: 0.1 }), { name: 'north-fort-' + k, h: k === 'bastion' ? 1.15 : 0.95, seed: k.length, step: 0.8, rise: 0.24, half: 0.5 });
    // the keepers' hut on its paved yard among the stores: white walls, a flat white roof, a water tank
    const W = [], D = [], Y = []; Y.push(new BoxGeometry(8.6, 0.12, 9.4).translate(27.4, 0.08, 9.0)); W.push(new BoxGeometry(5.0, 2.7, 3.6).translate(29.2, 1.4, 11.4), new BoxGeometry(5.5, 0.16, 4.1).translate(29.2, 2.82, 11.4), new BoxGeometry(1.1, 1.0, 1.1).translate(30.6, 3.4, 11.9)); D.push(new BoxGeometry(0.9, 2.0, 0.06).translate(28.2, 1.1, 9.6), new BoxGeometry(1.1, 0.8, 0.06).translate(30.2, 1.6, 9.6)); D.push(new BoxGeometry(0.06, 1.0, 9.4).translate(23.2, 0.6, 9.0));
    for (const [L, c, n, s] of [[Y, 0xb9b2a4, 'yard', 0.9], [W, 0xe6e2d8, 'hut', 0.8], [D, 0x85877e, 'doors', 0.7]]) { const m = new Mesh(mergeGeometries(L), NORTH.lit(taPlain(c, s))); m.name = 'north-fort-' + n; NORTH.casts(m); NORTH.hook(m); g.add(m); } return site;
  }
  const w = new SB(), B = { wood: new SB(), earth: w }, foot = -0.5, H = (r, y) => add(r, foot, y), O = (r, y) => cut(r, 0, y);
  whole(w, cells([H(BAST.solid[0], NF.tower), H([76.0, 112.4, 0, 9.6], NF.tower), H([90.8, 97.2, 8.2, 25.0], 7.5), H([97.2, 103.4, 8.2, 13.0], 7.5), H([-7.6, 84.6, 0, 4.4], NF.wall)], [...BAST.open.map((r) => (r === STAIR ? cut(r, 0, 6.2) : O(r, 3.4))), cut(GALLERY, 3.42, 6.2), ...BAST.doors.map((r) => O(r, NF.door)), ...BAST.nooks.map((r) => O(r, 2.0)),
    ...[87.5, 93, 98.6, 104.2, 109.6].map((u) => cut([u - 0.11, u + 0.11, -13.7, -12.8], 8.6, 10.2)), ...[-10, -5].flatMap((v) => [[84.5, 85.4], [111.8, 112.7]].map(([a, b]) => cut([a, b, v - 0.11, v + 0.11], 8.6, 10.2))), ...Array.from({ length: 19 }, (_, i) => cut([-4 + i * 4.6 - 0.11, -4 + i * 4.6 + 0.11, -0.1, 0.8], 6.2, 7.6))], { tol: 0.04 }), 0);
  for (const r of BAST.open) if (r !== STAIR) roof(B, r, 2.7, 3.38); roof(B, [GALLERY[0], STAIR[1], GALLERY[2], STAIR[3]], 5.5, 6.18); ring(w, [84.6, 112.6, -13.6, 9.6], NF.tower, { p: 1.4, h: 1.1 }, 'nwe'); ring(w, [76, 112.4, -13.6, 9.6], NF.tower, { p: 1.4, h: 1.1 }, 's'); ring(w, [-7.6, 84.6, 0, 4.4], NF.wall, { p: 1.4, h: 1.1 }, 'ns');
  const sb = new SB(); sb.grid((s, t) => [GALLERY[0] + (GALLERY[1] - GALLERY[0]) * s, 3.44, GALLERY[2] + (GALLERY[3] - GALLERY[2]) * t], 6, 2, [0, 1, 0], 0.5, 0);
  for (let i = 0; i < 18; i++) sb.box(i === 17 ? 93.4 : 101.9 - i * 0.5, 102.4 - i * 0.5, 0, 0.18 * (i + 1), -0.9, 0.9, { skip: '-y' });   // the stair in its thickness, from the door at its eastern end up over the corridors' roofs to a gallery (A: the report has the stair, not what it led to)
  // the stores: low, against the wall
  whole(w, cells([...STORES.solid.map((r) => H([r[0], r[1], Math.max(r[2], 4.3), r[3]], NF.low)), ...STORES.low.map((r) => H(r, 3.6))], [...STORES.rooms.map((r) => cut([r[0], r[1], Math.max(4.4, r[2]), r[3]], 0, NF.low)), ...STORES.doors.map((r) => O(r, NF.door))], { tol: 0.04 }), 0);
  for (const r of STORES.rooms) if (r[3] > 4.6) roof(B, [r[0], r[1], Math.max(4.4, r[2]), r[3]], NF.low - 0.75, NF.low); for (const r of STORES.solid) ring(w, [r[0], r[1], 4.4, r[3]], NF.low, { h: 0.55, p: 0.85 }, 'swe');
  const pl = NORTH.ground('plaster', { foot: NF.y, top: 18 }); put(g, NORTH, w, pl, 'north-fort-whole'); put(g, NORTH, sb, pl, 'north-fort-stair'); put(g, NORTH, B.wood, NORTH.ground('beam', { color: 0xd8cfc6 }), 'north-fort-ceilings');
  // the wall over the rest of the edge, to the north-western corner, each stretch level, 5 m thick
  const e = new SB(), dark = new Slots(); for (const [[x0, z0], [x1, z1]] of EDGE) { const L = Math.hypot(x1 - x0, z1 - z0), cx = (x1 - x0) / L, cz = (z1 - z0) / L, n = Math.max(1, Math.round(L / 24)), M = (s, y, d) => [x0 + cx * s - cz * d, y, z0 + cz * s + cx * d];
    for (let i = 0; i < n; i++) { const a = L * i / n - (i ? 0.02 : 0), b = L * (i + 1) / n, p = M((a + b) / 2, 0, 2.5), y = Math.round((topH(p[0], p[2]) + 8.5) * 2) / 2; { const A = M(a, 0, 0.05), Z = M(b, 0, 0.05); e.at((q, h, k) => [q, h, k]); pierFace(e, dark, [A[0], A[2]], [Z[0], Z[2]], [cz, -cx], { yb: -1.5, yt: y, y: topH(p[0], p[2]) + 0.1, loop: 3.6 }); } e.at(M); e.box(a, b, -1.5, y, 0.05, 5, { skip: '-y -d' }); for (const [d, s] of [[0.05, 1], [5, -1]]) { const A = M(a, 0, d), Z = M(b, 0, d); e.at((q, h, k) => [q, h, k]); merlons(e, A[0], A[2], Z[0], Z[2], y, [-cz * s, cx * s], { p: 1.4, h: 1.1, cope: 0.2, th: 0.5 }); e.at(M); } } }
  e.at((s, y, d) => [s, y, d]); const q = new Group(); put(site, NORTH, e, pl, 'north-edge-wall'); put(site, NORTH, dark, slotLook(NORTH.ground('plaster', { foot: NF.y, top: 18 })), 'north-edge-slots', { casts: false, noCollide: true }); void q; site.userData.tris = w.tris + e.tris; return site;
}
export const meta = {
  id: 'persepolis-site/north-fort', name: { fa: 'استحکامات شمالی', en: 'The north fortification' }, kind: 'building', place: 'persepolis-site', made: 'code',
  size: { w: 124, d: 40, h: 14 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-10-the-rest-of-the-terrace'], budget: { tris: 90000 },
};
export function build(ctx = {}) { return northFort(ctx.era); }
