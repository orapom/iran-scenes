// The mist fans of the plazas: two white round fans on a steel post with a white marble foot (gates-07, 12), turning.
import { Group } from 'three';
import { Kit, onWall } from './kit.js';
import { free } from './bounds.js';
import { gateMaterials, hookNight } from './materials.js';

export const meta = {
  id: 'masjid-al-haram/mist-fan', name: { fa: 'پنکهٔ مه‌پاش', en: 'Mist fan' }, kind: 'prop', place: 'masjid-al-haram', made: 'code',
  size: { w: 3, d: 1.1, h: 4.4 }, sources: ['places/masjid-al-haram/notes/gates.md#plazas'], budget: { tris: 500 },
};
export const PLACES = (() => {   // two rings of posts round the west side, and rows on the north plazas
  const o = []; for (const [r, a0, a1, st] of [[282, 168, 214, 5], [334, 184, 214, 6], [390, 248, 294, 5], [446, 250, 292, 6]]) for (let a = a0; a <= a1; a += st) { const t = a * Math.PI / 180, x = r * Math.cos(t), z = r * Math.sin(t); if (free(x, z, 2.5)) o.push([x, z, t]); } return o;
})();
export function build(ctx, { at = ctx.M ? PLACES : [[0, 0, 1]] } = {}) {
  const mats = gateMaterials(ctx), G = new Group(), k = new Kit(); G.name = 'mist-fans';
  k.box('trim', -0.5, 0.5, 0, 0.85, -0.5, 0.5, '#eceae4', 'd'); k.box('trim', -0.56, 0.56, 0.85, 0.95, -0.56, 0.56, '#d5d2ca', ''); k.turn('trim', [[0.11, 0.9], [0.09, 3.5]], 8, { col: '#a9adb0', flat: false }); k.box('trim', -1.0, 1.0, 3.35, 3.5, -0.07, 0.07, '#a9adb0', '');
  for (const s of [-1, 1]) {
    const c = s * 0.95, y = 3.9, p = (r, a, z) => [c + r * Math.cos(a), y + r * Math.sin(a), z], n = 16;
    for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832; k.quad('trim', p(0.62, a, -0.3), p(0.62, b, -0.3), p(0.62, b, 0.25), p(0.62, a, 0.25), '#c9cbc9'); k.quad('trim', p(0.62, b, -0.3), p(0.62, a, -0.3), p(0.66, a, 0.25), p(0.66, b, 0.25), '#f2f2ef');
      k.quad('trim', p(0.55, a, 0.25), p(0.66, a, 0.25), p(0.66, b, 0.25), p(0.55, b, 0.25), '#f2f2ef'); if (i % 2 === 0) for (const z of [0.12, -0.25]) { k.quad('trim', p(0.12, a, z), p(0.56, a, z + 0.05), p(0.56, b, z - 0.05), p(0.12, b, z), '#7d8488'); k.quad('trim', p(0.12, b, z), p(0.56, b, z - 0.05), p(0.56, a, z + 0.05), p(0.12, a, z), '#5d6468'); } }
    k.box('trim', c - 0.13, c + 0.13, y - 0.13, y + 0.13, -0.42, 0.2, '#eceae4', '');
  }
  k.into(G, mats, { list: at.map(([x, z, t]) => onWall(x, z, Math.cos(t + 0.6), Math.sin(t + 0.6))), name: 'fan' }); return hookNight(G, ctx);
}
