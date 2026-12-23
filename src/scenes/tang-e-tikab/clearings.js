// Two openings in the grove west of the pool: a small crooked piece of pale paving, and a round of earth trodden bare about a clump of trees
// (satellite picture; the paving's kind is inference).
import { Group } from 'three';
import { Kit } from './kit.js';
import { stone } from './stone-material.js';
import { drape } from './drape.js';
import { floorY } from './field.js';
import { CLEARING, RING } from './west-plan.js';
import { vn3 } from './noise.js';
export const meta = {
  id: 'tang-e-tikab/clearings', name: { fa: 'گشادگی‌های باغ', en: 'Clearings in the grove' }, kind: 'terrain', place: 'tang-e-tikab', made: 'code',
  size: { w: 42, d: 33, h: 2 }, sources: ['places/tang-e-tikab/NOTES.md#west-and-south'], budget: { tris: 3000 },
};
export function build(ctx) {
  const g = new Group(), s = new Kit(), e = new Kit(), Y = (x, z) => floorY(x, z) + 0.05; s.of(4).color('#f0e4cc'); drape(s, CLEARING, Y, 2, 0.3);
  const N = 60, P = (i, f) => { const a = i / N * 6.28318, w = RING.w * (0.8 + 0.35 * vn3(Math.cos(a) * 2, 3, Math.sin(a) * 2)), r = 1 + f * w / 20, x = RING.x + Math.cos(a) * RING.rx * r, z = RING.z + Math.sin(a) * RING.rz * r; return [x, floorY(x, z) + (Math.abs(f) > 0.9 ? -0.04 : 0.055), z]; }, F = [-1, -0.6, 0, 0.6, 1]; for (let i = 0; i < N; i++) for (let j = 0; j < 4; j++) { const q = [P(i, F[j]), P(i + 1, F[j]), P(i + 1, F[j + 1]), P(i, F[j + 1])]; e.of(5).color('#c79a6c'); e.tri(q[0], q[1], q[2], [0, 1, 0], ...q.slice(0, 3).map((p) => [p[0], p[2]])); e.tri(q[0], q[2], q[3], [0, 1, 0], ...[q[0], q[2], q[3]].map((p) => [p[0], p[2]])); }
  for (const m of [s.mesh(stone(ctx), 'clearing'), e.mesh(stone(ctx), 'trodden-round')]) { m.castShadow = false; g.add(m); } return g;
}
