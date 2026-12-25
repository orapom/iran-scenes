// Visitors, from the shared people library (palette 'shrine'; photos nd22, nd10, fk3, bl18): women in black chador or
// manteau and scarf, men in shirts and jackets, families; in the inner court, through the way in and over the square,
// a few sitting on the benches' edge of the bed. None stands close to the opening camera.
import { Group } from 'three';
import { makePeople as make } from '../../lib/people.js';
import { takes } from './cull.js';
import { shared } from './context.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/visitors', name: { fa: 'زائران', en: 'Visitors' },
  kind: 'person', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 60, d: 90, h: 1.8 },
  sources: ['src/lib/people/README.md', 'reference photos nd22, nd10, fk3, bl18 (SOURCES.md)'],
  budget: { tris: 150000 },
};
const makePeople = (o) => { const s = make(o); takes(s.group, o); return s; };
export function build(ctx) {
  const { U } = shared(ctx), common = { palette: 'shrine', lod: { near: 10, far: 28 }, still: ctx.STILL, groups: { family: 0.12, pair: 0.25 } }, w = { walk: 0.62, stand: 0.36, phone: 0.02 };
  const sets = [
    makePeople({ ...common, seed: 21, count: 22, area: { x: [-12, 12], z: [15.5, 31] }, poses: w }),
    makePeople({ ...common, seed: 22, count: 7, area: { x: [-11, -6], z: [28, 42] }, poses: w }),
    makePeople({ ...common, seed: 23, count: 9, area: { poly: [[-28, 39], [-13, 39], [-13, 46.5], [-28, 49]] }, poses: w }),
    makePeople({ ...common, seed: 24, count: 9, area: { poly: [[13, 50], [32, 50], [32, 72], [22, 72]] }, poses: w }),
    makePeople({ ...common, lod: { near: 15, far: 42 }, seed: 25, count: 15, area: { poly: [[29, 12], [43, 10], [38.6, -7], [38.6, -19], [46, -36], [40.6, -38], [32, -44], [28.6, -50], [28.6, 10]] }, poses: w }),
    // the east court's north part, the pavement of Sheikh Ruzbehan street, the pavement before the portals
    makePeople({ ...common, lod: { near: 15, far: 42 }, seed: 29, count: 5, area: { poly: [[29, -66], [46, -66], [46, -96], [42, -96], [41.6, -74], [29, -74]] }, poses: w }),
    makePeople({ ...common, seed: 30, count: 7, area: { poly: [[66.2, 0], [68.4, 0], [73.6, -22], [77, -42], [77.6, -90], [76.4, -90], [76.2, -44], [71.6, -26]] }, poses: { walk: 0.9, stand: 0.1 } }),
    makePeople({ ...common, seed: 31, count: 9, area: { poly: [[-20, 86], [30, 85], [30, 95], [-16, 94]] }, poses: { walk: 0.75, stand: 0.25 } }),
    makePeople({ ...common, seed: 26, points: [[-0.9, 13.6, 0.1, 'stand'], [1.0, 13.7, -0.2, 'stand'], [-8.6, 9.6, 1.5, 'walk'], [9.3, 9.9, -1.5, 'stand']].map(([x, z, rot, pose], i) => ({ x, y: 0.02, z, rot, pose, seed: i })), move: false }),
  ];
  // men in a loose ring by the women's cabin, as on nd22; two women sitting on the ground, others on the bench and the bed's stone edge
  const ring = [[-16.6, 41.2], [-15.7, 41.9], [-15.3, 42.9], [-15.9, 43.8], [-17.0, 44.0], [-17.9, 43.3], [-18.0, 42.1]].map(([x, z], i) => ({ x, z, rot: Math.atan2(-16.6 - x, 42.6 - z), pose: 'stand', outfit: ['jacket', 'coat', 'shirt', 'jacket', 'robe', 'jacket', 'shirt'][i], seed: i + 40 }));
  const sit = [[-20.4, 45.05, 0.2, 'sitLedge', 'chador', 0.02], [-19.6, 45.05, -0.1, 'sitLedge', 'chador', 0.02], [6.3, 45.75, 0.1, 'sitLedge', 'shirt', 0.16], [7.1, 45.75, -0.2, 'sitLedge', 'jacket', 0.16], [10.9, 45.75, 0, 'sitLedge', 'chador', 0.16], [20.2, 53.6, 2.7, 'sitCross', 'chador', 0], [21.1, 53.9, -2.6, 'sitCross', 'chador', 0], [20.9, 52.9, 0.2, 'sitCross', 'girlScarf', 0]].map(([x, z, rot, pose, outfit, y], i) => ({ x, y, z, rot, pose, outfit, seed: i + 60 }));
  sets.push(makePeople({ ...common, seed: 27, points: ring, move: false }), makePeople({ ...common, seed: 28, points: sit, move: false }));
  // two at the water coolers of the east court, one drinking on the court's side, one on the south side
  sets.push(makePeople({ ...common, lod: { near: 15, far: 42 }, seed: 33, points: [[44.35, -4.5, Math.PI / 2, 'stand'], [45.5, -3.3, Math.PI, 'stand']].map(([x, z, rot, pose], i) => ({ x, y: 0.02, z, rot, pose, seed: i + 60 })), move: false }));
  const G = new Group(); G.name = meta.id; for (const s of sets) G.add(s.group); G.userData.away = [4, 5, 6, 7, sets.length - 1].map((i) => sets[i].group);   // those no eye in the set view can see
  let n = 0; G.userData.update = (t, dt, camera) => { n++; for (const s of sets) if (!s.group.userData.unseen || (n + s.group.id) % 12 === 0) s.update(t, dt, G.userData.eye ? { position: G.userData.eye } : camera); };
  G.userData.applyColors = (col, night) => { const l = U.uLamp.value; for (const s of sets) { s.applyColors(col, night); s.setFill?.(0.34 * l, 0.32 * l, 0.28 * l); } }; return G;
}
