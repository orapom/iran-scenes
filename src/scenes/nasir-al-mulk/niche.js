// The tall muqarnas niches of the Nasir al-Mulk courtyard (r22, r23, r37, r38): a shallow recess with splayed sides over a
// stone sill, its back in three tall painted-tile panels (a vase of roses under a cusped head), a muqarnas hood over it.
import { Group } from 'three';
import { box, Parts, frameMatrix } from './arch.js';
import * as muqarnas from './muqarnas.js';
import * as haft from './mat/haft-rangi.js';
import * as stone from './mat/stone.js';
import { HOODS, SITE } from './layout.js';
import { woodDoorMat } from './door.js';

export const meta = {
  id: 'nasir-al-mulk/niche', name: { fa: 'طاق‌نمای مقرنس', en: 'Muqarnas niche' }, kind: 'building-part', place: 'nasir-al-mulk', made: 'code',
  size: { w: 3.1, d: 1.05, h: 4.1 }, sources: ['SOURCES.md r22 r23 r37 r38', 'NOTES.md#fronts'], budget: { tris: 3500 },
};
// at u (the middle) in the frame M of a front; door: a wooden door instead of the middle panel; y: the niche's foot
export function build(ctx = {}, { M = frameMatrix(0, 0, [1, 0]), u = 0, w = HOODS.niche.w, door = false, y0 = SITE.CY.y, spring = HOODS.niche.spring, crown = HOODS.niche.crown, d = HOODS.niche.d, palette = 'blue', hood = true } = {}) {
  const g = new Group(), P = new Parts(), mH = haft.build(), mS = stone.build(), top = crown + 0.3;
  P.add(mH, box(w + 0.3, top - y0, 0.12, u, y0, d + 0.06), box(0.12, spring + 0.2 - y0, d, u - w / 2 - 0.05, y0, d / 2), box(0.12, spring + 0.2 - y0, d, u + w / 2 + 0.05, y0, d / 2));
  if (door) { P.add(woodDoorMat(), box(0.92, 1.9, 0.07, u, y0 + 0.12, d - 0.05)); P.add(mS, box(w, 0.12, d, u, y0, d / 2)); } else P.add(mS, box(w, 0.95, d, u, y0, d / 2));   // the sill, a stone bench's height
  const body = P.build('niche'); body.children.forEach((m) => m.geometry.applyMatrix4(M)); g.add(body);
  if (hood) {   // the sculta hood, scaled to this niche's opening
    const H = HOODS.niche, h = muqarnas.build(ctx, { hood: 'niche', palette });
    h.traverse((m) => { if (m.isMesh) m.geometry.translate(0, -H.spring, 0).scale(w / H.w, (crown - spring) / (H.crown - H.spring), d / H.d).translate(u, spring, 0).applyMatrix4(M); });
    g.add(h);
  }
  g.name = 'niche'; return g;
}
