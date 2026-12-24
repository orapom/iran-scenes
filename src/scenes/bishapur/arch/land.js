// The ground of the triumphal arch in its own axes, apart from plan.js so that site.js can use it: the place, the levels of the measured drawing (u-map-60: spot heights and the
// ground line of both elevations), and how the land's rough heights are brought to them. u runs from SW to NE (bearing 53.5), v from NW to SE, metres.
const B = 53.5 * Math.PI / 180, C = Math.sin(B), S = -Math.cos(B);
export const O = [480.75, -324.05], DATUM = 7.05;   // the drawing's +-0.00 in the scene's heights
export const at = (u, v) => [O[0] + C * u - S * v, O[1] + S * u + C * v], to = (x, z) => [(x - O[0]) * C + (z - O[1]) * S, -(x - O[0]) * S + (z - O[1]) * C], dir = (u, v) => [C * u - S * v, S * u + C * v];
export const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), ss = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
export const run = (L, v) => { if (v <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (v <= L[i][0]) return mix(L[i - 1][1], L[i][1], (v - L[i - 1][0]) / (L[i][0] - L[i - 1][0])); return L[L.length - 1][1]; };
// the ground line along the NE front, through the middle, along the SW front
const NE = [[-20, -0.05], [-15.2, -0.15], [-11.5, -0.17], [-9, -0.32], [-3, -0.38], [-1.5, -0.45], [0.2, -0.38], [2.2, -0.2], [3.9, -0.1], [4.4, 0.1], [7.2, 0.25], [11, 0.3]], MID = [[-20, -0.3], [-12, -0.46], [-6.8, -0.36], [0, -0.4], [5, -0.36], [9, -0.25], [12, -0.1]], SW = [[-20, -0.25], [-14, -0.22], [-8, -0.34], [-2, -0.42], [2.5, -0.38], [6, -0.25], [11, -0.2]];
export const level = (u, v, whole) => (whole ? -0.4 : u < 9.5 ? mix(run(SW, v), run(MID, v), ss(-1, 8, u)) : mix(run(MID, v), run(NE, v), ss(11, 21, u)));
// how far outside the levelled ground a point lies
const out = (u, v) => Math.hypot(Math.max(-5 - u, u - 26, 0), Math.max(-19 - v, v - 9.5, 0));
export function archLand(x, z, h, whole) { if (x < 455 || x > 530 || z < -368 || z > -290) return h; const [u, v] = to(x, z), d = out(u, v); if (d > 8) return h; return mix(DATUM + level(u, v, whole) - 0.13, h, ss(0, 8, d)); }
