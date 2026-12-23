// Inside the guards' houses by the Treasury's street as built. One of these houses was dug (the 1953 report, pp. 207-210), and what lay in it is what is set here: a big water vessel in a corner of the main room, tall narrow-mouthed
// pots, a broken pitcher by a latrine of two low walls with two steps, canteens, a round slab for grinding, iron scale armour, arrowheads by the dozen, knives, bridle bits, a big storage jar. Our houses' plan is simpler
// than the one dug, so which room holds what follows the finds' neighbourhood, not their spot (A); mats, pegs, benches: A.
import { terraceGroup } from './frame.js';
import { roomFires } from './room-torches.js';
import { NLH } from './hundred-stone.js';
import { FORT } from './edge-light.js';
import { FE, HOUSE } from './east-fort-plan.js';
import { Fit } from './hall-fit.js';
import { FURNITURE as F } from './harem-furniture.js';
import { GOODS as W } from './store-goods.js';
import { SOLDIER as S } from './soldier-goods.js';
import { Room, TORCH, bracket } from './quarter-room.js';
import { fires } from './fire.js';
import { BoxGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { dye } from './harem-furniture.js';

const latrine = () => { const b = (w, h, d, x, y, z) => dye(new BoxGeometry(w, h, d).translate(x, y, z), 0xa8987e); return mergeGeometries([b(0.24, 0.36, 0.75, -0.24, 0.18, 0), b(0.24, 0.36, 0.75, 0.24, 0.18, 0), b(0.24, 0.16, 0.3, -0.24, 0.08, 0.52), b(0.24, 0.16, 0.3, 0.24, 0.08, 0.52), dye(new BoxGeometry(0.24, 0.01, 0.7).translate(0, 0.01, 0), 0x2b2622)]); };
export function garrisonHouseInside(era = 'today') {
  const site = terraceGroup('fort-east-house-inside'); if (era !== 'complete') { for (let i = 0; i < NLH; i++) FORT.u.taLp.value[i].set(0, -999, 0, 0); return site; } const flames = [];
  const Z = [272.4, ...[274.7, 279.3, 283.8, 290.9, 295.2, 300.6, 306.6, 311.9, 315.8].flatMap((z) => [z - 0.45, z + 0.45]), 319.0, 319.8, 321.9, 322.7, 326.3, 327.1, 330.0, 330.8, 334.8, 335.6, 339.6], rooms = []; for (let i = 0; i + 1 < Z.length; i += 2) rooms.push([260, Z[i] > 329 ? 263.95 : Z[i] > 316 ? 263.35 : 264.75, Z[i], Z[i + 1]]);
  const room = (i, fill) => { const r = rooms[i], fit = new Fit({ lit: (m) => FORT.lit(m, { roof: true }), hook: FORT.hook, y: FE.house + 0.03, seed: 2 + i }), R = new Room(fit, r, { doors: HOUSE.doors, seed: 3 + i * 5 }); fill(R, fit, r); const z = (r[2] + r[3]) / 2; if (r[3] - r[2] > 2.6) { const zt = r[2] + (r[3] - r[2]) * 0.22; fit.put(bracket(), r[0], zt, Math.PI / 2); flames.push({ x: r[0] + TORCH.out, y: FE.house + 0.03 + TORCH.y + 0.13, z: zt, b: [r[0] - 0.6, r[1] + 0.6, r[2] - 0.35, r[3] + 0.35] }); } site.add(fit.build('garrison-house-' + i, { far: 24, at: [(r[0] + r[1]) / 2, z] })); };
  const pegs = (R, s, max = 2) => { const T = R.taken; R.taken = []; R.along(s, 1.7, 0.1, (i) => S.pegs(1.7, 5 + i * 9), { max, solid: false, back: -0.05 }); R.taken = T; };
  const sleep = (n) => (R) => { R.along('n', 0.95, 2.0, (i) => S.bed(i + n, i + n), { max: n, gap: 0.3, h: 0.12, solid: false, back: 0.02 }).along('s', 0.5, 0.5, (i) => S.pot(['tall', 'jug', 'tall'][i % 3], i + n), { max: 3, share: 0.6, h: 0.7 }).along('s', 1.1, 0.6, () => F.chest(0x5f4229), { max: 1, h: 0.6 }); pegs(R, 'n'); };
  if (rooms.length < 14) throw new Error('garrison-house-inside: the houses\' plan has changed');
  room(1, sleep(4));
  room(2, (R) => { R.along('n', 1.9, 0.95, (i) => W.arms(1.8, 90 + i), { max: 2, h: 2 }).along('s', 0.7, 0.6, (i) => S.scales(i), { max: 3, share: 0.8, h: 1.5 }); });
  // the main room: the water vessel in its corner, a mat and a low table, blades and arrowheads in a chest
  room(3, (R, f, r) => { R.at(S.pot('water', 1, 1.15), r[0] + 0.5, r[2] + 0.5, 0, [0.8, 0.8]).along('s', 2.4, 0.5, () => S.bench(2.4), { max: 1, h: 0.4 }).along('n', 1.1, 0.6, () => F.chest(0x5f4229), { max: 1, h: 0.6 }).at(F.table(), r[0] + 2.5, r[2] + 3.4, 0, [0.8, 0.8, 0.5]); f.put(S.pot('bowl', 1), r[0] + 2.4, r[2] + 3.4, 0, 0.545).put(S.pot('tall', 3, 0.7), r[0] + 2.66, r[2] + 3.5, 0, 0.545); R.along('s', 0.5, 0.5, () => S.pot('tall', 0), { max: 1, h: 0.7 }); f.rug(1, 1.6, 2.4, r[0] + 2.5, r[2] + 3.4); pegs(R, 'n', 1); });
  room(4, (R, f, r) => { R.at(S.grind(4), r[0] + 1.3, (r[2] + r[3]) / 2, 0.4, [1.1, 1.1, 0.2]).along('n', 0.45, 0.45, (i) => (i & 1 ? S.pot('tall', i) : S.pot('water', i, 0.9)), { max: 5, h: 0.8 }).along('s', 0.4, 0.4, () => S.canteen(1), { max: 2, h: 0.3, gap: 0.5 }); });
  room(5, (R) => { R.along('n', 1.8, 0.6, (i) => S.sacks(5, i + 4), { max: 2, h: 0.9 }).along('s', 1.9, 0.56, (i) => W.rack(1.9, 0, 71 + i), { max: 2, h: 2 }); });
  room(6, (R, f, r) => { R.at(S.hearth(7), r[0] + 2.4, (r[2] + r[3]) / 2, 0, [0.9, 0.9, 0.35]).along('n', 0.5, 0.5, (i) => S.pot(['cook', 'jug', 'water', 'tall'][i % 4], i), { max: 5, h: 0.7 }).along('s', 2.0, 0.5, () => S.bench(2.0), { max: 2, h: 0.4 }); });
  room(7, sleep(4)); room(8, (R) => { pegs(R, 'n'); R.along('s', 1.9, 0.95, (i) => W.arms(1.8, 97 + i), { max: 1, h: 2 }); });
  room(9, (R, f, r) => { R.at(latrine(), r[0] + 0.9, r[2] + 0.75, 0, [0.8, 1.2, 0.4]).along('s', 0.5, 0.5, () => S.pot('jug', 3), { max: 1, h: 0.4 }); });
  room(11, sleep(3)); room(13, sleep(3)); room(14, (R) => { R.along('n', 1.8, 0.6, (i) => S.sacks(5, i + 14), { h: 0.9 }).along('s', 0.6, 0.55, (i) => S.pot('water', i), { max: 4, h: 0.9 }); });
  for (let i = 0; i < NLH; i++) FORT.u.taLp.value[i].set(0, -999, 0, 0); roomFires('houses', flames); FORT.u.taLc.value.set(1.0, 0.52, 0.22);   // each torch lights its own room (room-torches.js)
  site.add(fires(flames, { w: 0.34, h: 0.5, day: 0.75 })); return site;
}
export const meta = {
  id: 'persepolis-site/garrison-house-inside', name: { fa: 'درون خانه‌های نگهبانان (کامل)', en: 'Inside the guards\' houses as built' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 5, d: 68, h: 2.4 }, sources: ['places/persepolis-site/NOTES.md#the-soldiers-quarters-the-towers-and-the-stores'], budget: { tris: 200000 },
};
export function build(ctx = {}) { return garrisonHouseInside(ctx.era ?? 'complete'); }
