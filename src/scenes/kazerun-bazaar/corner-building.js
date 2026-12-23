// The three-storey corner building of pale stone at the head of North Shohada Street (com-north-shohada-street-of-kazerun, -1; outline from the satellite image):
// a flat wing towards the square, a hollow bay, a narrow flat wing at the alley. In the bay the two lower storeys fold back to a corner and the top storey spans
// them in a shallow curve, so that a wedge of its underside shows; a grey sign box over the recessed shutter; a deep grey metal band under the roof all along.
// The firm's name and lettering are left out. West of it a lower wing, its height and its openings INFERRED.
import { Group } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
import { rng } from '../../tex.js';
import { en, front, sheet } from './north-kit.js';
export const meta = {
  id: 'kazerun-bazaar/corner-building', name: { fa: 'ساختمان نبش خیابان شهدای شمالی', en: 'Corner building of North Shohada Street' }, kind: 'building', place: 'kazerun-bazaar', made: 'code',
  size: { w: 51, d: 26, h: 11.5 }, sources: ['places/kazerun-bazaar/NOTES.md#north-shohada-street'], budget: { tris: 12000 },
};
const [W0, A, V, C, D, E1, E2, E3, BK, BW] = en([[-91.8, 157.3], [-83.2, 160.8], [-80.4, 166.5], [-76, 167.3], [-74.4, 170.1], [-74.7, 173], [-75.8, 175.2], [-82.5, 182.5], [-92.5, 173.5], [-88.6, 164.8]]);
const N = 12, ARC = Array.from({ length: N + 1 }, (_, i) => { const t = i / N, d = 3.4 * t * (1 - t), l = Math.hypot(C[0] - A[0], C[1] - A[1]), n = [-(C[1] - A[1]) / l, (C[0] - A[0]) / l]; return [A[0] + (C[0] - A[0]) * t - n[0] * d, A[1] + (C[1] - A[1]) * t - n[1] * d]; });
const TOP = [W0, ...ARC, D, E1, E2, E3, BK, BW], WEST = [...en([[-125, 152.6], [-117, 156.1], [-107, 157.1]]), W0, BW, BK, ...en([[-108, 170], [-115, 162.5], [-122, 158]])];
export const OUTLINE = [...en([[-125, 152.6], [-117, 156.1], [-107, 157.1]]), W0, A, C, D, E1, E2, E3, BK, ...en([[-108, 170], [-115, 162.5], [-122, 158]])];
const STONE = [0.93, 0.86, 0.73], GREY = [0.34, 0.35, 0.35], DARK = { col: [0.03, 0.045, 0.045], lamp: 0.15 }, FR = { col: [0.2, 0.17, 0.14], lamp: 0.2 }, H = 10.9, F3 = 7.25, JOINT = { col: [0.55, 0.5, 0.42] };
export function cornerBuilding(B) {
  const r = rng(12);
  const wall = (a, b, y0, y1, k0 = 1) => {   // slabs of pale stone, no two of quite the same colour
    const f = front(B, a, b), nx = Math.max(1, Math.round(f.L / 1.5)), ny = Math.max(1, Math.round((y1 - y0) / 1.2)); for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const k = k0 * (0.93 + r() * 0.11), c = (r() - 0.5) * 0.05; f.q('white', i * f.L / nx, y0 + j * (y1 - y0) / ny, (i + 1) * f.L / nx, y0 + (j + 1) * (y1 - y0) / ny, 0, { col: STONE.map((v, q) => v * (k + (q === 2 ? c : 0))), lamp: 0.35 }); }
    for (let j = 1; j < ny; j++) f.q('paint', 0, y0 + j * (y1 - y0) / ny - 0.005, f.L, y0 + j * (y1 - y0) / ny + 0.005, 0.004, JOINT); for (let i = 1; i < nx; i++) f.q('paint', i * f.L / nx - 0.005, y0, i * f.L / nx + 0.005, y1, 0.004, JOINT); return f;
  };
  const win = (f, u, y, w, h = 1.65, d = 0) => {   // sliding panes in brown frames, slatted blinds drawn behind most of them
    const m = Math.max(2, Math.round(w / 0.95)); f.bx('body', u, y, w, h, -0.1, d + 0.03, DARK);
    for (let i = 0; i < m; i++) { const e = r() < 0.6 ? 1 : r() * 0.7, u0 = u - w / 2 + i * w / m; if (e > 0.15) { const k = 0.75 + r() * 0.4, y0 = y + h * (1 - e); f.q('paint', u0, y0, u0 + w / m, y + h, d + 0.036, { col: [0.33 * k, 0.34 * k, 0.3 * k], lamp: 0.35 }); for (let s = y0 + 0.11; s < y + h; s += 0.11) f.q('paint', u0, s - 0.012, u0 + w / m, s, d + 0.039, { col: [0.2 * k, 0.2 * k, 0.18 * k], lamp: 0.3 }); } }
    for (let i = 0; i <= m; i++) f.bx('paint', u - w / 2 + i * w / m, y, 0.055, h, d, d + 0.09, FR); for (const v of [0, h]) f.bx('paint', u, y + v - 0.03, w + 0.06, 0.06, d, d + 0.09, FR); f.bx('white', u, y - 0.1, w + 0.3, 0.07, d, d + 0.15, { col: STONE, lamp: 0.3 });
  };
  const shutter = (f, u, w, h, d = 0) => { f.bx('metal', u, 0, w, h, d - 0.1, d + 0.03, { col: [0.6, 0.6, 0.58], lamp: 0.4 }); for (let y = 0.1; y < h; y += 0.13) f.bx('paint', u, y, w, 0.02, d + 0.03, d + 0.045, { col: [0.32, 0.32, 0.31], lamp: 0.4 }); f.bx('metal', u, h, w + 0.2, 0.34, d, d + 0.3, { col: [0.55, 0.55, 0.53], lamp: 0.4 }); };
  // the wing towards the square
  { const f = wall(W0, A, -0.05, H); for (const y of [0.95, 4.45, 7.95]) for (const u of [2.25, 6.35]) win(f, u, y, 3.3, y < 1 ? 1.9 : 1.65); f.bx('white', f.L / 2, 0, f.L, 0.5, 0, 0.05, { col: [0.6, 0.57, 0.5] }); f.bx('white', f.L / 2, 3.3, f.L, 0.5, 0, 0.06, { col: [0.86, 0.85, 0.8], lamp: 0.4 }); }
  // the hollow bay: folded walls below, the curved top storey above, its underside
  const f1 = wall(A, V, -0.05, F3), f2 = wall(V, C, -0.05, F3); sheet(B, 'white', [...ARC, V], F3, STONE.map((v) => v * 0.8), 0.45, 0.4, true);
  for (let i = 0; i < N; i++) wall(ARC[i], ARC[i + 1], F3, H); { const g = front(B, ARC[2], ARC[N - 2]); for (let i = 2; i < N - 2; i++) { const s = front(B, ARC[i], ARC[i + 1]); win(s, s.L / 2, 7.95, s.L - 0.02); } g.bx('paint', g.L / 2, F3 - 0.02, 0.01, 0.01, 0, 0.01, FR); }
  { const s = front(B, A, C), m = s.L / 2; s.bx('paint', m + 0.3, 4.05, s.L - 1.5, 2.05, -0.75, -0.3, { col: GREY, lamp: 0.55 }); s.bx('paint', m + 0.3, 4.05, s.L - 1.46, 0.1, -0.8, -0.26, { col: [0.7, 0.66, 0.02], lamp: 0.8 }); s.bx('paint', m + 0.3, 4.15, s.L - 1.47, 0.42, -0.8, -0.27, { col: [0.03, 0.27, 0.42], lamp: 0.75 }); s.bx('white', m + 0.3, 3.95, s.L - 1.6, 0.1, -2.6, -0.4, { col: [0.75, 0.74, 0.7], lamp: 0.9, sky: 0.4 });
    for (let i = 0; i < 6; i++) { const c = s.P(1.6 + i * 1.25, 3.93, -0.8); B.of('glow').box(c[0], c[1], c[2], 0.16, 0.03, 0.16, { col: [1, 0.95, 0.85], skip: '' }); }
    shutter(f1, f1.L * 0.6, 3.4, 3.1); shutter(f2, f2.L * 0.5, 3, 3.1); for (const y of [0, 0.16, 0.32]) s.bx('white', m, y - 0.02, s.L - 0.6 - y * 2, 0.17, -1.2 - y * 1.2, -0.05 - y * 1.8, { col: [0.62, 0.6, 0.56] });
    for (const u of [0.5, s.L - 0.9]) { for (let i = 0; i < 8; i++) { const p = s.P(u + i * 0.13 - 0.2, 0, 0.1); B.of('paint').box(p[0], 0, p[2], 0.02, 1.05, 0.02, { col: [0.03, 0.03, 0.03] }); } const a = s.P(u - 0.25, 1.05, 0.1), b = s.P(u + 0.8, 1.05, 0.1); B.of('paint').bar(a, b, 0.045, { col: [0.03, 0.03, 0.03] }); } }
  // the narrow wing at the alley and the sides
  { const f = wall(C, D, -0.05, H); for (const y of [0.95, 4.45, 7.95]) win(f, f.L / 2, y, 1.45); } wall(D, E1, -0.05, H); wall(E1, E2, -0.05, H, 0.95); { const f = wall(E2, E3, -0.05, H, 0.9); for (const u of [2.4, 5, 7.6]) for (const y of [1.2, 4.5, 8]) win(f, u, y, 1.4, 1.4); } wall(E3, BK, -0.05, H + 0.2, 0.86); wall(BK, BW, 5, H, 0.86); wall(BW, W0, 5, H, 0.9);
  sheet(B, 'house', TOP, H, [0.7, 0.68, 0.62]);
  // the grey metal band: hangs far out, follows every bend; a yellow and a blue line at its foot
  const P = [W0, ...ARC, D, E1], K = B.of('paint'), nrm = P.map((p, i) => { const s = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }, a = i ? s(P[i - 1], p) : s(p, P[1]), b = i < P.length - 1 ? s(p, P[i + 1]) : a, k = 1 + a[0] * b[0] + a[1] * b[1]; return [(a[0] + b[0]) / k, (a[1] + b[1]) / k]; }), T = (i, y, d) => [P[i][0] + nrm[i][0] * d, y, P[i][1] + nrm[i][1] * d], O = 1.35;
  for (let i = 0; i < P.length - 1; i++) {
    const strip = (y0, y1, d0, d1, o) => K.quad(T(i, y0, d0), T(i + 1, y0, d0), T(i + 1, y1, d1), T(i, y1, d1), o); strip(9.95, 11.5, O, O + 0.1, { col: GREY, lamp: 0.35 }); strip(9.93, 10.05, O + 0.02, O + 0.03, { col: [0.7, 0.66, 0.02], lamp: 0.8 }); strip(10.05, 10.42, O + 0.03, O + 0.05, { col: [0.03, 0.27, 0.42], lamp: 0.7 }); strip(9.75, 9.95, 0, O, { col: [0.5, 0.5, 0.48], sky: 0.35, lamp: 0.4 }); strip(11.5, 11.5, O + 0.1, -0.3, { col: [0.5, 0.5, 0.49] }); strip(H, 11.5, -0.3, -0.3, { col: GREY });
    const l = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]), n = Math.max(1, Math.round(l / 1.3)); for (let j = 0; j < n; j++) { const t = j / n, m = (y, d) => { const a = T(i, y, d), b = T(i + 1, y, d); return a.map((v, q) => v + (b[q] - v) * t); }; if (l > 1 || i % 2) K.bar(m(10.45, O + 0.04), m(11.48, O + 0.11), 0.02, { col: [0.2, 0.2, 0.2] }); }
  }
  for (const i of [0, P.length - 1]) { const q = [T(i, 9.75, 0), T(i, 9.95, O), T(i, 11.5, O + 0.1), T(i, 11.5, 0)]; if (!i) q.reverse(); K.quad(...q, { col: GREY, lamp: 0.3 }); }
  // the lower wing to the west: plain stone, shutters below and small windows above, all INFERRED
  for (let i = 0; i < 3; i++) { const f = wall(WEST[i], WEST[i + 1], -0.05, 7.4, 0.93), n = Math.round(f.L / 3.9); for (let k = 0; k < n; k++) { const u = (k + 0.5) * f.L / n; if ((k + i) % 3 === 1) win(f, u, 0.95, 2.4); else shutter(f, u, 2.9, 2.7); win(f, u, 4.6, 1.9, 1.4); } f.bx('white', f.L / 2, 7.35, f.L, 0.16, -0.25, 0.12, { col: STONE }); }
  for (let i = 5; i < WEST.length; i++) wall(WEST[i], WEST[(i + 1) % WEST.length], -0.05, 7.4, 0.88); sheet(B, 'house', WEST, 7.38, [0.68, 0.66, 0.6]);
  for (const [e, n, y] of [[-84, 170, H], [-80, 174, H], [-88, 172, H], [-100, 162, 7.4], [-110, 160, 7.4]]) B.of('paint').box(e, y, -n, 1.1, 1, 1, { yaw: 0.4 + n, col: [0.5, 0.52, 0.5] });
}
export function build(ctx) { const B = new Bufs(), g = new Group(), o = new Group(); cornerBuilding(B); B.meshes(mats(ctx), g); g.position.set(95, 0, 165); o.add(g); return o; }
