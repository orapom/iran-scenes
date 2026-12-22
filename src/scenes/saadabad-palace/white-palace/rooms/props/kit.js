// What the furniture's builders share: one mesh soup per material (`B.wood`, `B.damask` ...), made on first use, and `solo`, which
// shows one piece alone in the part viewer.
import { Group } from 'three';
import { Room } from '../soup.js';
import { roomEnv } from '../light.js';
import { surfaces } from '../surfaces.js';
export const bench = () => new Proxy({ all: {} }, { get: (t, k) => (k === 'all' ? t.all : t.all[k] ||= new Room()) });
export const meshes = (B, M, name) => Object.entries(B.all).filter(([, s]) => s.p.length).map(([k, s]) => s.mesh(M[k], `${name}-${k}`));
export function* meshSteps(B, M, name) { const out = []; for (const [k, s] of Object.entries(B.all)) if (s.p.length) { yield; const mat = M[k]; yield; out.push(s.mesh(mat, `${name}-${k}`)); } return out; }   // the same, a mesh at a time (slices.js)
// draw in every soup of the bench in one moved frame
export function put(B, x, y, z, ry, fn, s = 1) { const P = new Proxy({}, { get: (_, k) => { const S = B[k]; if (!S._f) S._f = []; return S; } }); const c = Math.cos(ry) * s, n = Math.sin(ry) * s, before = {}; const Q = new Proxy({}, { get: (_, k) => { const S = P[k]; if (!(k in before)) { before[k] = S.m; const o = S.m; S.m = o ? [o[0] * c - o[1] * n, o[0] * n + o[1] * c, o[0] * x + o[1] * z + o[2], y * o[5] + o[3], -o[1] * x + o[0] * z + o[4], s * o[5]] : [c, n, x, y, z, s]; } return S; } }); fn(Q); for (const k in before) B[k].m = before[k]; }
export function solo(fn, size = 1) { const B = bench(), g = new Group(), M = surfaces(roomEnv({ box: [-3, 0, -3, 3, 4, 3], ambK: 0.5, lamps: [[1.5 * size, 2.6, 2 * size, 5], [-2, 2, 1.5, 3]] })); fn(B); M.tinted ??= M.lacquer; M.clear ??= M.glass; M.vine ??= M.fabric; g.add(...meshes(B, M, 'prop')); return g; }
// a soft dark patch on the floor under a piece: half sizes a, b; k how dark
export const shade = (B, a, b, k = 1, y = 0.012) => { const S = B.shade; S.wash = k; S.quad([-a, y, b], [a, y, b], [a, y, -b], [-a, y, -b], [[0, 0], [1, 0], [1, 1], [0, 1]]); S.wash = 1; };
// a curved (cabriole) leg from (x, h, z) to the floor, knee and foot thrown out along (dx, dz)
export const cabriole = (S, x, z, h, dx, dz, r = 0.026) => { const P = [], R = []; for (let i = 0; i <= 9; i++) { const t = i / 9, o = 0.045 * Math.sin(t * 4.4 + 0.2) - 0.02 * t + (t > 0.85 ? (t - 0.85) * 0.22 : 0); P.push([x + dx * o, h * (1 - t) + 0.012, z + dz * o]); R.push(r * (1.25 - 0.75 * t + (t > 0.9 ? 0.25 : 0))); } S.tube(P, R, 7); };
// a smooth line through a few points (Catmull-Rom), k steps between each two; radii go along
export const smooth = (P, R, k = 4) => { const at = (A, i, j) => A[Math.min(A.length - 1, Math.max(0, i))][j], out = [], rad = []; for (let i = 0; i < P.length - 1; i++) for (let s = 0; s < k; s++) { const t = s / k; out.push([0, 1, 2].map((j) => { const a = at(P, i - 1, j), b = at(P, i, j), c = at(P, i + 1, j), d = at(P, i + 2, j); return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3); })); rad.push(R[i] + (R[i + 1] - R[i]) * t); } out.push(P[P.length - 1]); rad.push(R[R.length - 1]); return [out, rad]; };
