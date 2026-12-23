// Before the gate: the dead tree that was left standing with its sawn limbs, the low wall of cream stone that runs from the gate along the lawn, and the
// notice posts (tange-tikab-of-kazerun-4.jpg, -5.jpg, -7.jpg). The asphalt, kerbs and paving themselves are car-park.js.
import { Group } from 'three';
import { Kit, plain } from './kit.js';
import { stone } from './stone-material.js';
import { wallLine } from './walls.js';
import { floorY } from './field.js';
export const meta = {
  id: 'tang-e-tikab/forecourt', name: { fa: 'جلوخان سردر', en: 'Forecourt of the gate' }, kind: 'building-part', place: 'tang-e-tikab', made: 'code',
  size: { w: 23, d: 40, h: 5.6 }, sources: ['places/tang-e-tikab/NOTES.md#gate-and-tunnel'], budget: { tris: 3000 },
};
export const STUMP = [-167.6, 87.2];
export const GATE_WALLS = [{ pts: [[-149.6, 92.6], [-147.6, 98.6], [-146.6, 106], [-143, 112.6]], top: (x, z) => floorY(x, z) + 0.5, t: 0.4, base: floorY }, { pts: [[-155.4, 83.4], [-158.6, 81.6], [-162.6, 80.2]], top: (x, z) => floorY(x, z) + 0.45, t: 0.4, base: floorY }];
export function build(ctx) {
  const g = new Group(), k = new Kit(), s = new Kit(); for (const w of GATE_WALLS) wallLine(s, w);
  const [x, z] = STUMP; k.at(x, floorY(x, z) + 0.1, z, 0.6).of(1).color('#a79a84').tube([[0, -0.2, 0, 0.34], [0.02, 0.3, 0, 0.25], [0.1, 1.2, 0.04, 0.2], [0.05, 2.2, 0.08, 0.19], [0.22, 3.1, 0.1, 0.17], [0.34, 4.1, 0.12, 0.13], [0.62, 5.0, 0.1, 0.09], [0.66, 5.2, 0.1, 0.08]], 11); k.tube([[0.08, 2.1, 0.08, 0.12], [-0.28, 2.5, 0.1, 0.11], [-0.42, 2.9, 0.12, 0.1]], 9); k.tube([[0.3, 3.7, 0.12, 0.09], [0.12, 4.2, 0.2, 0.075], [0.1, 4.5, 0.24, 0.07]], 8); k.color('#d6c6a4').tube([[-0.42, 2.89, 0.12, 0.098], [-0.425, 2.91, 0.12, 0.096]], 9);
  g.add(s.mesh(stone(ctx), 'gate-walls'), k.mesh(plain(ctx), 'stump')); return g;
}
