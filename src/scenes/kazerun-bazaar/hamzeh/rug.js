// A small flat-woven rug of the tribes round Kazerun: madder and indigo bands with stepped lozenges, cream ends, a fringe. The pattern is ours, of the plain kind.
import { Group } from 'three';
import { Bufs } from '../geo.js';
import { mats } from '../mats.js';
export const meta = { id: 'kazerun-bazaar/rug', name: { fa: 'گلیم کوچک', en: 'Small flat-woven rug' }, kind: 'prop', place: 'kazerun-bazaar', made: 'code', size: { w: 2.1, d: 0.95, h: 0.01 }, sources: ['places/kazerun-bazaar/NOTES.md#shah-hamzeh-court'], budget: { tris: 700 } };
const RED = [0.32, 0.07, 0.05], BLUE = [0.06, 0.09, 0.2], CREAM = [0.72, 0.64, 0.48], OCHRE = [0.5, 0.31, 0.1], DARK = [0.09, 0.06, 0.05];
export function rug(B, x, z, w, d, { y = 0.03, sky = 0.3, lamp = 0.6 } = {}) {
  const c = B.of('cloth'), q = (a0, a1, b0, b1, col, k = 0) => c.quad([x + a0, y + k * 0.0012, z + b1], [x + a1, y + k * 0.0012, z + b1], [x + a1, y + k * 0.0012, z + b0], [x + a0, y + k * 0.0012, z + b0], { col, sky, lamp, uv: [[a0, b1], [a1, b1], [a1, b0], [a0, b0]] }), W = w / 2, D = d / 2;
  q(-W, W, -D, D, RED); for (const s of [-1, 1]) { q(s < 0 ? -W : W - 0.07, s < 0 ? -W + 0.07 : W, -D, D, CREAM, 1); q(-W + 0.07, W - 0.07, s < 0 ? -D : D - 0.06, s < 0 ? -D + 0.06 : D, DARK, 1); }
  const n = Math.max(2, Math.round((w - 0.3) / 0.42)), s = (w - 0.3) / n; for (let i = 0; i < n; i++) { const m = -W + 0.15 + (i + 0.5) * s; for (let k = 0; k < 5; k++) { const a = s * 0.47 * (1 - k / 5), b = (D - 0.09) * ((k + 1) / 5); q(m - a, m + a, -b, b, k ? (i % 2 ? BLUE : DARK) : i % 2 ? BLUE : DARK, 2); } q(m - s * 0.17, m + s * 0.17, -D * 0.2, D * 0.2, OCHRE, 3); q(m - s * 0.07, m + s * 0.07, -D * 0.34, D * 0.34, CREAM, 4); }
  for (let i = 0; i < 24; i++) for (const e of [-1, 1]) { const b = -D + (i + 0.5) / 24 * d; q(e < 0 ? -W - 0.05 : W, e < 0 ? -W : W + 0.05, b - 0.007, b + 0.007, CREAM); }
}
export function build(ctx) { const B = new Bufs(); rug(B, 0, 0, 2.1, 0.95, { sky: 1 }); return B.meshes(mats(ctx), new Group()); }
