// The south door of the Nasir al-Mulk Mosque on the lane (plan p02, the entrance marked beside the portico): the wall is some 1.8 m thick
// here; in it a short passage from the portico's first bay, before it a porch 2.9 m wide and 1.45 m deep between two projecting
// brick jambs that splay back to the wall. The plan's sizes; the pointed arch, brick barrel, benches and heights are assumed (no
// photo found): plain brick, no tile. In the east side's frame: u along it from the south corner (the lane is at -u), v out.
import { Group, Shape, ExtrudeGeometry } from 'three';
import { doorWall, vaultGeo, archBandGeo, box, Parts, frameMatrix } from './arch.js';
import { place, Y0 } from './front.js';
import * as brick from './mat/brick.js';
import * as brickIn from './mat/brick-in.js';
import * as stone from './mat/stone.js';
import * as roof from './mat/roof.js';
import { SITE } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/south-porch', name: { fa: 'پیش‌طاق در جنوبی', en: 'South door: passage and porch' }, kind: 'building-part', place: 'nasir-al-mulk', made: 'code',
  size: { w: 6.6, d: 2.8, h: 6.1 }, sources: ['SOURCES.md p02', 'NOTES.md#south-porch'], budget: { tris: 1200 },
};
export function build(ctx = {}, { M = frameMatrix(SITE.CY.x1, SITE.CY.z0, [0, -1]) } = {}) {
  const P = new Parts(), K = new Parts(), mB = brick.build(), mI = brickIn.build(), mS = stone.build(), H = SITE.RANGE_H, F = Y0 + 0.02, vm = (SITE.EAST.pier + SITE.EAST.back) / 2, top = 6.1, f = -2.8, b = -1.3;
  const wall = (mat, v0, v1, y0, y1, t, x, a) => P.add(mat, ...doorWall(v0, v1, y0, y1, t, a).map((q) => q.rotateY(-Math.PI / 2).translate(x, 0, 0)));   // from x - t to x
  // the passage through the wall, vaulted in brick
  for (const s of [-1, 1]) { P.add(mI, box(1.1, 2.1 - Y0, 0.3, -0.76, Y0, vm + s * 0.93)); P.add(mS, box(1.08, 0.9, 0.05, -0.76, Y0, vm + s * 0.76)); }
  P.add(mI, vaultGeo(1.56, 2.0, 2.65, 1.1, 0.2).rotateY(-Math.PI / 2).translate(-0.2, 0, vm));
  // the porch: its back wall with the doorway in a stone frame, side walls, barrel, front arch, two benches
  const a = { u: vm, w: 2.9, spring: 2.9, crown: 4.35 };
  wall(mI, vm - 1.7, vm + 1.7, Y0, 4.6, 0.12, b + 0.1, { u: vm, w: 1.5, spring: 2.0, crown: 2.6 });
  for (const s of [-1, 1]) {
    P.add(mI, box(b - f - 0.1, 2.95 - Y0, 0.3, (b + f) / 2, Y0, vm + s * 1.6)); P.add(mS, box(b - f - 0.25, 0.48, 0.42, (b + f) / 2 + 0.1, Y0, vm + s * 1.25), box(b - f, 0.06, 0.48, (b + f) / 2 + 0.1, Y0 + 0.48, vm + s * 1.23), box(0.1, 2.35 - Y0, 0.16, b - 0.05, Y0, vm + s * 0.83), box(0.5, 0.9, 0.62, f - 0.0, Y0, vm + s * 1.8));
  }
  P.add(mS, box(0.1, 0.2, 1.84, b - 0.05, 2.62, vm)); P.add(mI, vaultGeo(2.9, 2.9, 4.35, b - f, 0.2).rotateY(-Math.PI / 2).translate(b, 0, vm));
  wall(mB, vm - 2.25, vm + 2.25, Y0, top, 0.2, f + 0.1, a); P.add(mB, archBandGeo(a, 0.14, 0.05, Y0).rotateY(-Math.PI / 2).translate(f - 0.09, 0, 0));
  P.add(mB, box(0.32, 0.12, 4.7, f + 0.02, top, vm), box(0.14, 0.1, 4.5, f - 0.12, 4.75, vm), box(0.06, 0.9, 0.12, f - 0.12, 4.9, vm - 2.1), box(0.06, 0.9, 0.12, f - 0.12, 4.9, vm + 2.1), box(0.06, 0.1, 4.3, f - 0.12, 5.72, vm));   // cornices and a plain sunk field over the arch
  // the jambs' splayed flanks back to the wall, their flat top, and the wall on both sides (hollow: never seen inside)
  const solid = (pts, y0, y1) => { const s = new Shape(); pts.forEach(([p, q], i) => (i ? s.lineTo(p, q) : s.moveTo(p, q))); s.closePath(); return new ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false }).rotateX(Math.PI / 2).translate(0, y1, 0); };
  for (const s of [-1, 1]) P.add(mB, solid([[f + 0.1, vm + s * 1.75], [f + 0.1, vm + s * 2.25], [-1.7, vm + s * 3.3], [-1.6, vm + s * 1.75]], Y0, top));
  P.add(roof.build(), box(b - f + 0.3, 0.1, 4.4, (b + f) / 2 + 0.15, top - 0.06, vm)); P.add(mB, box(0.2, top - H, 5.4, b + 0.2, H, vm));
  P.add(mB, box(0.15, H + 0.35 - Y0, 2.4, -1.7, Y0, -0.55), box(0.15, H + 0.35 - Y0, 0.6, -1.7, Y0, 6.2)); P.add(roof.build(), box(2.0, 0.1, 18.0, -0.8, H - 0.0, 7.3));
  K.add(stone.underfoot(), box(2.4, 0.3, 1.56, -0.95, F - 0.3, vm), box(b - f + 0.05, 0.3, 2.9, (b + f) / 2, F - 0.32, vm), box(0.45, 0.3, 3.4, f - 0.2, F - 0.36, vm));
  const g = new Group(); g.name = 'south-porch'; g.add(place(P, 'south-porch-walls', M), place(K, 'south-porch-floor', M)); return g;
}
