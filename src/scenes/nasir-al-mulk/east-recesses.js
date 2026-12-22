// The outer side of the Nasir al-Mulk east prayer hall (plan p02): its long wall opens bay by bay into recesses of unequal depth, as the
// building fills the crooked plot up to a skewed outer wall: none in the two south bays, shallow in the third and fourth (the third
// with the door to the well chamber's passage), deep in the fifth and sixth, shallow again after them; a small window through
// the wall from each of the last four and in the south end's three. Plan sizes are measured; the heights, the pointed brick
// arches, the flat ceilings and the wooden grilles are assumed (no photo found). In the east side's frame: u from the south corner, v out.
import { Group, Shape, ExtrudeGeometry } from 'three';
import { bayGeo, doorWall, box, Parts, frameMatrix } from './arch.js';
import { place, Y0 } from './front.js';
import * as brick from './mat/brick.js';
import * as brickIn from './mat/brick-in.js';
import * as stone from './mat/stone.js';
import * as paving from './mat/paving.js';
import * as roof from './mat/roof.js';
import { woodDoorMat } from './door.js';
import { SITE } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/east-recesses', name: { fa: 'شاه‌نشین‌های شبستان شرقی', en: 'East prayer hall: outer recesses and windows' }, kind: 'building-part', place: 'nasir-al-mulk', made: 'code',
  size: { w: 33, d: 5.3, h: 5.9 }, sources: ['SOURCES.md p02', 'NOTES.md#east-recesses'], budget: { tris: 3200 },
};
// how deep each bay's recess goes behind the hall's inner wall face, and which has a window (plan)
export const DEPTH = [0, 0, 2.1, 2.1, 4.4, 3.25, 1.9, 0], WINDOW = [1, 0, 0, 0, 1, 1, 1, 1], DOOR = 2;
export const outerV = (u) => 15.4 + (33.35 - u) * 0.2786;   // the skewed outer face
const win = (u, w = 0.7) => ({ u, w, spring: 2.15, crown: 2.62 });
export function build(ctx = {}, { M = frameMatrix(SITE.CY.x1, SITE.CY.z0, [0, -1]) } = {}) {
  const E = SITE.EAST, L = SITE.CY.x1 - SITE.CY.x0, N = 8, pw = L / N, H = SITE.RANGE_H, F = Y0 + 0.02, h1 = E.back + E.wall + E.hallIn, P = new Parts(), K = new Parts();
  const mB = brick.build(), mI = brickIn.build(), mS = stone.build(), mD = woodDoorMat(), CE = 4.35;
  const grille = (u, v, w, along = true) => { for (let k = -2; k <= 2; k++) P.add(mD, along ? box(0.035, 1.6, 0.035, u + k * w / 5, 1.0, v) : box(0.035, 1.6, 0.035, u, 1.0, v + k * w / 5)); for (const y of [1.3, 1.7, 2.1]) P.add(mD, along ? box(w, 0.035, 0.03, u, y, v) : box(0.03, 0.035, w, u, y, v)); };
  // a wall along u at v, t thick, with a window: jambs, head, sill
  const windowWall = (mat, u0, u1, y0, y1, t, v, a) => P.add(mat, ...doorWall(u0, u1, y0, y1, t, a).map((q) => q.translate(0, 0, v)), box(a.w + 0.004, 1.0 - y0, t, a.u, y0, v + t / 2));
  for (let i = 0; i < N; i++) {
    const u0 = i * pw, u1 = u0 + pw, c = u0 + pw / 2, d = DEPTH[i], w = win(c), uo = i < 2 ? 16.3 : outerV(c);
    if (d) {   // the recess: its arch in the hall's wall, sides, back, ceiling, a floor one step up, stone feet
      const a = { u: c, w: 3.0, spring: 2.5, crown: 3.7 }, b = h1 + d;
      P.add(mI, ...doorWall(u0, u1, F, H, 0.5, a).map((q) => q.translate(0, 0, h1)));
      for (const s of [-1, 1]) { P.add(mI, box(0.3, CE - F, d - 0.45, c + s * 1.72, F, h1 + 0.48 + (d - 0.45) / 2)); P.add(mS, box(0.56, 0.95, 0.06, c + s * 1.78, F, h1 - 0.02), box(0.04, 0.95, d - 0.5, c + s * 1.555, F, h1 + 0.5 + (d - 0.5) / 2)); }
      P.add(mI, box(3.5, 0.1, d - 0.4, c, CE, h1 + 0.45 + (d - 0.4) / 2));
      if (i === DOOR) P.add(mI, ...doorWall(c - 1.75, c + 1.75, F, CE + 0.1, 0.3, { u: 10.15, w: 0.95, spring: 1.9, crown: 2.3 }).map((q) => q.translate(0, 0, b)));
      else if (WINDOW[i]) windowWall(mI, c - 1.75, c + 1.75, F, CE + 0.1, 0.12, b, w); else P.add(mI, box(3.5, CE + 0.1 - F, 0.12, c, F, b + 0.06));
      K.add(paving.build(), box(3.3, 0.3, d + 0.35, c, F - 0.3, h1 + (d + 0.35) / 2));
      if (i === 4 || i === 5) P.add(mS, box(2.96, 0.42, 0.45, c, F, b - 0.24));   // a bench under the window
    } else {
      if (WINDOW[i]) windowWall(mI, u0, u1, F, H, 0.5, h1, w); else P.add(mI, box(pw, H - F, 0.5, c, F, h1 + 0.25));
      P.add(mS, box(pw - 0.6, 0.95, 0.06, c, F, h1 - 0.02));
    }
    if (WINDOW[i]) {   // the splayed way through the thickness, a wooden grille at its outer end
      const v0 = h1 + (d || 0.4), len = uo - v0, m = v0 + len / 2; for (const s of [-1, 1]) P.add(mI, box(0.1, 1.75, len, c + s * 0.4, 0.95, m)); P.add(mI, box(0.9, 0.12, len, c, 0.88, m), box(0.9, 0.1, len, c, 2.62, m)); grille(c, uo - 0.12, 0.7);
    }
    // the outer face, a length to each bay along the skewed line (the two south bays: straight, as the plan has them)
    const y1 = H + 0.35;
    if (i < 2) { if (WINDOW[i]) windowWall(mB, u0 - (i ? 0 : 1.8), u1, Y0, y1, 0.15, uo - 0.1, w); else P.add(mB, box(pw + 0.05, y1 - Y0, 0.15, c, Y0, uo - 0.02)); }
    else {
      const e0 = i === 2 ? 6.7 : u0, e1 = i === N - 1 ? u1 + 0.3 : u1, l = Math.hypot(e1 - e0, outerV(e1) - outerV(e0)), r = Math.atan2(outerV(e0) - outerV(e1), e1 - e0), put = (q) => q.rotateY(r).translate(e0, 0, outerV(e0));
      if (WINDOW[i]) { const wc = (c - e0) / Math.cos(r); P.add(mB, ...doorWall(0, l, Y0, y1, 0.15, win(wc, 0.76)).map((q) => put(q.translate(0, 0, -0.08))), put(box(0.77, 1.0 - Y0, 0.15, wc, Y0, 0))); }
      else P.add(mB, put(box(l + 0.02, y1 - Y0, 0.15, l / 2, Y0, 0)));
    }
  }
  P.add(mB, box(0.15, H + 0.35 - Y0, outerV(6.7) - 16.2, 6.7, Y0, (outerV(6.7) + 16.2) / 2), box(0.15, H + 0.35 - Y0, 1.35, L + 0.2, Y0, 14.9));
  // ---- the south end wall: two windows to the lane, one on each aisle, through 2 m of wall
  for (const [v0, v1, vw] of [[E.back + E.wall, 10.15, 7.9], [10.15, h1 + 0.1, 12.2]]) {
    const put = (t, x, mat) => P.add(mat, ...doorWall(v0, v1, x < 0 ? Y0 : F, x < 0 ? H + 0.35 : H, t, win(vw)).map((q) => q.rotateY(-Math.PI / 2).translate(x, 0, 0)), box(t, 1.0 - Y0, 0.704, x - t / 2, Y0, vw));
    put(0.5, 0.27, mI); put(0.15, -1.68, mB); for (const s of [-1, 1]) P.add(mI, box(1.5, 1.75, 0.1, -0.95, 0.95, vw + s * 0.4)); P.add(mI, box(1.5, 0.12, 0.9, -0.95, 0.88, vw), box(1.5, 0.1, 0.9, -0.95, 2.62, vw)); grille(-1.6, vw, 0.7, false);
  }
  P.add(mI, box(0.5, H - F, 0.7, 0.02, F, E.back + 0.35)); P.add(mB, box(0.15, H + 0.35 - Y0, 2.2, -1.755, Y0, h1 + 1.1));
  // ---- the roof out to the skewed wall
  const s = new Shape(); [[-1.75, h1 + 0.4], [L + 0.25, h1 + 0.4], [L + 0.25, outerV(L)], [6.7, outerV(6.7)], [6.7, 16.3], [-1.75, 16.3]].forEach(([a, b], k) => (k ? s.lineTo(a, b) : s.moveTo(a, b))); s.closePath();
  P.add(roof.build(), new ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: false }).rotateX(Math.PI / 2).translate(0, H + 0.08, 0));
  const g = new Group(); g.name = 'east-recesses'; g.add(place(P, 'east-recess-walls', M), place(K, 'east-recess-floors', M)); return g;
}
