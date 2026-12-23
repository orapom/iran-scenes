// The two rooms that closed the northern end of the street between the harem and the Treasury, as built: a store for wine and grain and, south of it, a room with a hearth. By the 1953 report (pp. 263-264, fig. 109; X' on the plan of the
// whole terrace, fig. 21): put there once the Hall of a Hundred Columns was up; walls of unbaked brick under thin mud plaster, the harem's own wall on their west, a facing with mud behind it against the Treasury on their east; doorways
// in the dividing and the southern wall (socket stones) on sills of brick; a hearth of baked bricks in the east wall, once domed; the southern floor white; in the north room a huge jar, five slender wine jars, a pitcher, a canteen.
// The door through the harem's wall into the superintendent's room: the report thinks one may have been where the wall has a gap of 2 m; here it is built (A), and it keeps a way open for walkers. Roof, heights, grain sacks, bench: A.
// Today no trace stands. Terrace metres; y the Treasury's floor.
import { BoxGeometry, Mesh } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { terraceGroup } from './frame.js';
import { yT } from './treasury-plan.js';
import { SB } from './tachara-geo.js';
import { cells, shell } from './treasury-mass.js';
import { lid, merlons } from './treasury-timber.js';
import { ROOF, casts, ground, hook, lit } from './treasury-stone.js';
import { withRoomTorches, roomFires } from './room-torches.js';
import { Fit } from './hall-fit.js';
import { FURNITURE as F, dye } from './harem-furniture.js';
import { SOLDIER as S } from './soldier-goods.js';
import { Room, TORCH, bracket } from './quarter-room.js';
import { fires } from './fire.js';

export const SR = { north: [171.14, 175.3, 203.7, 206.4], south: [171.14, 175.3, 207.1, 211.7], out: [171.06, 176.72, 202.7, 212.6], doors: [[172.4, 173.5, 206.3, 207.2], [173.3, 174.5, 211.6, 212.7]], h: 3.9, door: 2.1, hearth: [175.2, 175.65, 209.0, 209.75] };
export const HAREM_DOOR = [168.7, 171.3, 208.1, 209.2];   // through the harem's wall (treasury-hall.js cuts it, as built)
export function streetRooms(era = 'today') {
  const site = terraceGroup('treasury-street-rooms'); if (era !== 'complete') return site; const y = yT, w = new SB(), wood = new SB(), earth = new SB(), Y = (h) => y + h, top = SR.h, L = (m) => withRoomTorches(lit(m, { roof: true }, 'complete')), put = (geo, m, n, free) => { const o = new Mesh(geo, m); o.name = n; casts(o); hook(o); if (free) o.userData.noCollide = true; site.add(o); return o; };
  shell(w, cells([{ r: SR.out, y0: Y(-0.5), y1: Y(top) }], [...[SR.north, SR.south].map((r) => ({ r, y0: Y(0), y1: Y(top) })), ...SR.doors.map((r) => ({ r, y0: Y(0.12), y1: Y(SR.door) })), { r: [171, 171.3, HAREM_DOOR[2], HAREM_DOOR[3]], y0: Y(0), y1: Y(SR.door) }, { r: SR.hearth, y0: Y(0.08), y1: Y(0.95) }, { r: [SR.hearth[0], SR.hearth[1] - 0.12, SR.hearth[2] + 0.1, SR.hearth[3] - 0.1], y0: Y(0.9), y1: Y(1.12) }], { tol: 0.03 }), { skipUnder: Y(-0.4) });
  for (const r of [SR.north, SR.south]) lid(wood, earth, r, Y(top - 0.72), Y(top + 0.03), { over: 0.02, p: 0.55 });
  const M = (a, b, c, d, n) => merlons(w, a, b, c, d, Y(top), n, { p: 0.95, h: 0.6, cope: 0.15 }); M(171.15, 212.6, 176.6, 212.6, [0, -1]); M(171.15, 202.7, 176.6, 202.7, [0, 1]);
  put(w.build(), withRoomTorches(ground('plaster', { foot: y, top: Y(top), color: 0xd9c6a6 }), { floor: y }), 'treasury-street-rooms-walls'); put(wood.build(), withRoomTorches(ground('beam', { color: 0xc9bcae })), 'treasury-street-rooms-ceilings', true); put(earth.build(), ground('plaster', { foot: -50, top: 90, color: ROOF }), 'treasury-street-rooms-roof', true);
  // the floors: trodden mud in the north, white plaster in the south, over the street
  for (const [r, c, n] of [[SR.north, 0xb9a384, 'mud'], [SR.south, 0xe9e4d8, 'white']]) { const b = new SB(); b.grid((s, t) => [r[0] - 0.05 + (r[1] - r[0] + 0.1) * s, Y(0.035), r[2] - 0.12 + (r[3] - r[2] + 0.24) * t], 5, 5, [0, 1, 0], 0.5, 0); if (n === 'white') b.grid((s, t) => [168.6 + 2.6 * s, Y(0.03), HAREM_DOOR[2] + (HAREM_DOOR[3] - HAREM_DOOR[2]) * t], 3, 2, [0, 1, 0], 0.5, 0); put(b.build(), withRoomTorches(ground('plaster', { foot: -50, top: 90, color: c })), 'treasury-street-rooms-floor-' + n, true); }
  // where the street round the Treasury turns the north-eastern corner the higher ground broke off in a ledge: a slope of trodden earth, so that one can walk round (A)
  { const b = new SB(); b.grid((s, t) => { const x = 254.3 + 4.1 * s, z = 204.35 + 3.7 * t, top9 = Math.min(-2.94 + 0.8 * (x - 253.75), -1.9); return [x, top9 + (-3.075 - top9) * t * t * (3 - 2 * t), z]; }, 8, 10, [0, 1, 0], 0.5, 0); put(b.build(), ground('plaster', { foot: -50, top: 90, color: 0xe2d6c2 }), 'treasury-corner-slope', true); }
  // the hearth: a low platform of baked bricks 32.5 x 32.5 x 6 cm, mud bricks beside it, two baked bricks on edge at its back
  const B = [], brick = (x, z, h, a, c, d, col) => B.push(dye(new BoxGeometry(a, c, d).translate(x, h + c / 2, z), col, (p) => 0.86 + 0.2 * Math.abs(Math.sin(x * 37 + z * 91 + p * 3)))); for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) brick(174.98 - i * 0.33, 209.05 + j * 0.33, 0.035, 0.32, 0.06, 0.32, 0xa0603c); for (const z of [208.82, 209.93]) brick(174.82, z, 0.035, 0.64, 0.13, 0.12, 0xa08a66); for (const z of [209.2, 209.55]) brick(175.6, z, 0.09, 0.06, 0.32, 0.33, 0x8a5034);
  const fit = (r, seed) => new Fit({ lit: L, hook, y: Y(0.035), seed }), a = fit(SR.north, 3), b = fit(SR.south, 5), RA = new Room(a, SR.north, { doors: SR.doors, seed: 4 }), RB = new Room(b, SR.south, { doors: [...SR.doors, HAREM_DOOR, [174, 175.4, 208.6, 210.1]], seed: 8 });
  // the store: the big jar by the door to the south (its foot was found in the southern room), five slender jars, pitcher, canteen, pots; grain in sacks
  RA.at(S.pot('water', 1, 1.35), 174.6, 205.6, 0, [0.95, 0.95, 1.2]).along('n', 0.42, 0.42, (i) => S.pot('tall', i, 1.25), { max: 5, h: 0.9, gap: 0.12 }).along('w', 1.5, 0.6, (i) => S.sacks(4, i + 3), { max: 1, h: 0.8 }).along('e', 0.45, 0.45, (i) => S.pot(['jug', 'cook', 'water'][i % 3], i), { max: 3, h: 0.6 }); a.put(S.canteen(1).rotateX(-1.5), 172.3, 205.8, 0.6, 0.07);
  b.put(mergeGeometries(B.map((g) => (g.index ? g.toNonIndexed() : g)).map((g) => { if (g.attributes.uv) g.deleteAttribute('uv'); return g; })), 0, 0); b.block(174.8, 209.38, 0.7, 1.2, 0.2); RB.along('n', 1.5, 0.45, () => S.bench(1.5), { max: 1, h: 0.4 }).along('s', 0.4, 0.4, () => S.pot('jug', 2), { max: 1, h: 0.4 }).at(F.stool(), 173.6, 209.5, 0.3, [0.5, 0.5]); b.put(S.pot('cook', 1), 174.55, 209.15, 0, 0.06); b.rug(1, 1.0, 1.6, 172.6, 210.5);
  const fl = [], torch = (f, r, x, z, dx, dz) => { f.put(bracket(), x, z, Math.atan2(dx, dz)); fl.push({ x: x + dx * TORCH.out, y: Y(0.035) + TORCH.y + 0.13, z: z + dz * TORCH.out, b: [r[0] - 0.4, r[1] + 0.5, r[2] - 0.35, r[3] + 0.35] }); }; torch(a, SR.north, 171.14, 204.9, 1, 0); torch(b, SR.south, 171.14, 210.9, 1, 0);
  const h = { x: 175.32, y: Y(0.1), z: 209.38, b: [SR.south[0] - 0.4, SR.south[1] + 0.5, SR.south[2] - 0.35, SR.south[3] + 0.35], pw: 1.6 }; roomFires('street', [...fl, h]); for (const [f, n, r] of [[a, 'store', SR.north], [b, 'hearth', SR.south]]) site.add(f.build('treasury-street-' + n, { far: 26, at: [(r[0] + r[1]) / 2, (r[2] + r[3]) / 2] })); site.add(fires(fl, { w: 0.34, h: 0.5, day: 0.75 }), fires([h], { w: 0.42, h: 0.5, day: 0.85 }));
  site.userData.tris = w.tris; return site;
}
export const meta = {
  id: 'persepolis-site/street-rooms', name: { fa: 'دو اتاق سر خیابان حرم‌سرا (کامل)', en: 'The two rooms closing the street by the harem (as built)' }, kind: 'building', place: 'persepolis-site', made: 'code',
  size: { w: 5.7, d: 9.9, h: 4.5 }, sources: ['places/persepolis-site/NOTES.md#the-two-rooms-closing-the-street-by-the-harem'], budget: { tris: 60000 },
};
export function build(ctx = {}) { return streetRooms(ctx.era ?? 'complete'); }
