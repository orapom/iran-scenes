// The surveyed plan of the halls, in the site's local frame (plan.js; metres from the Kaaba's centre, [x, z], +x at a
// bearing of 56 degrees). Numbers only, from OpenStreetMap (contributors, ODbL 1.0; relations 1472531, 12795517,
// 12792656, ways 967545511-522, 301818188-190, 948830305-308, 556587834, escalators 94883032x and 9491496xx), with the
// minarets' niches and porches left out; checked against the satellite view halls-36 and the aerial g01-776144
// (places/masjid-al-haram/notes/halls.md).

// the foot of the Ottoman arcade: the true edge of the open mataf. Along the Mas'a (+x +z) it runs aslant, without arcade
export const MATAF_EDGE = [[84.1, -21.8], [84.8, -51.5], [70.6, -37.7], [54.8, -54.2], [38.6, -71.1], [-36.8, -71.7], [-68.2, -39.9], [-69.9, 35.4], [-38.2, 67.6], [7.7, 67.8], [7.7, 88.7], [42.5, 59.0]];

// the main building (the mataf expansion, the first Saudi expansion's ring of halls and the King Fahd expansion)
export const MAIN = [[158.4, -75], [148.2, -80.6], [151.1, -86.7], [145.9, -92.3], [121.4, -118.3], [104.7, -134.7], [97.8, -148.1], [53.8, -167.3], [39.7, -171.8], [-36.8, -173], [-51.5, -168.7], [-95.5, -150.7], [-103.6, -138.3], [-134.6, -107.5], [-138, -100],
  [-209.4, -101.1], [-247.3, -64.6], [-247, -38.9], [-254.3, -31.4], [-254.2, -20.4], [-263.2, -20.4], [-263.3, 8.5], [-254.6, 8.6], [-254.8, 21], [-248.5, 27.5], [-249, 54.4], [-212.4, 92.1], [-137.4, 93.6],
  [-133.9, 101.4], [-105.9, 129.8], [-98.6, 128.8], [-88.3, 134.7], [-89.7, 138.1], [-54.5, 153.2], [-51.3, 146.6], [-41.5, 146.7], [-41.5, 149.9], [8.5, 150.3], [8.6, 145.3], [25.5, 145.6], [30.9, 143.1], [40, 147.4], [38.1, 130.8], [40.6, 120.3], [45.6, 114.6], [63.4, 106.7], [76.6, 80.9], [121.7, -5.3]];
// the third (north) expansion
export const NORTH = [[104.6, -163.9], [118.2, -154.2], [129.8, -151.4], [161.2, -195.1], [191.8, -238.2], [228.9, -278.4], [239.9, -291.3], [240.2, -310.6], [219.8, -325.1], [205.4, -310.3], [169.5, -330.2], [140, -342.9], [111.3, -356.6], [116.7, -374.2], [91.4, -381.2], [88.1, -367.5], [36.2, -367.8], [27, -382.4], [-23.5, -383.3], [-31.9, -368.4], [-82.9, -369.1], [-86.7, -382.3], [-112.2, -377.1], [-107.7, -358.6], [-137.6, -344.4], [-165.4, -331.9], [-201.2, -314.8], [-212.7, -331.1], [-235.9, -314.8], [-229.5, -305.3], [-221.5, -290.6], [-191.1, -245.8], [-160.4, -196.8], [-127.1, -153.7], [-118.4, -154.2], [-103, -170.5], [-82.4, -180.8], [-61, -187.6], [-38.3, -195.4], [-12.1, -195.8], [16.9, -196], [41.1, -193.1], [61.7, -185.3], [93.7, -175.4]];
// its upper block, set back behind the south terrace (way 967545704's inner line for the front)
export const NORTH_UP = [[132.5, -158], [119.5, -184], [135.4, -211.2], [103.1, -228.5], [79.7, -237.7], [54.8, -244.3], [28.7, -248.9], [-15, -250], [-51.6, -245.3], [-75.5, -239.3], [-99.7, -230.1], [-131.8, -213.7], [-116.5, -186], [-131, -160.5], [-159, -200], [-190, -248], [-220, -291.5], [-228, -306], [-233, -314.5], [-212.9, -328.5], [-201, -312.5], [-165, -329.6], [-107, -356], [-110, -375.2], [-88.5, -380], [-84.5, -366.8], [-31, -366], [-22, -381], [25.6, -380.2], [35, -365.5], [86.5, -365.2], [90, -379], [114.2, -372.4], [109, -355], [139, -340.6], [204.7, -308], [219.4, -322.6], [237.5, -309.5], [237, -292], [190, -240]];
// the same block as seen from inside: clear of the King Abdullah gate's back (z -366) and of the four tall minarets' feet
export const NORTH_IN = [...NORTH_UP.slice(0, 16), [-211.5, -279.5], [-217.5, -299], [-222.5, -306.8], ...NORTH_UP.slice(18, 26), [-38, -366], [-37, -361], [39, -361], [40, -365.5], ...NORTH_UP.slice(30, 38), [228, -303.5], [220.5, -293.5], [217, -272], NORTH_UP[39]];
export const FAN = { x: 2, z: 20 };                   // the centre its curved rows are struck from
export const SKYLIGHTS = [[162, -279], [142, -245], [120, -299], [105, -262], [56, -317], [49, -278], [-46, -319], [-40, -280], [-111, -303], [-97, -266], [-153, -285], [-134, -250]];   // centres; 27 x 18 m, square to the fan's radius
export const NORTH_DOMES = [[3, -308, 18], [111, -281, 8.5], [149, -262, 8.5], [-106, -283, 8.5], [-144, -266, 8.5]];   // centre, radius

// the King Fahd halls: their three domes stand in one tall well
export const FAHD_X = -121;                           // where the older halls end and the King Fahd halls begin
export const FAHD_DOMES = [[-171, -24], [-171, -4], [-171, 16]];
export const FAHD_WELL = [[-180, -34], [-162, -34], [-162, 26], [-180, 26]];
// escalator towers by the King Fahd gate: two flights a floor, 15.9 m of run each. South: ground to first; north: first to roof
export const STAIRS_S = { x0: -247.6, x1: -239.9, z0: 29.6, z1: 50.4, foot: 29.6, turn: 45.6, up: -241.8, back: -245.7, y0: 0, y1: 13.2 };
export const STAIRS_N = { x0: -246.2, x1: -238.5, z0: -60.2, z1: -39.6, foot: -39.6, turn: -55.6, up: -240.4, back: -244.3, y0: 13.2, y1: 23.4 };
// single long flights in the third expansion [x, z foot, x, z head]
export const STAIRS_NORTH = [[62.1, -225.4, 69.0, -246.3], [-59, -226.3, -65.0, -247.4], [85.6, -309.4, 91.7, -330.5], [-79.1, -302.6, -84.1, -324]];

// and on from the head of the two behind, beside them, up to the upper block (estimated: notes/halls.md)
export const STAIRS_UP = [[87.7, -331.7, 92.4, -348], [-88.4, -324, -92.3, -340.6]];

// where the outer walls open: the gates' porches [x, z, radius] (gates/ builds them; no columns or lining inside) and the
// doors on the court between the two buildings (the main building's north door, and the third expansion's across from it)
export const PORCHES = [[-115, 110, 15], [-114, -117, 15], [115, -113, 15], [-257, -6, 16], [2, -377, 24]];
export const DOORS = [[1, -172, 5], [2, -196, 5]];
// From outside, the halls show only through those openings: the test of what (x, z) can see through them, or null where the
// eye is inside, or by the Mas'a (east), whose long side is open to the halls. `any` is false when no opening is near.
export function through(x, z) {
  if (x > 95 || inside(MAIN, x, z) || inside(NORTH, x, z)) return null;
  const O = [...PORCHES, ...DOORS].map(([a, b, r]) => ({ a, b, r, d: Math.hypot(a - x, b - z) })).filter((o) => o.d < 75);
  const f = (px, pz, m = 6) => O.some(({ a, b, r, d }) => {
    if (Math.hypot(px - a, pz - b) < r + m || d < r + 2) return true;
    const ux = (a - x) / d, uz = (b - z) / d, al = (px - x) * ux + (pz - z) * uz; if (al < d * 0.6) return false;
    return Math.abs((px - x) * uz - (pz - z) * ux) < (r * 0.75 + 1) * al / Math.max(1, d - r * 0.6) + m;   // the opening's shadow, widening with distance
  });
  f.any = O.length > 0; return f;
}

// how far explore mode may go: round the whole mosque, a little outside its walls
export const SITE_BOUNDS = [[166, -80], [135, -150], [245, -285], [250, -318], [222, -335], [175, -335], [125, -362], [122, -384], [90, -390], [-90, -391], [-120, -385], [-118, -362], [-165, -340], [-200, -325], [-215, -340], [-245, -318], [-245, -290], [-140, -150], [-150, -108], [-212, -108], [-275, -60], [-275, 45], [-215, 100], [-140, 100], [-105, 140], [-52, 162], [45, 160], [70, 108], [128, -5]];

// ---------------------------------------------------------------- plan helpers
export function inside(P, x, z) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, zi] = P[i], [xj, zj] = P[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; }
  return c;
}
export function edgeDist(P, x, z) {
  let d = Infinity;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [ax, az] = P[j], [bx, bz] = P[i], ux = bx - ax, uz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz)));
    d = Math.min(d, Math.hypot(ax + ux * t - x, az + uz * t - z));
  }
  return d;
}
// the same outline moved in by d metres (mitred; d negative moves it out)
export function inset(P, d) {
  let A = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) A += P[j][0] * P[i][1] - P[i][0] * P[j][1];
  const s = A > 0 ? 1 : -1, n = P.length, nor = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l * s, (b[0] - a[0]) / l * s]; };
  return P.map((p, i) => {
    const u = nor(P[(i + n - 1) % n], p), v = nor(p, P[(i + 1) % n]), k = 1 + u[0] * v[0] + u[1] * v[1], q = d / Math.max(0.5, k);
    return [p[0] + (u[0] + v[0]) * q, p[1] + (u[1] + v[1]) * q];
  });
}

// the outline with a gate's porch cut out of it: `hw` to either side of its middle, `d` deep, facing out along (nx, nz)
function notch(P, [mx, mz, nx, nz], hw, d) {
  const n = P.length, tx = -nz, tz = nx, at = (x, z) => { let b = null, bd = Infinity; for (let i = 0; i < n; i++) { const [ax, az] = P[i], [cx, cz] = P[(i + 1) % n], ux = cx - ax, uz = cz - az, t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz))), qx = ax + ux * t, qz = az + uz * t, e = Math.hypot(qx - x, qz - z); if (e < bd) { bd = e; b = { k: i + t, p: [qx, qz] }; } } return b; };
  let a = at(mx - tx * hw, mz - tz * hw), b = at(mx + tx * hw, mz + tz * hw);
  if ((b.k - a.k + n) % n > n / 2) [a, b] = [b, a];                                   // a before b along the outline
  const cut = [a.p, [a.p[0] - nx * d, a.p[1] - nz * d], [b.p[0] - nx * d, b.p[1] - nz * d], b.p], out = [];
  for (let k = Math.floor(b.k) + 1, c = 0; c < n; k++, c++) { const i = k % n, u = (i - b.k + n) % n, w = (a.k - b.k + n) % n; if (u <= w) out.push(P[i]); else break; }
  return [...out, ...cut];
}
const Q = Math.SQRT1_2, OLD_GATES = [[-263.2, -5.5, -1, 0], [-119.5, 115, -Q, Q], [-118.5, -121, -Q, -Q], [119.8, -118.5, Q, -Q]];
export const NORTH_GATE = [2, -382.5, 0, -1];
// for the first floor (and all that hangs at its height): the porches are 13 m high at the older gates, 28 m at the north
export const MAIN_1 = OLD_GATES.reduce((P, g) => notch(P, g, 12.4, g[0] < -200 ? 13.4 : 12.4), inset(MAIN, 1.2));
export const NORTH_1 = notch(inset(NORTH, 1.2), NORTH_GATE, 17.4, 17);
