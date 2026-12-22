// The shrine's pigeons, from the shared bird library (src/lib/birds.js, rock pigeons): a flock circling between the
// gold dome and the clock tower, others along the arcades' coping and the top of the gold front, a few walking on the
// paving of the east court. (The engine's shared flock is sent out of sight; these replace it.)
import { Group } from 'three';
import { makeBirds } from '../../lib/birds.js';
import { COURT, FRONT, PLATFORM, WALL_H } from './plan.js';
import { shared } from './context.js';

export const meta = {
  id: 'imam-ali-shrine/pigeons', name: { fa: 'کبوترهای حرم', en: 'The shrine pigeons' },
  kind: 'animal', place: 'imam-ali-shrine', made: 'code',
  size: { w: 78, d: 83, h: 40 },
  sources: ['src/lib/birds/README.md', 'reference photos c01, b09 (SOURCES.md)'],
  budget: { tris: 40000 },
};

export function build(ctx) {
  void shared;
  const common = { species: 'rockPigeon', lod: { near: 14 }, still: ctx.STILL };
  const C = COURT, Y = WALL_H + 0.02;
  const perches = [
    { a: [C.x0 + 2, Y, C.z0 - 0.05], b: [C.x1 - 2, Y, C.z0 - 0.05] }, { a: [C.x0 + 2, Y, C.z1 + 0.05], b: [C.x1 - 2, Y, C.z1 + 0.05] },
    { a: [C.x1 + 0.05, Y, C.z0 + 2], b: [C.x1 + 0.05, Y, -7] }, { a: [C.x1 + 0.05, Y, 7], b: [C.x1 + 0.05, Y, C.z1 - 2] },
    { a: [FRONT.x + 1.6, FRONT.midH - 0.1, -FRONT.mid + 1], b: [FRONT.x + 1.6, FRONT.midH - 0.1, FRONT.mid - 1] },
  ];
  const sky = { center: [30, 30, 0], r: 22, y: [22, 34] };
  const sets = [
    makeBirds({ ...common, seed: 5151, mode: 'flock', count: 40, circle: true, area: sky }),
    makeBirds({ ...common, seed: 5152, mode: 'perch', count: 70, perches, sky }),
    makeBirds({ ...common, seed: 5153, mode: 'ground', count: 12, area: { x: [PLATFORM.x1 + 1.5, C.x1 - 2], z: [-14, 14] }, sky }),
  ];
  const G = new Group(); G.name = meta.id; for (const s of sets) G.add(s.group);
  G.userData.update = (t, dt, camera) => { for (const s of sets) s.update(t, dt, camera); };
  G.userData.applyColors = (col, night) => { for (const s of sets) s.applyColors(col, night); };
  return G;
}
