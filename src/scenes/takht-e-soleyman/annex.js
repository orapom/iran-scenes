// The rooms along the west iwan's south side: the long barrel vault under its mud coat, open at its west end, the
// buttressed stumps beside it and the walls round them (seen left of the iwan in every photograph from the east shore).
import { masonryPart } from './context.js';
import { wall, vault, heap, slab } from './wall.js';
import { uv } from './geo.js';

export const meta = { id: 'takht-e-soleyman/annex', name: { fa: 'اتاق‌ها و تاق آهنگ کنار ایوان', en: 'Vaulted rooms beside the iwan' }, kind: 'building-part', place: 'takht-e-soleyman', made: 'code',
  size: { w: 37, d: 17, h: 6 }, sources: ['places/takht-e-soleyman/NOTES.md#west-iwan'], budget: { tris: 24000 } };

const Y = 1.3;
export function annex(B) {
  // the vault on its brick side walls
  wall(B, uv(-75, 58.9), uv(-61.4, 58.9), { y: Y, t: 0.9, h: 2.55, kind: 3, rag: 0.03, loss: 0.03, end: 0.02, seed: 21 });
  wall(B, uv(-75, 53.6), uv(-61.4, 53.6), { y: Y, t: 0.9, h: 2.55, kind: 3, rag: 0.03, loss: 0.03, end: 0.02, seed: 22 });
  vault(B, uv(-75, 56.25), uv(-61.4, 56.25), { y: Y, w: 4.4, spring: 2.45, rise: 2.0, th: 0.55, kind: 2, inner: 3, seed: 3 });
  slab(B, [uv(-75, 54), uv(-61.4, 54), uv(-61.4, 58.5), uv(-75, 58.5)], Y + 0.05, 5, 0.3);
  // the wall that closes it to the east, with the way through
  wall(B, uv(-61.0, 53.2), uv(-61.0, 60.4), { y: Y, t: 0.9, h: (x) => 4.5 - 0.35 * Math.abs(x - 3.4), kind: 0, s: 0.4, rag: 0.3, seed: 23, open: [{ at: 3.0, w: 1.5, spring: 1.8, rise: 0.6 }] });
  // the stump of a tower beside it, and the broken walls running to the lake front
  wall(B, uv(-60.2, 60.0), uv(-57.6, 60.0), { y: Y, t: 2.2, h: (x) => 5.0 - 0.6 * Math.abs(x - 1.2), kind: 0, s: 0.35, rag: 0.35, cap: 'mud', end: 0.4, seed: 24 });
  wall(B, uv(-86, 60.6), uv(-61.5, 60.6), { y: Y, t: 1.5, h: (x) => 1.6 + 0.5 * Math.sin(x * 0.7), rag: 0.3, seed: 25 });
  wall(B, uv(-57.4, 61.2), uv(-49.5, 61.2), { y: Y, t: 1.5, h: (x) => 3.0 - 0.17 * x + 0.4 * Math.sin(x * 1.4), rag: 0.3, seed: 26, open: [{ at: 3.6, w: 1.3, spring: 1.6, rise: 0.4 }] });
  wall(B, uv(-49.2, 53.8), uv(-49.2, 61.6), { y: Y, t: 1.6, h: (x) => 3.6 - 0.2 * x, rag: 0.35, loss: 0.2, seed: 27, open: [{ at: 4.2, w: 1.4, spring: 1.75, rise: 0.6 }] });
  wall(B, uv(-54.6, 54.6), uv(-54.6, 60.6), { y: Y, t: 1.0, h: 2.0, rag: 0.4, seed: 28, open: [{ at: 4.6, w: 1.2, spring: 1.5, rise: 0.3 }] });
  heap(B, ...uv(-64.5, 62.8), 5.5, 1.5, 1.0, 0.26, 29);
}
export function build(ctx) { return masonryPart(ctx, 'annex', annex); }
