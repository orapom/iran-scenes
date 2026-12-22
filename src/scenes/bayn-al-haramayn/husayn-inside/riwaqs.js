// The four riwaqs and the hall north of the chamber: dressed walls with their openings, bookcases let into the onyx, corner shafts, the two door passages
// under low mirror ceilings (hi12, hi13, hi20-hi23). South and west from the photos; east, north and the hall plain in the same materials (assumed).
import { BoxGeometry, CylinderGeometry, Group, InstancedMesh, Mesh, Object3D } from 'three';
import { turned } from './column.js';
import { flat, gap, strip, wall } from './faces.js';
import { box } from '../front-geo.js';
import { archP, fit, join, plate, rectP, ribbon } from './geo.js';
import { DOOR, GAPS, IN, ROOMS, WEST, Y } from './rooms.js';
import { make } from './tomb-sheets.js';

export const meta = { id: 'bayn-al-haramayn/inside-riwaqs', name: { fa: 'رواق‌های حرم امام حسین', en: 'Riwaqs of the Husayn shrine' }, kind: 'building-part', place: 'bayn-al-haramayn', made: 'code', size: { w: 35, d: 40, h: 4.9 }, sources: ['refs hi10, hi12, hi13, hi20, hi22, hi23', 'NOTES.md'], budget: { tris: 20000 } };

export function* steps(ctx) {
  const M = yield* make(ctx), g = new Group(), parts = new Map(), put = (q, m) => { if (!parts.has(m)) parts.set(m, []); parts.get(m).push(q); }, R = ROOMS, sol = []; g.name = 'sanct-riwaqs';
  const D = DOOR, dl = D.u - D.half, dr = D.u + D.half;
  // outer walls, seen from inside: south with the main door's passage, east, north, west with the gold door and its verse
  wall(put, M, [IN.u0, IN.v1], [IN.u1, IN.v1], [[dl - IN.u0, dr - IN.u0]]); wall(put, M, [IN.u1, IN.v1], [IN.u1, IN.v0]); wall(put, M, [IN.u1, IN.v0], [IN.u0, IN.v0]);
  const wd = WEST.v - IN.v0; wall(put, M, [IN.u0, IN.v0], [IN.u0, IN.v1], [[wd - WEST.half, wd + WEST.half]], { verse: [M.fath, wd - 7, wd + 7] }); yield;
  // inner walls: towards the west riwaq (with 36:12 over the opening to the chamber), towards the east, towards the north
  const cut = (g0, v0, s) => GAPS.filter((q) => q[0] === g0).map((q) => (s > 0 ? [q[2] - v0, q[3] - v0] : [v0 - q[3], v0 - q[2]])), nv = -23.3; wall(put, M, [-11.1, 6.8], [-11.1, nv], cut(-11.1, 6.8, -1), { verse: [M.yasin, 6.8 - 6, 6.8 + 6] }); wall(put, M, [13.3, nv], [13.3, 6.8], cut(11.7, nv, 1)); wall(put, M, [-11.1, nv], [13.3, nv], [[-1.6 + 11.1, 3.8 + 11.1]]);
  // the same walls from the chamber's and the hall's side
  const C = R.chamber, L = R.hall; for (const [v0, v1] of [[C.v0 - 0.8, C.v1], [L.v0, L.v1 + 0.8]]) { wall(put, M, [C.u0, v0], [C.u0, v1], cut(-11.1, v0, 1).filter(([a, b]) => a > 0 && b < v1 - v0)); wall(put, M, [C.u1, v1], [C.u1, v0], cut(11.7, v1, -1).filter(([a, b]) => a > 0 && b < v1 - v0)); }
  wall(put, M, [L.u1, L.v0], [L.u0, L.v0], [[L.u1 - 3.8, L.u1 + 1.6]]); for (const q of GAPS) gap(put, M, q, q[1] - q[0] < 3); yield;
  // the ends of the inner walls on the south riwaq
  wall(put, M, [-11.1, 6.8].map((x, i) => (i ? 6.8 : -11.1)), [-9.35, 6.8].map((x, i) => (i ? 6.8 : -9.35))); wall(put, M, [11.7, 6.8], [13.3, 6.8]); for (const s of parts.values()) void s;
  // the main door's passage: onyx, the band, bookcases, a flat mirror ceiling with a blue flower (hi23); the door stands in gold-iwan.js
  const a = [dl, D.leaf], b = [dl, IN.v1], c = [dr, IN.v1], d = [dr, D.leaf]; wall(put, M, b, a); wall(put, M, d, c); put(flat([a, b, c, d], Y.b1 + 0.02, false), M.mirrorBlue); put(flat([a, b, c, d], 0.006, true), M.on1); put(strip([dr, D.leaf - 0.02], [dl, D.leaf - 0.02], 4.14, Y.b1), M.on2); put(flat([[dl, IN.v1 - 0.01], [dr, IN.v1 - 0.01], [dr, IN.v1 + 0.02], [dl, IN.v1 + 0.02]], Y.open, false), M.on2);
  // the west door's passage, its two gold leaves closed at the end (they stand open on hi12; the court side is block.js)
  { const p = WEST.v - WEST.half, q = WEST.v + WEST.half, e = WEST.end, u = IN.u0; wall(put, M, [e, q], [u, q]); wall(put, M, [u, p], [e, p]); put(flat([[e, p], [u, p], [u, q], [e, q]], Y.b1 + 0.02, false), M.mirrorBlue); put(flat([[e, p], [u, p], [u, q], [e, q]], 0.006, true), M.on1); put(strip([e, p], [e, q], 3.3, Y.b1), M.on2); for (const k of [-1, 0]) put(fit(plate(rectP(0, 1.7, 0, 3.3)), 0, 0, 1.7, 3.3).rotateY(Math.PI / 2).translate(e + 0.03, 0, q - (k + 1) * 1.7), M.goldDoor); }
  // closed doors: the block's east and north ones, and carved silver ones in the riwaqs' outer walls; the one at the south-west leads to al-Madhbah
  const door = (u, v, ry, m, w = 2.0, h = 2.6) => { for (const k of [-1, 0]) put(fit(plate(rectP(0, w / 2, 0.02, h)), 0, 0, w / 2, h).translate(k * w / 2, 0, 0.06).rotateY(ry).translate(u, 0, v), m); put(join([box(0.12, h, 0.16, -w / 2 - 0.06, h / 2, 0.06), box(0.12, h, 0.16, w / 2 + 0.06, h / 2, 0.06), box(w + 0.24, 0.14, 0.18, 0, h + 0.06, 0.06)]).rotateY(ry).translate(u, 0, v), m === M.goldDoor ? M.goldy : M.plain); };
  door(IN.u1, 9.3, -Math.PI / 2, M.goldDoor); door(IN.u1, -0.2, -Math.PI / 2, M.goldDoor, 2.4, 2.9); door(-1.25, IN.v0, 0, M.goldDoor, 2.4, 2.9); door(IN.u0, 9.3, Math.PI / 2, M.silver, 1.5, 2.3); door(IN.u0, -8.6, Math.PI / 2, M.silver, 1.5, 2.3); door(IN.u0, -16, Math.PI / 2, M.silver, 1.5, 2.3);
  // bookcases
  const shelf = (u, v, ry, w = 1.35) => { put(fit(plate(rectP(-w / 2, w / 2, 0.75, 2.15)), -w / 2, 0.75, w, 1.4).translate(0, 0, 0.02).rotateY(ry).translate(u, 0, v), M.books); put(ribbon([[-w / 2, 0.75], [-w / 2, 2.15], [w / 2, 2.15], [w / 2, 0.75], [-w / 2, 0.75]], 0.07, 0, 0.05).rotateY(ry).translate(u, 0, v), M.pale); };
  for (const [u, v, r] of [[-6.5, IN.v1, 2], [3.5, IN.v1, 2], [8.5, IN.v1, 2], [-12.6, IN.v1, 2], [14, IN.v1, 2], [IN.u0, 4.6, 1], [IN.u0, -5, 1], [IN.u0, -12.4, 1], [IN.u0, -20, 1], [-11.1, -6.4, 3], [-11.1, 5, 3], [-11.1, -20.4, 3], [IN.u1, -8, 3], [IN.u1, -18, 3], [13.3, -6.4, 1], [13.3, 5, 1], [C.u0, -4.7, 1], [C.u0, 4.6, 1], [C.u1, 4.2, 3], [C.u1, -4.6, 3], [6, IN.v0, 0], [-8, IN.v0, 0], [L.u0, -10.6, 1], [L.u1, -10.6, 3], [dl, 13.1, 1]]) shelf(u, v, r * Math.PI / 2, u === dl ? 0.9 : 1.35); yield;
  for (const [m, l] of parts) { const e = new Mesh(join(l), m); g.add(e); }
  // twisted-looking shafts with a vase foot at the corners of the openings (hi13)
  const o = new Object3D(), corners = [...GAPS.flatMap(([u0, u1, v0, v1]) => [[u0, v0], [u1, v0], [u0, v1], [u1, v1]]), [dl, IN.v1], [dr, IN.v1], [IN.u0, WEST.v - WEST.half], [IN.u0, WEST.v + WEST.half], [-9.35, 6.8], [11.7, 6.8]], im = new InstancedMesh(turned([[0.2, 0.09, 0], [0.3, 0.05, 0], [0.42, 0.1, 0], [0.55, 0.07, 0], [0.6, 0.07, 0.25], [2.1, 0.07, 0.25], [2.14, 0.09, 0], [2.3, 0.1, 0.1], [2.4, 0.06, 0]], 32), M.white, corners.length); corners.forEach(([u, v], i) => { o.position.set(u, 0, v); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); g.add(im);
  // for walking
  const S = (u0, u1, v0, v1) => sol.push(new BoxGeometry(u1 - u0, 2.6, v1 - v0).translate((u0 + u1) / 2, 1.3, (v0 + v1) / 2)); for (const [u0, u1] of [[-11.1, -9.35], [11.7, 13.3]]) for (const [a0, b0] of [[-23.3, -17.4], [-12.8, -2.9], [2.9, 6.8]]) S(u0, u1, a0, b0); S(-9.35, -1.6, -23.3, -21.7); S(3.8, 11.7, -23.3, -21.7); S(IN.u0 - 0.4, IN.u0, IN.v0, WEST.v - WEST.half); S(IN.u0 - 0.4, IN.u0, WEST.v + WEST.half, IN.v1); S(IN.u1, IN.u1 + 0.4, IN.v0, IN.v1); S(IN.u0, IN.u1, IN.v0 - 0.4, IN.v0); S(IN.u0, dl, IN.v1, IN.v1 + 0.4); S(dr, IN.u1, IN.v1, IN.v1 + 0.4); S(dl - 0.4, dl, IN.v1, D.leaf); S(dr, dr + 0.4, IN.v1, D.leaf);
  void CylinderGeometry; void archP; g.traverse((q) => { q.userData.noCollide = true; }); g.userData.solids = [new Mesh(join(sol), M.on1)]; return g;
}
export function build(ctx) { let r; const s = steps(ctx); do r = s.next(); while (!r.done); return r.value; }
