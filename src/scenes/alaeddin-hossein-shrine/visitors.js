// Visitors, from the shared people library (palette 'shrine'; photos nd22, nd10, fk3, bl18): women in black chador or
// manteau and scarf, men in shirts and jackets, families; in the inner court, through the way in and over the square,
// a few sitting on the benches' edge of the bed. None stands close to the opening camera.
import { Group } from 'three';
import { makePeople } from '../../lib/people.js';
import { shared } from './context.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/visitors', name: { fa: 'زائران', en: 'Visitors' },
  kind: 'person', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 60, d: 90, h: 1.8 },
  sources: ['src/lib/people/README.md', 'reference photos nd22, nd10, fk3, bl18 (SOURCES.md)'],
  budget: { tris: 150000 },
};
export function build(ctx) {
  const { U } = shared(ctx), common = { palette: 'shrine', lod: { near: 10, far: 28 }, still: ctx.STILL, groups: { family: 0.12, pair: 0.25 } }, w = { walk: 0.62, stand: 0.36, phone: 0.02 };
  const sets = [
    makePeople({ ...common, seed: 21, count: 22, area: { x: [-12, 12], z: [15.5, 31] }, poses: w }),
    makePeople({ ...common, seed: 22, count: 7, area: { x: [-11, -6], z: [28, 42] }, poses: w }),
    makePeople({ ...common, seed: 23, count: 9, area: { poly: [[-28, 39], [-13, 39], [-13, 46.5], [-28, 49]] }, poses: w }),
    makePeople({ ...common, seed: 24, count: 9, area: { poly: [[13, 50], [32, 50], [32, 72], [22, 72]] }, poses: w }),
    makePeople({ ...common, seed: 25, count: 12, area: { x: [17, 32], z: [-60, 14] }, poses: w }),
    makePeople({ ...common, seed: 26, points: [[-0.9, 13.6, 0.1, 'stand'], [1.0, 13.7, -0.2, 'stand'], [-8.6, 9.6, 1.5, 'walk'], [9.3, 9.9, -1.5, 'stand']].map(([x, z, rot, pose], i) => ({ x, y: 0.02, z, rot, pose, seed: i })), move: false }),
  ];
  const G = new Group(); G.name = meta.id; for (const s of sets) G.add(s.group);
  G.userData.update = (t, dt, camera) => { for (const s of sets) s.update(t, dt, G.userData.eye ? { position: G.userData.eye } : camera); };
  G.userData.applyColors = (col, night) => { const l = U.uLamp.value; for (const s of sets) { s.applyColors(col, night); s.setFill?.(0.34 * l, 0.32 * l, 0.28 * l); } }; return G;
}
