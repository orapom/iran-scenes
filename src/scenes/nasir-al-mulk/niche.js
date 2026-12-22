// The tall muqarnas niches of the Nasir al-Mulk courtyard (r22, r23, r37, r38): a shallow recess with splayed sides over a
// stone sill, its back in three tall painted-tile panels (a vase of roses under a cusped head), a muqarnas hood over it.
import { Group, Matrix4 } from 'three';
import { box, doorWall, Parts, frameMatrix } from './arch.js';
import * as muqarnas from './muqarnas.js';
import * as panel from './panel.js';
import * as brickIn from './mat/brick-in.js';
import * as stone from './mat/stone.js';
import { HOODS, SITE } from './layout.js';
import { woodDoorMat } from './door.js';

export const meta = {
  id: 'nasir-al-mulk/niche', name: { fa: 'طاق‌نمای مقرنس', en: 'Muqarnas niche' }, kind: 'building-part', place: 'nasir-al-mulk', made: 'code',
  size: { w: 3.1, d: 1.05, h: 4.1 }, sources: ['SOURCES.md r22 r23 r37 r38', 'NOTES.md#fronts'], budget: { tris: 3500 },
};
// at u (the middle) in the frame M of a front; door: a wooden door instead of the middle panel; open: that door stands open onto
// what is behind it (lantern-stair.js); y: the niche's foot
export function build(ctx = {}, { M = frameMatrix(0, 0, [1, 0]), u = 0, w = HOODS.niche.w, door = false, open = false, y0 = SITE.CY.y, spring = HOODS.niche.spring, crown = HOODS.niche.crown, d = HOODS.niche.d, palette = 'blue', hood = true } = {}) {
  const g = new Group(), P = new Parts(), mI = brickIn.build(), mS = stone.build(), top = crown + 0.3;
  if (open) P.add(mI, ...doorWall(u - w / 2 - 0.15, u + w / 2 + 0.15, y0, top, 0.12, { u, w: 1.04, spring: y0 + 2.16, crown: y0 + 2.42 }).map((q) => q.translate(0, 0, d)));
  else P.add(mI, box(w + 0.3, top - y0, 0.12, u, y0, d + 0.06));
  // the back in tall panels, the middle one wider; one on each side wall
  const f0 = door ? y0 + 0.12 : y0 + 0.95, ph = (hood ? muqarnas.footOf(spring, crown) : spring) + 0.03 - f0, n = w > 2 ? 3 : door ? 0 : 1;
  if (n === 3) { const mid = Math.min(1.2, w * 0.4), sd = (w - mid) / 2; panel.wall(P, sd, ph, u - (mid + sd) / 2, f0, d - 0.04, { ground: 'gold', design: palette === 'pink' ? 5 : 2 }); panel.wall(P, sd, ph, u + (mid + sd) / 2, f0, d - 0.04, { ground: 'gold', design: palette === 'pink' ? 5 : 2 }); if (!door) panel.wall(P, mid, ph, u, f0, d - 0.04, { ground: 'lav', design: 4 }); else panel.wall(P, mid, ph - 2.02 > 0.2 ? ph - 1.95 : 0.2, u, f0 + 1.95, d - 0.04, { ground: 'rose' }); }
  else if (open) { const e = (w - 1.08) / 2; for (const q of [-1, 1]) panel.wall(P, e, ph, u + q * (w - e) / 2, f0, d - 0.04, { ground: 'gold', design: 1 }); }
  else panel.wall(P, w, ph, u, f0, d - 0.04, { ground: door ? 'gold' : 'lav' });
  for (const s of [-1, 1]) { const M2 = new Matrix4().makeRotationY(s * Math.PI / 2).setPosition(u + s * w / 2, 0, d / 2); panel.wall(P, d, ph, 0, f0, -0.04, { ground: 'lav', design: 1, M: M2 }); P.add(mI, box(0.12, spring + 0.2 - y0, d, u + s * (w / 2 + 0.1), y0, d / 2)); }
  if (door) { P.add(woodDoorMat(), open ? box(0.05, 1.95, 0.9, u + 0.56, y0 + 0.13, d + 0.6) : box(0.92, 1.9, 0.07, u, y0 + 0.12, d - 0.05)); P.add(open ? stone.underfoot() : mS, box(w, 0.12, open ? d + 0.12 : d, u, y0, open ? d / 2 + 0.06 : d / 2)); } else P.add(mS, box(w, 0.95, d, u, y0, d / 2));   // the sill, a stone bench's height
  const body = P.build('niche'); body.children.forEach((m) => m.geometry.applyMatrix4(M)); g.add(body);
  if (hood) g.add(muqarnas.fitted(ctx, { w, spring, crown, d, u, M, palette }));   // the muqarnas hood, fitted to this niche's opening
  g.name = 'niche'; return g;
}
