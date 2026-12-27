// Inside the garrison, the Hall of Thirty-two Columns and the rooms east of the Unfinished Gate as built: mats to sleep on, arms on racks and pegs, a kitchen, grain and jars in store, benches in the hall. These rooms were only
// traced, never dug: what stood in them is unknown. The kinds of things are those found in the guards' house by the Treasury's street and in the Treasury's arms stores (the 1953 report); which room was for what: a judgement (A).
import { terraceGroup } from './frame.js';
import { EAST } from './edge-light.js';
import { GQ, H32, NR, PIERS, yG } from './garrison-plan.js';
import { Fit } from './hall-fit.js';
import { FURNITURE as F } from './harem-furniture.js';
import { GOODS as W } from './store-goods.js';
import { SOLDIER as S } from './soldier-goods.js';
import { Room, TORCH, bracket } from './quarter-room.js';
import { fires } from './fire.js';
import { roomFires } from './room-torches.js';
import { rnd } from './tachara-geo.js';
import { whole } from './slices.js';

const HP = Math.PI / 2, col = (r) => ([x, z]) => [x - r, x + r, z - r, z + r];
const TORCHES = { 'sleep-10': [[238.2, 113.2, 0, 1], [249.4, 135.1, 0, -1], [252, 119, -1, 0]], 'sleep-13': [[249.4, 151.7, 0, 1], [238.2, 167.6, 0, -1], [252, 158, -1, 0]], 'sleep-15': [[238.2, 176.4, 0, 1], [249.4, 192.3, 0, -1], [252.2, 184, -1, 0]], kitchen: [[238, 105.2, 0, 1], [248, 111, 0, -1]], arms: [[238.4, 136.1, 0, 1], [248.8, 142.9, 0, -1]], mill: [[248.8, 144, 0, 1], [238.4, 150.7, 0, -1]], harness: [[248.4, 168.6, 0, 1], [238.6, 175.4, 0, -1]],
  'store-0': [[253.8, 111.5, 1, 0]], 'store-1': [[253.8, 127.5, 1, 0]], 'store-2': [[253.8, 134, 1, 0]], 'store-3': [[253.9, 150.5, 1, 0]], 'store-4': [[254, 161, 1, 0]], 'store-5': [[254.1, 175.5, 1, 0]], 'store-6': [[254.2, 186, 1, 0]], entry: [[247, 102.6, 0, -1]], 'hall-store-0': [[253.6, 60, 1, 0]], 'hall-store-1': [[253.7, 85, 1, 0]], 'hall-n': [[234.4, 55.1, 0, 1], [251.7, 70.5, -1, 0]], 'hall-s': [[247.6, 89.7, 0, -1], [251.7, 76, -1, 0]], 'north-guard': [[221.5, 14, 1, 0]], 'north-stores': [[221.5, 37, 1, 0]], 'north-timber': [[227.4, 47, 0, -1]], 'north-sleep': [[227.6, 11.9, 0, 1]] };
export const garrisonInside = whole(function* garrisonInside(era = 'today') {
  const site = terraceGroup('garrison-inside'); if (era !== 'complete') return site; const k = rnd(8.3), flames = [];
  // torches on the walls (A): [x, z, the way they stand out], in rooms that no outer door lights they burn by day too
  const torch = (f, r, x, z, dx, dz) => { f.put(bracket(), x, z, Math.atan2(dx, dz)); flames.push({ x: x + dx * TORCH.out, y: yG + 0.1 + TORCH.y + 0.13, z: z + dz * TORCH.out, b: [r[0] - 0.7, r[1] + 0.7, r[2] - 0.4, r[3] + 0.4] }); };
  const room = (name, r, fill, { doors = GQ.doors, posts = PIERS, far = 34 } = {}) => { const fit = new Fit({ lit: (m) => EAST.lit(m, { roof: true }), hook: EAST.hook, y: yG + 0.1, seed: k() * 9 }); fill(new Room(fit, r, { doors, posts, seed: 1 + k() * 50 }), fit, r); for (const t of TORCHES[name] || []) torch(fit, r, ...t); site.add(fit.build('garrison-' + name, { far, at: [(r[0] + r[1]) / 2, (r[2] + r[3]) / 2] })); };
  const fire = (r, x, z) => { r.taken.push([x - 0.5, x + 0.5, z - 0.5, z + 0.5]); return r; };   // (the brazier of garrison-ground.js)
  yield;
  const pots = (r, sides, share = 0.5, max = 8) => r.along(sides, 0.55, 0.5, (i) => S.pot(['tall', 'water', 'jug', 'tall', 'cook'][i % 5], i, 0.95 + 0.12 * k()), { share, max, h: 0.8 }), pegs = (r, sides, share = 0.7, max = 9) => { const t = r.taken; r.taken = []; r.along(sides, 2.2, 0.12, (i) => S.pegs(2.2, 3 + i * 7 + k() * 9), { share, max, solid: false, back: -0.06 }); r.taken = t; return r; };
  // three rooms to sleep in: mats head to the wall, the soldiers' things on pegs over them, a chest here and there
  GQ.rooms.forEach((q, i) => { if (![10, 13, 15].includes(i)) return; room('sleep-' + i, q, (r) => { fire(r, 240.4, i === 10 ? 123.4 : i === 13 ? 161 : 186); r.along('ew', 0.92, 2.05, (n) => S.bed(n + i, n + 1), { gap: 0.32, share: 0.86, h: 0.12, solid: false, back: 0.02 }).along('ns', 1.1, 0.6, () => F.chest(0x5f4229), { share: 0.8, max: 6, h: 0.6 }); pots(r, 'ns', 0.7, 9); pegs(r, 'ew'); for (const x of [241.4, 245.9]) for (let z = q[2] + 6.6; z < q[3] - 3.4; z += 1.35) if (k() < 0.62) r.at(S.bed(Math.floor(k() * 5), k() * 60), x, z, Math.PI / 2 * (x < 243 ? 1 : -1), [1.0, 1.25, 0.12]); r.at(F.stool(), 243.6, q[2] + 5.1, 0.4, [0.5, 0.5]).at(S.pot('jug', 2), 244.2, q[2] + 5.4).at(S.pot('bowl', 1), 243.2, q[2] + 5.8); }); });
  // the kitchen by the entrance: fires on the floor, the slab for grinding, water, sacks
  yield;
  room('kitchen', GQ.rooms[9], (r, f, [a, b, c, d]) => { fire(r, 240.2, 108); r.at(S.hearth(2), 243.8, 108.3, 0, [0.9, 0.9, 0.35]).at(S.hearth(5), 246.4, 107.9, 1, [0.9, 0.9, 0.35]).at(S.grind(3), 249.2, 108.6, 0.6, [1.1, 1.1, 0.2]).at(S.grind(9), 237.4, 108.9, -0.5, [1.1, 1.1, 0.2]).along('s', 2.0, 0.6, (i) => S.sacks(5, 3 + i), { share: 0.7, h: 0.8, max: 3 }).along('n', 2.0, 0.56, (i) => W.rack(2.0, 0, 5 + i * 3), { share: 0.6, h: 2, max: 3 }); pots(r, 'ewn', 0.8, 9); void a; void b; void c; void d; });
  // arms: spears in their frames, scale coats, chests of arrowheads (kept so in the Treasury, neatly stacked)
  yield;
  room('arms', GQ.rooms[11], (r) => r.along('n', 1.9, 0.95, (i) => W.arms(1.8, 3 + i), { share: 0.9, h: 2 }).along('s', 1.1, 0.6, () => F.chest(0x4f3a26), { share: 0.7, h: 0.6 }).along('ew', 0.7, 0.6, (i) => S.scales(i), { share: 0.8, h: 1.5 }));
  yield;
  room('mill', GQ.rooms[12], (r) => { r.at(S.grind(5), 240.6, 145.6, 0.2, [1.1, 1.1, 0.2]).at(S.grind(6), 247.2, 149.2, 2.2, [1.1, 1.1, 0.2]).along('s', 2.0, 0.6, (i) => S.sacks(6, 9 + i), { share: 0.85, h: 0.9 }).along('n', 0.5, 0.5, (i) => S.basket(0.34 + 0.05 * (i % 3), [0xbfa468, 0xa88a50, 0xc9b98a][i % 3]), { share: 0.5, h: 0.4 }); pots(r, 'ew', 0.8, 8); });
  yield;
  room('harness', GQ.rooms[14], (r) => { pegs(r, 'ns', 0.9, 12); r.along('ew', 1.9, 0.95, (i) => W.arms(1.8, 30 + i), { share: 0.8, h: 2 }).along('ns', 2.0, 0.5, () => S.bench(2.0), { share: 0.6, h: 0.4 }).at(F.table(), 243.6, 172, 0, [0.8, 0.8, 0.5]).at(F.stool(), 242.7, 172.4, 1, [0.5, 0.5]).at(S.scales(3), 239.4, 170.6, 0.5, [0.6, 0.5, 1.5]).at(S.scales(4), 247.4, 173.4, -0.4, [0.6, 0.5, 1.5]).at(W.bale(0.8, 0.5, 0.55, 0x5e3a24), 245.6, 170.4, 0.3, [0.9, 0.7]); });
  // the eastern corridor: a store in every length of it, a guard's bench at its entrance
  for (const [i, q] of GQ.rooms.slice(2, 9).entries()) { yield; room('store-' + i, q, (r) => { if (i % 3 === 0) r.along('e', 1.9, 0.56, (n) => W.rack(1.9, n % 2, 11 + n + i), { share: 0.9, h: 2 }); else if (i % 3 === 1) r.along('e', 1.8, 0.6, (n) => S.sacks(5, n + i), { share: 0.85, h: 0.9 }); else r.along('e', 0.72, 0.72, (n) => S.pot('water', n, 1 + 0.12 * k()), { share: 0.9, h: 0.9 }); }, { far: 26 }); }
  yield;
  room('entry', GQ.rooms[1], (r) => { r.along('n', 1.9, 0.95, (i) => W.arms(1.8, 50 + i), { max: 2, share: 0.7, h: 2 }).along('n', 2.4, 0.5, () => S.bench(2.4), { h: 0.4 }); pots(r, 's', 0.4, 4); });
  yield;
  room('lobby', GQ.rooms[0], (r) => { r.along('s', 1.9, 0.5, () => S.bench(1.9), { h: 0.4, max: 1 }).along('n', 0.5, 0.5, (i) => S.pot('water', i), { max: 1, h: 0.9 }); });
  // leaves in the outer doorways (one socket stone was found in the guards' house: a single leaf that turned inward)
  yield;
  room('doors', [232, 254, 99, 193], (r) => { for (const [x, z] of [[235.35, 115.85], [235.45, 154.15], [235.45, 178.95]]) r.leaf(x, z, -0.12, 1.55); r.leaf(236.75, 101.45, -0.08, 1.3); r.leaf(253.95, 101.45, HP - 0.15 + Math.PI, 1.2); }, { far: 70, posts: [] });
  // the hall: benches of mud brick round it, mats in two rows, spears between the doors, low tables with jugs. What it was for nobody knows
  const [a, b, c, d] = H32.in, m = (c + d) / 2;
  yield;
  for (const [s, z0, z1] of [['n', c, m], ['s', m, d]]) room('hall-' + s, [a, b, z0, z1], (r) => { const dir = s === 'n' ? 1 : -1, e = s === 'n' ? z0 : z1; r.along(s + 'ew', 2.6, 0.5, () => S.bench(2.6), { gap: 0.5, share: 0.72, h: 0.4 }).along(s + 'ew', 1.9, 0.95, (i) => W.arms(1.8, 60 + i), { share: 0.55, h: 2, max: 3 }); pots(r, s + 'ew', 0.35, 7); pegs(r, s, 0.6, 5);
    for (const x of [237.05, 245.5]) for (const q of [5.8, 9.4, 13]) { const z = e + dir * q; r.fit.rug(q === 9.4 ? 1 : 0, 1.5, 2.5, x, z); if (q !== 9.4) { r.at(F.table(), x + 0.1, z, 0, [0.8, 0.8, 0.5]); r.fit.put(S.pot('jug', 1 + q, 0.8), x + 0.02, z + 0.1, q, 0.545).put(S.pot('bowl', 0), x + 0.22, z - 0.12, 0, 0.545); } } }, { doors: [...H32.doors, [228.8, 231.2, 71.0, 74.5]], posts: H32.cols.map(col(0.5)), far: 60 });
  yield;
  H32.rooms.forEach((q, i) => room('hall-store-' + i, q, (r) => r.along('e', i ? 0.72 : 1.9, i ? 0.72 : 0.6, (n) => (i ? S.pot('water', n) : S.sacks(5, n)), { share: 0.8, h: 0.9 }), { doors: H32.doors, posts: [], far: 26 }));
  // east of the Unfinished Gate, whose masons were at work to the end: their beams, planks, lime and column bases, a room to sleep in, the guard's arms along the corridor
  const N = { doors: NR.doors, posts: NR.piers };
  yield;
  room('north-guard', NR.rooms[0], (r) => { r.along('w', 1.9, 0.6, (i) => W.arms(1.7, 80 + i), { share: 0.5, h: 2 }).along('w', 2.2, 0.45, () => S.bench(2.2, 0.36, 0.45), { share: 0.7, h: 0.4 }); pegs(r, 'e', 0.5, 3); }, N);
  yield;
  room('north-sleep', NR.rooms[3], (r) => { fire(r, 228, 19); r.along('ew', 0.92, 2.05, (n) => S.bed(n + 2, n + 31), { gap: 0.3, share: 0.85, h: 0.12, solid: false, back: 0.02 }); pegs(r, 'ew', 0.7); pots(r, 'ns', 0.6, 4); }, N);
  yield;
  room('north-timber', NR.rooms[5], (r) => { fire(r, 228, 39); r.along('w', 3.4, 1.25, (i) => S.timber(3.2, 7 + (i % 3) * 2, 5 + i), { share: 0.8, h: 0.8 }).along('e', 0.75, 0.72, (i) => S.base(i), { share: 0.6, h: 0.35, max: 6 }).along('ns', 1.5, 0.7, () => S.pigment(), { share: 0.9, h: 0.2, max: 2 }); }, N);
  yield;
  room('north-stores', NR.rooms[1], (r) => r.along('w', 1.8, 0.6, (n) => (n % 2 ? S.sacks(5, n) : W.rack(1.8, 0, n + 40)), { share: 0.6, h: 1.4 }), N);
  yield;
  room('north-small', NR.rooms[7], (r) => { r.along('n', 1.9, 0.5, () => S.bench(1.9), { share: 0.8, h: 0.4 }); pots(r, 's', 0.7, 4); }, N);
  roomFires('garrison', flames); site.add(fires(flames, { w: 0.34, h: 0.5, day: 0.75 })); return site;
});
export const meta = {
  id: 'persepolis-site/garrison-inside', name: { fa: 'درون پادگان و تالار سی‌ودو ستون (کامل)', en: 'Inside the garrison and the Hall of Thirty-two Columns as built' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 39, d: 195, h: 2.4 }, sources: ['places/persepolis-site/NOTES.md#the-soldiers-quarters-the-towers-and-the-stores'], budget: { tris: 520000 },
};
export function build(ctx = {}) { return garrisonInside(ctx.era ?? 'complete'); }
