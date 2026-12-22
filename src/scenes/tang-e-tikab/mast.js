// The high lighting mast in the grove, painted turquoise: a tapering tube 27 m tall with a ring of floodlights under its head;
// and the slim galvanised pole with two lamps on the lawn before the green cabin.
import { Group } from 'three';
import { Kit, plain } from './kit.js';
import { MAST, POLE, LAWN_Y } from './site.js';
export const meta = {
  id: 'tang-e-tikab/mast', name: { fa: 'دکل نور فیروزه‌ای', en: 'Turquoise light mast' }, kind: 'prop', place: 'tang-e-tikab', made: 'code',
  size: { w: 74, d: 40, h: 28.7 }, sources: ['places/tang-e-tikab/NOTES.md#photos-solved', 'places/tang-e-tikab/NOTES.md#built-things'], budget: { tris: 1500 },
};
export function build(ctx) {
  const k = new Kit(), y = MAST.y, h = MAST.h; k.at(MAST.x, y, MAST.z);
  k.of(2).color('#a9a294').box(0, -0.7, 0, 1.4, 2, 1.4); k.of(0).color('#6fb7bd').tube([[0, 0.2, 0, 0.34], [0, h * 0.33, 0, 0.27], [0, h * 0.33 + 0.02, 0, 0.255], [0, h * 0.66, 0, 0.2], [0, h * 0.66 + 0.02, 0, 0.19], [0, h - 0.6, 0, 0.14]], 14);
  k.color('#23282a'); const N = 10, yr = h - 1.9, pts = Array.from({ length: 21 }, (_, i) => [Math.cos(i / 20 * 6.283) * 0.8, yr, Math.sin(i / 20 * 6.283) * 0.8, 0.045]); k.tube(pts, 5, false); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; k.tube([[0, yr, 0, 0.035], [Math.cos(a) * 0.8, yr, Math.sin(a) * 0.8, 0.035]], 5); }
  for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, x = Math.cos(a) * 1.05, z = Math.sin(a) * 1.05; k.of(0).color('#23282a').box(x, yr - 0.02, z, 0.2, 0.42, 0.5, -a); k.of(9).color('#e8f1ff').box(x * 1.11, yr - 0.08, z * 1.11, 0.02, 0.3, 0.4, -a); }
  k.of(0).color('#23282a').tube([[0, h - 0.6, 0, 0.42], [0, h - 0.5, 0, 0.42]], 12); k.box(0.3, h - 0.3, 0, 0.3, 0.2, 0.4); k.box(-0.3, h - 0.3, 0, 0.3, 0.2, 0.4); k.tube([[0, h - 0.1, 0, 0.45], [0, h - 0.04, 0, 0.3]], 12);
  k.at(POLE.x, LAWN_Y, POLE.z, 0.3); k.of(2).color('#cfc6b2').tube([[0, 0, 0, 0.5], [0, 0.06, 0, 0.5]], 16); k.of(0).color('#a9a89f').tube([[0, 0, 0, 0.09], [0, POLE.h * 0.5, 0, 0.075], [0, POLE.h, 0, 0.055]], 9); k.tube([[-0.5, POLE.h, 0, 0.03], [0.5, POLE.h, 0, 0.03]], 5);
  for (const s of [-1, 1]) { k.color('#4a4e50').box(s * 0.5, POLE.h - 0.02, 0, 0.4, 0.3, 0.16, s * 0.35); k.of(9).color('#fff4df').box(s * 0.5, POLE.h - 0.02, -0.09, 0.32, 0.24, 0.02, s * 0.35).of(0); }
  const g = new Group(); g.add(k.mesh(plain(ctx), 'mast')); return g;
}
