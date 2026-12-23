// Picnic platforms on the lawns: square ones some 2.6 m wide, turned all the same way, and six round slabs in a ring. They throw no shadow on the
// satellite picture, so they are low and have no roof; height and tiles are inference.
import { Group } from 'three';
import { Kit } from './kit.js';
import { stone } from './stone-material.js';
import { PADS, PAD_TURN, ROUNDS } from './north-plan.js';
import { northG, PAD_UP } from './north-field.js';
export const meta = {
  id: 'tang-e-tikab/picnic-pads', name: { fa: 'سکوهای نشیمن روی چمن', en: 'Picnic platforms on the lawns' }, kind: 'building-part', place: 'tang-e-tikab', made: 'code',
  size: { w: 172, d: 191, h: 17 }, sources: ['places/tang-e-tikab/NOTES.md#north-west-half-and-promenade'], budget: { tris: 8000 },
};
export function build(ctx) {
  const k = new Kit(), g = new Group(); PADS.forEach(([x, z, w], i) => { const y = northG(x, z), t = [0xf4, 0xec, 0xf0][i % 3] / 255; k.at(x, y, z, PAD_TURN).of(5); k.color('#cfc6b4').box(0, PAD_UP / 2 - 0.29, 0, w - 0.12, PAD_UP + 0.46, w - 0.12); k.color('#ffffff').box(0, PAD_UP - 0.03, 0, w, 0.06, w);
    k.of(9).col = [1.5 * t, 1.55 * t, 1.65 * t]; const h = w / 2 - 0.16, e = PAD_UP + 0.004; k.quad([-h, e, h], [h, e, h], [h, e, -h], [-h, e, -h], [0.3, 0.2], [0.3 + 2 * h, 0.2 + 2 * h]); });
  ROUNDS.forEach(([x, z, r]) => { const y = northG(x, z), e = PAD_UP - 0.06; k.at(x, y, z).of(5).color('#fdf6e8').tube([[0, -0.4, 0, r - 0.05], [0, e - 0.06, 0, r - 0.05], [0, e - 0.05, 0, r], [0, e, 0, r]], 28); });
  g.add(k.mesh(stone(ctx), 'picnic-pads')); return g;
}
