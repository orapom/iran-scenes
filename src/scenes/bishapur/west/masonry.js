// The masonry of the W's buildings: the bridges' (bridges/masonry.js), its stones less grey: honey, buff and grey side by side (i02).
import { BridgeWork } from '../bridges/masonry.js';
import { Stonework, toneOf } from '../neighbours/stonework.js';
export const meta = {
  id: 'bishapur/west-masonry', name: { fa: 'لاشه‌سنگ در ملات گچ، بناهای غرب شهر', en: 'Rubble in gypsum mortar, the buildings in the W' }, kind: 'material', place: 'bishapur', made: 'code',
  size: { w: 0.2, d: 0.09, h: 0.15 }, sources: ['i02-mosque-piers', 'r35-fig07-09'], budget: { tris: 400000 },
};
const warm = (c) => { const m = c[0] * 0.3 + c[1] * 0.58 + c[2] * 0.12; return c.map((v, i) => (v * 0.78 + m * 0.22 * [1.03, 0.99, 0.9][i]) * 0.86); };
export class WestWork extends BridgeWork {
  put(x, y, z, n, l, h, d, a, kind, tone) { Stonework.prototype.put.call(this, x, y, z, n, l, h, d, a, kind, warm(tone)); }
  loose(x, y, z, s, tone, tilt) { Stonework.prototype.loose.call(this, x, y, z, s, warm(tone ?? toneOf(this.r)), tilt); }
}
export function build(ctx = {}) { const S = new WestWork(3); S.slab([[-2, -0.5], [2, -0.5], [2, 0.5], [-2, 0.5]], 0, () => 1.5, { style: 'bedded', bed: 0.05 }); const G = S.finish('sample', ctx.mat, ctx.mat); G.userData.near({ position: { x: 0, y: 1, z: 4 } }); return G; }
