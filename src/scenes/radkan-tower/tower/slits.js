// The narrow slits in the grooves that light the stair, and the blind ones at the columns' feet (photos c04, c06, c12, c23). Those
// into the dome's foot are cut in dome-foot.js.
import { Geo, pt, dirOf } from './geo.js';
import { SLITS, STRIP, STAIR, rectLoop } from './plan.js';
import { inside as brick, TILE } from './mat/plain-brick.js';
import { mesh, group } from './parts.js';

export const meta = {
  id: 'radkan-tower/slits', name: { fa: 'شکاف‌های نور', en: 'Light slits' }, kind: 'building-part', place: 'radkan-tower', made: 'code',
  size: { w: 1.6, d: 6.5, h: 7.2 }, sources: ['places/radkan-tower/NOTES.md#directions', 'photos c04, c06, c12, c23'], budget: { tris: 300 },
};
export function build(ctx) {
  const G = new Geo(500);
  for (const s of SLITS) {
    if (s.to === 'dome') continue; const d = dirOf(s.az), A = rectLoop(s.az, STRIP.half, s.y0, s.y1, STRIP.r + 0.01);
    if (s.to === 'stair') G.sleeve(A, rectLoop(s.az, STRIP.half, s.y0, s.y1, STAIR.r1 - 0.004), { segs: 2, w: TILE.w, h: TILE.h, uv1: [0.2, 0.5], amb: (p) => 0.25 * Math.max(0.1, 1 - (STRIP.r - Math.hypot(p[0], p[2])) * 2.4) });
    else G.pocket(A, [d[0], 0, d[1]], 0.45, { amb: 0.03, uv1: [0.2, 0.5], tint: [0.7, 0.66, 0.62] });
  }
  return group('slits', mesh(G, brick(ctx), 'slits', { noCollide: true }));
}
