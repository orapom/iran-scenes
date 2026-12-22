// The dark hollow of the cone seen from below: brick courses, a smoother clay-coated band at its foot, and points of light where
// openings pass through (photos c24, c49, o06).
import { Geo, pol, lines, dirOf } from './geo.js';
import { CONE, coneInR, CONE_HOLES, coneTop } from './plan.js';
import { inside as brick, TILE } from './mat/plain-brick.js';
import { inside } from './ambient.js';
import { mesh, group } from './parts.js';
import { softAt } from './mat/shared.js';

export const meta = {
  id: 'radkan-tower/cone-inside', name: { fa: 'درون گنبد رک', en: 'Inside of the cone' }, kind: 'building-part', place: 'radkan-tower', made: 'code',
  size: { w: 10.4, d: 10.4, h: 12.7 }, sources: ['places/radkan-tower/NOTES.md#size', 'photos c24, c49, o06'], budget: { tris: 14000 },
};
const D = Math.PI / 180, S = Math.atan2(CONE.inR, CONE.inTip - CONE.in1);
export function build(ctx) {
  const G = new Geo(12000), H = CONE_HOLES.map((h) => ({ u0: h.az - h.half, u1: h.az + h.half, v0: h.y0, v1: h.y1, top: coneTop(h) }));
  const us = lines(0, 360, 5, CONE_HOLES.flatMap((h) => (h.apex ? [h.az - h.half, h.az, h.az + h.half] : [h.az - h.half, h.az + h.half]))), cut = [CONE.in0, CONE.in1, 14.7, 16.6, 18.6, 20.5, 22.4, CONE.inTip - 0.03], yb = H.flatMap((h) => [h.v0, h.v1]);
  for (let b = 0; b < cut.length - 1; b++) {
    const rep = Math.max(1, Math.round(2 * Math.PI * coneInR((cut[b] + cut[b + 1]) / 2) / TILE.w)), wall = b === 0;
    G.grid(us, lines(cut[b], cut[b + 1], 0.5, yb), (a, y) => pol(a, coneInR(y) + (y < 23 && y > CONE.in0 + 0.01 ? softAt(a * 3, y * 24) * 0.05 : 0), y), (a) => { const d = dirOf(a), c = wall ? 1 : Math.cos(S), s = wall ? 0 : Math.sin(S); return [-d[0] * c, -s, -d[1] * c]; },
      { holes: H, uv: (a, y) => [a / 360 * rep, y / TILE.h], uv1: (a, y) => [a / 90, y / 7], amb: (p, n) => inside(p, n), tint: (a, y) => { const clay = wall ? 0.75 + softAt(a * 4, y * 40) : 0; const v = 0.95 + softAt(a * 5, y * 16) * 0.4; return clay > 0.6 ? [v * 1.12, v * 1.04, v * 0.98] : [v, v * 0.96, v * 0.92]; } });
  }
  return group('cone inside', mesh(G, brick(ctx), 'cone inside', { noCollide: true }));
}
