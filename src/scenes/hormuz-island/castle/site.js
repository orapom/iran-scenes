// The Portuguese castle at the island's northern tip: its plan in metres east and north of the scene's origin, traced from
// OpenStreetMap's walls (ways 485411136, 568597531, 753055936) and the satellite view; heights from photos and the ~13 m a
// source gives for its lookouts (places/hormuz-island/NOTES.md#castle). groundAt() is what a visitor stands on there.
export const YC = 3.5;   // the court, metres above the sea
export const BLOCKS = {
  // the long east curtain with its two rows of arched openings toward the court (d07, d08)
  curtain: { p: [[-1061.9, 7467], [-1071, 7465.2], [-1050.4, 7361.5], [-1041.1, 7362.9]], h: 6.6 },
  bastionNE: { p: [[-1051, 7465.9], [-1056, 7493.1], [-1080.5, 7483.1], [-1079.9, 7479.8], [-1075.7, 7480.1], [-1074, 7465]], h: 7.6, foot: 4 },
  // the north range, with the broken gate arch between its two halves (d11)
  gateE: { p: [[-1074, 7465], [-1075.4, 7476.6], [-1082.6, 7475.6], [-1081, 7463.8]], h: 5.6 },
  gateW: { p: [[-1086, 7463], [-1087.6, 7474.8], [-1108, 7471.8], [-1106.6, 7460]], h: 5.6, foot: 4 },
  // the raised southern platform and what stands on it: the great tower, the stumps, the round and the south-east bastions
  terrace: { p: [[-1041.5, 7363], [-1050, 7363.5], [-1063, 7360.8], [-1074.8, 7349.2], [-1100.3, 7336.5], [-1107.8, 7332.4], [-1121.6, 7346], [-1137.6, 7344], [-1139.7, 7321.4], [-1157.3, 7276.5], [-1149.3, 7268], [-1098.8, 7284.4], [-1031, 7313], [-1029.5, 7331]], h: 6.8, foot: 4 },
  tower: { p: [[-1050.4, 7361.6], [-1071.6, 7355.6], [-1063.2, 7331.4], [-1042.9, 7339.8]], h: 12.4, base: 6.6 },
  stump: { p: [[-1127, 7296], [-1137.5, 7292], [-1143, 7302], [-1134, 7307.5]], h: 11.2, base: 6.6 },
  round: { p: Array.from({ length: 20 }, (_, i) => [-1142.9 + 9.2 * Math.cos(i / 10 * Math.PI), 7352 + 9.2 * Math.sin(i / 10 * Math.PI)]), h: 7.4, foot: 5 },
  bastionSE: { p: [[-998.4, 7319.1], [-1013.9, 7351.9], [-1033.2, 7345.4], [-1031, 7331], [-1043.8, 7316], [-1037.5, 7310.1], [-1002.5, 7311.6]], h: 8.2 },
  seaWall: { p: [[-1151.4, 7357], [-1153, 7356.6], [-1135, 7450.6], [-1133.3, 7450]], h: 1.1, foot: 5 },
};
export const inPoly = (P, e, n) => { let c = false; for (let a = 0, b = P.length - 1; a < P.length; b = a++) if ((P[a][1] > n) !== (P[b][1] > n) && e < P[b][0] + (P[a][0] - P[b][0]) * (n - P[b][1]) / (P[a][1] - P[b][1])) c = !c; return c; };
// everything inside the walls: levelled to the court under what stands there
const HULL = [[-1040, 7467], [-1055.5, 7494], [-1081, 7484], [-1108, 7472.6], [-1134.3, 7450.6], [-1152, 7357], [-1144, 7340], [-1158, 7277], [-1149, 7267], [-1031, 7311], [-997, 7310], [-997, 7320], [-1013, 7353], [-1040, 7364]];
export const BOX = [-1165, -990, 7255, 7500];

// a frame laid along something: u along, w across, both in metres from its corner
const frame = (e, n, de, dn) => { const l = Math.hypot(de, dn), a = de / l, b = dn / l; return { e, n, a, b, to: (x, y) => [(x - e) * a + (y - n) * b, (x - e) * b - (y - n) * a], at: (u, w) => [e + u * a + w * b, n + u * b - w * a] }; };
// the church, under its flat roof in the court; u runs from its east end westward, w northward across (0..W)
export const CHURCH = { ...frame(-1096.8, 7363.4, -18.4, -10.7), L: 21.3, W: 11.1, t: 0.85, floor: YC - 3.1, roof: YC + 1.15, door: [4.45, 6.65], stair: 6.4 };
// the cistern, vaulted, inside the platform; its door opens on the platform's top (d12) and a stair goes down
export const CISTERN = { ...frame(-1078, 7322, -1, -0.42), L: 15, W: 7, t: 0.8, floor: YC - 1.6, roof: YC + 5.6, door: [2.5, 4.5], stair: 12.6 };
// the stone stair from the court up to the platform, along its northern face
export const RAMP = { ...frame(-1101.2, 7339.2, 27, 13.8), L: 15.5, W: 2.6 };

// the stairwells cut into the ground: depth below the court or the platform
const well = (R, u, w, top) => (u < 0.05 && u > -R.stair && w > R.door[0] && w < R.door[1] ? top + (R.floor - top) * Math.min(1, (u + R.stair) / (R.stair - 0.9)) : null);
const steps = (y) => Math.round(y / 0.18) * 0.18;
// what one stands on at (e, n), or null outside the castle's own ground
export function groundAt(e, n) {
  if (e < BOX[0] || e > BOX[1] || n < BOX[2] || n > BOX[3]) return null;
  let [u, w] = CHURCH.to(e, n);
  const wc = well(CHURCH, u, w, YC); if (wc !== null) return steps(wc);
  if (u > 0 && u < CHURCH.L && w > 0 && w < CHURCH.W) return CHURCH.roof;
  [u, w] = CISTERN.to(e, n); const wq = well(CISTERN, u, w, YC + BLOCKS.terrace.h); if (wq !== null) return steps(wq);
  [u, w] = RAMP.to(e, n); if (u > 0 && u < RAMP.L && w > 0 && w < RAMP.W) return steps(YC + BLOCKS.terrace.h * Math.min(1, u / (RAMP.L - 1)));
  let y = null; for (const k in BLOCKS) { const b = BLOCKS[k]; if (inPoly(b.p, e, n)) y = Math.max(y ?? -9, YC + b.h); }
  if (y !== null) return y;
  return inPoly(HULL, e, n) ? YC : null;
}
// the ground of the island under it, for the terrain: level court, pits under the church and the cistern
export function landAt(e, n, fine) {
  if (e < BOX[0] || e > BOX[1] || n < BOX[2] || n > BOX[3]) return null;
  if (fine) for (const R of [CHURCH, CISTERN]) { const [u, w] = R.to(e, n); if (u > -R.stair - 0.3 && u < R.L - 0.35 && w > (u < 0.35 ? R.door[0] - 0.25 : 0.35) && w < (u < 0.35 ? R.door[1] + 0.25 : R.W - 0.35)) return R.floor - 0.4; }
  return inPoly(HULL, e, n) ? YC : null;
}
// how far outside the castle's ground (metres, up to 9): the land round it eases up to its level over that
export function offCastle(e, n) {
  if (e < BOX[0] || e > BOX[1] || n < BOX[2] || n > BOX[3]) return 9; let m = 9;
  for (let a = 0, b = HULL.length - 1; a < HULL.length; b = a++) { const [x0, y0] = HULL[b], dx = HULL[a][0] - x0, dy = HULL[a][1] - y0, t = Math.max(0, Math.min(1, ((e - x0) * dx + (n - y0) * dy) / (dx * dx + dy * dy))); m = Math.min(m, Math.hypot(e - x0 - dx * t, n - y0 - dy * t)); }
  return m;
}
