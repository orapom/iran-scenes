// The Royal City excavation east of the palace: the foot-high walls of houses at the bottom of the great pit, traced from the
// satellite view (their streets run some 20-30 degrees off the palace's axes), and small remains round the palace.
import { Mesh, Group } from 'three';
import { Geo } from './geo.js';
import { fbm2, heightAt, pitFloor, PIT_EDGE, CUT_EDGES } from './land.js';
import { inside } from './plan.js';
import { wallLine, rubble } from './digwalls.js';
import { scarpEdges } from './relief.js';
import { hash } from './tex.js';
import { surf } from './materials.js';
import { standalone } from './env.js';
export const meta = { id: 'apadana-of-susa/royal-city-dig', name: { fa: 'خانه‌های کاوشگاه شهر شاهی', en: 'Royal City excavation: houses' }, kind: 'building', place: 'apadana-of-susa', made: 'code', size: { w: 130, d: 170, h: 13 }, sources: ['NOTES.md#missing'], budget: { tris: 30000 } };
const S = [], p = (x, y) => [250 + x / 6, 95 + y / 6], add = (a, b, w = 0.8, h = 0.8) => S.push([p(...a), p(...b), w * 0.95, h * (0.85 + 0.75 * hash(S.length, 1, 19))]);
// block A, the long house: two long walls and the rooms on their west side
const A0 = [497, 212], A1 = [418, 455], B0 = [478, 208], B1 = [398, 440], mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], off = (q, x, y) => [q[0] + x, q[1] + y];
add(A0, A1, 1.1, 1.1); add(B0, B1, 0.8, 0.8); add(A0, B0); add([352, 432], A1, 0.9);
for (const [t, l] of [[0.24, 22], [0.36, 30], [0.48, 66], [0.6, 74], [0.72, 60], [0.86, 44]]) add(mix(B0, B1, t), off(mix(B0, B1, t), -l, -l * 0.33)); for (const t of [0.3, 0.42, 0.54, 0.66, 0.79]) add(mix(B0, B1, t), off(mix(B0, B1, t), -36, -12), 0.6, 0.6); for (const [t, l] of [[0.52, 60], [0.64, 84], [0.76, 90]]) { const q = off(mix(B0, B1, t), -l, -l * 0.33); add(q, off(q, -13, 36), 0.6, 0.6); } add([282, 438], [352, 462], 0.5, 0.35); add([300, 444], [290, 476], 0.5, 0.35); add([330, 454], [318, 492], 0.5, 0.35);
add([420, 312], [374, 440], 0.7); add([452, 262], [436, 318], 0.7); for (const t of [0.42, 0.66]) add(mix(A0, A1, t), mix(B0, B1, t), 0.6, 0.6);
// block B, east of it: a long wall and the start of its rooms
add([502, 228], [655, 283], 1.1, 1); add([502, 228], [488, 275], 0.8); for (const t of [0.35, 0.62]) add(mix([502, 228], [655, 283], t), off(mix([502, 228], [655, 283], t), -12, 34), 0.7, 0.6);
// block C, the northern house: small rooms in rows
add([510, 178], [616, 216], 1.0, 1); add([572, 116], [548, 190], 0.8); add([600, 118], [616, 216], 0.9, 1); add([574, 128], [603, 136]); for (let k = 0; k < 5; k++) add([566 - k * 3, 142 + k * 13], [606 + k * 2, 152 + k * 13.5], 0.6, 0.7); add([586, 132], [582, 204], 0.6, 0.7); add([530, 160], [556, 168], 0.6, 0.6);
// block D, the eastern house, between two long walls
add([650, 140], [668, 212], 0.9, 0.9); add([746, 155], [712, 256], 1.0, 1.1); add([766, 155], [728, 260], 1.0, 1.1); add([668, 206], [732, 204], 0.7); add([654, 158], [704, 176], 0.7); add([660, 186], [738, 186], 0.6, 0.7); add([680, 246], [716, 256], 0.7); add([690, 210], [684, 246], 0.6); add([708, 208], [700, 250], 0.6);
// round the palace: the remains north-west of the residence and the wall at the south-west corner
const near = [[[-107, 62.2], [-96.8, 61.8], 0.9, 0.35], [[-96.8, 61.8], [-96.4, 73], 0.9, 0.35], [[-93.4, 61.1], [-92.7, 72.6], 0.9, 0.35], [[-93.4, 61.1], [-84, 61.1], 0.9, 0.35], [[-68, 62], [-67.4, 72], 1.1, 0.25], [[-67.4, 72], [-61.5, 72.4], 0.9, 0.25], [[-150, 188], [-149.6, 203.5], 1.6, 0.7], [[-149.6, 203.5], [-133, 203], 1.6, 0.7], [[-125, 202.6], [-88, 202], 1.4, 0.6]];
// the outer gate's block: small rooms with thin walls, two groups with a passage between (satellite view, about a metre true)
const HZ = [[160.4, 266, 282], [164.4, 266, 270.4], [164.4, 276.2, 282], [168.8, 266, 282], [170.8, 265, 282], [173.8, 265, 282], [176.6, 268, 275], [179.4, 264, 281], [182, 268, 278.5]], VT = [[266, 160.4, 168.8], [270.4, 160.4, 168.8], [276.2, 160.4, 168.8], [282, 160.4, 173.8], [265, 170.8, 180], [268, 173.8, 182], [271.4, 170.8, 179.4], [275, 170.8, 182], [278.6, 173.8, 182]];
HZ.forEach(([z, a, b], k) => near.push([[a, z], [b, z], 0.6, 0.55 + 0.35 * hash(k, 1, 9)])); VT.forEach(([x, a, b], k) => near.push([[x, a], [x, b], 0.6, 0.55 + 0.35 * hash(k, 2, 9)]));
/** the walls as [[x, z], [x, z], thickness, height] */
export const LINES = [...S, ...near];
/** an upright earth face along a line of the pit's edge: from the ground above, over a ragged lip, down past the floor */
function cliff(g, line, poly, y, floor, s0, out = 2.4, side = 0) {
  const P = []; for (let k = 0; k + 1 < line.length; k++) { const [a, b] = [line[k], line[k + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 0.75)); for (let i = 0; i < n; i++) P.push([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]); } P.push(line[line.length - 1]);
  const N = P.map((p, k) => { const a = P[Math.max(0, k - 2)], b = P[Math.min(P.length - 1, k + 2)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; if (side) { nx *= side; nz *= side; } else if (!inside(poly, p[0] + nx * 1.5, p[1] + nz * 1.5)) { nx = -nx; nz = -nz; } return [nx, nz]; }).map((n, k, all) => { let a = 0, b = 0; for (let i = Math.max(0, k - 3); i <= Math.min(all.length - 1, k + 3); i++) { a += all[i][0]; b += all[i][1]; } const l = Math.hypot(a, b); return l > 0.5 ? [a / l, b / l] : n; }), H = 9;
  const V = P.map(([x, z], k) => { const [nx, nz] = N[k], drop = side ? y(x - nx * 3, z - nz * 3) - y(x + nx * 4.5, z + nz * 4.5) : 9, sink = Math.max(0, Math.min(1, (2.7 - drop) / 1.2)) * 2.4 + 0.1, top = -sink + y(x - nx * 0.9, z - nz * 0.9), f = floor(x + nx * 4, z + nz * 4) - 0.5, col = [[x - nx * 3.4, y(x - nx * 3.4, z - nz * 3.4) - 0.3 - sink - 0.5 * fbm2(x * 0.4, z * 0.4, 38), z - nz * 3.4]], u = k * 0.75, rill = Math.max(0, fbm2(u * 0.95, s0, 36) - 0.42) * 3.2, gul = (fbm2(u * 0.16, s0, 31) - 0.5) * 2.6 + (fbm2(u * 0.33, s0, 32) - 0.5) * 0.9, end = Math.min(1, Math.min(k, P.length - 1 - k) / (side ? 7 : 3)); for (let j = 0; j <= H; j++) { const t = j / H, o = out + gul * (0.5 + 0.5 * t) * (side ? 0.5 : 1) + t * 0.9 + (t > 0.82 ? (t - 0.82) * 7 : 0) + (fbm2(u * 0.42, j * 0.7 + s0, 33) - 0.5) * 0.9 + (fbm2(u * 1.1, j * 0.9 + s0, 43) - 0.5) * 0.7 * Math.min(1, j) - rill * Math.sin(Math.min(1, t * 1.25) * 3.14) * (side ? 0.4 : 0.9); col.push([x + nx * o * end, (top + 0.05) * (1 - t) + f * t, z + nz * o * end]); } col.gone = side && sink > 0.45; return col; });
  // the edge itself: the ground's fall evened out along it and then crumbled finely, and never standing over the ground behind it
  { const tp = V.map((c) => c[1][1]), tw = V.map((c) => c[0][1]); V.forEach((c, k) => { let a = 0, b = 0, n = 0; for (let i = Math.max(0, k - 4); i <= Math.min(V.length - 1, k + 4); i++) { a += tp[i]; b += tw[i]; n++; } const [x, z] = P[k], [nx, nz] = N[k], T0 = a / n + 0.34 * (fbm2(k * 0.31, s0, 41) - 0.5) - 0.16 * hash(k, s0, 42); let low = 1e9; for (const [p, q] of [[2.2, 0], [3.4, 1.4], [3.4, -1.4], [4.6, 0]]) low = Math.min(low, y(x - nx * p - nz * q, z - nz * p + nx * q)); const over = Math.max(0, T0 - low - 0.25), f = c[H + 1][1], y0 = c[1][1]; c[0][1] = Math.min(b / n, low - 0.25); for (let j = 1; j <= H + 1; j++) c[j][1] += (T0 - over - y0) * (1 - (j - 1) / H); if (T0 - over - f < 0.9) c.gone = true; }); }
  for (let k = 0, a = 0; k <= V.length; k++) if (k === V.length || V[k].gone) { if (k - a < 16) for (; a < k; a++) V[a].gone = true; a = k + 1; }   // no lone scraps
  for (let k = 0; k + 1 < V.length; k++) for (let j = 0; j <= H && !V[k].gone && !V[k + 1].gone; j++) { const c = j ? 0.94 + 0.30 * (fbm2(k * 0.05, j * 0.8 + 2.4 * fbm2(k * 0.11, s0, 39), 35) - 0.5) + 0.34 * (fbm2(k * 0.31, j * 0.75, 34) - 0.5) - 0.42 * Math.max(0, fbm2(k * 0.7125, s0, 36) - 0.42) : 1.0, r = side ? 0.96 : 1; const pl = side ? 1.10 : 1.16; g.tint(c * r * pl, c * 0.98 * pl, c * 0.98 * pl); const A = V[k][j], B = V[k + 1][j], D = V[k][j + 1], u = [0, 1, 2].map((i) => B[i] - A[i]), v = [0, 1, 2].map((i) => D[i] - A[i]), m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], out = m[0] * N[k][0] + m[2] * N[k][1] + (j ? 0 : 1) * m[1]; out > 0 ? g.quad(A, B, V[k + 1][j + 1], D) : g.quad(A, D, V[k + 1][j + 1], B); }
}
/** one normal for all corners at a spot: earth is rounded by rain, not cut in facets */
function soft(g) { const p = g.attributes.position, n = g.attributes.normal, m = new Map(), id = (k) => Math.round(p.getX(k) * 50) + ',' + Math.round(p.getY(k) * 50) + ',' + Math.round(p.getZ(k) * 50); for (let k = 0; k < p.count; k++) { const s = m.get(id(k)) || [0, 0, 0]; s[0] += n.getX(k); s[1] += n.getY(k); s[2] += n.getZ(k); m.set(id(k), s); } for (let k = 0; k < p.count; k++) { const s = m.get(id(k)), l = Math.hypot(...s) || 1; n.setXYZ(k, s[0] / l, s[1] / l, s[2] / l); } return g; }
export function build(env) {
  env = standalone(env, 'today'); const g = new Geo(), G = new Group(), y = env.ground; G.name = 'dig';
  const lo = (s) => (s < S.length ? (x, z) => Math.min(y(x, z), pitFloor(x, z) + 0.25) : y);
  LINES.forEach(([a, b, w, h], s) => wallLine(g, a, b, w, h, lo(s), s)); G.add(rubble(env, LINES, y));
  const m = new Mesh(g.build(), surf(env.u, { tex: 'kahgel', tile: [1.6, 1.6], tex2: 'brick', tile2: [2.7, 1.36], face: 0.41, stain: 0.6, far: true, bump: 1.3, color: 0xd6d6e4, side: 2 })); m.castShadow = m.receiveShadow = true; m.name = 'royal-city-houses'; G.add(m);
  const c = new Geo(), E = PIT_EDGE, y1 = heightAt('today'); cliff(c, [...E.slice(3), E[12]], E, y1, pitFloor, 1); CUT_EDGES.forEach((e, k) => cliff(c, k ? [e[1], e[2], e[3], e[0]] : [e[3], e[0], e[1], e[2]], e, y1, () => (k ? -3 : -9.5), 5 + k)); scarpEdges().forEach((e, k) => cliff(c, e.line, null, y1, y1, 11 + k, 0.5, e.side));
  const f = new Mesh(soft(c.build()), surf(env.u, { tex: 'earth', tile: [3.4, 3.0], tri: true, stain: 0.6, far: true, bump: 1.7, color: 0xd8d2cc, side: 2 })); f.castShadow = f.receiveShadow = true; f.name = 'pit-faces'; G.add(f); return G;
}
