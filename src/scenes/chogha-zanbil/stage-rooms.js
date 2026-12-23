// The rooms inside the first stage of the finished ziggurat. The first stage began as a building of its own round an open
// court: a row of long narrow rooms on every side, 28 in the outer row, and an inner row on two sides. When the higher stages
// rose in the court the inner row was walled up; the outer one was kept, most of it as storerooms reached by stairs down from
// the terrace. Two of the groups were the temples of Inshushinak: the one entered from outside, on the south-east (B), and
// the older one that had opened on the court (A). Places and lengths of the rooms are read off the excavation's plan
// (NOTES.md#stage-rooms); the stairs' places, the doors between short rooms, ceilings and furnishings are inferred.
import { Group } from 'three';
import { Mason, M } from './mason.js';
import { SIDES, PLINTH, STAGES } from './ziggurat-measures.js';
import { masonry } from './masonry-material.js';
import { lamp } from './lamps.js';
import { goods, across, shrine, leaf } from './stores.js';

export const meta = {
  id: 'chogha-zanbil/stage-rooms', name: { fa: 'اتاق‌های درون پایهٔ زیگورات', en: 'The rooms inside the first stage' }, kind: 'building-part', place: 'chogha-zanbil', made: 'code',
  size: { w: 89, d: 89, h: 4 }, sources: ['NOTES.md#stage-rooms'], budget: { tris: 60000 },
};
export const D0 = 41.6, D1 = 44.4;                 // the outer row, as distances from the centre
const Y0 = 1.3, YC = 5.3, Y1 = STAGES[0].y1, W = 1.1, RUN = 7.1, OPEN = 5.1;
// each side's outer rooms along it (s): from, to, what it was; `to`: a door to the next room
const S = 'store', st = { stair: 1 };
export const ROOMS = {
  SE: [[-43.5, -37.9, S, { to: 1 }], [-36, -25.1, S, { ...st, to: 1 }], [-23, -15.4, 'A'], [-14, -5.6, S, st], [5.3, 11.6, S, { to: 1 }], [13.3, 17.9, S, { to: 1 }], [19.5, 22.3, 'vestibule', { to: 1 }], [23.9, 29.3, 'fore', { to: 1 }], [31.2, 35.3, 'B', { to: 2 }], [37, 40.3, 'niche']],
  NW: [[-38.7, -28.7, S, st], [-27, -17.4, S, st], [-15.6, -5.6, S, st], [6, 12.3, S, { to: 1 }], [13.8, 21.9, S, st], [23.6, 31.7, S, { ...st, to: 1, flip: 1 }], [33.6, 39, S]],
  SW: [[-31.8, -17, S, st], [-15.4, -7, S, st], [4.7, 13.3, S, { ...st, to: 1, flip: 1 }], [15.7, 21, S, { to: 1 }], [23.4, 28.9, S]],
  NE: [[-42.6, -29.8, S, st], [-27.8, -15.3, S, st], [-12.8, -4.9, S, st], [6, 15, S, st], [17.3, 29.2, S, st], [30.8, 44, S, st]],
};
// the inner row, closed when the stages were raised over the court: on the map only
export const CLOSED = { SE: [[-34.8, -23], [-13.5, -4.4], [2.6, 34.8]], NE: [[-34, -23], [-22, -12.5], [-11, -4.6], [8, 16.7], [18.4, 27.2], [29, 38]] };
export const B_DOOR = { s: 21.0, w: 0.8, y: Y0 + 2.7 };
const FORE_A = [-21, 38.9, -15.4, 40.4], A_DOOR = [-18.9, 40.4, -17.7, 41.6];

const slot = (r) => (r[3]?.flip ? [r[0], D0, r[0] + OPEN, D0 + W] : [r[1] - OPEN, D0, r[1], D0 + W]);
const gap = (L, i) => { const r = L[i], n = L[i + 1]; return r[3]?.to === 2 ? [r[1], 42.0, n[0], 44.0] : [r[1], 43.0, n[0], 44.1]; };
// what is hollow at the ground's level of one side, and where its terrace is open over a stair (rectangles in the side's frame)
export function hollows(k) {
  const L = ROOMS[k], o = L.map((r) => [r[0], D0, r[1], D1]); L.forEach((r, i) => { if (r[3]?.to) o.push(gap(L, i)); });
  if (k === 'SE') o.push([B_DOOR.s - B_DOOR.w, D1, B_DOOR.s + B_DOOR.w, STAGES[0].half + 1], FORE_A, A_DOOR); return o;
}
export const mouths = (k) => ROOMS[k].filter((r) => r[3]?.stair).map(slot);

// the walls of a hollow seen from inside, with openings [from, to, height] left in them
function lining(m, [a, z0, b, z1], y1, cut, o) {
  const run = (p, q, l, f) => { let s = p; for (const [u, v, h] of (l || []).slice().sort((x, y) => x[0] - y[0])) { if (u > s) f(s, u, Y0); if (h < y1) f(u, v, h); s = v; } if (q > s) f(s, q, Y0); };
  run(a, b, cut.N, (p, q, y) => m.box(p, q, y, y1, z0 - 0.2, z0, { faces: 'S', foot: Y0, ...o })); run(a, b, cut.S, (p, q, y) => m.box(p, q, y, y1, z1, z1 + 0.2, { faces: 'N', foot: Y0, ...o }));
  run(z0, z1, cut.W, (p, q, y) => m.box(a - 0.2, a, y, y1, p, q, { faces: 'E', foot: Y0, ...o })); run(z0, z1, cut.E, (p, q, y) => m.box(b, b + 0.2, y, y1, p, q, { faces: 'W', foot: Y0, ...o }));
}
// a doorway through a wall: its cheeks, its floor and the flat timber lintel over it; along x or along z
function passage(m, [a, z0, b, z1], h, alongX, o = {}) {
  const q = m.quiet; m.quiet = false; m.on('g', () => m.each((g, f) => g.box(f, a, b, z0, z1, Y0))); m.quiet = true;
  m.box(a, b, Y0 - 0.2, Y0 + 0.004, z0 - 0.01, z1 + 0.01, { faces: 'EWSNt', mat: M.pave, ao: 0.5 }); m.box(a, b, Y0 + h, Y0 + h + 0.16, z0, z1, { faces: 'u', mat: M.wood, ao: 0.4 });
  if (alongX) { m.box(a, b, Y0, Y0 + h, z0 - 0.1, z0, { faces: 'S', ao: 0.48, ...o }); m.box(a, b, Y0, Y0 + h, z1, z1 + 0.1, { faces: 'N', ao: 0.48, ...o }); } else { m.box(a - 0.1, a, Y0, Y0 + h, z0, z1, { faces: 'E', ao: 0.48, ...o }); m.box(b, b + 0.1, Y0, Y0 + h, z0, z1, { faces: 'W', ao: 0.48, ...o }); }
  m.quiet = q;
}
// beams across, reeds and mud over them; `rects` leave out the stair's mouth
function ceiling(m, rects) {
  for (const [a, z0, b, z1] of rects) { m.box(a, b, YC, YC + 0.1, z0, z1, { faces: 'u', mat: M.reed, ao: 0.36 }); const n = Math.max(1, Math.round((b - a) / 0.75)); for (let i = 0; i < n; i++) { const c = a + (i + 0.5) * (b - a) / n; m.box(c - 0.1, c + 0.1, YC - 0.2, YC, z0, z1, { faces: 'EWu', mat: M.wood, ao: 0.4 }); } }
}

function room(m, k, i) {
  const L = ROOMS[k], [a, b, kind, o = {}] = L[i], q = m.quiet, holy = kind !== S, G = holy ? M.gypsum : M.plaster, face = { mat: G, ao: 0.5, lamp: holy ? 0.55 : 0.4 }, cut = { N: [], S: [], E: [], W: [] };
  if (o.to) { const g = gap(L, i); cut.E.push([g[1], g[3], Y0 + (o.to === 2 ? 3.2 : 2.2)]); } if (i && L[i - 1][3]?.to) { const g = gap(L, i - 1); cut.W.push([g[1], g[3], Y0 + (L[i - 1][3].to === 2 ? 3.2 : 2.2)]); }
  if (kind === 'vestibule') cut.S.push([B_DOOR.s - B_DOOR.w, B_DOOR.s + B_DOOR.w, B_DOOR.y]); if (kind === 'A') cut.N.push([A_DOOR[0], A_DOOR[2], Y0 + 2.3]);
  m.on('g', () => m.box(a, b, Y0 - 0.2, Y0, D0, D1, { faces: 't', mat: holy ? M.gypsum : M.pave, ao: 0.5 }));
  m.quiet = true; lining(m, [a, D0, b, D1], YC, cut, face);
  if (o.to) passage(m, gap(L, i), o.to === 2 ? 3.2 : 2.2, true, { mat: G });
  if (o.stair) {
    const [p, , r] = slot(L[i]), z1 = D0 + W, wall = { mat: M.brick, ao: 0.62, foot: Y0 };
    m.box(p, r, YC, Y1, D0 - 0.2, D0, { faces: 'S', ...wall }); m.box(p, r, YC, Y1, z1, z1 + 0.2, { faces: 'N', ...wall }); m.box(p - 0.2, p, YC, Y1, D0, z1, { faces: 'E', ...wall }); m.box(r, r + 0.2, YC, Y1, D0, z1, { faces: 'W', ...wall });
    ceiling(m, [[a, z1, b, D1], o.flip ? [r, D0, b, z1] : [a, D0, p, z1]]);
    m.quiet = false; m.on(['g', 't1'], () => { const n = 30, F = { n, ao: 0.6, mat: M.brick, base: Y0, faces: 'WSt' }; if (o.flip) { m.at(a + RUN, z1, 180); m.steps(0, RUN, Y0, Y1, 0, W, { ...F, faces: 'WNt' }); m.back(); } else m.steps(b - RUN, b, Y0, Y1, D0, z1, F); });
    // a low kerb round the mouth, on the terrace
    m.on('t1', () => { m.box(p - 0.25, r + 0.25, Y1, Y1 + 0.55, z1, z1 + 0.28, {}); m.box(p - 0.25, r + 0.25, Y1, Y1 + 0.55, D0 - 0.28, D0, {}); if (o.flip) m.box(r, r + 0.28, Y1, Y1 + 0.55, D0, z1, {}); else m.box(p - 0.28, p, Y1, Y1 + 0.55, D0, z1, {}); });
  } else ceiling(m, [[a, D0, b, D1]]);
  { const n = b - a > 8 ? 2 : 1; m.dy = Y0; for (let i = 0; i < n; i++) lamp(m, a + (b - a) * (n === 1 ? (kind === 'vestibule' ? 0.12 : 0.5) : 0.25 + 0.5 * i), D1, 180, 2.1, 6); m.dy = 0; }
  m.quiet = false; m.on('g', () => { if (kind === S) { goods(m, [i && L[i - 1][3]?.to ? a + 1.3 : a, o.to ? b - 1.3 : b, D1], Y0, i + k.charCodeAt(0) + k.charCodeAt(1) * 3, o.stair); const c0 = o.stair && o.flip ? a + RUN + 0.9 : a + 0.3, c1 = o.stair && !o.flip ? b - RUN - 1.2 : b - 0.3; across(m, [c0, c1, D0], Y0, i * 2 + k.charCodeAt(1)); } else shrine(m, kind, [a, D0, b, D1], Y0); }); m.quiet = q;
}

// the first temple's own fore-room, between its cella and the court it once opened on: its door to the court is bricked up
function foreA(m) {
  const q = m.quiet, [a, z0, b, z1] = FORE_A, f = { mat: M.gypsum, ao: 0.46, lamp: 0.5 };
  m.on('g', () => { m.box(a, b, Y0 - 0.2, Y0, z0, z1, { faces: 't', mat: M.gypsum, ao: 0.46 }); m.quiet = true; lining(m, FORE_A, YC, { S: [[A_DOOR[0], A_DOOR[2], Y0 + 2.3]] }, f); passage(m, A_DOOR, 2.3, false, { mat: M.gypsum }); ceiling(m, [FORE_A]); m.box(-18.3, -16.9, Y0, Y0 + 2.4, z0, z0 + 0.05, { faces: 'SEWt', ao: 0.5, lamp: 0.5 }); m.quiet = q; });
}
// the door of the second temple in the south-east face, framed in glazed plaques, with a few steps up to it
function doorB(m) {
  const { s, w, y } = B_DOOR, H = STAGES[0].half, q = m.quiet, z = H + 0.42;
  m.on('g', () => {
    m.box(s - w, s + w, Y0 - 0.2, Y0 + 0.002, D1, z, { faces: 't', mat: M.pave, ao: 0.6 }); m.quiet = true;
    m.box(s - w - 0.1, s - w, Y0, y, D1, z, { faces: 'E', mat: M.gypsum, ao: 0.6 }); m.box(s + w, s + w + 0.1, Y0, y, D1, z, { faces: 'W', mat: M.gypsum, ao: 0.6 }); m.box(s - w, s + w, y, y + 0.1, D1, z, { faces: 'u', mat: M.wood, ao: 0.5 });
    for (const g of [-1, 1]) m.box(s + g * (w + 0.28) - 0.24, s + g * (w + 0.28) + 0.24, Y0, y + 0.1, H, z + 0.05, { mat: M.plaque, faces: 'SEWt', lamp: 1 }); m.box(s - w - 0.52, s + w + 0.52, y + 0.1, y + 0.58, H, z + 0.06, { mat: M.plaque, faces: 'SEWtu', lamp: 1, foot: Y0 }); m.box(s - w - 0.52, s + w + 0.52, y + 0.58, y + 0.76, H, z + 0.1, { mat: M.blue, faces: 'SEWtu', lamp: 1, foot: Y0 }); m.quiet = q;
    m.at(s, PLINTH.half + 2.1, -90); m.steps(0, 2.12, 0, Y0, -1.3, 1.3, { n: 7, base: 0, faces: 'WSNt' }); m.back();
    leaf(m, s - w - 0.02, D1 - 0.06, 90, 1.45, 2.6, Y0);
  });
}
export function makeStageRooms(c) {
  const { feet, brick } = c, m = new Mason(feet, 28), G = new Group(); G.name = 'stage-rooms';
  for (const [k, deg] of Object.entries(SIDES)) { m.at(0, 0, deg); ROOMS[k].forEach((r, i) => room(m, k, i)); if (k === 'SE') { foreA(m); doorB(m); } m.back(); }
  c.lamps?.push(...(m.lamps || [])); G.add(m.mesh(brick, 'stage-rooms')); return G;
}
export function build() { return makeStageRooms({ feet: {}, brick: masonry({ age: 0 }) }); }
