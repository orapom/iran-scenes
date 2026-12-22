// People: today a few visitors on the path and in the courts; in the old city priests, worshippers and workmen in long fringed
// robes and wrapped cloths of undyed wool, red and blue. No picture of the townspeople's dress in full is known: the long robe
// is taken from the reliefs and figurines of the time, the rest is inferred.
import { makePeople } from '../../lib/people.js';
import { Group } from 'three';

const SHOES = ['#4a3626', '#5a4330', '#6b4a35'], SK = ['#c08b69', '#b07a5a', '#9c6a4c', '#86583e', '#a8714f'];
const OLD = {
  skin: SK, hair: ['#15110e', '#1c1511', '#241a13'], grey: ['#6f6a66', '#a9a49d'],
  mix: { thobe: 0.75, robe: 0.1, ihram: 0.15 }, poses: { walk: 0.5, stand: 0.42, sitCross: 0.08 }, groups: { pair: 0.25 },
  colors: {
    thobe: { top: ['#d8ccb0', '#c9b892', '#b58a5e', '#8f3f2c', '#3f5570', '#a98f62', '#e2d8c2', '#6d4a34'], acc2: ['#17120f', '#221a14', '#1b1511', '#c9b892'], shoe: SK },
    robe: { top: ['#e2d8c2', '#d8ccb0'], acc: ['#7a2f24', '#2f4a68', '#5a3a28'], acc2: ['#c9a24a', '#17120f'], shoe: SHOES },
    ihram: { top: ['#cdbd98', '#b8a27a', '#d8ccb0'], bottom: ['#cdbd98', '#a98f62', '#7a5a3c'], shoe: SK },
  },
};
export function makeFolk(c) {
  const { L, era, ctx, feet } = c, now = era === 'today', R = ctx.rng(88), at = (x, z, rot, o = {}) => ({ x, y: feet.g.height(x, z), z, rot, ...o }), P = [];
  if (now) {
    for (const [x, z, r] of [[-2.2, 58.5, 2.9], [-1.2, 59.1, 3.3], [3.4, 60.2, 0.4], [-13, 66, 2.2], [66.5, 4.6, 4.5], [67.4, 5.3, 4.3], [40, 62, 1.2], [100, 74, 5.2], [101, 75, 5.2], [104, 73.8, 5.3], [118, 108, 0.6], [119, 108.6, 0.7], [62, 138, 4.6], [-62, 12, 1.4], [-61, 13, 1.2], [230, -72, 5.3], [232, -73, 5.3]]) P.push(at(x, z, r));
    const m = makePeople({ points: P, palette: 'city', seed: 1250, camera: c.eye, move: false, still: ctx.STILL, mix: { manteau: 0.34, chador: 0.16, shirt: 0.22, jacket: 0.14, tshirt: 0.06, boy: 0.04, girl: 0.04 } }); return wrap([m]);
  }
  const put = (n, f) => { for (let i = 0; i < n; i++) { const [x, z, r] = f(i); P.push(at(x, z, r ?? R() * 6.28)); } };
  put(8, (i) => [57 + i * 1.95 + (R() - 0.5), (i % 2 ? 1 : -1) * (1.2 + R() * 0.7), 4.7 + (R() - 0.5)]); put(6, () => [-55.5 - R() * 3, -6 + R() * 12, 4.7]); put(7, (i) => [-6 + i * 2 + R(), 58 + R() * 6, 3.1 + (R() - 0.5)]); put(6, () => [-19 + R() * 7, 66 + R() * 2.4, 2.6]);
  put(9, () => [86 + R() * 14, 10 + R() * 14, 4.7]); put(16, (i) => [100 + i * 6 + R() * 3, -8 - i * 6 + R() * 4, i % 3 ? 4 : 0.9]); put(14, () => [98 + R() * 34, 76 + R() * 40]); put(8, () => [-14 + R() * 20, -72 - R() * 8, 0]); put(6, () => [136 + R() * 40, -146 + R() * 14]);
  for (const [x, z] of [[-1.7, 53.6], [1.7, 53.6], [80.5, 19.4], [80.5, 27.6]]) P.push(at(x, z, x > 60 ? 1.6 : 0, { pose: 'stand', outfit: 'thobe' }));
  // walkers on the processional way and in the great court
  const a = makePeople({ points: P, palette: OLD, seed: 1251, camera: c.eye, move: false, still: ctx.STILL }), b = makePeople({ count: 26, area: { poly: [[96, 40], [150, 60], [150, 130], [96, 130]] }, palette: OLD, poses: { walk: 0.8, stand: 0.2 }, seed: 1252, camera: c.eye, still: ctx.STILL, ground: (x, z) => L.height(x, z) });
  return wrap([a, b]);
}
function wrap(l) { const G = new Group(); G.name = 'folk'; for (const m of l) G.add(m.group); G.userData.update = (t, dt, cam) => l.forEach((m) => m.update(t, dt, cam)); G.userData.applyColors = (col, n) => l.forEach((m) => { m.applyColors(col, n); m.setFill(0.13 * n, 0.09 * n, 0.055 * n); }); return G; }
