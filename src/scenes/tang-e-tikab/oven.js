// The grill beside the red cabin: brick piers, a white cement hood and top, the fire place open to the north.
import { Group } from 'three';
import { Kit, plain } from './kit.js';
import { OVEN } from './site.js';
export const meta = {
  id: 'tang-e-tikab/oven', name: { fa: 'اجاق کباب', en: 'Brick grill' }, kind: 'prop', place: 'tang-e-tikab', made: 'code',
  size: { w: 1.6, d: 2, h: 1.9 }, sources: ['places/tang-e-tikab/NOTES.md#built-things'], budget: { tris: 400 },
};
export function build(ctx) {
  const k = new Kit(); k.at(OVEN.x, OVEN.y, OVEN.z, OVEN.turn);
  k.of(2).color('#93442f'); for (const s of [-1, 1]) k.box(s * 0.62, 0.95, 0, 0.24, 1.9, 0.85); k.box(0, 0.4, 0.3, 1.0, 0.8, 0.25);
  k.color('#e4ddcf').box(0, 1.98, 0, 1.65, 0.12, 1.05); k.box(0, 0.85, 0, 1.02, 0.1, 0.8); k.color('#201a17').box(0, 1.35, 0.36, 1.0, 0.95, 0.06); k.color('#e4ddcf').box(0, 1.72, -0.3, 1.0, 0.42, 0.16); k.color('#2b2420').box(0, 0.93, -0.05, 0.8, 0.06, 0.5);
  const g = new Group(); g.add(k.mesh(plain(ctx), 'oven')); return g;
}
