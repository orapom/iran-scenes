// People inside, from the shared library (palette 'shrine'; photos int2015-1, rf00, bl03, bl04, nd24): a few men before the
// zarih's south side, women on its north, some sitting on the carpets, people at prayer in the south hall facing the
// qibla (compass 237 from Shiraz, worked out on the sphere), a few walking the porticos. Nobody stands in a doorway.
import { Group } from 'three';
import { makePeople as make, PALETTES } from '../../lib/people.js';
import { takes } from './cull.js';
import { indoors } from './indoors.js';
import { inside } from './inside.js';
import { DZ, FLOOR } from './inner-plan.js';
import { NORTH } from './plan.js';
import { prayerStones } from './prayer-stones.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/pilgrims', name: { fa: 'زائران درون حرم', en: 'Pilgrims inside' },
  kind: 'person', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 40, d: 36, h: 1.8 },
  sources: ['src/lib/people/README.md', 'reference photos int2015-1, rf00, bl03, bl04, nd24 (SOURCES.md)'],
  budget: { tris: 150000 },
};
// nobody wears shoes on the carpets: socks in grey, black, navy and white (dh-hall-prayer), in the shapes the library has
const SOCKS = ['#3a3b3e', '#1c1d20', '#55575b', '#23283a', '#8c9296', '#d6d4cd', '#2a2a2c', '#6d6a64'], SHOELESS = { ...PALETTES.shrine, colors: Object.fromEntries(Object.entries(PALETTES.shrine.colors).map(([k, c]) => [k, c.shoe ? { ...c, shoe: SOCKS } : c])) };
const makePeople = (o) => { const s = make(o); takes(s.group, o, FLOOR); s.group.traverse((q) => { if (q.isMesh) indoors(q.material); }); indoors(s.material); return s; };
export function build(ctx) {
  const I = inside(ctx), P = Math.PI, qibla = -((237.4 - NORTH - 180) * P / 180), G = new Group(), y = FLOOR + 0.01, alone = [], pt = (L, o) => (o.row || alone.push(...L), { points: L.map(([x, z, rot, pose, outfit], i) => ({ x, y, z, rot, pose, outfit, seed: i + 3 })), move: false, lod: { near: 8, far: 20 }, palette: SHOELESS, still: ctx.STILL, ...o });
  const sets = [
    makePeople(pt([[-1.15, -3.72, P, 'stand', 'shirt'], [1.05, -3.7, P, 'stand', 'jacket'], [3.0, -1.2, 2.6, 'stand', 'shirt'], [-3.0, 2.4, qibla, 'prayStand', 'jacket'], [-6.6, 1.0, 0.8, 'sitCross', 'coat'], [6.9, -0.9, -1.9, 'sitCross', 'shirt'], [3.1, 1.0, -1.3, 'sitCross', 'jacket'], [-6.4, -1.1, 1.2, 'sitCross', 'robe']], { seed: 31 })),
    makePeople(pt([[0.6, -7.25, 0, 'stand', 'chadorWhite'], [-0.7, -7.3, 0.1, 'stand', 'chador'], [-4.6, -7.2, 1.0, 'sitCross', 'chador'], [-5.5, -7.0, 0.7, 'sitCross', 'chadorWhite'], [6.0, -7.4, -1.2, 'sitCross', 'chador'], [-1.0, -10.6, 0.2, 'sitCross', 'chadorWhite'], [0.2, -11.4, -0.1, 'sitCross', 'chador'], [-1.4, -15.4, qibla, 'sujud', 'chadorWhite']], { seed: 32 })),
    makePeople(pt([[-14, -38.2, qibla, 'prayStand', 'shirt'], [-13.1, -38.2, qibla, 'ruku', 'jacket'], [-12.2, -38.2, qibla, 'prayStand', 'shirt'], [-16, -43.2, qibla, 'sujud', 'shirt'], [-9.5, -41.7, 0.6, 'sitCross', 'coat'], [14, -39.2, qibla, 'prayStand', 'jacket'], [15.2, -39.2, qibla, 'prayStand', 'shirt'], [12.4, -49.4, qibla, 'prayStand', 'chadorWhite'], [11.3, -49.4, qibla, 'sujud', 'chadorWhite'], [6, -51.6, 2.7, 'sitCross', 'chador'], [18.6, -47.6, 1.6, 'sitCross', 'chador'], [-20, -50.2, 1.2, 'sitCross', 'jacket']], { seed: 33 })),
    makePeople({ seed: 34, count: 3, area: { x: [10.4, 12.2], z: [-7, 6] }, ground: () => y, lod: { near: 8, far: 20 }, palette: SHOELESS, still: ctx.STILL, poses: { walk: 1 } }), makePeople({ seed: 35, count: 3, area: { x: [-11.4, -9.9], z: [-7, 6] }, ground: () => y, lod: { near: 8, far: 20 }, palette: SHOELESS, still: ctx.STILL, poses: { walk: 1 } }), makePeople({ seed: 36, count: 5, area: { x: [5, 20], z: [-19.5 + DZ, -13 + DZ] }, ground: () => y, lod: { near: 8, far: 20 }, palette: SHOELESS, still: ctx.STILL, poses: { walk: 0.6, stand: 0.4 } }),
  ];
  // the halls of piers: men in the eastern one, on the carpets or at prayer, women in the western (mehr-34, os1958, os0105)
  sets.push(makePeople(pt([[15.6, -19.6, 0.3, 'sitCross', 'robe'], [16.7, -20.1, -0.1, 'sitCross', 'coat'], [17.9, -19.9, -0.3, 'sitCross', 'jacket'], [19.0, -19.2, -0.6, 'sitCross', 'shirt'], [21.6, -24.6, qibla, 'sujud', 'shirt'], [12.2, -26.0, qibla, 'prayStand', 'jacket'], [12.6, -12.4, 2.2, 'sitCross', 'shirt'], [11.0, -21.6, -0.9, 'stand', 'coat']], { seed: 41 })), makePeople(pt([[-13.0, -17.2, 0.9, 'sitCross', 'chador'], [-14.1, -17.6, 0.5, 'sitCross', 'chadorWhite'], [-18.6, -20.4, qibla, 'prayStand', 'chadorWhite'], [-19.5, -20.5, qibla, 'sujud', 'chador'], [-21.8, -12.0, 1.4, 'sitCross', 'chador'], [-11.6, -26.4, -1.1, 'stand', 'chador']], { seed: 42 })));
  // a few in the north hall: men in the front part, women beyond the screens
  sets.push(makePeople(pt([[-3.1, -61.7, qibla, 'prayStand', 'shirt'], [-2.3, -61.7, qibla, 'ruku', 'jacket'], [6.4, -62.6, qibla, 'sujud', 'shirt'], [9.8, -60.5, 2.2, 'sitCross', 'coat'], [10.8, -60.8, -2.4, 'sitCross', 'jacket'], [-11.6, -65.5, 0.9, 'sitCross', 'robe'], [-10.6, -65.0, -2.2, 'sitCross', 'shirt'], [2.6, -67.0, qibla, 'prayStand', 'jacket'], [16.2, -68.3, qibla, 'sujud', 'shirt']].map(([x, z, ...r]) => [x, z, ...r]), { seed: 39 })), makePeople(pt([[-5.2, -75.5, qibla, 'prayStand', 'chadorWhite'], [-4.3, -75.6, qibla, 'prayStand', 'chador'], [-7.6, -76.9, qibla, 'sujud', 'chadorWhite'], [3.1, -78.0, 0.8, 'sitCross', 'chador'], [4.1, -77.7, -1.9, 'sitCross', 'chadorWhite']], { seed: 40 })));
  // people praying together in the south hall: two rows of men behind the one who leads, a row of women farther back, shoulder to shoulder
  { const F = [Math.sin(qibla), Math.cos(qibla)], R = [Math.cos(qibla), -Math.sin(qibla)], at = (r, b) => [-6 + R[0] * r - F[0] * b, -19 + DZ + R[1] * r - F[1] * b], pose = 'prayStand', tie = (n, step, b, r = 0) => [...at(r, b), qibla, n * step + 0.3], L = [[...at(0, -1.7), qibla, pose, 'robe']], W = []; for (const [b, n] of [[0, 9], [1.3, 9]]) for (let i = 0; i < n; i++) L.push([...at((i - (n - 1) / 2) * 0.68, b), qibla, pose, ['shirt', 'jacket', 'shirt', 'coat', 'shirt', 'jacket', 'shirt'][(i + (b ? 2 : 0)) % 7]]); for (let i = 0; i < 8; i++) W.push([...at(1.36 + (i - 3.5) * 0.72, 8.64), qibla, pose, i % 3 ? 'chadorWhite' : 'chador']); sets.push(makePeople(pt(L, { seed: 37, row: true })), makePeople(pt(W, { seed: 38, row: true }))); G.add(prayerStones(ctx, [...L, ...W], [tie(9, 0.68, 0), tie(9, 0.68, 1.3), tie(8, 0.72, 8.64, 1.36), tie(1, 0.7, -1.7)])); }
  G.add(prayerStones(ctx, alone));   // a clay tablet before everybody who prays alone
  for (const s of sets) G.add(s.group); G.name = 'pilgrims'; void I;
  let n = 0; G.userData.update = (t, dt, cam) => { n++; for (const s of sets) if (!s.group.userData.unseen || (n + s.group.id) % 12 === 0) s.update(t, dt, G.userData.eye ? { position: G.userData.eye } : cam); }   // eye: where the walker really is;
  G.userData.applyColors = (col, n) => { const l = I.S.U.uLamp.value, k = 0.09 + 0.14 * l; for (const s of sets) { s.applyColors(col, n); s.setFill?.(k, k * 1.02, k * 0.98); } }; return G;
}
