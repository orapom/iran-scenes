// Where the shop rows on the far side of Astaneh street stand (their line follows the street's south kerb with a pavement of 3.2 m before it; lanes and width of
// each shop by eye, D): [from, to] along the line in metres, storeys. Read by shops.js, city.js (no houses there) and sitemap.js.
import { shift } from './yard-kit.js';
const ST = [[-60, 128.6], [-22, 124], [0, 110.4], [25.1, 109.6], [55.7, 112.3], [72.6, 114.7], [105, 121.1], [152, 130.5]];
const cut = (L, x0) => { const i = L.findIndex((p) => p[0] > x0), [a, b] = [L[i - 1], L[i]], k = (x0 - a[0]) / (b[0] - a[0]); return [[x0, a[1] + (b[1] - a[1]) * k], ...L.slice(i)]; };
export const FRONT = shift(ST, 10.9), DEPTH = 14.5, KERB = cut(shift(ST, 7.7), -10.6), PAVED = cut(FRONT, -9.6);   // kerb and pavement begin east of the mouth of Hosseini street
const len = FRONT.slice(1).reduce((L, p, i) => [...L, L[i] + Math.hypot(p[0] - FRONT[i][0], p[1] - FRONT[i][1])], [0]);
// a point t metres along the front, and the way it runs there
export function at(t) { let i = 0; while (i < len.length - 2 && len[i + 1] < t) i++; const [a, b] = [FRONT[i], FRONT[i + 1]], l = len[i + 1] - len[i], k = (t - len[i]) / l; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, (b[0] - a[0]) / l, (b[1] - a[1]) / l]; }
// the rows: each straight between its two ends (the first two stand a little farther south since pass 31, at the true mouth of the lane: lanes-plan.js; their numbers stay)
export const ROWS = [[68, 82], [82.2, 92.4], [97, 110], [110.2, 122.6], [122.8, 131], [135.5, 149], [149.2, 160], [164.4, 178], [178.2, 193], [197, 211]].map(([a, b], k) => { const i = k + 2; const [x0, z0] = at(a), [x1, z1] = at(b), l = Math.hypot(x1 - x0, z1 - z0), u = [(x1 - x0) / l, (z1 - z0) / l], n = [-u[1], u[0]]; return { p: [x0, z0], u, n, l, ry: Math.atan2(u[1], -u[0]), low: i % 4 === 2 || i === 9, i, poly: [[x0, z0], [x1, z1], [x1 + n[0] * DEPTH, z1 + n[1] * DEPTH], [x0 + n[0] * DEPTH, z0 + n[1] * DEPTH]] }; });
