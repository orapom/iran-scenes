// The pomegranate of the gardens: a small many-stemmed tree of 3 to 4 m, thin crooked stems from one foot, a loose fresh-green crown of narrow leaves,
// red fruit with its little crown hanging at the twigs' ends from late summer to autumn.
import { INDEX } from './foliage/twigs.js';
import { citrus } from './orange.js';
import { treePart } from './forest.js';
import { shared } from './stage.js';

export const meta = {
  id: 'shared/tree-pomegranate', name: { fa: 'درخت انار', en: 'Pomegranate tree' }, kind: 'tree', place: 'shared', made: 'code',
  size: { w: 3.4, d: 3.4, h: 3.6 }, sources: ['src/lib/plants/README.md'], budget: { tris: 200000 },
};
// a fruit of 7 to 9 cm: red, yellower on one side, its toothed crown below as it hangs
function berry(F, c, q, n) {
  const s = 0.036 + 0.01 * q(), k = q(), v = 0.75 + 0.4 * q(), col = [(0.5 - 0.06 * k) * v, (0.045 + 0.13 * k * k) * v, 0.035 * v], y = c.y - 0.06;
  F.lathe(c.x, c.z, n ? [[0.001, -s], [s, 0], [0.001, s]] : [[0.34 * s, -1.42 * s], [0.2 * s, -1.05 * s], [0.45 * s, -0.86 * s], [0.86 * s, -0.5 * s], [s, 0], [0.84 * s, 0.55 * s], [0.4 * s, 0.9 * s], [0.001, 0.98 * s]], col, [12, 6, 5][n], { y });
}
const form = (seed, o) => citrus(seed, { stems: 5, thick: 0.034, twig: INDEX.pomegranate, bough: INDEX.pomegranateBough, berry, hang: 0.5, boughs: 24, slim: 0.55, lean: 1.5, size: 0.95, twigs: 1900, fruit: 34, warm: 0.5, tint: [1.12, 1.15, 1.05], ...o });
export const kinds = () => [form(1201, { h: 3.6, w: 1.6, bare: 0.75 }), form(1213, { h: 3.1, w: 1.45, bare: 0.6, stems: 6 }), form(1229, { h: 4.1, w: 1.7, bare: 0.95, twigs: 2100 })];
// flowers are left out; the fruit swells green in July and August and is red from September to early December
export const looks = { fruits: 'pomegranate', season: (m) => ({ fruit: m >= 7 && m <= 12, bloom: false, ripe: m >= 9 ? 1 : m === 8 ? 0.45 : 0 }), card: { name: 'pomegranate', gloss: 0.16, through: 1, thru: [1.22, 1.42, 1.15], bend: 0.32, sway: 0.08, close: 1 }, leaf: {}, bark: 'oldorange', sway: 0.08, flutter: 0, dist: [7, 17, 36] };
export function build(ctx) { return treePart(shared(ctx), { kinds: kinds(), looks }); }
