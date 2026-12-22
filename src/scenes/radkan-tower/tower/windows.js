// The three upper windows: a slit in the groove outside opens into a wide splay with a steep sill (section in the 2025 paper;
// photos c49, o06).
import { Geo } from './geo.js';
import { WINDOWS, rectLoop } from './plan.js';
import { inside as brick, TILE } from './mat/plain-brick.js';
import { inside } from './ambient.js';
import { mesh, group } from './parts.js';

export const meta = {
  id: 'radkan-tower/windows', name: { fa: 'روزن‌های بالایی', en: 'Upper windows' }, kind: 'building-part', place: 'radkan-tower', made: 'code',
  size: { w: 9.7, d: 7.7, h: 1.9 }, sources: ['places/radkan-tower/NOTES.md#directions', 'photos c49, o06'], budget: { tris: 400 },
};
export function build(ctx) {
  const G = new Geo(1000);
  for (const w of WINDOWS) G.sleeve(rectLoop(w.az, w.out.half, w.out.y0, w.out.y1, w.out.r + 0.01), rectLoop(w.az, w.in.half, w.in.y0, w.in.y1, w.in.r), { segs: 8, w: TILE.w, h: TILE.h, uv1: [w.az / 90, 0.6], amb: (p, n) => Math.min(0.3, inside(p, n)) * (0.35 + 0.65 * Math.min(1, (w.out.r - Math.hypot(p[0], p[2])) / 0.7)) });
  return group('windows', mesh(G, brick(ctx), 'windows'));
}
