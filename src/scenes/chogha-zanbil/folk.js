// People: today a few visitors on the path and in the courts; in the old city priests, worshippers, workmen, women and children.
// Dress: the queen's statue and the king's stele of about 1250 BC (NOTES.md#dress) show a close gown with short sleeves, a long
// skirt with a fringed hem, a belt and a band round the hair; for the townspeople and the workmen's kilts this is inferred.
import { makePeople } from '../../lib/people.js';
import { Group } from 'three';
import { burdens } from './burdens.js';
import { SITES } from './plan.js';

const SHOES = ['#4a3626', '#5a4330', '#6b4a35'], SK = ['#c08b69', '#b07a5a', '#9c6a4c', '#86583e', '#a8714f'];
const OLD = {
  skin: SK, hair: ['#15110e', '#1c1511', '#241a13'], grey: ['#6f6a66', '#a9a49d'],
  mix: { gownMan: 0.42, gown: 0.3, kilt: 0.18, kiltBoy: 0.05, gownGirl: 0.05 }, poses: { walk: 0.46, stand: 0.18, talk: 0.12, armsFolded: 0.08, holdBag: 0.05, walkHoldBag: 0.06, sitCross: 0.05 }, groups: { family: 0.14, pair: 0.3 },
  colors: {
    gownMan: { top: ['#d8ccb0', '#c9b892', '#b58a5e', '#7e3a2a', '#44566b', '#a98f62', '#e2d8c2', '#6d4a34'], acc: ['#e2d8c2', '#7a2f24', '#2f4a68', '#c9b892'], acc2: ['#7a2f24', '#c9a24a', '#3b2c20', '#2f4a68'], shoe: SHOES },
    gown: { top: ['#c9b892', '#8f3f2c', '#3f5570', '#b07a4a', '#e2d8c2', '#7d6a3a', '#5a3040'], acc: ['#e2d8c2', '#d2b26a', '#7a2f24', '#2f4a68'], acc2: ['#c9a24a', '#7a2f24', '#2f4a68'], shoe: SHOES },
    kilt: { top: ['#d8ccb0', '#b8a27a', '#a98f62', '#8a6a48'], acc: ['#c9b892', '#6d4a34', '#e2d8c2'], acc2: ['#5a3a28', '#3b2c20'], shoe: SHOES },
    kiltBoy: { top: ['#d8ccb0', '#b8a27a'], acc: ['#c9b892'], acc2: ['#5a3a28'], shoe: SK },
    gownGirl: { top: ['#d8ccb0', '#b58a5e', '#8f3f2c'], acc: ['#e2d8c2', '#c9a24a'], acc2: ['#5a3a28'], shoe: SK },
  },
};
export function makeFolk(c) {
  const { L, era, ctx, feet } = c, now = era === 'today', R = ctx.rng(88), at = (x, z, rot, o = {}) => ({ x, y: feet.g.height(x, z), z, rot, ...o }), P = [];
  if (now) {
    for (const [x, z, r] of [[-2.2, 58.5, 2.9], [-2.9, 58.9, 3.3], [10.6, 58.2, 0.9], [-4.6, 66, 2.2], [66.5, 4.6, 4.5], [67.4, 5.3, 4.3], [40, 62, 1.2], [100, 74, 5.2], [101, 75, 5.2], [104, 73.8, 5.3], [118, 108, 0.6], [119, 108.6, 0.7], [62, 138, 4.6], [-62, 12, 1.4], [-61, 13, 1.2], [230, -72, 5.3], [232, -73, 5.3]]) P.push(at(x, z, r));
    const m = makePeople({ points: P, palette: 'city', seed: 1250, camera: c.eye, folds: true, move: false, still: ctx.STILL, mix: { manteau: 0.34, chador: 0.16, shirt: 0.22, jacket: 0.14, tshirt: 0.06, boy: 0.04, girl: 0.04 } }); return wrap([m], c);
  }
  const put = (n, f) => { for (let i = 0; i < n; i++) { const [x, z, r] = f(i); P.push(at(x, z, r ?? R() * 6.28)); } };
  put(8, (i) => [i < 2 ? 58.4 - i * 0.6 : 59.8 + i * 1.95 + (R() - 0.5), (i % 2 ? 1 : -1) * (1.2 + R() * 0.7), 4.7 + (R() - 0.5)]); put(6, () => [-55.5 - R() * 3, -6 + R() * 12, 4.7]); for (const [x, z, r, of] of [[-4.6, 57.6, 0.9, 'gownMan'], [-3.7, 58.2, 4.1, 'gown'], [-5.0, 58.7, 1.9, 'gownGirl'], [4.9, 58.4, 5.2, 'gownMan'], [4.0, 59.1, 2.2, 'gownMan'], [0.5, 55.6, 3.14, 'gown'], [7.8, 60.4, 3.6, 'kilt']]) P.push(at(x, z, r, { outfit: of })); for (let i = 0; i < 6; i++) P.push(at(-3 + i * 1.5 + R() * 0.5, 66.4 + R() * 1.7, 3.14 + (R() - 0.5) * 0.5, { pose: i % 3 === 2 ? 'stand' : 'worship', outfit: i % 2 ? 'gown' : 'gownMan' }));
  const ring = (x, z, n, mix) => { const a0 = R() * 6.28; for (let i = 0; i < n; i++) { const a = a0 + i / n * 6.28 + (R() - 0.5) * 0.4, r = 0.62 + n * 0.09; P.push(at(x + Math.sin(a) * r, z + Math.cos(a) * r, a + Math.PI + (R() - 0.5) * 0.5, { outfit: mix[i % mix.length], pose: /Boy|Girl/.test(mix[i % mix.length]) ? 'stand' : ['talk', 'armsFolded', 'stand', 'talk'][(i + n) % 4] })); } };
  for (const [x, z, n, m] of [[-26.5, 64.5, 3, ['gownMan', 'gownMan', 'kilt']], [20, 65, 4, ['gown', 'gownGirl', 'gown', 'kiltBoy']], [88, 12, 3, ['gownMan', 'gown', 'gownMan']], [103, 44, 4, ['gownMan', 'kilt', 'gownMan', 'gown']], [60, 108, 4, ['gown', 'gown', 'kiltBoy', 'gownMan']], [84, 124, 3, ['kilt', 'kilt', 'gownMan']], [44, 126, 3, ['gown', 'gownGirl', 'gown']], [503.5, -241.5, 3, ['gownMan', 'gownMan', 'gown']], [507, -233, 2, ['gown', 'gown']]]) ring(x, z, n, m);
  put(9, () => [86 + R() * 14, 10 + R() * 14, 4.7]); put(16, (i) => [100 + i * 6 + R() * 3, -8 - i * 6 + R() * 4, i % 3 ? 4 : 0.9]); put(14, () => [98 + R() * 34, 76 + R() * 40]); put(8, () => [-14 + R() * 20, -72 - R() * 8, 0]); put(6, () => [136 + R() * 40, -146 + R() * 14]);
  for (const [x, z] of [[-1.7, 53.6], [1.7, 53.6], [80.5, 19.4], [80.5, 27.6]]) P.push(at(x, z, x > 60 ? 1.6 : 0, { pose: 'stand', outfit: 'gownMan' }));
  // those who bring something: [x, z, turn, what, load, walking]; up the processional way, over the great court and between the camp and the gates
  const B = [[104, -12, 4, 'gown', 'jar', 1], [111.5, -18, 4.1, 'gownMan', 'basket', 1], [118, -26, 4, 'kilt', 'sack', 1], [129, -37, 0.9, 'gown', 'headBasket', 1], [140, -49, 4, 'kilt', 'bricks', 1], [92, 20, 4.7, 'gownMan', 'cloth', 1], [87, 31, 4.6, 'gown', 'jar', 1], [76, 23.5, 4.7, 'gownMan', 'bowl', 0], [74.6, 25.4, 4.7, 'gownMan', 'cloth', 0],
    [57, 101, 2.6, 'gown', 'jar', 1], [71, 104, 5.4, 'kilt', 'sack', 1], [88, 96, 3.6, 'gown', 'headBasket', 1], [52, 116, 0.8, 'gownMan', 'basket', 1], [97, 118, 5, 'gown', 'jar', 0], [18, 78, 3.4, 'gown', 'basket', 1], [6.4, 73, 3.3, 'gownMan', 'bowl', 1], [-60, -3, 1.6, 'gown', 'cloth', 1], [262, 57, 4.4, 'kilt', 'bricks', 1], [270, 66, 4.6, 'kilt', 'bricks', 1], [276, 82, 0.6, 'kilt', 'bricks', 0]]
    .map(([x, z, rot, outfit, load, go]) => ({ ...at(x, z, rot, { outfit, body: outfit === 'gown' ? 'woman' : 'man', scale: 1, pose: (/^(jar|headBasket)$/.test(load) ? (go ? 'walkHeadLoad' : 'headLoad') : go ? 'walkCarry' : 'carry') }), load }));
  P.push(...B);
  // at work in the palaces' courts and among the camp's goods
  for (const [id, x, z, r, o, q] of [['palace1', 38, 41, 1, 'gown', 'talk'], ['palace1', 38.9, 41.7, 4.2, 'gown', 'stand'], ['palace1', 34, 46, 2, 'kilt', 'squatPick'], ['palace1', 47, 37.5, 5, 'gownMan', 'armsFolded'], ['palace1', 45, 47, 0.6, 'gown', 'kneelPick'], ['palace3', 17, 22, 2, 'gown', 'kneelPick'], ['palace3', 24, 17, 4, 'gownMan', 'talk'], ['palace3', 23.1, 16.4, 1, 'gownMan', 'stand'], ['palace3', 16, 66, 3, 'gown', 'kneelPick'], ['palace3', 25, 69, 5, 'gown', 'talk'], ['palace3', 25.9, 69.6, 2.2, 'gownGirl', 'stand']]) { const s = SITES[id], a = s.rot * Math.PI / 180, wx = s.at[0] + x * Math.cos(a) - z * Math.sin(a), wz = s.at[1] + x * Math.sin(a) + z * Math.cos(a); P.push(at(wx, wz, r - a, { outfit: o, pose: q })); }
  // round the camp's hearths families sit on the ground
  for (const [x, , z] of (c.hearths || [])) { const n = 1 + Math.floor(R() * 3.4), a0 = R() * 6.28; for (let i = 0; i < n; i++) { const a = a0 + i * (0.9 + R() * 0.5), r = 1.0 + R() * 0.2, px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r; if (P.some((p) => Math.hypot(p.x - px, p.z - pz) < 0.6)) continue; P.push(at(px, pz, a + Math.PI, { pose: 'sitCross', outfit: ['gown', 'gownMan', 'gown', 'kilt', 'kiltBoy'][Math.floor(R() * 5)] })); } }
  // walkers, some with children, on the processional way and in the great court
  for (let i = P.length - 1; i >= 0; i--) if (P[i].pose !== 'sitCross' && (c.shelters || []).some(([x, z, r]) => Math.hypot(P[i].x - x, P[i].z - z) < r)) { const p = P[i], j = B.indexOf(p); if (j >= 0) B.splice(j, 1); P.splice(i, 1); }   // (nobody stands in a tent's cloth)
  const a = makePeople({ points: P, palette: OLD, variants: 4, seed: 1251, camera: c.eye, folds: true, move: false, still: ctx.STILL }), b = makePeople({ count: 26, area: { poly: [[96, 40], [150, 60], [150, 130], [96, 130]] }, palette: OLD, poses: { walk: 0.8, stand: 0.2 }, seed: 1252, camera: c.eye, folds: true, still: ctx.STILL, ground: (x, z) => L.height(x, z) });
  const G = wrap([a, b], c); G.add(burdens(c, B)); return G;
}
// those who stand still throw real shadows: their detailed meshes are made as one comes near, so new ones are looked for, and the shadow map drawn anew
function wrap(l, c) {
  const G = new Group(), still = l[0].group; G.name = 'folk'; for (const m of l) G.add(m.group); let seen = 0;
  const cast = () => { if (still.children.length === seen) return; seen = still.children.length; still.traverse((o) => { if (o.isMesh && o.name !== 'people-shadows') o.castShadow = true; }); c.redraw = 2; }; cast();
  G.userData.update = (t, dt, cam) => { l.forEach((m) => m.update(t, dt, cam)); cast(); };
  G.userData.applyColors = (col, n) => l.forEach((m) => { m.applyColors(col, n); m.setFill(0.13 * n, 0.09 * n, 0.055 * n); }); return G;
}
