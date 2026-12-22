// The Shohada mosque of the bazaar on the west side of Shohada square, as it stands: unfinished (com-shohada-bazaar-mosque-of-
// kazerun-1, -2, -3). A tiled portal with a muqarnas hood, two tiled wings with lattice windows, bare yellow brick behind them, the
// stumps of two minarets in steel and brick. Through the lattices the photos show the brick gallery and, across a court, a tiled
// front with arches. On the satellite
// image the buff court holds a pale round basin and runs back to a pale roof on the side of the qibla: the prayer hall (mosque-hall.js).
import { Group } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
import { Q, mosqueMats } from './mosque-tiles.js';
import { hall } from './mosque-hall.js';
import { archAt } from '../../lib/shrine/arch.js';

export const meta = {
  id: 'kazerun-bazaar/shohada-mosque', name: { fa: 'مسجد شهدای بازار', en: 'Shohada mosque of the bazaar' }, kind: 'building', place: 'kazerun-bazaar', made: 'code',
  size: { w: 24.6, d: 34.6, h: 17 }, sources: ['places/kazerun-bazaar/NOTES.md#shohada-mosque'], budget: { tris: 60000 },
};
// middle of the front on the ground and where it looks (+z of its own frame), from the plan
export const MOSQUE = { x: -185, z: -68.2, yaw: Math.atan2(0.835, -0.55), w: 24.6, d: 34.6 };
export const inMosque = (x, z, pad = 0) => { const c = Math.cos(MOSQUE.yaw), s = Math.sin(MOSQUE.yaw), dx = x - MOSQUE.x, dz = z - MOSQUE.z, a = dx * c - dz * s, b = dx * s + dz * c; return Math.abs(a) < MOSQUE.w / 2 + pad && b < 9 + pad && b > -MOSQUE.d - pad; };

const CREAM = [0.8, 0.73, 0.42], TURQ = [0.02, 0.3, 0.36], STEEL = [0.09, 0.045, 0.035], MARB = [0.86, 0.85, 0.83], WZ = -0.35, BACK = -5.6, FAR = -20.4, REAR = -34.4, half = Q.pw / 2, end = half + Q.tall + Q.low;

export function mosque(B) {
  const F = B.of('mq-front'), W = B.of('mq-wing'), I = B.of('mq-iwan'), C = B.of('mq-cell'), K = B.of('mq-brick'), N = B.of('mq-net'), p = B.of('paint'), w = B.of('white'), T = B.of('terrazzo');
  // a wall face with one pointed hole; P(x, y) places it, uv(x, y) its sheet; m: -1 when P mirrors it
  const holed = (b, P, uv, x0, x1, y0, y1, a, o, m = 1) => {
    const q = (A) => { const v = m < 0 ? [A[1], A[0], A[3], A[2]] : A; b.quad(...v.map((k) => P(...k)), { ...o, ...(o === lit ? { lamp: v.map((k) => 0.12 + 0.6 * Math.exp(-(((k[1] - 2.2) / 3.6) ** 2))) } : {}), uv: v.map((k) => uv(...k)) }); }, n = 16, Y = [y0, a.spring, ...Array.from({ length: n }, (_, i) => a.spring + (a.apex - a.spring) * ((i + 1) / n) ** 0.8)], H = (y) => archAt(a.hw, a.spring, a.apex, y);
    for (let i = 0; i < Y.length - 1; i++) { const [y, z] = [Y[i], Y[i + 1]]; if (z <= y) continue; q([[x0, y], [a.x - H(y), y], [a.x - H(z), z], [x0, z]]); q([[a.x + H(y), y], [x1, y], [x1, z], [a.x + H(z), z]]); } q([[x0, a.apex], [x1, a.apex], [x1, y1], [x0, y1]]);
  };
  const pts = (a, y0, g = 0, n = 14) => { const L = [[-1, y0]], R = [], S = a.hw + g; for (let i = 0; i <= n; i++) { const y = a.spring + (a.apex + g - a.spring) * (i / n) ** 0.8; L.push([-archAt(S, a.spring, a.apex + g, y), y]); if (i < n) R.unshift([archAt(S, a.spring, a.apex + g, y), y]); } L[0][0] = -S; return [...L, ...R, [S, y0]].map(([x, y]) => [a.x + x, y]); };
  const reveal = (b, P, a, y0, z0, z1, o, m = 1) => { const L = pts(a, y0); for (let i = 1; i < L.length; i++) { const v = [P(...L[i - 1], z0), P(...L[i], z0), P(...L[i], z1), P(...L[i - 1], z1)]; if (m < 0) v.reverse(); b.quad(...v, o); } };
  const net = (P, a, y0, col, o) => { const n = 12, Y = [y0, ...Array.from({ length: n + 1 }, (_, i) => a.spring + (a.apex - a.spring) * (i / n) ** 0.8)], H = (y) => archAt(a.hw, a.spring, a.apex, y); for (let i = 1; i < Y.length; i++) { const v = [[a.x - H(Y[i - 1]), Y[i - 1]], [a.x + H(Y[i - 1]), Y[i - 1]], [a.x + H(Y[i]), Y[i]], [a.x - H(Y[i]), Y[i]]]; N.quad(...v.map((k) => P(...k)), { col, uv: v.map((k) => [(k[0] - a.x) * 1.25, k[1] * 1.25]), ...o }); } };
  const moulding = (P, a, y0, r, col, z, turns) => {   // a twisted rope round an arch
    const L = pts(a, y0, r * 0.6, 18), D = [0]; for (let i = 1; i < L.length; i++) D.push(D[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1])); const len = D[D.length - 1], n = Math.round(len / 0.045), at = (s) => { let i = 1; while (i < L.length - 1 && D[i] < s) i++; const t = (s - D[i - 1]) / (D[i] - D[i - 1] || 1), d = [L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]], l = Math.hypot(...d) || 1; return [L[i - 1][0] + d[0] * t, L[i - 1][1] + d[1] * t, d[0] / l, d[1] / l]; };
    B.of('mq-glaze').sheet(n, 8, (u, v) => { const s = u * len, [x, y, dx, dy] = at(s), q = v * Math.PI, k = 1 + 0.16 * Math.sin(q * 6 + s * turns); return { p: P(x + dy * Math.cos(q) * r * k, y - dx * Math.cos(q) * r * k, z + Math.sin(q) * r * k), uv: [s, v], sky: 0.9, lamp: 0.5, col: col.map((c) => c * (0.72 + 0.28 * Math.sin(q * 6 + s * turns))) }; }, { flip: true });
  };
  const flat = (x, y, z = 0) => [x, y, z], lit = { sky: 1, lamp: 0.42 };

  // the portal's face, its marble foot, its flanks in brick
  const A = { x: 0, hw: Q.hw, spring: Q.spring, apex: Q.apex };
  holed(F, flat, (x, y) => [(x + half) / Q.pw, (y - Q.dado) / (Q.ph - Q.dado)], -half, half, Q.dado, Q.ph, A, lit); moulding(flat, A, Q.dado, 0.1, [0.03, 0.46, 0.5], 0.02, 24);
  for (const e of [-1, 1]) {
    const c = e * (half + Q.hw) / 2, l = half - Q.hw; w.box(c, 0, -0.04, l + 0.05, Q.dado, 0.24, { col: MARB, lamp: 0.5 }); for (const k of [0.33, 0.66]) p.box(e * (Q.hw + l * k), 0.02, 0.083, 0.008, Q.dado - 0.04, 0.004, { col: [0.45, 0.44, 0.42] });
    const s = [[e * half, 0, 0], [e * half, 0, -2.95], [e * half, Q.ph, -2.95], [e * half, Q.ph, 0]]; if (e < 0) s.reverse(); K.quad(...s, { lamp: 0.3 });
  }
  K.quad([half, 0, -2.95], [-half, 0, -2.95], [-half, 0.01, -2.95], [half, 0.01, -2.95], {}); K.quad([half, 4.4, -2.95], [-half, 4.4, -2.95], [-half, Q.ph, -2.95], [half, Q.ph, -2.95], { lamp: 0.2 });
  for (const e of [-1, 1]) { const a = e * half, b = e * Q.door.hw, v = [[a, 0, -2.95], [b, 0, -2.95], [b, 4.4, -2.95], [a, 4.4, -2.95]]; if (e < 0) v.reverse(); K.quad(...(e < 0 ? [v[3], v[2], v[1], v[0]].reverse() : v), { lamp: 0.2, sky: 0.6 }); } K.quad([Q.door.hw, 3.8, -2.95], [-Q.door.hw, 3.8, -2.95], [-Q.door.hw, 4.4, -2.95], [Q.door.hw, 4.4, -2.95], { lamp: 0.2, sky: 0.6 });
  p.box(0, Q.ph, -1.45, Q.pw + 0.1, 0.07, 3.1, { col: CREAM });

  // inside the portal: step, marble, tile, doors
  T.quad([-Q.hw, Q.floor, 0.3], [Q.hw, Q.floor, 0.3], [Q.hw, Q.floor, -2.95], [-Q.hw, Q.floor, -2.95], { sky: 0.8, lamp: 0.5, uv: [[0, 0], [4.6, 0], [4.6, 3.2], [0, 3.2]] }); w.quad([-Q.hw, 0, 0.3], [Q.hw, 0, 0.3], [Q.hw, Q.floor, 0.3], [-Q.hw, Q.floor, 0.3], { col: MARB, lamp: 0.4 });
  const D = { x: 0, ...Q.door }, S = { x: 0, ...Q.side }, H = Q.start - Q.dado, iu = (o) => (x, y) => [(o + x) / (Q.d * 2 + Q.hw * 2), (y - Q.dado) / H], ins = { sky: 0.62, lamp: 0.7 };
  const back = (x, y, z = 0) => [x, y, -Q.d + z], sideL = (x, y, z = 0) => [-Q.hw + z, y, -Q.d / 2 - x], sideR = (x, y, z = 0) => [Q.hw - z, y, -Q.d / 2 + x];
  holed(I, back, iu(Q.d + Q.hw), -Q.hw, Q.hw, Q.dado, Q.start, D, ins); holed(I, (x, y) => sideL(x, y), iu(Q.d / 2), -Q.d / 2, Q.d / 2, Q.dado, Q.start, S, ins); holed(I, (x, y) => sideR(x, y), iu(Q.d * 1.5 + Q.hw * 2), -Q.d / 2, Q.d / 2, Q.dado, Q.start, S, ins);
  const dado = (P, x0, x1) => w.quad(P(x0, Q.floor, 0.03), P(x1, Q.floor, 0.03), P(x1, Q.dado, 0.03), P(x0, Q.dado, 0.03), { col: MARB, ...ins }); dado(back, -Q.hw, -D.hw); dado(back, D.hw, Q.hw); for (const P of [sideL, sideR]) { dado(P, -Q.d / 2, -S.hw); dado(P, S.hw, Q.d / 2); }
  moulding(back, D, Q.floor, 0.055, [0.03, 0.42, 0.46], 0.0, 40); reveal(p, back, D, Q.floor, 0, -0.35, { col: TURQ, ...ins });
  for (const P of [sideL, sideR]) { moulding(P, S, Q.floor, 0.04, [0.03, 0.42, 0.46], 0, 50); reveal(p, P, S, Q.floor, 0, -0.14, { col: TURQ, ...ins }); leaf(P, S, 1, -0.1); leaf(P, S, -1, -0.1); }
  for (const e of [-1, 1]) { const c = Math.cos(1.52), s = Math.sin(1.52); leaf((x, y, z = 0) => back(e * (D.hw - (D.hw - e * x) * c), y, -0.18 - (D.hw - e * x) * s + z), D, e, 0); }   // both leaves stand open for the visitor (shut in the photos)
  function leaf(P, a, e, z) {   // half a door: frame, panel below, lattice above
    const X = (y) => Math.max(0.02, archAt(a.hw, a.spring, a.apex, y) - 0.03), k = { col: TURQ, sky: 0.7, lamp: 0.6 }, f = 0.075, y0 = Q.floor + 0.02, ym = y0 + (a.apex > 3 ? 0.75 : 0.62), n = 12, Y = [ym, ...Array.from({ length: n + 1 }, (_, i) => Math.max(ym, a.spring + (a.apex - 0.05 - a.spring) * (i / n) ** 0.8))];
    const bar = (x0, y, x1, y1, t = f) => p.bar(P(e * x0, y, z), P(e * x1, y1, z), t, k), two = (v, b, o) => { b.quad(...v, o); };
    bar(0.04, y0, 0.04, a.apex - 0.09); bar(X(y0) - f / 2, y0, X(y0) - f / 2, a.spring); bar(0, y0 + 0.04, X(y0), y0 + 0.04); bar(0, ym, X(ym), ym, 0.11); if (a.apex < 3) bar(0, a.spring, X(a.spring), a.spring, 0.09);
    for (let i = 2; i < Y.length; i++) bar(Math.max(0, X(Y[i - 1]) - f / 2), Y[i - 1], Math.max(0, X(Y[i]) - f / 2), Y[i]);
    for (const q of [1, -1]) { const v = [P(0, y0, z + q * 0.012), P(e * X(y0), y0, z + q * 0.012), P(e * X(y0), ym, z + q * 0.012), P(0, ym, z + q * 0.012)]; if (q * e < 0) v.reverse(); two(v, p, { ...k, col: TURQ.map((c) => c * 0.8) }); }
    for (let i = 1; i < Y.length; i++) { if (Y[i] <= Y[i - 1]) continue; const v = [[0, Y[i - 1]], [e * X(Y[i - 1]), Y[i - 1]], [e * X(Y[i]), Y[i]], [0, Y[i]]]; N.quad(...v.map((q) => P(q[0], q[1], z)), { ...k, col: [0.05, 0.45, 0.48], uv: v.map((q) => [q[0] * 1.5, q[1] * 1.5]) }); }
  }
  // two black pennants and a floodlight on the ledge over the door, as in the photos
  p.bar(back(-0.95, Q.start + 0.08, 0.12), back(0.95, Q.start + 0.08, 0.12), 0.05, { col: STEEL, ...ins }); p.box(-0.1, Q.start + 0.1, -Q.d + 0.16, 0.6, 0.12, 0.16, { col: [0.6, 0.6, 0.58], ...ins }); for (const e of [-1, 1]) { const v = [back(e * 0.98, Q.start - 0.1, 0.16), back(e * 0.76, Q.start + 0.02, 0.2), back(e * 0.8, Q.start + 0.8, 0.14), back(e * 0.86, Q.start + 0.82, 0.14)]; B.of('cloth').quad(...(e > 0 ? v.reverse() : v), { col: [0.012, 0.012, 0.016], ...ins }); }
  hood(C);

  // the wings: tiled face, lattice windows, brick behind
  for (const e of [-1, 1]) {
    const P = (x, y, z = 0) => [e * (half + x), y, WZ + z], uv = (x, y) => [x / (Q.tall + Q.low), y / Q.th], mid = (Q.small[0].x + Q.small[1].x) / 2, q = (b, v, o) => b.quad(...(e < 0 ? [...v].reverse() : v), { ...o, ...(o.uv && e < 0 ? { uv: [...o.uv].reverse() } : {}) });
    const tile = (x0, x1, y0, y1) => { const v = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; q(W, v.map((k) => P(...k)), { uv: v.map((k) => uv(...k)), ...lit }); };
    tile(0, Q.tall + Q.low, 0, Q.base); holed(W, P, uv, 0, Q.tall, Q.base, Q.th, Q.win, lit, e); holed(W, P, uv, Q.tall, mid, Q.base, Q.lh, Q.small[0], lit, e); holed(W, P, uv, mid, Q.tall + Q.low, Q.base, Q.lh, Q.small[1], lit, e);
    for (const a of [Q.win, ...Q.small]) { reveal(p, P, a, Q.base, 0, -0.35, { col: [0.36, 0.43, 0.45], sky: 0.75, lamp: 0.4 }, e); q(p, [P(a.x - a.hw, Q.base, 0), P(a.x + a.hw, Q.base, 0), P(a.x + a.hw, Q.base, -0.35), P(a.x - a.hw, Q.base, -0.35)], { col: [0.4, 0.42, 0.42], lamp: 0.4 }); net((x, y) => P(x, y, -0.2), a, Q.base, [0.74, 0.7, 0.6], { sky: 0.95, lamp: 0.45 }); }
    // inner faces of the front, roofs of jack arches between steel joists, end walls
    const g = { sky: 0.42, lamp: 0.3 }, zi = -0.35; for (const [x0, x1, top, a] of [[0, Q.tall, Q.th, Q.win], [Q.tall, mid, Q.lh, Q.small[0]], [mid, Q.tall + Q.low, Q.lh, Q.small[1]]]) holed(K, (x, y) => P(x, y, zi), (x, y) => [x, y], x0, x1, Q.base, top - 0.4, a, g, -e); q(K, [P(Q.tall + Q.low, 0, zi), P(0, 0, zi), P(0, Q.base, zi), P(Q.tall + Q.low, Q.base, zi)], g);
    for (const [x0, x1, top] of [[0, Q.tall, Q.th - 0.4], [Q.tall, Q.tall + Q.low, Q.lh - 0.4]]) { const n = Math.round((x1 - x0) / 0.8), d = (x1 - x0) / n; for (let i = 0; i < n; i++) { const a = x0 + i * d; K.sheet(6, 1, (u, v) => ({ p: P(a + u * d, top - 0.06 + 0.1 * Math.sin(u * Math.PI), v * (BACK - WZ)), uv: [v * 5.2, u * d], sky: 0.4, lamp: 0.3 }), {}); p.bar(P(a, top - 0.08, 0), P(a, top - 0.08, BACK - WZ), 0.12, { col: STEEL, sky: 0.45, lamp: 0.2 }); } q(w, [P(x0, top + 0.12, 0), P(x1, top + 0.12, 0), P(x1, top + 0.12, BACK - WZ), P(x0, top + 0.12, BACK - WZ)], { col: [0.5, 0.48, 0.44] }); q(K, [P(x1, top - 2, BACK - WZ), P(x0, top - 2, BACK - WZ), P(x0, top + 0.4, BACK - WZ), P(x1, top + 0.4, BACK - WZ)], { sky: 0.6, lamp: 0.3 }); }
    q(K, [P(Q.tall, Q.lh - 0.4, 0), P(Q.tall, Q.lh - 0.4, BACK - WZ), P(Q.tall, Q.th, BACK - WZ), P(Q.tall, Q.th, 0)], { lamp: 0.3 });
    q(K, [[e * end, 0, WZ], [e * end, 0, REAR], [e * end, Q.lh, REAR], [e * end, Q.lh, WZ]], { lamp: 0.25 }); q(K, [[e * (end - 0.3), 0, REAR], [e * (end - 0.3), 0, WZ - 0.35], [e * (end - 0.3), Q.lh, WZ - 0.35], [e * (end - 0.3), Q.lh, REAR]], { sky: 0.8, lamp: 0.25 });
    q(K, [[e * (end - 0.3), Q.lh, BACK], [e * end, Q.lh, BACK], [e * end, Q.lh, REAR], [e * (end - 0.3), Q.lh, REAR]], {}); p.box(e * (half + Q.tall / 2), Q.th, WZ - 0.12, Q.tall, 0.06, 0.36, { col: CREAM }); p.box(e * (half + Q.tall + Q.low / 2), Q.lh, WZ - 0.12, Q.low, 0.06, 0.36, { col: CREAM });
    minaret(e * (half + 2.0), -3.4, e < 0 ? 14.2 : 16.6);
  }
  // the gallery's court side: brick with wide pointed openings (one is seen through the right-hand window); the court; the tiled front across it
  const O = [-9.6, -5.6, 0, 5.6, 9.6], hw = [1.3, 1.5, 1.5, 1.5, 1.3]; O.forEach((x, i) => { const x0 = i ? (O[i - 1] + x) / 2 : -end + 0.3, x1 = i < 4 ? (O[i + 1] + x) / 2 : end - 0.3, a = { x, hw: hw[i], spring: 2.5, apex: 4.0 }, o = { sky: 0.55, lamp: 0.3 }; holed(K, (u, y) => [u, y, BACK], (u, y) => [u, y], x0, x1, 0, 5.7, a, o); holed(K, (u, y) => [u, y, BACK - 0.35], (u, y) => [u, y], x0, x1, 0, 5.7, a, { sky: 0.9, lamp: 0.3 }, -1); reveal(K, (u, y, z) => [u, y, BACK + z], a, 0, 0, -0.35, o); }); K.quad([-end + 0.3, 5.7, BACK], [end - 0.3, 5.7, BACK], [end - 0.3, 5.7, BACK - 0.35], [-end + 0.3, 5.7, BACK - 0.35], {});
  K.quad([-half, 5.7, -2.95], [half, 5.7, -2.95], [half, 5.7, BACK], [-half, 5.7, BACK], { sky: 0.45, lamp: 0.3 }); for (const e of [-1, 1]) K.quad([e * half, 5.7, -2.95], [e * half, 5.7, BACK], [e * half, Q.th - 0.3, BACK], [e * half, Q.th - 0.3, -2.95], { sky: 0.6, lamp: 0.3 });   // over the way behind the portal
  T.quad([-end, 0.02, WZ - 0.35], [end, 0.02, WZ - 0.35], [end, 0.02, BACK - 0.35], [-end, 0.02, BACK - 0.35], { sky: 0.5, lamp: 0.35 }); T.quad([-end, 0.02, BACK - 0.35], [end, 0.02, BACK - 0.35], [end, 0.02, FAR], [-end, 0.02, FAR], { sky: 0.95, lamp: 0.35 });
  const m0 = (Q.small[0].x + Q.small[1].x) / 2; for (let i = 0; i < 5; i++) { const x0 = -end + 0.3 + i * (2 * end - 0.6) / 5, wd = (2 * end - 0.6) / 5, a = { ...Q.small[0] }, sx = wd / (m0 - Q.tall), P = (x, y, z = 0) => [x0 + (x - Q.tall) * sx, y, FAR + z]; holed(W, P, (x, y) => [x / (Q.tall + Q.low), y / Q.th], Q.tall, m0, 0, Q.lh, { ...a }, { sky: 0.9, lamp: 0.4 }); if (i !== 2) net((x, y) => P(x, y, -0.2), a, 0, [0.74, 0.7, 0.6], { sky: 0.8, lamp: 0.4 }); reveal(p, P, a, 0, 0, -0.5, { col: [0.36, 0.43, 0.45], sky: 0.6, lamp: 0.3 }); }
  hall(B, { end, front: FAR, rear: REAR, h: Q.lh, bays: 5 });
  // the basin: a low round rim of pale stone, blue inside
  const px = -1.35, pz = -12.9, U = { col: [0.62, 0.59, 0.52], lamp: 0.3 }; p.lathe(px, 0.02, pz, [[2.35, 0], [2.35, 0.42], [2.0, 0.42], [2.0, 0.28]], 40, U); for (let i = 0; i < 40; i++) { const a = i / 40 * 6.2832, b = (i + 1) / 40 * 6.2832; B.of('metal').quad([px + Math.cos(b) * 2, 0.31, pz + Math.sin(b) * 2], [px + Math.cos(a) * 2, 0.31, pz + Math.sin(a) * 2], [px, 0.31, pz], [px, 0.31, pz], { col: [0.05, 0.2, 0.23], lamp: 0.2 }); }
  B.of('scallop').quad([-end - 1, 0.0, 9], [end + 1, 0.0, 9], [end + 1, 0.0, WZ], [-end - 1, 0.0, WZ], { lamp: 0.5 });   // the paving before it

  for (let i = 0; i < 4; i++) p.box(5.2, 0.42 + (i > 1 ? 0.12 + (i - 2) * 0.17 : 0), 7.6 + (i > 1 ? 0.24 : (i - 0.5) * 0.2), 2.4, i > 1 ? 0.13 : 0.04, i > 1 ? 0.04 : 0.17, { col: [0.85, 0.6, 0.01], lamp: 0.4, skip: '' }); for (const e of [-1, 1]) p.box(5.2 + e * 1.05, 0, 7.65, 0.06, 0.88, 0.42, { col: [0.7, 0.48, 0.01], lamp: 0.4 });   // the yellow bench of photo 1
  function minaret(x, z, top) {   // eight sides of brick between steel corners, stopped short
    const R = 1.25, n = 8, y0 = Q.th - 0.5, P = (i, y, r = R) => { const a = -(i + 0.5) / n * Math.PI * 2; return [x + Math.cos(a) * r, y, z + Math.sin(a) * r]; };
    for (let i = 0; i < n; i++) { const L = 2 * R * Math.sin(Math.PI / n), h = top - 0.5 * (i % 3) * 0.6; K.quad(P(i, y0), P(i + 1, y0), P(i + 1, h), P(i, h), { lamp: 0.25, uv: [[i * L, y0], [i * L + L, y0], [i * L + L, h], [i * L, h]] }); K.quad(P(i + 1, y0, R - 0.12), P(i, y0, R - 0.12), P(i, h, R - 0.12), P(i + 1, h, R - 0.12), { sky: 0.5 });
      if (i % 2 === 0) p.bar(P(i, y0, R + 0.03), P(i, top + 0.7, R + 0.03), 0.17, { col: STEEL }); for (const y of [y0 + 2.4, y0 + 4.9, top - 0.4]) p.bar(P(i, y, R + 0.02), P(i + 1, y, R + 0.02), 0.12, { col: STEEL }); if (i % 4 === 1) p.bar(P(i, y0 + 0.6, R + 0.03), P(i + 1, y0 + 4.7, R + 0.03), 0.09, { col: STEEL }); }
  }
}
// the hood: tiers of small faceted niches, each standing forward over the one below, on plans that turn from the portal's rectangle into a round
function hood(b) {
  const n = 7, y0 = Q.start, yT = Q.apex - 0.42, dy = (yT - y0) / n, line = (k) => {
    const y = y0 + k * dy, t = k / n, a = archAt(Q.hw, Q.spring, Q.apex, y - dy * 0.9) + 0.01, d = Q.d * Math.sqrt(Math.max(0.02, 1 - (t * 0.985) ** 2)), pw = 2 / Math.max(2, 9 - k * 1.4), hang = [0, 0.02, 0.2, 0.3, 0.27, 0.17, 0.07, 0][k], L = [], S = [0], m = 160;
    for (let i = 0; i <= m; i++) { const q = Math.PI - i / m * Math.PI, c = Math.cos(q), s = Math.sin(q); const g = 1 - hang * (0.5 + 0.5 * Math.cos(i / m * Math.PI * 6)) * Math.sin(i / m * Math.PI) ** 0.7; L.push([Math.sign(c) * Math.abs(c) ** pw * a * g, -(s ** pw) * d * g]); if (i) S.push(S[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1])); }
    return { len: S[m], y, at: (u) => { const s = Math.min(1, Math.max(0, u)) * S[m]; let i = 1; while (i < m && S[i] < s) i++; const f = (s - S[i - 1]) / (S[i] - S[i - 1] || 1); return [L[i - 1][0] + (L[i][0] - L[i - 1][0]) * f, L[i - 1][1] + (L[i][1] - L[i - 1][1]) * f]; } };
  }, LN = Array.from({ length: n + 1 }, (_, k) => line(k)), X = [-1, -0.72, -0.42, 0, 0.42, 0.72, 1], dep = [0, 1.1, 1.55, 1.55, 1.55, 1.1, 0], top = (x) => 0.93 - 0.5 * Math.abs(x) ** 1.7;
  const quad = (p0, p1, p2, p3, uv, sky) => b.quad(p0, p1, p2, p3, { uv: uv.map(([u, v]) => [u / 2, v]), sky, lamp: sky.map((s) => 0.2 + s * 0.4) });
  for (let k = 0; k < n; k++) {
    const A = LN[k], F = LN[k + 1], c = Math.max(4, Math.round(A.len / 0.86)) + (k % 2), y = A.y;
    const P = (i, x, q0, h) => { const q = k ? q0 : Math.min(q0, 1), u = (i + 0.5 + x / 2) / c, a = A.at(u), f = F.at(u); return [f[0] + (a[0] - f[0]) * q, y + h * dy, f[1] + (a[1] - f[1]) * q]; };
    for (let i = 0; i < c; i++) for (let j = 0; j < 6; j++) {
      const [x, z] = [X[j], X[j + 1]], [d, e] = [dep[j], dep[j + 1]], [t, s] = [top(x), top(z)], u = (x + 1) / 2, v = (z + 1) / 2, o = (q) => 1 - 0.62 * q;
      const rows = [[0, 1, 0.75], [0.5, 1, 0.34], [0.8, 0.6, 0.14], [1, 0, 0.6]]; for (let m = 0; m < 3; m++) { const [h0, q0, s0] = rows[m], [h1, q1, s1] = rows[m + 1]; quad(P(i, x, d * q0, t * h0), P(i, z, e * q0, s * h0), P(i, z, e * q1, s * h1), P(i, x, d * q1, t * h1), [[u, h0], [v, h0], [v, h1], [u, h1]], [s0 * o(0.3 * d), s0 * o(0.3 * e), s1, s1]); }
      quad(P(i, x, 0, t), P(i, z, 0, s), P(i, z, 0, 1), P(i, x, 0, 1), [[1.05 + u * 0.9, t], [1.05 + v * 0.9, s], [1.05 + v * 0.9, 0.95], [1.05 + u * 0.9, 0.95]], [0.75, 0.75, 0.7, 0.7]);
      if (d < 1 || e < 1) {   // the feet, seen from below
        const V = [[x, Math.max(1, d), u], [z, Math.max(1, e), v], [z, e, v], [x, d, u]], w = d < 1 ? V : [V[1], V[2], V[3], V[0]]; quad(...w.map(([a, g]) => P(i, a, g, 0)), w.map(([, g, r]) => [1.1 + r * 0.8, 0.5 - Math.min(1, g) * 0.4]), [0.6, 0.6, 0.6, 0.6]);
      }
    }
  }
  for (let i = 0; i < 48; i++) {   // the flat between the walls' corners and the first tier
    const A = LN[0], a = A.at(i / 48), c = A.at((i + 1) / 48), out = ([x, z]) => { const t = Math.min(Q.hw / Math.max(1e-3, Math.abs(x)), Q.d / Math.max(1e-3, -z)); return [x * t, z * t]; }, p = out(a), q = out(c), o = [0.55, 0.55, 0.5, 0.5]; if (Math.hypot(p[0] - a[0], p[1] - a[1]) + Math.hypot(q[0] - c[0], q[1] - c[1]) < 0.02) continue;
    quad([a[0], A.y, a[1]], [c[0], A.y, c[1]], [q[0], A.y, q[1]], [p[0], A.y, p[1]], [a, c, q, p].map(([x, z]) => [1.5 + x * 0.19, 0.95 + z * 0.33]), o);
  }
  const E = LN[n]; for (let i = 0; i < 20; i++) for (let j = 0; j < 4; j++) { const p = (u, v) => { const [x, z] = E.at(u), k = Math.cos(v * Math.PI / 2); return [x * k, yT + 0.4 * Math.sin(v * Math.PI / 2), z * k]; }, u0 = i / 20, u1 = (i + 1) / 20, v0 = j / 4, v1 = (j + 1) / 4; quad(p(u0, v0), p(u1, v0), p(u1, v1), p(u0, v1), [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => { const a = u * Math.PI, r = (1 - v) * 0.44; return [1.5 + Math.cos(a) * r, 0.5 + Math.sin(a) * r]; }), [0.55, 0.55, 0.6, 0.6]); }
}
// in the scene: the mesh group on its place, and its painter
export function mosqueAt(M, renderer) {
  const next = mosqueMats(M, renderer), B = new Bufs(), g = new Group(); mosque(B); B.meshes(M, g); g.name = 'mosque'; g.position.set(MOSQUE.x, 0, MOSQUE.z); g.rotation.y = MOSQUE.yaw; g.updateMatrixWorld(true);
  let left = 1; g.userData.place = (p) => { if (left && Math.hypot(p.x - MOSQUE.x, p.z - MOSQUE.z) < 150) left = next(); }; g.userData.paint = () => { while (left) left = next(); }; return g;
}
export function build(ctx) { const M = mats(ctx), g = mosqueAt(M, ctx.renderer); g.userData.paint(); g.position.set(0, 0, 0); g.rotation.y = 0; return g; }
