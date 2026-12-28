// The inside of the Friday prayer hall: one vast room under a flat ceiling of small pale panels, a ribbon of high windows, a row of tall clad columns,
// the tiled qibla wall with its balcony pulpit and mihrab, the brick walls with blue panels, the women's part behind flat arches (NOTES.md#prayer-hall).
import { MZ, zNorth, zStreet } from './frame.js';
import { BAY, PANEL } from './tiles.js';
import { tomb } from './tomb.js';
import { arcade, flat } from '../arcade.js';
import { fan } from '../prayer-kit.js';
import { under } from '../soft.js';
import { curve } from '../vault.js';
export const meta = { id: 'kazerun-bazaar/mosalla-hall', name: { fa: 'تالار مصلای جمعه', en: 'Hall of the Friday prayer hall' }, kind: 'building-part', place: 'kazerun-bazaar', made: 'code', size: { w: 52, d: 48, h: 9 }, sources: ['places/kazerun-bazaar/NOTES.md#prayer-hall'], budget: { tris: 60000 } };
const L = { sky: 0.3, lamp: 1 }, STONE = [0.66, 0.58, 0.46], CLAD = [0.42, 0.315, 0.215], JOINT = [0.8, 0.79, 0.74], BUFF = [1, 0.98, 0.95], WHITE = [0.86, 0.86, 0.83];
export const X0 = MZ.x0 + 0.5, X1 = MZ.x1 - 0.5, zIn = (x) => zStreet(x) - MZ.porch - 0.4, zN = (x) => zNorth(x) + 0.5;
export const COLS = [-17, -8, 1, 10].map((x) => [x, 1.2]);
export function hall(B) {
  const p = B.of('paint'), w = B.of('white'), T = B.of('terrazzo'), H = MZ.H, W0 = 7.65, br = B.of('mz-brick');
  // a wall seen from inside, a -> b left to right: q(u along, y, d into the room)
  const wall = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), R = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], N = [-R[1], R[0]]; return { l, q: (u, y, d = 0) => [a[0] + R[0] * u + N[0] * d, y, a[1] + R[1] * u + N[1] * d] }; };
  const sheet = (m, k, u0, u1, y0, y1, d, o = {}) => B.of(m).quad(k.q(u0, y0, d), k.q(u1, y0, d), k.q(u1, y1, d), k.q(u0, y1, d), { ...L, ...o });
  const high = (k) => {   // the ribbon of windows under the ceiling
    const n = Math.round(k.l / 1.25), s = k.l / n; sheet('eye', k, 0, k.l, W0 + 0.12, H - 0.12, 0.01, { col: [0.75, 0.78, 0.78] }); for (let i = 0; i <= n; i++) sheet('paint', k, Math.max(0, i * s - 0.04), Math.min(k.l, i * s + 0.04), W0, H, 0.03, { col: [0.13, 0.13, 0.12] });
    for (const y of [W0, W0 + 0.62, H - 0.12]) sheet('paint', k, 0, k.l, y, y + 0.09, 0.035, { col: [0.13, 0.13, 0.12] });
  };
  const Q = wall([X0, zIn(X0)], [X0, zN(X0)]), N = wall([X0, zN(X0)], [X1, zN(X1)]), E = wall([X1, zN(X1)], [X1, zIn(X1)]), S = wall([X1, zIn(X1)], [X0, zIn(X0)]);
  for (const k of [Q, N, E, S]) high(k);
  // the qibla wall: bays of tile, two storeys; pulpit bay in the middle, the mihrab to its right
  { const n = 7, s = Q.l / n, mid = 3, c = (mid + 0.5) * s; for (let i = 0; i < n; i++) if (i !== mid) sheet('mz-bay', Q, i * s, (i + 1) * s, 0, W0, 0, { uv: [[0, 0], [1, 0], [1, 1], [0, 1]] });
    // pulpit: a deep pointed recess on the upper floor with a green curtain
    const hw = 1.95, sp = 5.1, ap = 7.1, n2 = 18, top = (t) => sp + (ap - sp) * Math.pow(1 - Math.pow(Math.abs(t), 1.7), 0.72), at = (i) => -1 + 2 * i / n2, uv = (u, y) => [(u - mid * s) / s, y / BAY.h];
    for (const e of [[mid * s, c - hw], [c + hw, (mid + 1) * s]]) B.of('mz-panel').quad(...[[e[0], 0.9], [e[1], 0.9], [e[1], W0], [e[0], W0]].map(([u, y]) => Q.q(u, y)), { ...L, uv: [[0.3, 0.12], [0.7, 0.12], [0.7, 0.55], [0.3, 0.55]] });
    for (let i = 0; i < n2; i++) { const a = at(i), b = at(i + 1), A = c + a * hw, D = c + b * hw; B.of('mz-bay').quad(Q.q(A, top(a)), Q.q(D, top(b)), Q.q(D, W0), Q.q(A, W0), { ...L, uv: [uv(A, 7), uv(D, 7), uv(D, 7.5), uv(A, 7.5)] }); w.quad(Q.q(D, top(b)), Q.q(A, top(a)), Q.q(A, top(a), -1.2), Q.q(D, top(b), -1.2), { ...L, col: [0.05, 0.27, 0.3] });
      const f = (u) => -1.1 + 0.07 * Math.sin(u * 34); B.of('cloth').quad(Q.q(A, 3.4, f(A)), Q.q(D, 3.4, f(D)), Q.q(D, top(b), f(D)), Q.q(A, top(a), f(A)), { ...L, lamp: 0.8, col: [0.02, 0.1, 0.06] }); }
    w.quad(Q.q(c - hw, 3.4, 0.9), Q.q(c + hw, 3.4, 0.9), Q.q(c + hw, 3.4, -1.2), Q.q(c - hw, 3.4, -1.2), { ...L, col: STONE });
    sheet('paint', Q, c - hw, c + hw, 2.6, 4.3, 0.9, { col: [0.03, 0.2, 0.1] }); sheet('mq-glaze', Q, c - hw - 0.1, c + hw + 0.1, 4.25, 4.4, 0.93, { col: [0.5, 0.36, 0.14] }); sheet('mq-glaze', Q, c - hw - 0.1, c + hw + 0.1, 2.5, 2.62, 0.93, { col: [0.5, 0.36, 0.14] });
    for (const e of [-1, 1]) { const u = c + e * hw, v = [Q.q(u, 2.6, 0), Q.q(u, 2.6, 0.9), Q.q(u, 4.3, 0.9), Q.q(u, 4.3, 0)]; if (e < 0) v.reverse(); w.quad(...v, { ...L, col: [0.03, 0.2, 0.1] }); }
    w.quad(Q.q(c - hw, 2.6, 0), Q.q(c + hw, 2.6, 0), Q.q(c + hw, 2.6, 0.9), Q.q(c - hw, 2.6, 0.9), { ...L, col: STONE }); sheet('white', Q, c - hw, c + hw, 0, 2.6, 0, { col: [0.55, 0.5, 0.42] });
    // the mihrab: a lit pointed niche in turquoise
    const m = c + s, h2 = 0.95, t2 = (t) => 2.1 + 1.1 * Math.pow(1 - Math.pow(Math.abs(t), 1.7), 0.72); for (let i = 0; i < 14; i++) { const a = -1 + i / 7, b = a + 1 / 7, A = m + a * h2, D = m + b * h2; sheet('mz-dome', Q, A, D, 0.05, Math.max(t2(a), t2(b)), 0.03, { lamp: 1.6, uv: [[A, 0.7], [D, 0.7], [D, 2.4], [A, 2.4]] }); B.of('mq-glaze').quad(Q.q(A, t2(a), 0.05), Q.q(D, t2(b), 0.05), Q.q(D, t2(b) + 0.16, 0.05), Q.q(A, t2(a) + 0.16, 0.05), { ...L, col: [0.62, 0.5, 0.2] }); }
    for (const e of [-1, 1]) sheet('mq-glaze', Q, m + e * (h2 + 0.08) - 0.08, m + e * (h2 + 0.08) + 0.08, 0.05, 2.15, 0.05, { col: [0.62, 0.5, 0.2] });
  }
  // the brick walls: a stone foot, pointed blue panels, small roundels (names of Imams on the real ones, left plain), a moulded top
  for (const [k, n] of [[N, 11], [S, 11]]) {
    sheet('mz-brick', k, 0, k.l, 1.1, W0, 0, { col: BUFF, uv: [[0, 1.1], [k.l, 1.1], [k.l, W0], [0, W0]] }); sheet('white', k, 0, k.l, 0, 1.1, 0.02, { col: STONE }); sheet('mz-brick', k, 0, k.l, W0 - 0.25, W0, 0.08, { col: [0.85, 0.78, 0.66] });
    for (let i = 0; i < n; i++) { const u = (i + 0.5) * k.l / n, curtain = k === S && i % 2 === 1; if (curtain) { sheet('white', k, u - 1, u + 1, 1.2, 4.1, 0.02, { col: [0.86, 0.87, 0.84], sky: 0.95, lamp: 0.5 }); for (const e of [-1, 1]) B.of('cloth').sheet(14, 1, (a, b) => ({ p: k.q(u + e * (0.25 + a * 0.9 + (1 - b) * 0.12), 0.3 + b * 3.9, 0.09 + 0.04 * Math.sin(a * 26)), uv: [a, b * 3], ...L }), { col: [0.6, 0.36, 0.03], flip: e < 0 }); }
      else sheet('mz-panel', k, u - PANEL.w / 2, u + PANEL.w / 2, 1.3, 1.3 + PANEL.h, 0.03, { uv: [[0, 0], [1, 0], [1, 1], [0, 1]] });
      const c = k.q(u, 6.1, 0.05), O = 14, r = 0.42; for (let j = 0; j < O; j++) { const a = j / O * 6.2832, b = (j + 1) / O * 6.2832, P = (t, q, d) => k.q(u + Math.cos(t) * q, 6.1 + Math.sin(t) * q, d); B.of('mq-glaze').quad(c, P(a, r, 0.05), P(b, r, 0.05), P(b, r, 0.05), { ...L, col: [0.03, 0.08, 0.32] }); B.of('mq-glaze').quad(P(a, r, 0.06), P(a, r + 0.07, 0.06), P(b, r + 0.07, 0.06), P(b, r, 0.06), { ...L, col: [0.65, 0.6, 0.45] }); } }
  }
  // the women's part: flat pointed arches with tile over them, a gallery, brown panels behind
  { const x = MZ.women, z0 = zN(x), z1 = zIn(x), l = z1 - z0, n = 6, s = l / n; arcade(B, [x, z1], [x, z0], 5.2, 0.6, Array.from({ length: n }, (_, i) => [(i + 0.5) * s, s / 2 - 0.55, 2.9, 0.95]), { mat: 'mz-brick', inMat: 'mz-brick', col: BUFF, sky: 0.3, lamp: 1, inSky: 0.3, inLamp: 1 });
    for (let i = 0; i <= n; i++) w.box(x - 0.3, 0, z0 + Math.min(l - 0.3, Math.max(0.3, i * s)), 0.66, 1.2, 1.16, { ...L, col: STONE.map((v) => v * 1.15), skip: 'b' });   // pale stone foot of every pier
    const k = wall([x - 0.62, z0], [x - 0.62, z1]); void k; const F = { l, q: (u, y, d = 0) => [x - 0.6 - d, y, z0 + u] }, put = (m, a, b, y0, y1, d, o) => B.of(m).quad(F.q(a, y0, d), F.q(b, y0, d), F.q(b, y1, d), F.q(a, y1, d), { ...L, ...o });
    for (let i = 0; i < n; i++) {   // turquoise tile down to the arches, a dark band over it
      const hw = s / 2 - 0.55, m = (i + 0.5) * s, N = 20, top = (q) => 2.98 + 0.95 * curve(q); put('mz-bay', i * s + 0.3, (i + 1) * s - 0.3, 4.62, 5.12, 0.035, { uv: [[0.05, 0.92], [0.95, 0.92], [0.95, 0.985], [0.05, 0.985]] });
      for (let j = 0; j < N; j++) { const a = -1 + 2 * j / N, b = a + 2 / N, A = m + a * hw, D = m + b * hw, y0 = Math.min(top(a), 4.55), y1 = Math.min(top(b), 4.55), v = (u, y) => [u / 4, 0.2 + (y - 2.9) / 4]; B.of('mz-dome').quad(F.q(A, y0, 0.03), F.q(D, y1, 0.03), F.q(D, 4.58, 0.03), F.q(A, 4.58, 0.03), { ...L, uv: [v(A, y0), v(D, y1), v(D, 4.58), v(A, 4.58)] }); } }
    flat(B, 'white', x + 0.6, z0, X1, z1, 3.95, { sky: 0.16, lamp: 0.8, col: [0.6, 0.47, 0.35] }, true); flat(B, 'white', x, z0, X1, z1, 5.2, { ...L, col: [0.6, 0.5, 0.4] });
    for (let i = 0; i < 14; i++) for (const a of [18.6, 22, 24.8]) B.of('tube').box(a, 3.9, z0 + (i + 0.5) * l / 14, 1.1, 0.03, 0.5, { col: [1, 0.96, 0.88], skip: 't' });
    sheet('mz-stripe', E, 0, E.l, 1.1, 3.95, 0.02, { col: [1, 1, 1], uv: [[0, 0], [E.l / 2.4, 0], [E.l / 2.4, 1], [0, 1]] }); sheet('white', E, 0, E.l, 0, 1.1, 0.03, { col: STONE.map((v) => v * 1.12) });
    for (const cx of [X1 - 5.4, X1 - 2]) for (let i = 0; i <= n; i++) { const cz = z0 + Math.min(l - 0.4, Math.max(0.4, i * s)), h = 0.36, o = { ...L, sky: 0.2 };   // the gallery stands on square pillars of brown brick with a pale stone foot
      w.box(cx, 0, cz, 0.78, 1.1, 0.78, { ...o, col: STONE.map((v) => v * 1.12), skip: 'b' }); for (const [a, b, c, d] of [[-h, h, h, h], [h, h, h, -h], [h, -h, -h, -h], [-h, -h, -h, h]]) B.of('mz-brown').quad([cx + a, 1.1, cz + b], [cx + c, 1.1, cz + d], [cx + c, 3.95, cz + d], [cx + a, 3.95, cz + b], { ...o, col: [1, 1, 1], uv: [[0, 0], [0.45, 0], [0.45, 1.78], [0, 1.78]] }); under(B, cx, 0.05, cz, 1.6, 1.6); } sheet('mz-brick', E, 0, E.l, 5.2, W0, 0, { col: BUFF, uv: [[0, 5], [E.l, 5], [E.l, W0], [0, W0]] });
    for (let i = 0; i <= 40; i++) p.bar([x + 0.2, 5.2, z0 + i * l / 40], [x + 0.2, 6.1, z0 + i * l / 40], 0.03, { ...L, col: WHITE }); for (const y of [5.65, 6.1]) p.bar([x + 0.2, y, z0], [x + 0.2, y, z1], 0.045, { ...L, col: WHITE });
    for (const [a, b] of [[z0 + 1, MZ.tomb[1] - 5], [MZ.tomb[1] + 5, z1 - 3]]) { const m = Math.round((b - a) / 0.16); for (let i = 0; i <= m; i++) p.bar([x - 2.2, 0.05, a + (b - a) * i / m], [x - 2.2, 1, a + (b - a) * i / m], 0.018, { ...L, col: WHITE }); for (const y of [0.12, 1]) p.bar([x - 2.2, y, a], [x - 2.2, y, b], 0.04, { ...L, col: WHITE }); } }
  // columns: brown-pink slabs with pale joints
  for (const [x, z] of COLS) { w.box(x, 0, z, 1, H, 1, { ...L, col: CLAD, skip: 'bt' }); for (let y = 0.9; y < H; y += 1.15) w.box(x, y, z, 1.012, 0.035, 1.012, { ...L, col: JOINT, skip: 'bt' }); for (const [a, b] of [[-0.25, -0.507], [0.25, 0.507]]) for (const t of [0, 1]) w.box(x + (t ? a : b), 0, z + (t ? b : a), t ? 0.03 : 0.012, H, t ? 0.012 : 0.03, { ...L, col: JOINT, skip: 'bt' }); w.box(x, 0, z, 1.02, 1.55, 1.02, { ...L, col: [0.05, 0.048, 0.046], skip: 'b' }); under(B, x, 0.075, z, 2.2, 2.2); p.box(x + 0.62, 3.1, z, 0.28, 0.6, 0.36, { ...L, col: [0.02, 0.02, 0.02] }); }
  // ceiling: rows of small pale panels between dark joints, white pipes under it
  { const n = 36, m = 30, near = (x, z) => Math.exp(-Math.min(x - X0, zIn(x) - z, z - zN(x)) / 5); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = X0 + (X1 - X0) * i / n, b = X0 + (X1 - X0) * (i + 1) / n, za = (x, t) => zN(x) + (zIn(x) - zN(x)) * t, t0 = j / m, t1 = (j + 1) / m, v = 0.95 + ((i * 7 + j * 5) % 5) * 0.012; B.of('mz-ceil').quad([a, H, za(a, t0)], [b, H, za(b, t0)], [b, H, za(b, t1)], [a, H, za(a, t1)], { lamp: 0.95 + 0.1 * near((a + b) / 2, za(a, (t0 + t1) / 2)), sky: 0.34 + 0.6 * near((a + b) / 2, za(a, (t0 + t1) / 2)), col: [1.42 * v, 1.36 * v, 1.24 * v], uv: [[a / 2.4, za(a, t0) / 2.4], [b / 2.4, za(b, t0) / 2.4], [b / 2.4, za(b, t1) / 2.4], [a / 2.4, za(a, t1) / 2.4]] }); }
    for (let x = X0 + 3; x < MZ.women - 1; x += 4.8) for (let z = -21; z < 20; z += 4.8) { p.box(x, H - 0.02, z, 0.62, 0.02, 0.62, { ...L, col: [0.62, 0.58, 0.5], skip: 't' }); for (let i = 0; i < 6; i++) p.box(x - 0.24 + i * 0.096, H - 0.032, z, 0.05, 0.012, 0.54, { ...L, col: [0.03, 0.03, 0.03], skip: 't' }); }   // black louvres of the air ducts
    for (const z of [-17, -8, 8, 16]) p.bar([X0, H - 0.55, z], [MZ.women, H - 0.55, z], 0.07, { ...L, col: WHITE }); for (const x of [-20, -4, 12]) p.bar([x, H - 0.62, zN(x)], [x, H - 0.62, zIn(x)], 0.07, { ...L, col: WHITE }); }
  for (let i = 0; i < 5; i++) for (const z of [-20, -11, 6, 14]) { const x = -21 + i * 8.2; if (x > MZ.women - 1) continue; p.bar([x, H - 0.55, z], [x, 6.3, z], 0.015, { ...L, col: [0.1, 0.1, 0.1] }); B.of('tube').lathe(x, 5.98, z, [[0.004, 0], [0.09, 0.05], [0.1, 0.13], [0.05, 0.24], [0.04, 0.32]], 10, { col: [1, 0.97, 0.9] }); }
  for (const x of [-14, 0]) for (const z of [-15, 10]) fan(B, x, H - 1.8, z);
  // floor: polished stone at the doors and among the women, beige carpets in rows across the qibla
  T.quad([X0, 0.03, zIn(X0)], [X1, 0.03, zIn(X1)], [X1, 0.03, zN(X1)], [X0, 0.03, zN(X0)], { ...L, col: [1.15, 1.05, 0.92] });
  const lay = (x0, x1, z0, z1) => { const n = Math.max(1, Math.round((x1 - x0) / 3)), m = Math.max(1, Math.round((z1 - z0) / 2)), W = (x1 - x0) / n, D = (z1 - z0) / m; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = x0 + i * W + 0.01, b = x0 + (i + 1) * W - 0.01, c = z0 + j * D + 0.01, d = z0 + (j + 1) * D - 0.01, y = 0.045 + 0.002 * ((i + j) % 2); B.of('mz-carpet').quad([a, y, d], [b, y, d], [b, y, c], [a, y, c], { ...L, col: [0.93 + 0.04 * ((i * 5 + j * 3) % 3), 0.95, 0.94], uv: [[0, 0], [0, 1], [1, 1], [1, 0]] }); } };
  lay(X0 + 0.1, 9, zN(X0) + 1.2, 15.5); lay(9.1, 14.5, 3, 16); lay(9.1, 14.5, zN(9) + 1, -8);
  tomb(B, ...MZ.tomb);
}
