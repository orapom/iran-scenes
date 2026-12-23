// The ten kinds of grave in the ground: cut earth, walls and door blockings of mud brick (40 x 20 x 10 cm), after the sections of report 2 fig. 6. Empty, but for
// the pots set ready; nobody lies in them but the one of burial.js.
import { Mesh, MeshLambertMaterial } from 'three';
import { Mud, Stuff, hash, lin } from '../mesh.js';
import { TEN } from './places.js';
export const meta = { id: 'shahr-e-sukhteh/graves', name: { fa: 'ده گونه گور', en: 'The ten kinds of grave' }, kind: 'building-part', place: 'shahr-e-sukhteh', made: 'code', size: { w: 28, d: 14, h: 1.9 }, sources: ['places/shahr-e-sukhteh/NOTES.md#graves'], budget: { tris: 9000 } };
const oval = (a, b, n = 26) => Array.from({ length: n }, (_, i) => { const w = i / n * 6.2832, e = 1 + 0.03 * Math.sin(w * 3 + a * 9) + 0.02 * Math.sin(w * 5); return [Math.cos(w) * a * e, Math.sin(w) * b * e]; }).reverse(), box = (a, b) => { const C = [[a, b], [-a, b], [-a, -b], [a, -b]].reverse(), P = []; C.forEach((p, i) => { const q = C[(i + 1) % 4]; const n = [i === 0 || i === 2 ? 0 : i === 1 ? 1 : -1, i === 0 ? 1 : i === 2 ? -1 : 0]; for (let k = 0; k < 7; k++) P.push([p[0] + (q[0] - p[0]) * k / 6, p[1] + (q[1] - p[1]) * k / 6, n]); }); return P; };
export function pits(M, H, S) {
  for (const g of TEN) {
    const round = [1, 2, 8, 9, 10].includes(g.n), P = round ? oval(g.a, g.b) : box(g.a, g.b), at = ([u, v]) => [g.x + u, g.z + v], y0 = H(g.x + g.a + 1.1, g.z) - g.d, N = P.length;
    // the rim: trodden earth in three rings from the cut out to the untouched ground, each corner at the height of the ground itself, so that it is whole and even all round
    if (g.d) { const R = [[1.05, -0.05, 0], [0.72, 0.03, 0], [0.3, 0.05, 0]], ground = (u, v, l) => { const k = (l + 1.12) / l; return H(g.x + u * k, g.z + v * k); }, C = R.length + 4, o = (M.coat = 0, M.tone = 1, M.n);
      for (let i = 0; i <= N; i++) { const p = P[i % N], l = Math.hypot(p[0], p[1]), a = p[2] ? p[2][0] : -p[0] / l, b = p[2] ? p[2][1] : -p[1] / l, h = ground(p[0], p[1], l), [x, z] = at(p), y = h + 0.03; for (const [e, up] of R) { const k = (l + e) / l; M.v(g.x + p[0] * k, h + up + (hash(i % N, e * 9) - 0.5) * 0.012, g.z + p[1] * k, 0, 1, 0, 0.95); }
        M.v(x, y, z, a * 0.5, 0.85, b * 0.5, 0.95); M.v(x + a * 0.02, y - 0.1, z + b * 0.02, a, 0.1, b, 0.85); M.v(x + a * (0.03 + 0.03 * hash(i % N, g.n)), (y + y0) / 2, z + b * 0.04, a, 0.05, b, 0.66); M.v(x + a * 0.09, y0, z + b * 0.09, a * 0.7, 0.6, b * 0.7, 0.5); }
      for (let i = 0; i < N; i++) for (let j = 0; j < C - 1; j++) { const q = o + i * C + j; M.I.push(q, q + C, q + 1, q + 1, q + C, q + C + 1); } }
    if (g.d) M.flat([P.filter((p, i) => !p[2] || i % 7 < 6).map(at)], y0 + 0.01, { ao: 0.5 });
    const brick = (u, v, k, turn, w = 0.4, d = 0.2) => { M.tone = 0.35 + 0.4 * hash(u + k, v + g.n); M.box(g.x + u, g.z + v, w - 0.012, d - 0.008, turn + (hash(k, u) - 0.5) * 0.05, y0 + k * 0.1, y0 + k * 0.1 + 0.094, { ao: 0.72 + 0.03 * k, foot: 0.9 }); }, row = (u0, v0, u1, v1, k, d) => { const L = Math.hypot(u1 - u0, v1 - v0), n = Math.max(1, Math.round(L / 0.4)), t = Math.atan2(v1 - v0, u1 - u0); for (let i = 0; i < n; i++) brick(u0 + (u1 - u0) * (i + 0.5) / n, v0 + (v1 - v0) * (i + 0.5) / n, k, t, L / n, d); }, half = (k) => (k % 2 ? 0.1 : 0);
    if (g.n === 2) for (let k = 0; k < 6; k++) row(0.12, -g.b * 0.86 + half(k) * 0.3, 0.12, g.b * 0.86, k);
    if (g.n === 3 || g.n === 4) {   // a shaft; in its north side the low mouth of the chamber: behind a few bricks, or walled up
      const w = 0.52, h = 0.8, z = -g.b + 0.075, n = 10; { const q = M.n; M.v(g.x, y0 + 0.05, g.z + z, 0, 0, 1, 0.2); for (let i = 0; i <= n; i++) { const a = Math.PI * i / n; M.v(g.x + Math.cos(a) * w, y0 + 0.35 + Math.sin(a) * (h - 0.35), g.z + z, 0, 0, 1, 0.16); } M.v(g.x - w, y0, g.z + z, 0, 0, 1, 0.16); M.v(g.x + w, y0, g.z + z, 0, 0, 1, 0.16); for (let i = 1; i < n + 3; i++) M.I.push(q, q + i, q + i + 1); M.I.push(q, q + n + 3, q + 1); }
      for (let k = 0; k < (g.n === 3 ? 2 : 8); k++) row(-0.58 + half(k), -g.b + 0.17, 0.58 - half(k) * 0.6, -g.b + 0.17, k, 0.18); if (g.n === 4) for (let k = 0; k < 2; k++) row(-0.4, 0.3, 0.4, 0.3, k); }
    // kinds 5 and 6 stand on the ground (U p. 64): one course of brick round a place as level as the land, two courses round a shallow hollow
    const low = y0, set = (n, a, b, y) => { for (let k = 0; k < n; k++) { const lay = (u0, v0, u1, v1) => { const L = Math.hypot(u1 - u0, v1 - v0), m = Math.max(1, Math.round(L / 0.4)), t = Math.atan2(v1 - v0, u1 - u0); for (let i = 0; i < m; i++) { const u = u0 + (u1 - u0) * (i + 0.5) / m, v = v0 + (v1 - v0) * (i + 0.5) / m, h = y(u, v) - 0.025 + k * 0.1; M.tone = 0.35 + 0.4 * hash(u + k, v + g.n); M.box(g.x + u, g.z + v, L / m - 0.014, 0.192, t + (hash(k + u, v) - 0.5) * 0.07, h, h + 0.096 + (hash(u, v) - 0.5) * 0.008, { ao: 0.9, foot: 0.75 }); } }, h = k % 2 ? 0.1 : -0.1; lay(-a + h, -b, a + h, -b); lay(-a - h, b, a - h, b); lay(-a, -b - h, -a, b - h); lay(a, -b + h, a, b + h); } }; void low;
    if (g.n === 5) set(1, g.a, g.b, (u, v) => H(g.x + u, g.z + v)); if (g.n === 6) set(2, g.a + 0.2, g.b + 0.2, (u, v) => { const l = Math.hypot(u, v), k = (l + 0.95) / l; return H(g.x + u * k, g.z + v * k) + 0.05; });
    if (g.n === 7) for (const s of [-1, 1]) for (let k = 0; k < 6; k++) row(-g.a + 0.1 + half(k), s * (g.b - 0.12), g.a - 0.1, s * (g.b - 0.12), k);
    if (g.n === 8) { const R = g.a - 0.12; for (let k = 0; k < 9; k++) for (let i = 0; i < 21; i++) { const w = (i + (k % 2) / 2) / 21 * 6.2832; if (w > 1.25 && w < 1.9) continue; brick(Math.cos(w) * R, Math.sin(w) * R, k, w + Math.PI / 2, 0.375); } for (let k = 0; k < 2; k++) row(-0.3, R + 0.02, 0.3, R + 0.02, k); }
    if (g.n === 9) for (let k = 0; k < 6; k++) row(g.a - 0.17, -0.42 + half(k), g.a - 0.17, 0.42 - half(k), k);
    // the newborn's grave: earth filled in again, and over it the bowl, upside down, as it was found (U p. 67)
    if (g.n === 10 && S) S.lathe(g.x, y0 + 0.02, g.z, [[0.185, 0], [0.19, 0.012], [0.182, 0.03], [0.15, 0.082], [0.1, 0.115], [0.062, 0.128], [0.06, 0.14], [0.05, 0.142], [0.004, 0.134]], lin([202, 178, 138]), 0.92, { sides: 26, tile: 0.5, wob: 0.012 });
  }
  M.coat = 1; M.tone = 0.5;
}
export function build() { const M = new Mud(); pits(M, () => 1.9, new Stuff()); const m = new Mesh(M.geometry(), new MeshLambertMaterial({ color: '#a8927a', side: 2 })); m.position.set(9, 0, 24); return m; }
