// The games room («اتاق بازی»), west of the south alcove and under the resting room: 6.2 x 9.64 m, two windows on the garden loggia. Dark mahogany panelling with
// gilt lines over a dado with a pierced frieze; the billiard table down the middle under its green lamp, the long glazed bookcase on the west wall between two black
// inlaid cabinets, each with a white porcelain elephant; the cue stand and the scoreboard by the door, the chess table before it; basket parquet (white-palace-202,
// 219, 242, 288-290). Placed by five video frames solved together (3-6 px rms; NOTES.md). Never shown, so plain here: the ceiling, the east and south walls (panelled like the rest)
// and the curtains (only a white strip of the window is seen, mirrored in the bookcase).
import { whole } from '../../slices.js';
import { Group } from 'three';
import { Room } from './soup.js';
import { roomEnv, mk } from './light.js';
import { surfaces, paints } from './surfaces.js';
import { GMS as R, DOORS, GAMES } from './plan.js';
import { sides, shift, wall, casing, floorPane, field, free, cornice } from './room-shell.js';
import { bench, meshes, meshSteps, put } from './props/kit.js';
import { curtain } from './props/curtains.js';
import { billiard, tableLamp, cueStand, scoreboard } from './games-billiards.js';
import { bookcase, blackCabinet, porcelainElephant, drumStool, globe, xStool, tulipTable, chessTable, fringeLamp, wallLight } from './games-things.js';
import { GAMES_PIECES } from './pieces-rooms.js';

export const meta = {
  id: 'saadabad-palace/white-palace-games-room', name: { fa: 'اتاق بازی کاخ سفید', en: 'White Palace: games room' },
  kind: 'building-part', place: 'saadabad-palace', made: 'code', size: { w: 6.4, d: 9.9, h: 6 },
  sources: ['places/saadabad-palace/NOTES.md#white-palace-rooms', 'places/saadabad-palace/refs/white-palace (202, 219, 242, 288, 289, 290)'], budget: { tris: 120000 },
};
const TL = [-11.0, 2.62, 10.8], FL = [[-12.0, 2.75, 8.1], [-8.6, 2.75, 13.4]], WL = [[R.x0, 1.95, 13.2, 1], [R.x0, 1.95, 14.75, 1]];
let E_ = null; export const env = () => E_ ||= roomEnv({ box: [R.x0, 0, R.z0, R.x1, R.ceil, R.z1], amb: 0xe8dcc8, ambK: 0.2, dayAmb: 0.05, wall: 0x4a2618, ceil: 0xb8a58c, lamps: [[TL[0], TL[1] - 0.1, TL[2] - 0.7, 2.0], [TL[0], TL[1] - 0.1, TL[2] + 0.7, 2.0], ...FL.map(([x, y, z]) => [x, y - 0.15, z, 2.5]), ...WL.map(([x, y, z]) => [x + 0.35, y + 0.15, z, 0.7]), [DOORS.games.a + 0.3, 2.3, DOORS.games.c, 1.3]], days: R.wins.map((x) => [x, 2.3, R.z1 - 0.5, 5]) });
export const halos = () => [[TL[0], TL[1] - 0.06, TL[2], 1.1], ...FL.map(([x, y, z]) => [x, y - 0.12, z, 1.2]), ...WL.map(([x, y, z]) => [x + 0.14, y + 0.14, z, 0.6])];
const WOOD = 0x2f1610, PAN = 0x301710, DEEP = 0x260e09, GOLD = 0xb08a3c, ST = { col: WOOD, line: GOLD, deep: DEEP };
const DRAW = {
  billiard, shelf: bookcase, blackcab: (B) => { blackCabinet(B); put(B, 0, 1.39, 0.27, 0, porcelainElephant); }, drum: drumStool, globe, xstool: xStool, tulip: tulipTable, cues: (B) => put(B, 0, 0, 0.31, Math.PI / 2, cueStand), chess: chessTable,
};
// the panelling between the free stretches of one wall: dado, tall fields in double gilt lines, a short row over them
function panels(s, l, side, holes, skip = []) {
  const D = R.dado; for (const [a, b] of free(side, holes, 0.17)) { s.paint(WOOD); s.slab(side.at, a, b, 0, 0.17, 0, 0.04); s.slab(side.at, a, b, D - 0.04, D, 0, 0.06); s.slab(side.at, a, b, D - 0.17, D - 0.15, 0, 0.03); const n = Math.max(1, Math.round((b - a) / 0.86)), q = (b - a) / n;
    s.paint(0x140806); for (let u = a + 0.06; u < b - 0.05; u += 0.075) s.slab(side.at, u, u + 0.035, D - 0.125, D - 0.07, 0, 0.004);
    for (let i = 0; i < n; i++) { const u0 = a + i * q, u1 = u0 + q; field(s, l, side.at, u0 + 0.07, u1 - 0.07, 0.24, D - 0.2, { hex: WOOD, fill: PAN, line: GOLD, w: 0.03 }); if (skip.some(([p, r]) => u1 > p + 0.05 && u0 < r - 0.05)) continue; for (const [v0, v1] of [[D + 0.1, 3.42], [3.58, 5.02]]) { field(s, l, side.at, u0 + 0.05, u1 - 0.05, v0, v1, { hex: WOOD, fill: PAN, line: GOLD, w: 0.022, d: 0.014 }); field(s, l, side.at, u0 + 0.13, u1 - 0.13, v0 + 0.08, v1 - 0.08, { hex: WOOD, fill: PAN, line: GOLD, w: 0.02, d: 0.01 }); } } }
  // where no field is raised over the dado (behind the bookcase) the bare board shows
}
// a closed two-leaf door in the panelling, with its lintel panel
function inDoor(s, l, side, u, w, h) { casing(s, l, shift(side.at, u), w, h, { st: ST, cw: 0.12 }); const at = shift(side.at, u); s.paint(DEEP); s.pane(at, -w / 2, w / 2, 0, h, 0.004); for (const k of [-1, 1]) { const a = k > 0 ? 0.01 : -w / 2 + 0.01, b = k > 0 ? w / 2 - 0.01 : -0.01; for (const [v0, v1] of [[0.12, 0.86], [1.0, h - 0.62]]) field(s, l, at, a + 0.05, b - 0.05, v0, v1, { hex: WOOD, fill: PAN, line: GOLD, w: 0.03 }); } field(s, l, at, -w / 2 + 0.06, w / 2 - 0.06, h - 0.5, h - 0.08, { hex: WOOD, fill: PAN, line: GOLD, w: 0.03 }); l.paint(GOLD); l.slab(at, 0.05, 0.075, 1.0, 1.14, 0.01, 0.06); }
export function* steps() {
  yield* paints();
  const M = surfaces(env()), g = new Group(), s = new Room(), l = new Room(), f = new Room(), p = new Room(), B = bench(), W = sides(R), D = DOORS.games; g.name = 'games-room';
  yield; M.basket = mk(env(), `vec2 q = p / 0.24, c0 = floor(q), r = fract(q); float od = mod(c0.x + c0.y, 2.0); vec2 e = od < 0.5 ? r : r.yx; float st = floor(e.y * 5.0), fy = fract(e.y * 5.0), id = h11(c0 * 1.7 + st), w = fwidth(p.x) + fwidth(p.y);
  float jn = max(1.0 - smoothstep(0.0, 0.06 + w * 22.0, min(fy, 1.0 - fy)), 1.0 - smoothstep(0.0, 0.012 + w * 4.2, min(e.x, 1.0 - e.x))) * min(1.0, 0.004 / w); float g = texture2D(uN, vec2(e.x * 0.12, e.y * 0.9) + id * 7.0).b;
  c *= (0.74 + 0.34 * id + 0.34 * (g - 0.5)) * (1.0 - 0.45 * jn); ks = 0.35; gl = 60.0; mir = 0.3;`, { spec: true });
  const u = W.E.U(D.c), e = W.E.U(GAMES.c), H = { N: [], S: [], E: [{ u0: u - D.w / 2, u1: u + D.w / 2, h: D.h }], W: [] }, wd = W.W.U(8.17), sh = [W.W.U(R.shelf[1]), W.W.U(R.shelf[0])];
  for (const k of ['N', 'S', 'E', 'W']) { yield; wall(s, k === 'W' ? 0x30130d : WOOD, W[k], 0, R.top, H[k]); }
  yield; panels(s, l, W.N, []); yield; panels(s, l, W.E, [...H.E, { u0: e - 0.65, u1: e + 0.65 }]); yield; inDoor(s, l, W.E, e, 1.3, 3.3); yield; panels(s, l, W.W, [{ u0: wd - 0.65, u1: wd + 0.65 }], [sh]); yield; inDoor(s, l, W.W, wd, 1.3, 3.3); yield; panels(s, l, W.S, R.wins.map((x) => ({ u0: W.S.U(x) - 0.98, u1: W.S.U(x) + 0.98 })));
  yield; casing(s, l, shift(W.E.at, u), D.w, D.h, { T: 0, st: ST }); yield; casing(p, l, shift(W.E.at, u), D.w, D.h, { T: D.a - D.b, cw: 0.02, cap: false, st: { col: 0x8f978a, line: null, deep: 0x8f978a } });
  yield; f.paint(0x8a5c34).quad([D.b, 0.003, D.c + D.w / 2], [D.a, 0.003, D.c + D.w / 2], [D.a, 0.003, D.c - D.w / 2], [D.b, 0.003, D.c - D.w / 2]); yield; floorPane(f, R, 0x7d512e);
  const T = R.top; yield; cornice(s, R, [['egg', 0.42, [[0.01, T - 0.12], [0.05, T - 0.1], [0.05, T], [0.16, T + 0.12], [0.16, T + 0.2], [0.34, T + 0.44], [0.34, R.ceil]], WOOD]]); yield; p.paint(0xb9a78e).quad([R.x0, R.ceil, R.z0], [R.x1, R.ceil, R.z0], [R.x1, R.ceil, R.z1], [R.x0, R.ceil, R.z1]);
  for (const x of R.wins) { yield; put(B, x, 0, R.z1, Math.PI, (Q) => curtain(Q, { w: 0.95, top: 4.6, tie: 1.4, hex: 0x5a2f22, trim: 0x8a6a38, gather: 0.3, pel: { h: 0.4, h2: 0.12, wave: (t) => t * t } })); }
  yield; put(B, ...TL, 0, (Q) => tableLamp(Q, R.ceil - TL[1])); for (const [x, y, z] of FL) { yield; put(B, x, y, z, 0, (Q) => fringeLamp(Q, R.ceil - y)); } for (const [x, y, z] of WL) { yield; put(B, x, y, z, Math.PI / 2, wallLight); }
  yield; put(B, -8.05, 1.62, R.z0 + 0.03, 0, scoreboard);
  for (const [k, x, z, t] of GAMES_PIECES) { yield; put(B, x, 0, z, t, DRAW[k]); }
  yield; g.add(s.mesh(M.wood, 'games-panelling')); yield; g.add(l.mesh(M.gilt, 'games-lines')); yield; g.add(f.mesh(M.basket, 'games-floor')); yield; g.add(p.mesh(M.paint, 'games-paint')); g.add(...(yield* meshSteps(B, M, 'games'))); return g;
}
export const room = () => whole(steps());
export function build() { return room(); }
