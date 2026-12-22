// The walled city's outline and streets, in the city grid's own frame: u to the NE (bearing 55), v to the SE (145), metres
// from the middle between the two columns. Shared by the ground (ditch, no mounds), the plants and the complete city.
// Sources, NOTES.md "The complete city": the satellite picture laid on the grid (straight street lines ~90 m apart, the ditch
// and bank SE at v 500-590, the bank SW), OpenStreetMap's site outline, rampart and south gate.
const G = 35 * Math.PI / 180, C = Math.cos(G), S = Math.sin(G);
export const uv = (x, z) => [x * C - z * S, x * S + z * C];
export const xz = (u, v) => [u * C + v * S, -u * S + v * C];

// which state is being built: 'complete' levels the mounds and digs of today and cuts the ditch (set by bishapur.js first)
export const STATE = { complete: false };

// the N rampart's middle line, from OpenStreetMap's outline of it (the masonry ~10 m thick with its towers)
export const RAMPART = [[437, -273], [458, -289], [480, -305], [537, -306], [589, -293], [622, -275.5], [658, -258.5]].map(([x, z]) => uv(x, z));
// the wall round the rest of the city, on from the rampart's E end, clockwise: E, SE, SW, NW along the river's bank
export const WALL = [RAMPART[RAMPART.length - 1], [672, 344], [632, 505], [-795, 505], [-795, -255], [-497, -358], [-256, -500], [26, -380], [288, -232], [446, -72], RAMPART[0]];
export const RING = [...RAMPART, ...WALL.slice(1, -1)];
// the four gates (four are named in the sources): SW (OpenStreetMap's south gate), SE and NW where the cross street meets the
// wall, NE through the rampart (the published site plan's cross-shaped gate)
export const GATES = [{ id: 'sw', at: [-795, 0], n: [-1, 0] }, { id: 'se', at: [27, 505], n: [0, 1] }, { id: 'nw', at: [27, -379.4], n: [0.4909, -0.8712] }, { id: 'ne', at: uv(598, -288.5), n: null }];

// street lines (middle, width); seen: read off the satellite picture, the others filled in at the same pitch
export const US = [-705, -615, -525, -437, -345, -252, -160, -68, 27, 113, 205, 322, 415, 530, 630], VS = [-428, -365, -290, -200, -108, -12, 92, 182, 265, 345, 428];
export const MAINU = 27, MAINV = -12;
export const widthU = (u) => (u === MAINU ? 11 : 5.5), widthV = (v) => (v === MAINV ? 11 : 5.5);

export function inPoly(P, u, v) { let q = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > v) !== (P[j][1] > v) && u < (P[j][0] - P[i][0]) * (v - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) q = !q; return q; }
export function edgeDist(P, u, v, closed = true) { let b = 1e9; for (let i = 0; i < P.length - (closed ? 0 : 1); i++) { const [ax, ay] = P[i], [bx, by] = P[(i + 1) % P.length], dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((u - ax) * dx + (v - ay) * dy) / (dx * dx + dy * dy))); b = Math.min(b, Math.hypot(u - ax - dx * t, v - ay - dy * t)); } return b; }
// inside the walls, at least m metres from their middle line
export function inCity(x, z, m = 0) { const [u, v] = uv(x, z); if (u < -800 || u > 700 || v < -505 || v > 510) return false; return inPoly(RING, u, v) && (m <= 0 || edgeDist(RING, u, v) > m); }
const DITCH = WALL.slice(0, 5);
// the ditch outside the E, SE and SW walls: ~24 m wide, 4 m deep, crossed on a causeway at the gates
export function ditch(x, z) {
  const [u, v] = uv(x, z); if (u > -850 && u < 780 && v > -260 && v < 560 && !inPoly(RING, u, v)) {
    const d = edgeDist(DITCH, u, v, false); if (d < 12 || d > 40) return 0;
    for (const g of GATES) if (Math.hypot(u - g.at[0], v - g.at[1]) < 60 && (g.id === 'sw' ? Math.abs(v - g.at[1]) : Math.abs(u - g.at[0])) < 7) return 0;
    const k = Math.min(1, (d - 12) / 7, (40 - d) / 7); return -4 * k * k * (3 - 2 * k);
  }
  return 0;
}
