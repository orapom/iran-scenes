// The tall muqarnas niches of the Nasir al-Mulk courtyard (r22, r23, r37, r38): a shallow recess with splayed sides over a
// stone sill, its back in three tall painted-tile panels (a vase of roses under a cusped head), a muqarnas hood over it.
import { Group, Matrix4 } from 'three';
import { box, Parts, frameMatrix } from './arch.js';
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
// at u (the middle) in the frame M of a front; door: a wooden door instead of the middle panel; y: the niche's foot
export function build(ctx = {}, { M = frameMatrix(0, 0, [1, 0]), u = 0, w = HOODS.niche.w, door = false, y0 = SITE.CY.y, spring = HOODS.niche.spring, crown = HOODS.niche.crown, d = HOODS.niche.d, palette = 'blue', hood = true } = {}) {
  const g = new Group(), P = new Parts(), mI = brickIn.build(), mS = stone.build(), top = crown + 0.3;
  P.add(mI, box(w + 0.3, top - y0, 0.12, u, y0, d + 0.06));
  // the back in tall panels, the middle one wider; one on each side wall
  const f0 = door ? y0 + 0.12 : y0 + 0.95, ph = spring + 0.02 - f0, n = w > 2 ? 3 : door ? 0 : 1;
  if (n === 3) { const mid = Math.min(1.2, w * 0.4), sd = (w - mid) / 2; panel.wall(P, sd, ph, u - (mid + sd) / 2, f0, d - 0.04, { ground: 'gold' }); panel.wall(P, sd, ph, u + (mid + sd) / 2, f0, d - 0.04, { ground: 'gold' }); if (!door) panel.wall(P, mid, ph, u, f0, d - 0.04, { ground: 'lav' }); else panel.wall(P, mid, ph - 2.02 > 0.2 ? ph - 1.95 : 0.2, u, f0 + 1.95, d - 0.04, { ground: 'rose' }); }
  else panel.wall(P, w, ph, u, f0, d - 0.04, { ground: door ? 'gold' : 'lav' });
  for (const s of [-1, 1]) { const M2 = new Matrix4().makeRotationY(s * Math.PI / 2).setPosition(u + s * w / 2, 0, d / 2); panel.wall(P, d, ph, 0, f0, -0.04, { ground: 'rose', M: M2 }); P.add(mI, box(0.12, spring + 0.2 - y0, d, u + s * (w / 2 + 0.1), y0, d / 2)); }
  if (door) { P.add(woodDoorMat(), box(0.92, 1.9, 0.07, u, y0 + 0.12, d - 0.05)); P.add(mS, box(w, 0.12, d, u, y0, d / 2)); } else P.add(mS, box(w, 0.95, d, u, y0, d / 2));   // the sill, a stone bench's height
  const body = P.build('niche'); body.children.forEach((m) => m.geometry.applyMatrix4(M)); g.add(body);
  if (hood) {   // the sculta hood, scaled to this niche's opening
    const H = HOODS.niche, h = muqarnas.build(ctx, { hood: 'niche', palette });
    h.traverse((m) => { if (m.isMesh) m.geometry.translate(0, -H.spring, 0).scale(w / H.w, (crown - spring) / (H.crown - H.spring), d / H.d).translate(u, spring, 0).applyMatrix4(M); });
    g.add(h);
  }
  g.name = 'niche'; return g;
}
