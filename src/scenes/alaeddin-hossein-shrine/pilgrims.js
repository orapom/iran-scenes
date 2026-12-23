// People inside, from the shared library (palette 'shrine'; photos int2015-1, rf00, bl03, bl04, nd24): a few men before the
// zarih's south side, women on its north, some sitting on the carpets, people at prayer in the south hall facing the
// qibla (compass 237 from Shiraz, worked out on the sphere), a few walking the porticos. Nobody stands in a doorway.
import { Group } from 'three';
import { makePeople } from '../../lib/people.js';
import { inside } from './inside.js';
import { FLOOR } from './inner-plan.js';
import { NORTH } from './plan.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/pilgrims', name: { fa: 'زائران درون حرم', en: 'Pilgrims inside' },
  kind: 'person', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 40, d: 36, h: 1.8 },
  sources: ['src/lib/people/README.md', 'reference photos int2015-1, rf00, bl03, bl04, nd24 (SOURCES.md)'],
  budget: { tris: 150000 },
};
export function build(ctx) {
  const I = inside(ctx), P = Math.PI, qibla = -((237.4 - NORTH - 180) * P / 180), G = new Group(), y = FLOOR + 0.01, pt = (L, o) => ({ points: L.map(([x, z, rot, pose, outfit], i) => ({ x, y, z, rot, pose, outfit, seed: i + 3 })), move: false, lod: { near: 8, far: 20 }, palette: 'shrine', still: ctx.STILL, ...o });
  const sets = [
    makePeople(pt([[-1.15, -3.72, P, 'stand', 'shirt'], [1.05, -3.7, P, 'stand', 'jacket'], [3.0, -1.2, 2.6, 'stand', 'shirt'], [-3.0, 2.4, qibla, 'prayStand', 'jacket'], [-6.6, 1.0, 0.8, 'sitCross', 'coat'], [6.9, -0.9, -1.9, 'sitCross', 'shirt'], [3.1, 1.0, -1.3, 'sitCross', 'jacket'], [-6.4, -1.1, 1.2, 'sitCross', 'robe']], { seed: 31 })),
    makePeople(pt([[0.6, -7.25, 0, 'stand', 'chadorWhite'], [-0.7, -7.3, 0.1, 'stand', 'chador'], [-4.6, -7.2, 1.0, 'sitCross', 'chador'], [-5.5, -7.0, 0.7, 'sitCross', 'chadorWhite'], [6.0, -7.4, -1.2, 'sitCross', 'chador'], [2.6, -11.6, 0.2, 'sitCross', 'chadorWhite'], [3.5, -11.9, -0.1, 'sitCross', 'chador'], [-2.8, -12.4, qibla, 'sujud', 'chadorWhite']], { seed: 32 })),
    makePeople(pt([[-14, -14, qibla, 'prayStand', 'shirt'], [-13.1, -14, qibla, 'ruku', 'jacket'], [-12.2, -14, qibla, 'prayStand', 'shirt'], [-16, -19, qibla, 'sujud', 'shirt'], [-9.5, -17.5, 0.6, 'sitCross', 'coat'], [14, -15, qibla, 'prayStand', 'jacket'], [15.2, -15, qibla, 'prayStand', 'shirt'], [12.4, -25.2, qibla, 'prayStand', 'chadorWhite'], [11.3, -25.2, qibla, 'sujud', 'chadorWhite'], [6, -27.4, 2.7, 'sitCross', 'chador'], [18.6, -23.4, 1.6, 'sitCross', 'chador'], [-20, -26, 1.2, 'sitCross', 'jacket']], { seed: 33 })),
    makePeople({ seed: 34, count: 3, area: { x: [10.4, 12.2], z: [-7, 6] }, ground: () => y, lod: { near: 8, far: 20 }, palette: 'shrine', still: ctx.STILL, poses: { walk: 1 } }), makePeople({ seed: 35, count: 3, area: { x: [-11.4, -9.9], z: [-7, 6] }, ground: () => y, lod: { near: 8, far: 20 }, palette: 'shrine', still: ctx.STILL, poses: { walk: 1 } }), makePeople({ seed: 36, count: 5, area: { x: [-14, 14], z: [-19.5, -13] }, ground: () => y, lod: { near: 8, far: 20 }, palette: 'shrine', still: ctx.STILL, poses: { walk: 0.6, stand: 0.4 } }),
  ];
  // a few in the north hall: men in the front part, women beyond the screens
  sets.push(makePeople(pt([[-3.1, -45.5, qibla, 'prayStand', 'shirt'], [-2.3, -45.6, qibla, 'ruku', 'jacket'], [6.4, -47.2, qibla, 'sujud', 'shirt'], [9.8, -43.4, 2.2, 'sitCross', 'coat'], [10.8, -44.0, -2.4, 'sitCross', 'jacket'], [-11.6, -52.4, 0.9, 'sitCross', 'robe'], [-10.6, -51.6, -2.2, 'sitCross', 'shirt'], [2.6, -55.2, qibla, 'prayStand', 'jacket'], [16.2, -57.6, qibla, 'sujud', 'shirt']].map(([x, z, ...r]) => [x, z, ...r]), { seed: 39 })), makePeople(pt([[-5.2, -68.6, qibla, 'prayStand', 'chadorWhite'], [-4.3, -68.7, qibla, 'prayStand', 'chador'], [-7.6, -70.2, qibla, 'sujud', 'chadorWhite'], [3.1, -71.4, 0.8, 'sitCross', 'chador'], [4.1, -71.0, -1.9, 'sitCross', 'chadorWhite']], { seed: 40 })));
  // people praying together in the south hall: two rows of men behind the one who leads, a row of women farther back, shoulder to shoulder
  { const F = [Math.sin(qibla), Math.cos(qibla)], R = [Math.cos(qibla), -Math.sin(qibla)], at = (r, b) => [-6 + R[0] * r - F[0] * b, -19 + R[1] * r - F[1] * b], pose = 'prayStand', L = [[...at(0, -1.7), qibla, pose, 'robe']], W = []; for (const [b, n] of [[0, 7], [1.35, 6]]) for (let i = 0; i < n; i++) L.push([...at((i - (n - 1) / 2) * 0.72 + (b ? 0.1 : 0), b + (i * 7 % 3) * 0.03), qibla, pose, ['shirt', 'jacket', 'shirt', 'coat', 'shirt', 'jacket', 'shirt'][(i + (b ? 2 : 0)) % 7]]); for (let i = 0; i < 6; i++) W.push([...at((i - 2.5) * 0.78, 4.6 + (i % 2) * 0.04), qibla, pose, i % 3 ? 'chadorWhite' : 'chador']); sets.push(makePeople(pt(L, { seed: 37 })), makePeople(pt(W, { seed: 38 }))); }
  for (const s of sets) G.add(s.group); G.name = 'pilgrims'; void I;
  G.userData.update = (t, dt, cam) => { for (const s of sets) s.update(t, dt, G.userData.eye ? { position: G.userData.eye } : cam); }   // eye: where the walker really is;
  G.userData.applyColors = (col, n) => { const l = I.S.U.uLamp.value, k = 0.02 + 0.2 * l; for (const s of sets) { s.applyColors(col, n); s.setFill?.(k, k * 0.95, k * 0.85); } }; return G;
}
