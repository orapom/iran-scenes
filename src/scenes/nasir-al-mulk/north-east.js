// The north-east corner of the Nasir al-Mulk Mosque behind the portico and the east hall (plan p02): a long skewed room with a passage
// that leads from the east prayer hall's end, a small lobby beside the courtyard's north-east room, and the stair from the lobby to
// the upper rooms: seven steps, a corner landing, fifteen more along the back of the room. Walls and floors from the plan; heights,
// the flat ceilings on poplar beams, the steps and the plaster are assumed (no photo found). In the north front's frame (u from its
// east corner, v into the building).
import { Group, Shape, ExtrudeGeometry, CylinderGeometry } from 'three';
import { box, doorWall, Parts, frameMatrix } from './arch.js';
import * as brick from './mat/brick.js';
import * as brickIn from './mat/brick-in.js';
import * as plaster from './mat/plaster.js';
import * as stone from './mat/stone.js';
import * as paving from './mat/paving.js';
import * as roof from './mat/roof.js';
import { woodDoorMat } from './door.js';
import * as things from './room-things.js';
import * as yard from './north-yard.js';
import { SITE } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/north-east', name: { fa: 'اتاق و پلکان شمال‌شرقی', en: 'North-east room and stair' }, kind: 'building', place: 'nasir-al-mulk', made: 'code',
  size: { w: 9, d: 8.5, h: 6 }, sources: ['SOURCES.md p02', 'NOTES.md#north-east'], budget: { tris: 2600 },
};
// the stair: the first flight along v at u0..u1, the landing v1..v2, the second along u from u1 to u2 (the upper floor)
export const NS = { u0: -1.75, u1: -0.65, va: 2.75, v1: 4.3, v2: 5.4, u2: 2.7, d1: 1.72, d2: 2.66 };
// the room and its passage, corner by corner (u, v), read from the plan: from the hall's door round by the courtyard side
const ROOM = [[-8.7, 0.3], [-7.5, 0.3], [-6.35, 1.6], [-3.5, 0.95], [-3.1, 2.75], [-2.1, 5.55], [-5.3, 6.75], [-5.75, 8.0], [-6.6, 8.2]];
const slab = (pts, y0, y1) => { const s = new Shape(); pts.forEach(([a, b], i) => (i ? s.lineTo(a, b) : s.moveTo(a, b))); s.closePath(); return new ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false }).rotateX(Math.PI / 2).translate(0, y1, 0); };

export function build() {
  const C = SITE.CY, N = SITE.NI, g = new Group(), P = new Parts(), M = frameMatrix(C.x0, C.z0, [-1, 0]), F = SITE.CY.y + 0.02, H = 3.6, top = SITE.RANGE_H - 0.6, S = NS;
  const mI = brickIn.build(), mG = plaster.build(), mS = stone.build(), mD = woodDoorMat(), mB = brick.build();
  // ---- the room: its walls (the lobby's opening between the fourth and fifth corners, a shut door at the passage's far end)
  const inner = ROOM.length; let area = 0; ROOM.forEach(([a, b], i) => { const [c, d] = ROOM[(i + 1) % inner]; area += a * d - c * b; });
  const line = (p, q, o = {}) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), out = area > 0 ? 1 : -1, nx = out * (q[1] - p[1]) / L, nz = -out * (q[0] - p[0]) / L, r = -Math.atan2(q[1] - p[1], q[0] - p[0]), t = o.t ?? 0.3;
    // (local z of the turned box is (-sin, cos) of the wall's direction: which side is out?)
    const side = (-(q[1] - p[1]) / L) * nx + ((q[0] - p[0]) / L) * nz > 0 ? 1 : -1, at = (x) => x.rotateY(r).translate(p[0], 0, p[1]);
    if (o.door) { const a = { u: o.door.s, w: o.door.w, spring: F + 2.0, crown: F + 2.4 }; P.add(mG, ...doorWall(-0.02, L + 0.02, F, H, t, a).map((x) => at(x.translate(0, 0, side > 0 ? 0 : -t)))); }
    else { P.add(mG, at(box(L + 0.04, H - F - 0.9, t, L / 2, F + 0.9, side * t / 2))); P.add(mI, at(box(L + 0.04, 0.9, t, L / 2, F, side * (t / 2 - 0.03)))); }
    if (o.outer !== false && o.door) P.add(mB, ...doorWall(-0.15, L + 0.15, F, top + 0.25, 0.1, { u: o.door.s, w: o.door.w, spring: F + 2.0, crown: F + 2.4 }).map((x) => at(x.translate(0, 0, side * (t + 0.05) - 0.05))));
    else if (o.outer !== false) P.add(mB, at(box(L + 0.3, top + 0.25 - F, 0.1, L / 2, F, side * (t + 0.05)))); };
  line(ROOM[0], ROOM[1], { door: { s: 0.6, w: 0.96 }, t: 0.12, outer: false }); line(ROOM[1], ROOM[2], { outer: false }); line(ROOM[2], ROOM[3], { outer: false });
  line(ROOM[3], ROOM[4], { door: { s: 1.05, w: 1.1 }, outer: false }); line(ROOM[4], ROOM[5], { outer: false }); line(ROOM[5], ROOM[6]); line(ROOM[6], ROOM[7]); line(ROOM[7], ROOM[8]); line(ROOM[8], ROOM[0], { door: { s: 0.95, w: 0.9 } });   // (the last: to the yard, ./north-yard.js)
  { const [a, b] = [ROOM[7], ROOM[8]]; P.add(mD, box(0.72, 2.1, 0.08, 0, F, 0).rotateY(-Math.atan2(b[1] - a[1], b[0] - a[0])).translate((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2 - 0.05)); }   // to the shrine's court, shut
  { const yd = yard.build(); g.add(yd); const th = things.build({}, { at: [['chest', C.x0 - 4.1, F, C.z0 - 2.72, Math.PI - 0.3], ['rugs', C.x0 - 6.0, F, C.z0 - 3.9, 2.0], ['lamp', C.x0 - 3.6, H, C.z0 - 5.0]] }); th.name = 'north-east-things'; g.add(th); }
  // floor, ceiling on round poplar beams, two shelf niches' worth of plain brick bench along the long wall
  const fl = new Parts(); fl.add(paving.build(), slab(ROOM, F - 0.12, F), box(3.2, 0.12, 1.45, -1.55, F - 0.12, 2.03), box(1.3, 0.12, 1.4, -7.1, F - 0.125, 7.2));
  P.add(mG, slab(ROOM, H, H + 0.1), box(3.3, 0.1, 1.6, -1.6, H, 2.03)); for (let v = 1.4; v < 6.6; v += 0.55) { const a = -8.3 + v * 0.29 + 0.3, b = v < 2.75 ? -3.35 : v < 5.5 ? -3.1 + (v - 2.75) * 0.34 : -2.3 - (v - 5.55) * 2.7; if (b - a > 0.5) P.add(mD, new CylinderGeometry(0.07, 0.075, b - a, 8).rotateZ(Math.PI / 2).translate((a + b) / 2, H - 0.05, v)); }
  // ---- the lobby: u from -3.1 to 0, v from 1.35 to 2.75, a door to the courtyard's room at u = 0
  P.add(mG, box(3.0, H - F, 0.2, -1.55, F, 1.25), box(-3.1 + 3.35, H - F, 0.15, -3.0, F, 2.82), box(-S.u1 + 0.02, H - F, 0.15, S.u1 / 2, F, S.va + 0.075), box(S.u0 + 3.0, H - F, 0.15, (S.u0 - 3.0) / 2, F, S.va + 0.075));
  P.add(mI, box(2.98, 0.9, 0.03, -1.55, F, 1.36));
  // ---- the stair
  const n = 24, r = (N.up - F) / n, T = new Parts(), step = (u0, u1, v0, v1, y) => { T.add(mS, box(u1 - u0 + 0.02, 0.05, v1 - v0 + 0.02, (u0 + u1) / 2, y - 0.05, (v0 + v1) / 2)); P.add(mI, box(u1 - u0, 0.6, v1 - v0, (u0 + u1) / 2, y - 0.65, (v0 + v1) / 2)); };
  for (let i = 1; i <= 7; i++) step(S.u0, S.u1, S.va + (i - 1) * (S.v1 - S.va) / 7, S.va + i * (S.v1 - S.va) / 7, F + i * r);
  step(S.u0, S.u1, S.v1, S.v2, F + 8 * r); for (let i = 1; i <= 15; i++) step(S.u1 + (i - 1) * (S.u2 - S.u1) / 15, S.u1 + i * (S.u2 - S.u1) / 15, S.v1, S.v2, F + (8 + i) * r);
  // its walls: outside the first flight, behind the landing, the long back wall up to the upper room's; the front wall under the floor
  const mid = 4.81; P.add(mG, box(0.2, mid - F, S.v2 - S.va + 0.2, S.u0 - 0.1, F, (S.va + S.v2) / 2 + 0.1), box(3.73, N.up - F, 0.2, 1.865, F, S.v2 + 0.1), box(-S.u0, mid - F, 0.2, S.u0 / 2, F, S.v2 + 0.1), box(0.07 - S.u1, mid - F, 0.2, (S.u1 + 0.07) / 2, F, S.v1 - 0.1), box(0.2, mid - F, S.v1 - S.va, S.u1 + 0.1, F, (S.v1 + S.va) / 2));
  P.add(mG, box(1.9, 0.09, S.v2 - S.va + 0.2, -0.85, mid, (S.va + S.v2) / 2 + 0.1)); P.add(mB, box(0.1, top + 0.25 - F, S.v2 - S.va + 0.5, S.u0 - 0.25, F, (S.va + S.v2) / 2 + 0.2), box(1.9, top + 0.25 - F, 0.1, -0.85, F, S.v2 + 0.25));
  P.add(mB, box(0.1, N.up - F, 1.7, 0.05, F, S.v2 + 0.85));                                        // the north front's own side wall behind the stair
  P.add(mB, box(0.12, 0.6, 1.5, -0.04, 4.92, (S.v1 + S.v2) / 2));                                  // over the stair where it passes under the north front's wall
  // ---- the flat roof over it all
  const grown = ROOM.map((p, i) => { const q = ROOM[(i + ROOM.length - 1) % ROOM.length], r = ROOM[(i + 1) % ROOM.length], e = 0.34, s = area > 0 ? 1 : -1, u = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [s * (b[1] - a[1]) / l, -s * (b[0] - a[0]) / l]; }, [m, n] = [u(q, p), u(p, r)], k = e / Math.max(0.35, 1 + m[0] * n[0] + m[1] * n[1]); return [p[0] + (m[0] + n[0]) * k, Math.max(0.05, p[1] + (m[1] + n[1]) * k)]; });
  P.add(roof.build(), slab(grown, top, top + 0.12), box(7.0, 0.12, 2.7, -3.5, top, 1.4), box(2.9, 0.12, 2.95, -1.45, top, 4.2));
  const t = T.build('north-east-steps'), f = fl.build('north-east-floor'); g.add(P.build('north-east-walls'), t, f); g.children.filter((q) => !['north-yard', 'north-east-things'].includes(q.name)).forEach((q) => q.children.forEach((m) => m.geometry.applyMatrix4(M)));
  g.userData = { ground: [f, t], steps: t }; g.name = 'north-east'; return g;
}
