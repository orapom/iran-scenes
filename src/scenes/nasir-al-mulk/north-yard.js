// The small north-east yard of the Nasir al-Mulk Mosque (plan p02): a skewed little court behind the east prayer hall's end, with an arcade
// of three openings before a narrow room on the hall's side and one of four on the far side, reached by a door from the
// passage of the north-east room (./north-east.js). The plan gives its corners and piers; the brick arches, the flat roofs, the paving,
// the drain and the heights are assumed (no photo found). In the north front's frame (u from its east corner, v into the building).
import { Group, Shape, ExtrudeGeometry, CylinderGeometry } from 'three';
import { bayGeo, doorWall, box, Parts, frameMatrix } from './arch.js';
import * as brick from './mat/brick.js';
import * as brickIn from './mat/brick-in.js';
import * as stone from './mat/stone.js';
import * as paving from './mat/paving.js';
import * as roof from './mat/roof.js';
import { woodDoorMat } from './door.js';
import { SITE } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/north-yard', name: { fa: 'حیاط کوچک شمال‌شرقی', en: 'Small north-east yard' }, kind: 'building', place: 'nasir-al-mulk', made: 'code',
  size: { w: 9.6, d: 11, h: 4.4 }, sources: ['SOURCES.md p02', 'NOTES.md#north-yard'], budget: { tris: 2600 },
};
// the yard's corners inside its walls, arcades and all, and the two lines of piers
export const YARD = [[-8.64, 2.13], [-10.15, 0.95], [-15.4, 3.3], [-16.4, 5.4], [-15.85, 11.9], [-12.9, 11.25], [-6.76, 9.24]];
const LINES = [[[-9.35, 1.95], [-14.75, 4.35], 3], [[-14.9, 4.5], [-12.95, 11.1], 4]];
export function build() {
  const P = new Parts(), K = new Parts(), g = new Group(), M = frameMatrix(SITE.CY.x0, SITE.CY.z0, [-1, 0]), Y0 = SITE.CY.y, F = Y0 + 0.02, H = 3.45, mB = brick.build(), mI = brickIn.build(), mS = stone.build(), mD = woodDoorMat();
  const poly = (pts, y0, y1) => { const s = new Shape(); pts.forEach(([a, b], i) => (i ? s.lineTo(a, b) : s.moveTo(a, b))); s.closePath(); return new ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false }).rotateX(Math.PI / 2).translate(0, y1, 0); };
  let area = 0; YARD.forEach(([a, b], i) => { const [c, d] = YARD[(i + 1) % YARD.length]; area += a * d - c * b; });
  const seg = (p, q) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), r = -Math.atan2(q[1] - p[1], q[0] - p[0]); return { L, put: (x) => x.rotateY(r).translate(p[0], 0, p[1]) }; }, out = area > 0 ? -1 : 1;   // out: which side of p -> q (local z) lies outside
  // ---- the walls round it, brick with a stone foot and a coping; the one toward the passage is that passage's own (only faced here)
  YARD.forEach((p, i) => {
    const q = YARD[(i + 1) % YARD.length], { L, put } = seg(p, q), t = 0.3, own = i === YARD.length - 1, top = own ? 4.6 : 4.4; if (own) return;
    P.add(mI, put(box(L + 0.1, top - Y0, t, L / 2, Y0, out * t / 2))); P.add(mB, put(box(L + 0.62, 0.1, t + 0.12, L / 2, top, out * t / 2)), put(box(L + 0.6, top - Y0, 0.05, L / 2, Y0, out * (t + 0.03))));
    P.add(mS, put(box(L, 0.45, 0.04, L / 2, Y0, -out * 0.02)));
    if (i === 5) { P.add(mD, put(box(1.0, 2.1, 0.08, L * 0.24, F, -out * 0.02)), put(box(0.9, 2.0, 0.08, L * 0.72, F, -out * 0.02))); for (const s of [0.24, 0.72]) P.add(mS, put(box(1.35, 0.18, 0.1, L * s, F + 2.1, -out * 0.04)), ...[-1, 1].map((e) => put(box(0.16, 2.1, 0.1, L * s + e * 0.59, F, -out * 0.04)))); }   // two shut doors to the shrine's side (plan)
  });
  // ---- the two arcades: pointed brick arches on square piers with stone feet, a low flat roof on beams behind each
  for (const [p, q, n] of LINES) {
    const { L, put } = seg(p, q), w = L / n;
    for (let i = 0; i < n; i++) P.add(mI, ...doorWall(i * w, (i + 1) * w, F, H + 0.25, 0.4, { u: (i + 0.5) * w, w: w - 0.44, spring: 1.95, crown: 2.8 }).map((x) => put(x.translate(0, 0, -0.2))));
    for (let i = 0; i <= n; i++) P.add(mS, put(box(0.5, 0.5, 0.48, i * w, F, 0)));
    P.add(mB, put(box(L + 0.5, 0.1, 0.56, L / 2, H + 0.25, 0)), put(box(L + 0.3, 0.12, 0.46, L / 2, 2.95, 0)));
  }
  const strips = [[[-9.35, 1.95], [-10.15, 0.95], [-15.4, 3.3], [-14.75, 4.35]], [[-14.9, 4.3], [-15.4, 3.3], [-16.4, 5.4], [-15.85, 11.9], [-12.9, 11.25]]];
  for (const s of strips) { P.add(roof.build(), poly(s, H + 0.1, H + 0.22)); P.add(mD, poly(s, H + 0.02, H + 0.1)); }
  for (let k = 0; k < 9; k++) { const t = (k + 0.5) / 9, a = [-9.7 - t * 5.0, 1.5 + t * 2.3], c = [-15.0 + t * 1.9, 4.9 + t * 6.0]; for (const [m, l, r] of [[a, 1.3, 2.0], [c, 1.7, 0.28]]) P.add(mD, new CylinderGeometry(0.055, 0.06, l, 8).rotateZ(Math.PI / 2).rotateY(r).translate(m[0], H - 0.02, m[1])); }
  // ---- the ground: slabs, a stone channel to a drain, a stone water trough by the wall
  K.add(paving.build(), poly([YARD[0], YARD[1], YARD[2], YARD[3], YARD[4], YARD[5], YARD[6]], F - 0.3, F));
  P.add(mS, box(0.5, 0.012, 0.5, -11.4, F, 6.4)); for (let k = -2; k <= 2; k++) P.add(mD, box(0.04, 0.02, 0.36, -11.4 + k * 0.08, F, 6.4));
  P.add(mS, box(1.3, 0.5, 0.1, -9.6, F, 9.5), box(1.3, 0.5, 0.1, -9.6, F, 9.95), box(0.1, 0.5, 0.45, -10.2, F, 9.72), box(0.1, 0.5, 0.45, -9.0, F, 9.72), box(1.2, 0.3, 0.4, -9.6, F, 9.72));
  for (const [A, n] of [[P, 'north-yard-walls'], [K, 'north-yard-floor']]) { const q = A.build(n); q.children.forEach((m) => m.geometry.applyMatrix4(M)); g.add(q); }
  g.name = 'north-yard'; g.userData.ground = g.children[1]; return g;
}
