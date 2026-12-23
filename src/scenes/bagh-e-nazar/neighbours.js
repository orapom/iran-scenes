// What lies within some 40 m of the garden's wall today, read from the aerial view piece by piece (NOTES.md, "Outside the wall"): on the north-west a
// great bare ground with wheel marks, a walled yard under a big tree, two huts at the wall, a long shed, an open-topped tank, a low bank; on the south-east
// a row of walled yards and low houses back to back with the garden; cars along the street. Heights are guesses from the shadows' length (D).
import { Group } from 'three';
import { rng } from '../../tex.js';
import { shared, matt } from './context.js';
import { Mould } from './geom.js';
import { LAWN } from './layout.js';

export const meta = {
  id: 'bagh-e-nazar/neighbours', name: { fa: 'حیاط‌ها و بناهای پشت دیوار', en: 'Yards and houses behind the wall' }, kind: 'building', place: 'bagh-e-nazar', made: 'code',
  size: { w: 210, d: 235, h: 4 }, sources: ['places/bagh-e-nazar/NOTES.md#outside-the-wall'], budget: { tris: 16000 },
};
// roofed: [x0, x1, z0, z1, height, wall, roof]
export const ROOFS = {
  hutNorth: [-78, -73.2, 13, 19, 2.9, '#cdbd9c', '#d5d0c3'], hutYard: [-79.8, -74.4, 20.4, 27.4, 2.9, '#c7b490', '#d8d3c6'], shed: [-90.2, -76.4, 45.2, 50.6, 3.1, '#cbbb98', '#dad6ca'], shedEnd: [-76.4, -71.4, 42, 50.4, 2.7, '#b9a27e', '#bfa98a'], lowRow: [-77.4, -74.6, 83, 90, 2.4, '#bda785', '#d3cbb9'], lowRow2: [-78.4, -75, 90, 104, 2.2, '#a08a68', '#9c8462'],
  east3: [83.6, 91.6, 5.4, 14.4, 3.3, '#d9cbad', '#dedacf'], east4: [82, 91.4, 57.4, 70.4, 3.5, '#c9b692', '#a3967f'], east5: [82, 94, 71.6, 84.2, 3.5, '#d3c3a1', '#bdb7a9'], east6: [92.6, 100, 58, 70, 6.6, '#d2c4a8', '#c9c4b8'],
  // the two that stand in the garden's side, their backs to it; how high is judged from their shadows, 3 and 4.3 m wide where the garden wall's is 1.1 (D)
  jutWest: [71.3, 81, -15.4, -8.2, 4.4, '#c9b48e', '#dcd7c9', true], jutEast: [70.2, 84.6, -24.3, -15.4, 5.3, '#cdbd9d', '#e2ddd0', true], jutBack: [81, 84.6, -15.4, -5, 3.4, '#d3c3a1', '#d8d2c2', true], jutHut: [77, 81, -6.6, -3.4, 2.8, '#c4b18c', '#ddd8cc', true],
};
// walled yards: [x0, x1, z0, z1, wall height, ground]
export const COURTS = {
  northWest: [-90.6, -72.9, 20.6, 40, 2.6, '#d3c6ab'], east1: [73, 100, -56.2, -42, 2.6, '#cfc6b4'], east2: [75, 82.3, -41.8, -23.4, 2.5, '#c8bda6'], east3: [76.4, 93, -3, 22.6, 2.5, '#8f8d86'], east4: [78.2, 94, 22.8, 31, 2.4, '#8b8468'], east5: [79, 92.6, 31.2, 40.6, 2.5, '#c0b49c'], east6: [79.6, 100, 40.8, 57, 2.6, '#d8cfbd'], east7: [82, 100, 84.6, 103.4, 2.6, '#d2c8b4'], east8: [83, 99, 103.8, 118, 2.5, '#d0c4ac'], jut: [68.7, 76.4, -8.1, -1.9, 1.3, '#d8cdb8'],
};
export const TANK = [-83, -76.8, 52.6, 61.2];
export function build(ctx) {
  const S = shared(ctx), G = new Group(), M = new Mould(), F = new Mould(), r = rng(3300), y = LAWN - 0.02;
  for (const [x0, x1, z0, z1, h, w, c, blind] of Object.values(ROOFS)) {
    M.box(x0, x1, y - 0.2, h, z0, z1, w, { top: false }); F.quad([x0, h - 0.18, z1], [x1, h - 0.18, z1], [x1, h - 0.18, z0], [x0, h - 0.18, z0], c); for (const q of [[x0, x1, z0, z0 + 0.2], [x0, x1, z1 - 0.2, z1], [x0, x0 + 0.2, z0, z1], [x1 - 0.2, x1, z0, z1]]) M.box(q[0], q[1], h - 0.3, h + 0.16, q[2], q[3], '#cbbda0');
    const n = Math.max(1, Math.floor((z1 - z0) / 4)); for (let i = 0; i < n; i++) for (const [x, s] of [[x0, -1], [x1, 1]]) { const z = z0 + (i + 0.5) * (z1 - z0) / n; if (!blind && r() < 0.6) M.box(Math.min(x, x + s * 0.04), Math.max(x, x + s * 0.04), 1.1, 2.1, z - 0.6, z + 0.6, '#3f4a4d'); }
    if (blind && h > 4) { const n = Math.round(h / 3.2); for (let i = 1; i < n; i++) M.box(x0 - 0.05, x0, i * h / n - 0.12, i * h / n, z0, z1, '#b7a585'); M.tube([[x0 - 0.06, -0.2, z0 + 1.1, 0.05], [x0 - 0.06, h - 0.3, z0 + 1.1, 0.05]], 6, '#8d8a80').box(x0 - 0.03, x0 + 0.02, h - 1.5, h - 0.95, z1 - 2.6, z1 - 2, '#3b4346'); }   // a floor line, a down pipe, one small high window (D)
    if (h > 3.2) { const X = x0 + (x1 - x0) * (0.25 + 0.5 * r()), Z = z0 + (z1 - z0) * (0.3 + 0.4 * r()); M.lathe(X, Z, [[0.5, h - 0.15], [0.5, h + 1], [0.001, h + 1.12]], r() < 0.5 ? '#d3d5d3' : '#5f7f9a', 12).box(X + 1.2, X + 2.1, h - 0.1, h + 0.85, Z, Z + 0.9, '#b9b7ab'); }
  }
  for (const [x0, x1, z0, z1, h, c] of Object.values(COURTS)) { F.quad([x0, y + 0.05, z1], [x1, y + 0.05, z1], [x1, y + 0.05, z0], [x0, y + 0.05, z0], c); for (const q of [[x0 - 0.1, x1 + 0.1, z0 - 0.1, z0 + 0.12], [x0 - 0.1, x1 + 0.1, z1 - 0.12, z1 + 0.1], [x0 - 0.1, x0 + 0.12, z0, z1], [x1 - 0.12, x1 + 0.1, z0, z1]]) M.box(q[0], q[1], y - 0.2, h, q[2], q[3], '#bfae8c').box(q[0] - 0.04, q[1] + 0.04, h, h + 0.06, q[2] - 0.04, q[3] + 0.04, '#cdbf9f'); }
  // the open-topped tank: walls 2.4 m high with a broad pale rim, dark inside; its lesser walls to the south; the low bank further out; the wall on the street
  { const [x0, x1, z0, z1] = TANK, h = 2.4, w = 0.55; for (const q of [[x0, x1, z0, z0 + w], [x0, x1, z1 - w, z1], [x0, x0 + w, z0 + w, z1 - w], [x1 - w, x1, z0 + w, z1 - w]]) M.box(q[0], q[1], y - 0.2, h, q[2], q[3], '#c9b28f'); M.box((x0 + x1) / 2 - 0.3, (x0 + x1) / 2, y, h - 0.35, z0 + w, z1 - w, '#b59c7a'); F.quad([x0 + w, y + 0.12, z1 - w], [x1 - w, y + 0.12, z1 - w], [x1 - w, y + 0.12, z0 + w], [x0 + w, y + 0.12, z0 + w], '#3a3a30'); }
  M.box(-81, -73.6, y - 0.2, 0.9, 67, 67.3, '#b9a07c').box(-81, -80.7, y - 0.2, 0.8, 62, 67, '#b9a07c'); for (const [a, b] of [[[-96, 88], [-94, 103]], [[-94, 103], [-90.6, 115]], [[-90.6, 115], [-87.4, 126]]]) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), q = Math.atan2(b[1] - a[1], b[0] - a[0]); M.turned((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, q, L + 0.6, 1.8, y - 0.3, 0.35, '#b7a17e').turned((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, q, L + 0.4, 0.9, 0.3, 0.75, '#bfa986'); }
  for (let x = -150; x < -86.4; x += 3.5) M.box(x, x + 3.48, y - 0.2, 2.2 + 0.06 * Math.sin(x), -90.9, -90.65, '#c2b08d'); M.box(-94.3, -93.9, y, 1.6, -81.5, -79.6, '#7a6a50').box(-92.4, -92, y, 1.6, -81.8, -78, '#7a6a50');
  // wheel marks on the bare ground: pairs of paler ruts in long bends
  const ruts = [[[-88, -84], [-97, -60], [-99, -20], [-94, 4], [-100, 60], [-108, 120]], [[-140, -80], [-120, -30], [-101, 6], [-94, 42]], [[-96, -66], [-90, -30], [-86, 0], [-95, 14], [-118, 24]], [[-94, 64], [-90, 74], [-84, 78]]]; ruts.forEach((L, i) => { const P = []; for (let k = 0; k + 1 < L.length; k++) for (let j = 0; j < 10; j++) { const t = j / 10, a = L[Math.max(0, k - 1)], b = L[k], c = L[k + 1], d = L[Math.min(L.length - 1, k + 2)], f = (u) => 0.5 * (2 * b[u] + (c[u] - a[u]) * t + (2 * a[u] - 5 * b[u] + 4 * c[u] - d[u]) * t * t + (3 * b[u] - a[u] - 3 * c[u] + d[u]) * t * t * t); P.push([f(0), f(1)]); } P.push(L[L.length - 1]); for (const s of [-0.75, 0.75]) F.strip(P.map(([x, z], k) => { const q = P[Math.min(P.length - 1, k + 1)], o = P[Math.max(0, k - 1)], l = Math.hypot(q[0] - o[0], q[1] - o[1]); return [x - (q[1] - o[1]) / l * s, z + (q[0] - o[0]) / l * s]; }), 0.34, y + 0.012 + i * 0.002, i % 2 ? '#b3a284' : '#c4b495'); });
  // cars: along the street where the aerial shows pale ones, two on the bare ground's edge; round-shouldered, plain
  for (const [x, z, a, c] of [[16.6, -97.7, 0, '#e2e2de'], [21, -97.7, 0, '#dcdcd8'], [42, -93.6, 0, '#c9ccce'], [82.6, -93.7, 0.06, '#e4e4e0'], [87.2, -93.5, 0.06, '#d3d4d2'], [-46, -94.6, 0, '#8f2f2a'], [-24, -94.4, 0, '#cfd3d6'], [60, -102.3, 0.04, '#dfe0dd'], [68.6, -101.9, 0.05, '#4b5d70'], [44, -101.3, 0, '#d8d8d4'], [-83.6, -61, 1.55, '#d9dad6'], [117.6, -71.6, 1.36, '#a9c0d2']]) car(M, x, z, a, c);
  const m = M.mesh(matt(S, 'neighbours', { grain: 0.24, size: 4.5, stain: 0.22 }), { cast: false, name: 'walls' }), f = F.mesh(matt(S, 'neighbour-ground', { grain: 0.24, size: 5 }), { cast: false, name: 'roofs-and-ground' }); G.add(m, f); G.traverse((o) => { o.userData.noCollide = true; }); return G;
}
function car(M, x, z, a, c) {
  const C = Math.cos(a), S = Math.sin(a), at = (u, y, v) => [x + u * C - v * S, y - 0.02, z + u * S + v * C], P = [[-2.05, 0.35, 0.72], [-2.1, 0.62, 0.78], [-2.0, 0.84, 0.76], [-1.1, 0.92, 0.76], [-0.62, 1.38, 0.6], [0.72, 1.42, 0.6], [1.35, 0.94, 0.76], [2.0, 0.8, 0.76], [2.08, 0.6, 0.78], [2.05, 0.33, 0.72]], glass = '#22292d';
  for (let i = 0; i + 1 < P.length; i++) { const p = P[i], q = P[i + 1], k = i === 3 || i === 5 ? glass : c; M.quad(at(p[0], p[1], p[2]), at(q[0], q[1], q[2]), at(q[0], q[1], -q[2]), at(p[0], p[1], -p[2]), k); for (const s of [-1, 1]) { const t = [at(p[0], 0.3, s * 0.74), at(q[0], 0.3, s * 0.74), at(q[0], q[1], s * q[2]), at(p[0], p[1], s * p[2])]; if (s > 0) M.quad(...t, c); else M.quad(t[1], t[0], t[3], t[2], c); } }
  for (const s of [-1, 1]) { const o = 0.012 * s, t = [at(-0.92, 0.95, s * 0.755 + o), at(1.12, 0.95, s * 0.755 + o), at(0.62, 1.34, s * 0.62 + o), at(-0.55, 1.33, s * 0.62 + o)]; if (s > 0) M.quad(...t, glass); else M.quad(t[1], t[0], t[3], t[2], glass); for (const u of [-1.3, 1.28]) { const n = 12, w = at(u, 0.3, s * 0.8); for (let i = 0; i < n; i++) { const p = i / n * 6.283, q = (i + 1) / n * 6.283, e = (g, R) => at(u + Math.cos(g) * R, 0.31 + Math.sin(g) * R, s * 0.79); if (s > 0) { M.quad(e(p, 0.17), e(q, 0.17), w, w, '#a4a6a5').quad(e(p, 0.17), e(p, 0.3), e(q, 0.3), e(q, 0.17), '#17181a'); } else { M.quad(e(q, 0.17), e(p, 0.17), w, w, '#a4a6a5').quad(e(q, 0.17), e(q, 0.3), e(p, 0.3), e(p, 0.17), '#17181a'); } } } }
}
