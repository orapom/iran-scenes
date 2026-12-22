// The harem's main wing (part 8): a portico of eight columns, the hall of twelve with its carved doorways, guardrooms, long corridors on both sides, a small court, six apartments. The excavators
// rebuilt it on its own foundations in the 1930s, after what the stones told them: the roof's height from the cuts in the antae, wooden columns on stone bells, light through openings under
// the raised roof. It is the museum today: ochre walls, twenty shop windows cut into its eastern side, white rooms, timber painted red, show cases. As built the same walls without the
// windows, greenish-grey plaster, bare cedar, the apartments' roofs on their columns. The stone frames: treasury-frames.js.
import { BoxGeometry, LatheGeometry, Mesh, MeshStandardMaterial, Vector2 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { FRAMES, HM, H_COLS, H_DOORS, H_NICHES, H_ROOMS, MUSEUM, fullTop, halfW, treasuryGroup, yT } from './treasury-plan.js';
import { SB, rnd } from './tachara-geo.js';
import { cells, shell } from './treasury-mass.js';
import { shaft, bracket, lid, merlons, eaves, CAP } from './treasury-timber.js';
import { columnGeo } from './hadish-columns.js';
import { stone, ground, painted, lit, casts, hook, wallPaint, ROOF } from './treasury-stone.js';
import { taPlain } from './tachara-ground.js';

const [X0, X1, Z0, Z1] = MUSEUM, Y = (h) => yT + h, inside = (q) => q[0] > X0 && q[1] < X1 + 0.1 && q[2] > Z0 - 0.6 && q[3] < Z1;
const UP = [138.35, 165.15, Z0, 257.15], HALL = [142.1, 161.35, 256.2, 275.1], MID = [138.35, 165.15, 256.2, 275.1], SIDE = 5.0;   // the raised front, the hall's block, the side rooms' lower one
const COURT = [144.14, 159.61, 275.19, 281.58];
export const WIN = Array.from({ length: 20 }, (_, i) => 253.2 + i * 3.32);   // the eastern front's windows
const has = (r, x, z) => x > r[0] && x < r[1] && z > r[2] && z < r[3];
export function treasuryMuseum(era = 'today') {
  const C = era === 'complete', { site, g } = treasuryGroup('treasury-museum'), low = HM.low, rooms = H_ROOMS.filter(inside), apart = [[139.39, 148.62, 287.35, 295.45], [139.34, 148.57, 300.44, 308.85], [139.5, 148.62, 313.85, 322.15], [155.13, 164.36, 287.3, 295.56], [155.08, 164.3, 300.54, 308.8], [155.13, 164.5, 313.85, 322.15]];
  const S = (r, h) => ({ r, y0: Y(-0.6), y1: Y(h) }), topOf = (q) => { const x = (q[0] + q[1]) / 2, z = (q[2] + q[3]) / 2; return has(HALL, x, z) || has(UP, x, z) ? HM.top : has(MID, x, z) ? SIDE : C && apart.some((a) => has(a, x, z)) ? HM.room : low; };
  const adds = [S(MUSEUM, low), S(MID, SIDE), S(UP, HM.top), S(HALL, HM.top), ...(C ? apart.map(([a, b, c, d]) => S([a - 0.8, b + 0.8, c - 0.7, d + 0.7], HM.room)) : [])];
  const cuts = [...rooms.map((r) => ({ r, y0: Y(0), y1: Y(topOf(r)) })), ...H_DOORS.filter((q) => q[0] > X0 - 0.5 && q[1] < X1 && q[2] > Z0 - 0.6 && q[3] < Z1).map((r) => ({ r, y0: Y(0), y1: Y(HM.door) })), ...H_NICHES.filter(inside).map((r) => ({ r, y0: Y(0.95), y1: Y(2.75) }))];
  for (const f of FRAMES) { const w = halfW(f.k) - 0.015, d = f.T / 2 + 0.28, win = f.k === 'W'; cuts.push({ r: f.ax === 'u' ? [f.c - w, f.c + w, f.t - d, f.t + d] : [f.t - d, f.t + d, f.c - w, f.c + w], y0: Y(win ? 0.38 : 0), y1: Y(fullTop(f.k) - 0.02) }); }
  for (const z of [260.6, 266.9, 270.4]) for (const x of [[142.0, 144.0], [159.6, 161.5]]) cuts.push({ r: [x[0], x[1], z - 0.7, z + 0.7], y0: Y(5.5), y1: Y(5.95) });   // the openings under the hall's roof
  if (!C) for (const z of WIN) cuts.push({ r: [169.1, 171.2, z - 1.05, z + 1.05], y0: Y(0.3), y1: Y(2.65) });
  const wall = new SB(), wood = new SB(), shafts = new SB(), roof = new SB(), r = rnd(4.6), floor = new SB(), red = new SB(); shell(wall, cells(adds, cuts, { tol: 0.03 }), { skipUnder: Y(-0.5) });
  // ---------------------------------------------------------------- the hall's and the portico's columns, their beams along the front, cross-beams' ends showing over the brackets
  const cols = [...H_COLS.portico.map((q) => [...q, 0]), ...H_COLS.hall.map((q) => [...q, 1])], foot = HM.beam - CAP.h; cols.forEach(([x, z]) => { shaft(shafts, x, Y(0.6), Y(foot), z, 0.3, 16, r()); bracket(wood, x, Y(foot), z, 'u', { id: r() }); wood.box(x - 0.17, x + 0.17, Y(foot + CAP.saddle), Y(HM.beam), z - 0.62, z + 0.62, { id: r() }); });
  const beam = (z, x0, x1) => wood.box(x0, x1, Y(HM.beam), Y(HM.beam + 0.42), z - 0.2, z + 0.2, { id: r(), skip: '-s +s' }); for (const z of [248.7, 252.4]) beam(z, 143.5, 160.0); for (const z of [261.65, 265.65, 269.65]) beam(z, 143.6, 160.0);
  lid(wood, roof, [143.75, 159.65, Z0 + 0.2, 256.33], Y(HM.beam + 0.42), Y(HM.top - 0.05), { p: 0.52, over: 0.0, slab: false }); lid(wood, roof, [143.93, 159.72, 257.89, 273.48], Y(HM.beam + 0.42), Y(HM.top - 0.05), { p: 0.52, over: 0.0, slab: false }); eaves(wood, 143.62, 159.8, Y(HM.beam), Y(HM.top), Z0 + 0.42, 0.5);
  for (const q of rooms) { if ((has(HALL, (q[0] + q[1]) / 2, (q[2] + q[3]) / 2) && q[1] - q[0] > 12) || q[2] < 247.1 || (q[0] === COURT[0])) continue; const T = topOf(q), ap = C && T === HM.room; lid(wood, roof, q, Y(ap ? HM.wBeam + 0.4 : T === HM.top ? 5.6 : T - 0.6), Y(T), { over: 0, slab: false, ...(ap ? { ax: 'u', beams: [1, -1].map((s) => (q[2] + q[3]) / 2 + s * (q[3] - q[2]) / 5.8) } : {}) }); }
  // ---------------------------------------------------------------- the roofs, the parapets
  const top = (q, h) => roof.box(q[0] + 0.42, q[1] - 0.42, Y(h - 0.3), Y(h + 0.02), q[2] + 0.42, q[3] - 0.42, { skip: '-y' });
  const J = (x0, z0, x1, z1, h, n, o) => merlons(wall, x0, z0, x1, z1, Y(h), n, o);
  for (const q of [[X0, UP[0] + 0.5, Z0, 283.2], [UP[1] - 0.5, X1, Z0, 283.2], [X0, X1, 282.2, Z1], [X0, COURT[0] - 0.1, 274.6, 283.2], [COURT[1] + 0.1, X1, 274.6, 283.2]]) top(q, low); top([138.0, 142.6, 256.8, 275.4], SIDE); top([160.9, 165.5, 256.8, 275.4], SIDE); roof.box(UP[0] + 0.4, UP[1] - 0.4, Y(HM.top - 0.62), Y(HM.top + 0.02), Z0 + 0.5, 257.1, { skip: '-y' }); roof.box(HALL[0] + 0.4, HALL[1] - 0.4, Y(HM.top - 0.62), Y(HM.top + 0.02), 256.6, HALL[3] - 0.4, { skip: '-y' });
  if (C) for (const [a, b, c, d] of apart) { top([a - 1.1, b + 1.1, c - 1.0, d + 1.0], HM.room); }
  J(X1, Z0, X1, Z1, low, [-1, 0]); J(X0, Z1, X1, Z1, low, [0, -1]); J(X0, Z0 + 9, X0, Z1, low, [1, 0]); J(X0, Z0, UP[0], Z0, low, [0, 1]); J(UP[1], Z0, X1, Z0, low, [0, 1]);
  J(UP[0], Z0, 142.1, Z0, HM.top, [0, 1]); J(161.35, Z0, UP[1], Z0, HM.top, [0, 1]); J(UP[0], Z0, UP[0], UP[3], HM.top, [1, 0]); J(UP[1], Z0, UP[1], UP[3], HM.top, [-1, 0]); J(HALL[0], UP[3], HALL[0], HALL[3], HM.top, [1, 0]); J(HALL[1], UP[3], HALL[1], HALL[3], HM.top, [-1, 0]); J(HALL[0], HALL[3], HALL[1], HALL[3], HM.top, [0, -1]); J(UP[0], UP[3], HALL[0], UP[3], HM.top, [0, -1]); J(HALL[1], UP[3], UP[1], UP[3], HM.top, [0, -1]); J(MID[0], UP[3], MID[0], MID[3], SIDE, [1, 0]); J(MID[1], UP[3], MID[1], MID[3], SIDE, [-1, 0]);
  // ---------------------------------------------------------------- floors
  for (const q of rooms) { const b = q[0] === 143.9 || q[0] === 143.93 ? red : floor; b.q([q[0] - 0.05, Y(0.02), q[2] - 0.05], [q[1] + 0.05, Y(0.02), q[2] - 0.05], [q[1] + 0.05, Y(0.02), q[3] + 0.05], [q[0] - 0.05, Y(0.02), q[3] + 0.05], [0, 1, 0], 0.5, 0); } for (const q of cuts) if (q.y0 === Y(0) && q.r[1] - q.r[0] < 3 && q.r[3] - q.r[2] < 3) floor.q([q.r[0], Y(0.018), q.r[2]], [q.r[1], Y(0.018), q.r[2]], [q.r[1], Y(0.018), q.r[3]], [q.r[0], Y(0.018), q.r[3]], [0, 1, 0], 0.5, 0);
  const T = (b, m, n, o = {}) => { if (!b.tris) return null; const q = new Mesh(b.build(), m); q.name = n; if (o.cast !== false) casts(q); hook(q); if (o.free) q.userData.noCollide = true; g.add(q); return q; };
  T(wall, wallPaint(C), 'treasury-museum-walls'); T(wood, C ? ground('beam', { color: 0xd8cfc6 }) : painted([0.27, 0.06, 0.064], era, 0.5), 'treasury-museum-timber', { free: true }); T(shafts, C ? ground('door', { color: 0xe6dcd2 }) : painted([0.27, 0.06, 0.064], era, 0.5), 'treasury-museum-shafts', { free: true }); T(roof, C ? ground('plaster', { foot: -50, top: 90, color: ROOF }) : painted([0.30, 0.29, 0.29], era, 0.9), 'treasury-museum-roof', { free: true });
  site.userData.floor = T(floor, C ? ground('plaster', { foot: -50, top: 90, color: 0xc4c4ae }) : painted([0.52, 0.50, 0.46], era, 0.35), 'treasury-museum-floor', { cast: false }); T(red, C ? ground('plaster', { foot: -50, top: 90, color: 0xc4c4ae }) : painted([0.3, 0.13, 0.125], era, 0.22), 'treasury-museum-floor-hall', { cast: false });
  { const P = cols.map(([x, z], i) => columnGeo({ h: 0.68, whole: true }).rotateY(i).translate(x, Y(-0.02), z)), m = new Mesh(mergeGeometries(P), stone({ fresh: C, seed: 7.7, tint: [1.2, 1.17, 1.12] })); m.name = 'treasury-museum-bases'; casts(m); hook(m); g.add(m); }
  if (!C) today(g, r); return site;
}
// what the museum has put into it: window panes and frames, glass doors, a light roof over the small court, cases with vessels, lamps, vents
function today(g, r) {
  const pane = [], bar = [], base = [], box = (L, x0, x1, y0, y1, z0, z1) => L.push(new BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, Y((y0 + y1) / 2), (z0 + z1) / 2));
  WIN.forEach((z, i) => { if (i === 2) return; box(pane, 170.2, 170.22, 0.3, 2.65, z - 1.05, z + 1.05); for (const q of [z - 1.03, z - 0.02, z + 0.98]) box(bar, 170.17, 170.25, 0.3, 2.65, q, q + 0.05); box(bar, 170.17, 170.25, 0.3, 0.36, z - 1.05, z + 1.05); box(bar, 170.17, 170.25, 2.58, 2.65, z - 1.05, z + 1.05); });
  for (const x of [150.18, 152.5]) { box(pane, x, x + 0.82, 0.1, 2.3, 256.18, 256.2); for (const q of [x, x + 0.78]) box(bar, q, q + 0.04, 0.1, 2.3, 256.16, 256.22); } box(bar, 150.1, 153.4, 2.3, 2.44, 256.12, 256.3);   // the sliding doors, open
  // the light roof over the small court, on steel
  const sheet = []; box(sheet, 143.6, 160.2, 4.72, 4.75, 274.9, 282.1); for (let x = 144.4; x < 160; x += 2.55) box(bar, x, x + 0.08, 4.6, 4.72, 274.9, 282.1);
  // the cases: in the hall, along the corridors' inner walls, in the side rooms
  const ves = [], cas = (x, z, w, d, h = 1.15, k = 1) => { box(base, x - w / 2, x + w / 2, 0.02, 0.85, z - d / 2, z + d / 2); box(pane, x - w / 2 + 0.02, x + w / 2 - 0.02, 0.85, 0.85 + h, z - d / 2 + 0.02, z + d / 2 - 0.02); box(base, x - w / 2, x + w / 2, 0.85 + h, 0.9 + h, z - d / 2, z + d / 2); for (let i = 0; i < k; i++) { const s = 0.16 + r() * 0.16, t = r(), P = t < 0.4 ? [[0.02, 0], [0.25, 0.1], [0.55, 0.55], [0.6, 1.0], [0.35, 1.5], [0.24, 1.8], [0.34, 2.0]] : t < 0.7 ? [[0.3, 0], [0.3, 0.12], [0.12, 0.3], [0.7, 0.7], [1.0, 0.95], [0.96, 1.0]] : [[0.05, 0], [0.5, 0.2], [0.75, 0.6], [0.78, 1.0]]; const o = (i + 0.5) / k - 0.5; ves.push(new LatheGeometry(P.map(([a, b]) => new Vector2(a * s, b * s)), 20).translate(x + (w > d ? o * (w - 0.3) : 0), Y(0.86), z + (w > d ? 0 : o * (d - 0.3)))); } };
  cas(148.4, 267.7, 1.4, 0.7, 1.1, 2); cas(155, 267.7, 1.4, 0.7, 1.1, 2); cas(151.6, 271.7, 2.0, 0.7, 1.1, 3); cas(145.0, 267.4, 0.7, 1.4, 1.1, 2); cas(158.6, 267.4, 0.7, 1.4, 1.1, 2); for (const z of [262, 266.5, 271]) { cas(140.0, z, 0.6, 1.8, 1.2, 3); cas(163.6, z, 0.6, 1.8, 1.2, 3); } for (let z = 251; z < 280; z += 4.6) cas(166.75, z, 0.55, 2.0, 1.2, 3);
  for (const [x, z] of [[134.9, 262], [134.9, 268.5], [134.9, 275]]) cas(x + 0.15, z, 0.55, 1.9, 1.2, 3);
  // on the roof: vents, skylights, a few machines
  const cap = []; for (let i = 0; i < 34; i++) { const x = 134.6 + r() * 35, z = 284.5 + r() * 46, s = 0.18 + r() * 0.22; box(cap, x - s, x + s, 4.2, 4.38 + r() * 0.35, z - s, z + s); } for (const [x, z] of [[163.1, 263], [163.3, 268], [140.2, 266]]) box(cap, x - 0.45, x + 0.45, 5.0, 5.7, z - 0.4, z + 0.4);
  const M = (L, m, n, o = {}) => { const q = new Mesh(mergeGeometries(L.map((a) => (a.index ? a.toNonIndexed() : a))), m); q.name = n; if (o.order) q.renderOrder = o.order; else { casts(q); hook(q); } if (o.free) q.userData.noCollide = true; g.add(q); };
  const glass = new MeshStandardMaterial({ color: 0x9fb8b0, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.26, depthWrite: false }); M(pane, glass, 'treasury-museum-glass', { order: 2 }); M(sheet, new MeshStandardMaterial({ color: 0xd9e2dc, roughness: 0.4, transparent: true, opacity: 0.72 }), 'treasury-museum-sheet', { order: 1, free: true });
  M(bar, lit(taPlain(0x7b736a, 0.5)), 'treasury-museum-bars'); M(base, lit(taPlain(0xa49c90, 0.6), { roof: true }), 'treasury-museum-cases'); M(ves, lit(taPlain(0x7a4b34, 0.6), { roof: true }), 'treasury-museum-vessels', { free: true }); M(cap, lit(taPlain(0xb9bab6, 0.6)), 'treasury-museum-vents', { free: true });
}
export const meta = {
  id: 'persepolis-site/treasury-museum', name: { fa: 'موزهٔ تخت جمشید، بخش بازساختهٔ حرم‌سرا', en: 'The museum: the harem\'s main wing rebuilt' }, kind: 'building', place: 'persepolis-site', made: 'code',
  size: { w: 38, d: 86, h: 10 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-8-the-treasury-and-the-harem'], budget: { tris: 90000 },
};
export function build(ctx = {}) { return treasuryMuseum(ctx.era); }
