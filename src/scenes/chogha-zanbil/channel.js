// The channel in the south-east of the holy quarter: two bank lines on the excavation plan run from beside the building by the temenos wall
// southwards and out through the place where that wall is lost, with a shallow round hollow west of its lower end (NOTES.md#channel). Taken here
// for a gully of the rain, as the others are; its depth is judged, not measured. Only today's land has it.
import { inside, nearest } from './plan.js';
import { smooth, simplex2 } from './noise.js';

export const meta = {
  id: 'chogha-zanbil/channel', name: { fa: 'آبکند درون حصار مقدس', en: 'The channel inside the temenos' }, kind: 'terrain', place: 'chogha-zanbil', made: 'code',
  size: { w: 90, d: 150, h: 1.6 }, sources: ['NOTES.md#channel'], budget: { tris: 0 },
};
const n = simplex2(3307);
// its bed: x, z, half its width there
const BED = [[168.5, -17, 1.5], [165, -4, 3.5], [160, 6, 3.2], [157.5, 16, 4], [161, 28, 7], [170, 32, 6.5], [177.5, 38, 5], [179.5, 48, 4], [180, 58, 4.2], [185, 68, 6.5], [195, 76, 7], [206, 82, 6], [217, 92, 5]];
const HOLE = [[152, 104], [151, 120], [157, 129], [167, 131.5], [174, 129.5], [179, 121], [181, 110], [185, 100], [187, 88], [182, 78], [172, 76], [160, 86], [154, 95]];
export function channel(x, z) {
  if (x < 140 || x > 228 || z < -28 || z > 142) return 0;
  const wx = x + 1.3 * n(x * 0.09, z * 0.09) + 0.4 * n(x * 0.4, z * 0.4), wz = z + 1.3 * n(x * 0.09 + 7, z * 0.09), e = nearest(BED, wx, wz), a = BED[e.i], b = BED[e.i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.min(1, Math.hypot(e.x - a[0], e.z - a[1]) / L), w = a[2] + (b[2] - a[2]) * t, ends = smooth(0, 12, e.t) * smooth(0, 14, 165 - e.t);
  let h = ends * (0.55 + 0.9 * smooth(0, 120, e.t)) * smooth(w, w * 0.45, e.d); if (inside(HOLE, wx, wz)) h = Math.max(h, 0.75 * smooth(0, 5, nearest(HOLE, wx, wz, true).d)); return h;
}
