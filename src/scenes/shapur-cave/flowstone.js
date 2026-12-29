// Flowstone at the hall's east side: a bank of basins one over the other with curtains hung over their lips, stumps on it, beside it the stalagmite like an altar, fallen stones
// round them. That it is banks and curtains, not cones, is on the plan of 1997 (fig. 6) and the pictures of 2017 and 2020; its place here is ours until the hall is built after the plan.
import { Group, Mesh } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mass, stone } from './dripstone.js';
import { build as rock } from './rock.js';
export const meta = {
  id: 'shapur-cave/flowstone', name: { fa: 'چکیده‌ها و ستون‌های آهکی', en: 'Flowstone banks and columns' }, kind: 'terrain', place: 'shapur-cave', made: 'code',
  size: { w: 12, d: 13, h: 12 }, sources: ['places/shapur-cave/NOTES.md#cave'], budget: { tris: 52000 },
};
export function build(ctx) {
  const g = new Group(), y = -12.3, L = [], put = (x, z, o) => L.push(mass({ x, z, y, foot: 0.3, head: 0, ...o })); g.name = 'flowstone';
  // the bank, each step a body with a flat head that overhangs a little; the highest at the back
  for (const [x, z, rx, rz, h, s] of [[14.6, -72.5, 4.6, 5.6, 3.4, 31], [11.6, -70.4, 3.0, 2.6, 2.1, 33], [11.4, -74.6, 2.8, 2.3, 2.6, 35], [9.4, -72.3, 2.2, 2.5, 1.35, 37], [8.2, -74.9, 1.6, 1.3, 0.9, 39], [9.0, -69.3, 1.5, 1.2, 0.8, 41]]) put(x, z, { rx, rz, h, seed: s, nu: 110, nv: 34, top: true, foot: 0.12, flute: 0.035, tint: 0.7, steps: 0.42 });
  // the stalagmite like an altar, 4 m high (Garosi's section), and lesser stumps
  put(7.6, -76.2, { rx: 0.95, rz: 0.75, h: 4.2, seed: 45, nu: 84, nv: 60, top: true, foot: 0.7, tint: 0.4, flute: 0.08, steps: 0.55 }); put(10.4, -71.0, { y: -10.7, rx: 0.42, h: 1.9, seed: 51, nu: 44, nv: 30, top: true, tint: 0.3, flute: 0.07, steps: 0.4 }); put(12.6, -73.4, { y: -9.6, rx: 0.6, h: 3.1, seed: 47, nu: 52, nv: 40, top: true, tint: 0.4, flute: 0.07, steps: 0.45 }); put(6.6, -72.8, { rx: 0.34, h: 1.1, seed: 53, nu: 36, nv: 20, top: true, flute: 0.07, steps: 0.3 });
  let q = 7; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 60; i++) { const a = rnd() * 6.283, r = 7.5 * Math.sqrt(rnd()), k = 0.07 + 0.26 * rnd() ** 3; L.push(stone({ x: 8.2 + Math.cos(a) * r, y: -12.0, z: -72 + Math.sin(a) * r, k, seed: 80 + i })); }
  const m = new Mesh(mergeGeometries(L), rock(ctx, { kind: 'stone', vertexColors: true, bump: 0.8 })); g.add(m); return g;
}
