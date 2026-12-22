// Scene X/Z metres. The dug-out foot of the leaning tower, traced from the photographs: a trench barely wider than a lamp box round the
// tower's outer corner, opening on both sides into a rounded pit about 3.5 m across that ends in a short wall before the curtain wall.
export const FOOTING_CENTER = [-45.2, 60.8];
export const FOOTING_FLOOR = -.8, FOOTING_INNER = 5.88;
const [CX, CZ] = FOOTING_CENTER, HALF = [[5.3, 2.72], [6.5, 2.78], [7.75, 2.98], [8.65, 3.4], [9.05, 4.2], [8.75, 5.1], [7.75, 5.95], [6.2, 6.7], [4.3, 7.25], [2.2, 7.42], [.1, 7.2], [-1.9, 6.65], [-3.5, 5.75], [-4.68, 4.68]];
// a smooth line through the points (Catmull-Rom)
function spline(p, n) {
  const out = []; for (let i = 0; i < p.length - 1; i++) { const [a, b, c, d] = [p[Math.max(0, i - 1)], p[i], p[i + 1], p[Math.min(p.length - 1, i + 2)]];
    for (let k = 0; k < n; k++) { const t = k / n; out.push([0, 1].map((m) => .5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t ** 3))); } }
  return [...out, p.at(-1)];
}
// the rim from beside the east wall round to beside the south wall; the two halves mirror each other over the tower's outer diagonal
const both = [...HALF, ...HALF.slice(0, -1).reverse().map(([a, b]) => [-b, -a])];
export const rim = spline(both, 4).map(([x, z]) => [CX + x, CZ + z]);
const from = Math.atan2(rim[0][1] - CZ, rim[0][0] - CX), to = from + ((Math.atan2(rim.at(-1)[1] - CZ, rim.at(-1)[0] - CX) - from) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
export const foot = Array.from({ length: 49 }, (_, i) => from + (to - from) * i / 48).map((a) => [CX + FOOTING_INNER * Math.cos(a), CZ + FOOTING_INNER * Math.sin(a)]);
export const cutout = [...rim, ...foot.slice().reverse()];
// the lamp boxes along the tower's foot, in degrees from north (+x) toward east (+z); mirrored on the south side
export const boxes = [38, 52, 76, 101, 126].flatMap((a) => [a, 270 - a]).map((a) => a * Math.PI / 180).map((a) => ({ x: CX + 6.42 * Math.cos(a), z: CZ + 6.42 * Math.sin(a), a }));
