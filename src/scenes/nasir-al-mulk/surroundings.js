// Round the Nasir al-Mulk Mosque: its own plain brick back to the alley beside the portal, the roofs there; the alleys and
// the houses of the old Gowd-e Arabān quarter as OpenStreetMap maps them (./houses.js), among them, to the
// east, the outline of the shrine beside the mosque (Emamzadeh Zanjiri; only its outline and a plain dome, it is not part of the mosque).
import { Group, Mesh, Shape, ShapeGeometry, ExtrudeGeometry, Path } from 'three';
import { box, Parts } from './arch.js';
import * as brick from './mat/brick.js';
import { woodDoorMat } from './door.js';
import * as roof from './mat/roof.js';
import { WELL } from './well-chamber.js';
import * as houses from './houses.js';
import * as quarterFar from './quarter-far.js';
import * as alley from './mat/alley.js';
import { ST } from './stair.js';   // (its well is left open in the flat roof)
import { HALL, SITE } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/surroundings', name: { fa: 'پیرامون: کوچه و خانه‌های محله', en: 'Surroundings: alleys and quarter' }, kind: 'building',
  place: 'nasir-al-mulk', made: 'code', size: { w: 160, d: 160, h: 9 }, sources: ['NOTES.md#site', 'SOURCES.md o01 p02'], budget: { tris: 6000 },
};
const prism = (pts, y0, y1) => { const s = new Shape(); pts.forEach(([x, z], i) => (i ? s.lineTo(x, z) : s.moveTo(x, z))); s.closePath(); return new ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false }).rotateX(Math.PI / 2).translate(0, y1, 0); };
export function build(ctx = {}) {
  const g = new Group(), mB = brick.build(), mR = roof.build(), y0 = SITE.CY.y, E = SITE.ENTRY, C = SITE.CY, H = SITE.RANGE_H;
  g.name = 'surroundings';
  const ground = alley.build();
  // ---- the mosque's own back to the alley: the wall on both sides of the portal, the flat roof behind it
  const P = new Parts(), d = [-0.541, -0.841], ap = E.R * Math.cos(Math.PI / 6), k = 1.77;
  const pc = [E.hashti[0] - Math.cos(Math.PI / 6) * ap + E.n[0] * k, E.hashti[1] + 0.5 * ap + E.n[1] * k], e = (s) => [pc[0] + d[0] * s, pc[1] + d[1] * s];
  const wall = ([ax, az], [bx, bz], h, t = 0.5) => { const l = Math.hypot(bx - ax, bz - az); return box(l, h - y0, t, 0, y0, -t / 2).rotateY(-Math.atan2(bz - az, bx - ax)).translate((ax + bx) / 2, 0, (az + bz) / 2); };
  const A = [-HALL.END_X - 0.3, HALL.WALL_Y + HALL.T_BACK], B = e(-5.9), D = [-26.2, C.z1];
  P.add(mB, wall(B, A, H + 0.35), wall(e(-3.5), B, H + 0.35), wall(D, e(3.5), H + 0.35));
  P.add(mR, prism([A, B, e(-3.3), [e(-3.3)[0] + 0.9, e(-3.3)[1] - 0.6], [e(3.3)[0] + 0.9, e(3.3)[1] - 0.6], e(3.4), D, [ST.x0 - 0.3, C.z1], [ST.x0 - 0.3, ST.z1 + 0.3], [ST.x1 + 0.35, ST.z1 + 0.3], [ST.x1 + 0.35, C.z1], [-HALL.END_X - 0.3, C.z1]], H - 0.02, H + 0.08));
  const along = (a, b, w, h, t, s, y, o) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return box(w, h, t, s * l, y, o).rotateY(-Math.atan2(b[1] - a[1], b[0] - a[0])).translate(a[0], 0, a[1]); };
  const wallsOut = [[B, A], [e(-3.5), B], [D, e(3.5)]], sideOf = (a, b) => ((b[0] - a[0]) * (0 - a[1]) - (b[1] - a[1]) * (-17 - a[0]) > 0 ? -1 : 1);   // (the side away from the court)
  for (const [a, b] of wallsOut) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), s = sideOf(a, b); P.add(mB, along(a, b, l + 0.1, 0.1, 0.72, 0.5, H + 0.35, -0.25), along(a, b, l, 0.6, 0.1, 0.5, y0, s > 0 ? 0.03 : -0.53)); for (const q of [0.3, 0.75]) if (l > 4) P.add(woodDoorMat(), along(a, b, 0.12, 0.1, 0.7, q, H + 0.05, s > 0 ? 0.2 : -0.7)); }
  const own = P.build('mosque-back');
  // ---- the land, with holes under the court (the pool's mirror looks up from under it) and none under the rooms
  const sh = new Shape().moveTo(-100, -95).lineTo(95, -95).lineTo(95, 70).lineTo(-100, 70).closePath();
  sh.holes.push(new Path().moveTo(C.x0, C.z0).lineTo(C.x0, C.z1).lineTo(C.x1, C.z1).lineTo(C.x1, C.z0).closePath());
  { const w = WELL, x = (u) => C.x1 - u, z = (v) => C.z0 - v; sh.holes.push(new Path().moveTo(x(w.u0), z(w.v0)).lineTo(x(w.u0), z(w.v1)).lineTo(x(w.u1), z(w.v1)).lineTo(x(w.u1), z(w.v0)).closePath()); }   // (the well)
  const lg = new ShapeGeometry(sh).rotateX(Math.PI / 2), ix = lg.getIndex().array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } lg.computeVertexNormals(); lg.translate(0, y0 - 0.005, 0);
  const land = new Mesh(lg, ground); land.receiveShadow = true; land.name = 'land';
  g.add(own, land, houses.build(), quarterFar.build(ctx)); g.userData = { ground: [land], portal: pc }; return g;
}
