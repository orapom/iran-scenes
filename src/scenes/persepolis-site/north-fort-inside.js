// Inside the north fortification as built. The report dug the great bastion (its corridors and its stair) and says nothing of finds in it that we could use; the store rooms along the wall were traced and later dug, their contents are not
// published to us. So every thing here is A: of the kinds found in the guards' house by the Treasury's street, set for a watch on the wall: arms and shields by the doors, mats in one corridor, water, stones and timber for repairs, grain.
import { whole } from './slices.js';
import { terraceGroup } from './frame.js';
import { NORTH } from './edge-light.js';
import { BAST, NF, STORES, northGroup, toTer } from './north-fort-plan.js';
import { Fit } from './hall-fit.js';
import { FURNITURE as F } from './harem-furniture.js';
import { GOODS as W } from './store-goods.js';
import { SOLDIER as S } from './soldier-goods.js';
import { Room, TORCH, bracket } from './quarter-room.js';
import { fires } from './fire.js';
import { roomFires } from './room-torches.js';
import { rnd } from './tachara-geo.js';

export const northFortInside = whole(function* northFortInside(era = 'today') {
  if (era !== 'complete') return terraceGroup('fort-north-inside'); const { site, g } = northGroup('fort-north-inside'), k = rnd(5.5), flames = [], world = [], doors = [...BAST.doors, ...STORES.doors];
  const torch = (f, r, x, z, dx, dz) => { f.put(bracket(), x, z, Math.atan2(dx, dz)); const p = { x: x + dx * TORCH.out, y: 0.05 + TORCH.y + 0.13, z: z + dz * TORCH.out }, [a, b] = toTer(p.x, p.z), C = [[r[0], r[2]], [r[1], r[2]], [r[1], r[3]], [r[0], r[3]]].map((q) => toTer(...q)); flames.push(p); world.push({ x: a, y: NF.y + p.y, z: b, b: [Math.min(...C.map((q) => q[0])) - 0.5, Math.max(...C.map((q) => q[0])) + 0.5, Math.min(...C.map((q) => q[1])) - 0.5, Math.max(...C.map((q) => q[1])) + 0.5] }); };
  const room = (name, r, fill, T, far = 32) => { const fit = new Fit({ lit: (m) => NORTH.lit(m, { roof: true }), hook: NORTH.hook, y: 0.05, seed: k() * 9 }); fill(new Room(fit, r, { doors, seed: 1 + k() * 50 }), fit, r); for (const t of T) torch(fit, r, ...t); g.add(fit.build('fort-north-' + name, { far, at: [(r[0] + r[1]) / 2, (r[2] + r[3]) / 2] })); };
  const pegs = (R, s, max = 2) => { const T = R.taken; R.taken = []; R.along(s, 1.7, 0.1, (i) => S.pegs(1.7, 5 + i * 9), { max, share: 0.8, solid: false, back: -0.05 }); R.taken = T; };
  const [O0, O1, , O3, O4, O5] = BAST.open, [s0, s1, s2, a0, a1, a2, a3, , b0, b1, b2, b3] = STORES.rooms;
  yield;
  room('watch', O0, (R) => { R.along('n', 1.9, 0.5, () => S.bench(1.9), { share: 0.45, h: 0.4 }).along('s', 0.42, 0.42, (i) => S.pot(['water', 'tall', 'jug'][i % 3], i, 0.8), { share: 0.25, h: 0.6 }); pegs(R, 's', 3); }, [[95.5, -5.3, 0, -1], [103.2, -5.3, 0, -1]], 40);
  yield;
  room('sleep', O1, (R) => { R.along('n', 1.95, 0.9, (i) => S.bed(i, i + 3).rotateY(Math.PI / 2), { max: 4, share: 0.9, h: 0.12, solid: false, gap: 0.5, back: 0.0 }).along('s', 0.4, 0.4, () => S.canteen(1), { max: 4, share: 0.4, h: 0.3 }); }, [[99.5, -2.1, 0, -1]]);
  yield;
  room('east', O3, (R) => { R.along('e', 1.9, 0.6, (i) => W.arms(1.7, 21 + i), { share: 0.4, max: 2, h: 2 }).along('e', 0.45, 0.45, (i) => S.pot('water', i, 0.85), { share: 0.4, max: 3, h: 0.8 }); }, [[106.4, 0.6, -1, 0]]);
  yield;
  room('west', O4, (R) => R.along('w', 1.6, 0.55, (i) => S.sacks(4, i), { share: 0.9, h: 0.8 }), [[91, -5, -1, 0]]);
  yield;
  room('passage', O5, (R) => { R.along('n', 1.9, 0.6, (i) => W.arms(1.7, 31 + i), { share: 0.35, max: 4, h: 2 }).along('n', 2.2, 0.45, () => S.bench(2.2, 0.36, 0.45), { share: 0.4, max: 3, h: 0.4 }); }, [[81, 6.3, 0, 1], [94, 6.3, 0, 1], [101.6, 6.3, 0, 1]], 46);
  const north = (r) => [r[0], r[1], Math.max(4.4, r[2]), r[3]], store = (n, r, make, z, side = 'e') => { r = north(r); room(n, r, (R) => make(R, side), [[side === 'e' ? r[0] : r[1], z, side === 'e' ? 1 : -1, 0]]); };
  yield;
  store('store-1', s0, (R, s) => R.along(s, 0.72, 0.72, (i) => S.pot('water', i, 1.05), { share: 0.85, h: 0.9 }), 14); store('store-2', s1, (R, s) => R.along(s, 1.9, 0.6, (i) => W.arms(1.7, 41 + i), { share: 0.9, h: 2 }), 15); yield; store('store-3', s2, (R, s) => R.along(s, 1.8, 0.6, (i) => S.sacks(5, i + 2), { share: 0.85, h: 0.9 }), 16);
  yield;
  store('west-1', a0, (R, s) => R.along(s, 3.0, 1.0, (i) => S.timber(2.8, 5 + i, 3 + i), { share: 0.7, h: 0.6 }), 12); store('mid-1', b0, (R, s) => R.along(s, 0.4, 0.4, (i) => S.pot('tall', i), { share: 0.3, max: 4, h: 0.6 }), 11);
  yield;
  for (const [i, r] of [a1, a2, a3].entries()) { yield; room('west-row-' + i, r, (R) => { i === 1 ? R.along('s', 1.9, 0.6, (n) => S.sacks(5, n + 5), { share: 0.8, h: 0.9 }) : R.along('s', 0.7, 0.7, (n) => S.pot(i ? 'tall' : 'water', n, 1), { share: 0.7, h: 0.8 }); R.along('n', 1.1, 0.6, () => F.chest(0x5f4229), { max: 2, share: 0.5, h: 0.6 }); }, [[(r[0] + r[1]) / 2 + 1, r[2], 0, 1]]); }
  yield;
  for (const [i, r] of [b1, b2, b3].entries()) { yield; room('mid-row-' + i, r, (R) => { i === 1 ? R.along('s', 0.95, 1.95, (n) => S.bed(n, n + 11), { share: 0.85, h: 0.12, solid: false, back: 0.02 }) : R.along('s', 1.9, 0.56, (n) => W.rack(1.9, 0, 61 + n + i), { share: 0.7, h: 2 }); pegs(R, 'n', 2); }, [[(r[0] + r[1]) / 2 - 1, r[2], 0, 1]]); }
  yield;
  roomFires('north', world); g.add(fires(flames, { w: 0.34, h: 0.5, day: 0.75 })); return site;
});
export const meta = {
  id: 'persepolis-site/north-fort-inside', name: { fa: 'درون استحکامات شمالی (کامل)', en: 'Inside the north fortification as built' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 121, d: 28, h: 2.4 }, sources: ['places/persepolis-site/NOTES.md#the-soldiers-quarters-the-towers-and-the-stores'], budget: { tris: 260000 },
};
export function build(ctx = {}) { return northFortInside(ctx.era ?? 'complete'); }
