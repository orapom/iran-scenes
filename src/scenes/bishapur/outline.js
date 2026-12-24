// The walled city's outline and streets, in the city grid's own frame: u to the NE (bearing 55), v to the SE (145), metres
// from the middle between the two columns. Shared by the ground (ditch, no mounds), the plants and the complete city.
// Sources, NOTES.md "The complete city": the satellite picture laid on the grid (straight street lines ~90 m apart, the ditch
// and bank SE and SW, the river's bank), the published survey plan (P1), OpenStreetMap's rampart and south gate.
import { BANK } from './bank/course.js';
import { ANC } from './bridges/plan.js';
const G = 35 * Math.PI / 180, C = Math.cos(G), S = Math.sin(G);
export const uv = (x, z) => [x * C - z * S, x * S + z * C];
export const xz = (u, v) => [u * C + v * S, -u * S + v * C];

// which state is being built: 'complete' levels the mounds and digs of today and cuts the ditch (set by bishapur.js first)
export const STATE = { complete: false };

// the N rampart's middle line, from OpenStreetMap's outline of it (the masonry ~10 m thick with its towers)
export const RAMPART = [[437, -273], [458, -289], [480, -305], [537, -306], [589, -293], [622, -275.5], [658, -258.5]].map(([x, z]) => uv(x, z));
// the wall round the rest of the city, on from the rampart's E end, clockwise. E: past the lone tower across the road (P1; the round heap on the satellite picture, bridges/plan.js TOWER) to where the ditch
// begins; SE and SW: the crest of the bank inside the ditch, on the satellite picture 38 and 35 degrees off the compass, so the S corner is not
// square (P1 gives 38 for all the streets); NW and N: 15 m behind the edge of the river's bank, where P1's plan has the long low ridge
const cross = (a, b, i, v) => { const t = (v - a[i]) / (b[i] - a[i]); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
const alongBank = BANK.map(([x, z], i) => { const p = BANK[Math.max(0, i - 2)], q = BANK[Math.min(BANK.length - 1, i + 2)], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [x - (q[1] - p[1]) / l * 15, z + (q[0] - p[0]) / l * 15]; });
const E_ = [835, 62], S_ = [-272, 905], W_ = [-752, 222], corner = (p) => uv(...p);
export const WALL = [RAMPART[RAMPART.length - 1], ...[[704.5, -209], E_, S_, W_].map(corner), ...[6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 27, 30, 32, 34, 36, 38, 40, 42, 44, 46, 48, 50, 52, 54, 56, 58].map((i) => corner(alongBank[i])), RAMPART[0]];
export const RING = [...RAMPART, ...WALL.slice(1, -1)];
// the four gates (four are named in the sources): SW where today's track crosses the ditch (OpenStreetMap's south gate), SE assumed, where
// the main street meets the wall, NW at the head of the ancient bridge and in line with it, the wall meets it 20 degrees askew (P1), NE through the rampart
const out = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; };
export const GATES = [{ id: 'sw', at: cross(WALL[3], WALL[4], 1, 0), n: out(WALL[3], WALL[4]) }, { id: 'se', at: cross(WALL[2], WALL[3], 0, 39.8), n: out(WALL[2], WALL[3]) }, { id: 'nw', at: uv(...ANC.at(-14.4, 0)), n: uv(...ANC.d) }, { id: 'ne', at: uv(594.5, -290.1), n: null }];

// the wall from the fortress's foot over the old road to the town's E wall, with the E gate in it (P1 fig. 13: proposed there, not dug; all assumed)
export const EAST = (() => { const line = [[898, -96], [862, -69], [796, -19.5]].map((p) => uv(...p)), at = uv(862, -69), n = out(line[0], line[2]); return { line, gate: { id: 'e', at, n } }; })();

// street lines (middle, width); seen: read off the satellite picture, the others filled in at the same pitch
export const US = [-705, -615, -525, -437, -345, -252, -160, -68, 27, 113, 205, 322, 415, 530, 630], VS = [-428, -365, -290, -200, -108, -12, 92, 182, 265, 345, 428, 510];
export const MAINU = 27, MAINV = -12;
// the main street runs from the bridge's stump past the columns in one straight line, seen on the satellite picture for some 700 m (and drawn as
// today's track on the plan of the ruins, P2 plan 9): two degrees off the grid, 22 m NE of the pair's middle. (MAINU is only its name in US.)
export const MAINK = 0.034, mainU = (v) => 21.8 + MAINK * v;
export const widthU = (u) => (u === MAINU ? 11 : 5.5), widthV = (v) => (v === MAINV ? 11 : 5.5);

export function inPoly(P, u, v) { let q = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > v) !== (P[j][1] > v) && u < (P[j][0] - P[i][0]) * (v - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) q = !q; return q; }
export function edgeDist(P, u, v, closed = true) { let b = 1e9; for (let i = 0; i < P.length - (closed ? 0 : 1); i++) { const [ax, ay] = P[i], [bx, by] = P[(i + 1) % P.length], dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((u - ax) * dx + (v - ay) * dy) / (dx * dx + dy * dy))); b = Math.min(b, Math.hypot(u - ax - dx * t, v - ay - dy * t)); } return b; }
// inside the walls, at least m metres from their middle line
export function inCity(x, z, m = 0) { const [u, v] = uv(x, z); if (u < -780 || u > 700 || v < -560 || v > 610) return false; return inPoly(RING, u, v) && (m <= 0 || edgeDist(RING, u, v) > m); }
const DITCH = WALL.slice(2, 5);
// the ditch outside the SE and SW walls (satellite picture, P1: some 40 m wide): 4 m deep, crossed on a causeway at the gates
export function ditch(x, z) {
  const [u, v] = uv(x, z); if (u > -830 && u < 760 && v > -260 && v < 680 && !inPoly(RING, u, v)) {
    const d = edgeDist(DITCH, u, v, false); if (d < 12 || d > 52) return 0;
    for (const g of GATES) if (Math.hypot(u - g.at[0], v - g.at[1]) < 72 && (g.id === 'sw' ? Math.abs(v - g.at[1]) : Math.abs(u - g.at[0])) < 7) return 0;
    const k = Math.min(1, (d - 12) / 9, (52 - d) / 9); return -4 * k * k * (3 - 2 * k);
  }
  return 0;
}
