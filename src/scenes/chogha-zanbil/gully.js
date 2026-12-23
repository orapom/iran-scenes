// The gully that the rain has cut through the south-west stretch of the outer wall, and the three thick pieces of that wall that still stand
// up out of its bank on both sides of it. Traced from the plan laid over the aerial view (NOTES.md#gully); only today's land has it.
import { nearest } from './plan.js';
import { smooth } from './noise.js';

export const meta = {
  id: 'chogha-zanbil/gully', name: { fa: 'آبکند جنوب‌باختری', en: 'The south-western gully' }, kind: 'terrain', place: 'chogha-zanbil', made: 'code',
  size: { w: 300, d: 300, h: 3 }, sources: ['NOTES.md#gully'], budget: { tris: 0 },
};
export const GULLY = [[351.7, 331.7], [306.1, 378.4], [241.4, 396], [177.4, 361.1], [138.8, 343.6], [135.5, 389.2], [134.4, 416.2], [118.7, 444.7], [101.6, 458.6], [97.6, 488.8], [79.4, 529.7], [58.5, 562.2], [48.2, 605.8], [49.1, 625.8]];
// the bed of the stream that passes the reservoir on the west, from the same picture; only its bushes are drawn, not its cut
export const STREAM = [[-461, 443], [-427, 387], [-432, 321], [-436, 249], [-413, 189], [-394, 116], [-371, 40], [-381, -68]];
// how much lower the ground lies in it, metres: steep-sided, deeper downstream (the depth is judged by eye, not measured)
export function gully(x, z) {
  if (x < 25 || x > 375 || z < 315 || z > 650) return 0;
  const n = nearest(GULLY, x + 2.2 * Math.sin(z * 0.19) + 1.3 * Math.sin(x * 0.31 + 1), z + 2.2 * Math.sin(x * 0.17)), w = 4.5 + n.t * 0.012;
  return (1.1 + 2.2 * smooth(0, 330, n.t)) * smooth(w, w * 0.25, n.d) * smooth(640, 590, z) + 0.5 * smooth(w * 3, w, n.d) * smooth(640, 590, z);
}
// the pieces that stand, by their x along that side, and how high the wall's bank is there: [the standing body, the low bank between]
const PIECES = [[-100, -51], [5, 54], [113, 203]];
export function pieces(x, z) {
  if (z < 425 || x < -150 || x > 253) return null;
  return Math.max(...PIECES.map(([a, b]) => smooth(a - 2, a + 1, x) * smooth(b + 2, b - 1, x)));
}
