// Shafts of daylight below the light holes of a vault, seen in dust and steam: thin crossed leaves, bright above and gone before the
// floor, their sides fading out. Added light only; they weaken as the day goes (scene: M.beam.opacity).
import { Group } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
export const meta = {
  id: 'kazerun-bazaar/beams', name: { fa: 'پرتو نور زیر نورگیر', en: 'Shaft of light under a light hole' }, kind: 'prop', place: 'kazerun-bazaar', made: 'code',
  size: { w: 0.8, d: 0.8, h: 3 }, sources: ['places/kazerun-bazaar/NOTES.md#the-old-bazaar'], budget: { tris: 48 },
};
// from (x, y, z) down to y1, leaning by (dx, dz); r0, r1: half width above and below; k: strength
export function beam(B, x, y, z, y1, { r0 = 0.17, r1 = 0.4, dx = 0.35, dz = 0.2, k = 0.3, n = 3 } = {}) {
  const b = B.of('beam');
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI + 0.3, c = Math.cos(a), s = Math.sin(a), col = [1, 0.97, 0.91].map((v) => v * k / n * 2); b.quad([x + dx + c * r1, y1, z + dz + s * r1], [x + dx - c * r1, y1, z + dz - s * r1], [x - c * r0, y, z - s * r0], [x + c * r0, y, z + s * r0], { uv: [[0, 0.98], [1, 0.98], [1, 0.03], [0, 0.03]], col }); }
}
// a bank of steam: wide leaves lying at a height, hardly there
export function steam(B, x, y, z, w, d, k = 0.05) { const b = B.of('steam'); for (let i = 0; i < 4; i++) { const Y = y + i * 0.28, s = 1 - i * 0.12, q = [[-w * s, -d * s], [-w * s, d * s], [w * s, d * s], [w * s, -d * s]].map(([a, c]) => [x + a + i * 0.2, Y + 0.05 * i, z + c]); b.quad(...q, { uv: [[0, 0], [0, 1], [1, 1], [1, 0]], col: [k, k * 0.97, k * 0.9] }); } }
export function build(ctx) { const B = new Bufs(); beam(B, 0, 3, 0, 0.1, { k: 0.8 }); steam(B, 0, 1, 0, 1.5, 1.5, 0.1); return B.meshes(mats(ctx), new Group()); }
