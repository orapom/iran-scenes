// The white plastic crowd barriers that edge the carpet fields and the lanes to the gates (gates-07, 08, 12, 26).
import { Group } from 'three';
import { Kit, onWall } from './kit.js';
import { FIELDS } from './plaza.js';
import { free } from './bounds.js';
import { gateMaterials, hookNight } from './materials.js';

export const meta = {
  id: 'masjid-al-haram/barrier', name: { fa: 'نردهٔ پلاستیکی', en: 'Plastic crowd barrier' }, kind: 'prop', place: 'masjid-al-haram', made: 'code',
  size: { w: 2, d: 0.5, h: 1.05 }, sources: ['places/masjid-al-haram/notes/gates.md#plazas'], budget: { tris: 200 },
};
const D = Math.PI / 180;
export const PLACES = (() => {
  const o = [], put = (x, z, nx, nz) => { if (free(x, z, 1)) o.push([x, z, nx, nz]); };
  for (const [r0, r1, a0, a1] of FIELDS) {   // the inner edge and both ends of every field, a gap in the middle to walk in
    const r = r0 - 2.4, n = Math.floor((a1 - a0) * D * r / 2.05); for (let i = 0; i < n; i++) { if (Math.abs(i - n / 2) < 2) continue; const a = a0 * D + (i + 0.5) * 2.05 / r; put(r * Math.cos(a), r * Math.sin(a), -Math.cos(a), -Math.sin(a)); }
    for (const [a, s] of [[a0 * D - 1.6 / r0, 1], [a1 * D + 1.6 / r0, -1]]) for (let q = r0 - 1.4; q < r1 + 1; q += 2.05) put(q * Math.cos(a), q * Math.sin(a), s * Math.sin(a), -s * Math.cos(a));
  } return o;
})();
export function build(ctx, { at = ctx.M ? PLACES : [[0, 0, 0, 1]] } = {}) {
  const mats = gateMaterials(ctx), G = new Group(), k = new Kit(), W = '#f1f2f1'; G.name = 'barriers';
  k.box('trim', -1, 1, 0.9, 1.05, -0.05, 0.05, W, ''); k.box('trim', -1, 1, 0.24, 0.44, -0.05, 0.05, W, '');
  for (let i = 0; i <= 7; i++) { const x = -0.96 + i * 0.274; k.box('trim', x - 0.045, x + 0.045, 0.44, 0.9, -0.035, 0.035, W, 'td'); }
  for (const s of [-0.7, 0.7]) { k.box('trim', s - 0.07, s + 0.07, 0, 0.1, -0.28, 0.28, W, 'd'); k.box('trim', s - 0.06, s + 0.06, 0.1, 0.24, -0.05, 0.05, W, 'td'); }
  k.into(G, mats, { list: at.map(([x, z, a, b]) => onWall(x, z, a, b)), name: 'barrier' }); return hookNight(G, ctx);
}
