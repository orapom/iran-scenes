// The works and offices beyond the promenade's lane: long halls and low houses whose roofs the satellite picture shows, grey-green, blue-grey and pale; the
// yard wall along the row of tall trees. Walls, windows and heights are inference, the insides are not built.
import { Group } from 'three';
import { Kit, plain, offset } from './kit.js';
import { stone } from './stone-material.js';
import { wallLine } from './walls.js';
import { TOWN_ROW } from './north-plan.js';
import { northG } from './north-field.js';
import { baseHeight } from './field.js';
export const meta = {
  id: 'tang-e-tikab/works', name: { fa: 'کارگاه‌ها و خانه‌های آن سوی کوچه', en: 'Works and offices beyond the lane' }, kind: 'building', place: 'tang-e-tikab', made: 'code',
  size: { w: 226, d: 245, h: 24 }, sources: ['places/tang-e-tikab/NOTES.md#north-west-half-and-promenade'], budget: { tris: 14000 },
};
// x, z, along the lane, away from it, height, roof
export const WORKS = [[-539, -261, 17, 42, 5, '#8fa39f'], [-522, -243, 13, 46, 4.6, '#d9c9ae'], [-499, -217, 16, 30, 5, '#8fa39f'], [-481, -204, 14, 27, 5, '#7f9694'], [-489, -188, 13, 38, 4.4, '#dccdb2'], [-470, -176, 13, 38, 5.2, '#6b6d6a'], [-528, -168, 46, 60, 6, '#74756f'], [-579, -214, 28, 38, 4.6, '#c9bca4'], [-549, -320, 16, 20, 3.8, '#a9b7ae'], [-422, -124, 12, 32, 4.2, '#9db4ad'], [-448, -98, 13, 13, 4, '#6b6d6a'], [-372.6, -110.4, 9, 11, 3.6, '#93b0ac']], T = -0.72;
export function build(ctx) {
  const g = new Group(), s = new Kit(), k = new Kit();
  WORKS.forEach(([x, z, w, d, h, roof], i) => {
    const y = Math.min(...[[-1, -1], [1, 1], [1, -1], [-1, 1], [0, 0]].map(([a, b]) => baseHeight(x + a * w * 0.4, z + b * d * 0.4))); s.at(x, y, z, T).of(5).color(['#efe2c8', '#e6d9c2', '#f4ead8'][i % 3]).box(0, h / 2 - 0.6, 0, w, h + 1.2, d); s.color('#d5c8b0').box(0, 0.25, 0, w + 0.06, 1.7, d + 0.06);
    k.at(x, y, z, T).of(0); const e = w / 2 + 0.35, f = d / 2 + 0.35, R = Math.min(1.6, w * 0.09); k.color(roof); k.quad([-e, h + 0.1, f], [0, h + 0.1 + R, f], [0, h + 0.1 + R, -f], [-e, h + 0.1, -f]); k.quad([0, h + 0.1 + R, f], [e, h + 0.1, f], [e, h + 0.1, -f], [0, h + 0.1 + R, -f]); for (const q of [-1, 1]) { k.color('#dccfb8'); k.tri([-w / 2, h, q * d / 2], [w / 2, h, q * d / 2], [0, h + R, q * d / 2], [0, 0, q]); }
    for (let c = -d / 2 + 2.4; c < d / 2 - 1.6; c += 4.4) for (const q of [-1, 1]) { k.color('#d9d2c4').box(q * (w / 2 + 0.01), h - 1.35, c, 0.08, 1.05, 1.9); k.color('#1b2124').box(q * (w / 2 + 0.04), h - 1.35, c, 0.06, 0.9, 1.7); k.color('#8b9092'); for (const b of [-0.5, 0, 0.5]) k.box(q * (w / 2 + 0.08), h - 1.35, c + b, 0.03, 0.92, 0.04); }
    for (const q of [-1, 1]) { k.color('#5c6a6e').box(0, 1.35, q * (d / 2 + 0.03), Math.min(3.2, w * 0.3), 2.7, 0.1); }
  });
  s.m = k.m = null; wallLine(s, { pts: offset(TOWN_ROW.slice(1), 4.6), top: (x, z) => northG(x, z) + 2.3, t: 0.3, base: northG, kind: 5, cap: 5, color: '#e2d6bd' });
  g.add(s.mesh(stone(ctx), 'works'), k.mesh(plain(ctx), 'works-roofs')); return g;
}
