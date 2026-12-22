// The ruined caravanserai by the road, measured on the satellite picture (0.51 m a pixel, turned to the scene's frame): four walls between
// four round corner towers, a gate four metres wide in the wall facing down the wind, and a vaulted room running out of
// the west wall, entered through an iwan. Heights from the photos n17-n19, n22, n29 (NOTES.md, "The caravanserai").
export const meta = {
  id: 'lut-kaluts/caravanserai-plan', name: { fa: 'نقشهٔ کاروانسرای ویران', en: 'Plan of the ruined caravanserai' }, kind: 'building', place: 'lut-kaluts', made: 'code',
  size: { w: 38, d: 28, h: 4.8 }, sources: ['places/lut-kaluts/NOTES.md#the-caravanserai'], budget: { tris: 0 },
};
// corner towers' middles, going round: A and B stand either side of the gate wall
export const A = [-1337.4, 2099.6], B = [-1318.8, 2097.2], C = [-1315.9, 2118.3], D = [-1336.6, 2122.0];
export const MID = [-1327.2, 2109.3], LEVEL = -51.5;                // the court's floor
export const COURSE = 0.113, WALL_H = 2.15, THICK = 0.62;           // a mud-brick course; the walls today
export const TOWER = { r0: 1.27, r1: 1.05, h: 4.15, floor: 3.0, merlon: 0.5 };
const len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
function side(a, b) { const L = len(a, b), t = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; let n = [t[1], -t[0]]; if ((MID[0] - a[0]) * n[0] + (MID[1] - a[1]) * n[1] > 0) n = [-n[0], -n[1]]; return { a, b, L, t, n, at: (u, o = 0) => [a[0] + t[0] * u + n[0] * o, a[1] + t[1] * u + n[1] * o] }; }   // n: outward
export const AB = side(A, B), BC = side(B, C), CD = side(C, D), DA = side(D, A);
export const GATE = [8.3, 12.3];                                     // metres along AB
// the iwan and the vaulted room behind it: u = metres along BC of the axis
export const VAULT = { u: 8.3, half: 1.6, depth: 1.35, crown: 3.5, spring: 1.75, pier: 0.72, door: 0.44, doorH: 1.5, sill: -0.32, back: 0.42, len: 12.2, w: 0.98, h: 2.42, bay: 4.1 };
// (u, o) of a point along BC: o outward (into the room)
export const toVault = (x, z) => { const dx = x - B[0], dz = z - B[1]; return [dx * BC.t[0] + dz * BC.t[1] - VAULT.u, dx * BC.n[0] + dz * BC.n[1]]; };
// the wall pieces, [side, from, to]
export const WALLS = [[AB, 1.0, GATE[0]], [AB, GATE[1], AB.L - 1.0], [BC, 1.0, VAULT.u - VAULT.half - VAULT.pier], [BC, VAULT.u + VAULT.half + VAULT.pier, BC.L - 1.0], [CD, 1.0, CD.L - 1.0], [DA, 1.0, DA.L - 1.0]];

// for walking: is the body in a wall or a tower? and the land's own shape round the fort
export function blocked(x, z) {
  if (Math.abs(x - MID[0]) > 40 || Math.abs(z - MID[1]) > 30) return false;
  for (const p of [A, B, C, D]) if (Math.hypot(x - p[0], z - p[1]) < TOWER.r0 + 0.05) return true;
  for (const [s, u0, u1] of WALLS) { const dx = x - s.a[0], dz = z - s.a[1], u = dx * s.t[0] + dz * s.t[1], o = dx * s.n[0] + dz * s.n[1]; if (u > u0 && u < u1 && Math.abs(o) < THICK / 2 + 0.05) return true; }
  const [u, o] = toVault(x, z), V = VAULT, a = Math.abs(u);
  if (a > V.half && a < V.half + V.pier && o > -0.45 && o < V.depth + 0.4) return true;                         // the iwan's piers
  if (a > V.door && a < V.half + V.pier && o > V.depth && o < V.depth + V.back) return true;                    // its back wall
  if (o >= V.depth + V.back && o < V.depth + V.back + V.len + 0.9 && a > V.w && a < V.w + 0.6) return true;
  return o >= V.depth + V.back + V.len && o < V.depth + V.back + V.len + 0.9 && a < V.w + 0.6;
}
// the vaulted room is its own floor: the land lies over it
export const inRoom = (x, z, m = 0) => { const [u, o] = toVault(x, z), V = VAULT; return Math.abs(u) < (o < V.depth + V.back ? V.door : V.w) + m && o > V.depth - 0.9 && o < V.depth + V.back + V.len + m; };
export function roomFloor(x, z) { const [, o] = toVault(x, z); const k = Math.min(1, Math.max(0, (o - VAULT.depth + 0.75) / 0.9)); return LEVEL + VAULT.sill * k; }
export const ROOM_BOUNDS = (() => { const o0 = VAULT.depth - 1.3, o1 = VAULT.depth + VAULT.back + VAULT.len + 0.2; return [[-1.25, o0], [1.25, o0], [1.25, o1], [-1.25, o1]].map(([u, o]) => BC.at(VAULT.u + u, o)); })();
// earth heaped over the room: height over the court's floor, 0 beyond it
export function moundAt(x, z) {
  const [u, o] = toVault(x, z), V = VAULT, o0 = V.depth + 0.15, o1 = V.depth + V.back + V.len;
  if (o < o0 - 0.01 || o > o1 + 6 || Math.abs(u) > 7) return 0;
  const e = Math.max(0, o - o1 - 0.3), d = Math.hypot(Math.max(0, Math.abs(u) - 0.85), e * 0.75), s = Math.max(0, 1 - d / 5.2);
  return (V.h + 0.24) * s * s * (3 - 2 * s) ;
}
