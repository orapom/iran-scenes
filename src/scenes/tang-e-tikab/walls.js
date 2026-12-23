// The park's low walls and parapets of squared cream stone with a flat coping: round the plaza, between the terraces, along
// both sides of the stepped walk (mount-tange-tikab-of-kazerun-2.jpg, -3.jpg, -6.jpg).
import { Kit, along, lengthOf, offset, groundY } from './kit.js';
import { stone } from './stone-material.js';
import { floorY } from './field.js';
import { WALK, WALK_W, BRIDGE, LAWN_Y, TERRACE_Y, RED_Y, plazaY, onSteps, STEPS, CUT_W } from './site.js';

export const meta = {
  id: 'tang-e-tikab/walls', name: { fa: 'دیوارهای سنگ‌چین', en: 'Stone walls and parapets' }, kind: 'building-part', place: 'tang-e-tikab', made: 'code',
  size: { w: 187.4, d: 123.6, h: 22.9 }, sources: ['places/tang-e-tikab/NOTES.md#built-things'], budget: { tris: 20000 },
};
const walkSide = (d) => offset(WALK, d);
// [line, top: (x, z, y on the line) => y, thickness]
export const WALLS = [
  { pts: [[69.6, -10.6], [65.7, -16.6], [64.3, -17.4]], top: (x, z) => plazaY(x, z) + 0.55, t: 0.45 },
  { pts: [[61, -17.5], [56.3, -17.6], [52.2, -17.8], [48, -17.7], [46.2, -17.5], [44.4, -17.1], [42.6, -16.5], [40.8, -15.8], [39, -14.7], [37, -13.2], [34.8, -11.6], [32.5, -10.1], [33.6, -7], [35, -3.8], [39.6, 0.7]], top: (x, z) => plazaY(x, z) + 0.32, t: 0.45 },
  { pts: [[66.4, -1], [59, -1], [53.4, -0.7], [46.6, 0.5], [41.6, 4], [37, 7.7], [26.8, 11.9]], top: () => LAWN_Y + 0.12, t: 0.45 },
  { pts: [[67.5, 3], [62, 2.6], [57.5, 3], [54.3, 3.9], [49.6, 10.6], [45.8, 11.6]], top: () => TERRACE_Y + 0.06, t: 0.4 },
  { pts: [[44.5, 9.2], [37, 12.5], [31, 16.5], [28, 30]], top: () => RED_Y + 0.06, t: 0.4 },
  { pts: [[66.4, -1], [67, 2.9]], top: () => LAWN_Y + 0.12, t: 0.4 },
  { pts: walkSide(WALK_W / 2 + 0.25), top: (x, z, y) => Math.max(y + 0.8, floorY(x, z) + 0.25), t: 0.5, skip: 1 }, { pts: walkSide(-WALK_W / 2 - 0.25), top: (x, z, y) => Math.max(y + 1, floorY(x, z) + 0.3), t: 0.5, skip: 1 },
];
// where a line enters or leaves the wide steps' opening: distances along it, so that a wall ends there and not a piece further
function gaps(pts) {
  const { a, b } = STEPS, l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, out = []; let s0 = 0;
  for (let i = 1; i < pts.length; i++) { const p = pts[i - 1], q = pts[i], L = Math.hypot(q[0] - p[0], q[1] - p[1]), D = (r) => (r[1] - a[1]) * dx - (r[0] - a[0]) * dz, S = (r) => (r[0] - a[0]) * dx + (r[1] - a[1]) * dz; for (const [u, v] of [[D(p) - CUT_W + 0.12, D(q) - CUT_W + 0.12], [D(p) + CUT_W - 0.12, D(q) + CUT_W - 0.12], [S(p) + 0.4, S(q) + 0.4], [S(p) - l, S(q) - l]]) if (u * v < 0) out.push(s0 + L * u / (u - v)); s0 += L; }
  return out;
}
export function wallLine(k, w) {
  const L = lengthOf(w.pts), n = Math.max(1, Math.round(L / 1.2)), P = []; let s0 = 0; const S = new Set(); for (let i = 0; i <= n; i++) S.add(+(i * L / n).toFixed(3)); w.pts.forEach((p, i) => { if (i) s0 += Math.hypot(p[0] - w.pts[i - 1][0], p[1] - w.pts[i - 1][1]); S.add(+s0.toFixed(3)); });
  for (const s of gaps(w.pts)) S.add(+s.toFixed(3)); const ss = [...S].sort((a, b) => a - b).filter((v, i, a) => !i || v - a[i - 1] > 0.05); for (const s of ss) { const q = along(w.pts, s); P.push([q[0], q[1], w.skip && Math.hypot(q[0] - BRIDGE.x, q[1] - BRIDGE.z) < 4.6 ? Math.min(BRIDGE.y - 0.25, w.top(q[0], q[1], q[2])) : w.top(q[0], q[1], q[2])]); }
  const A = offset(P, w.t / 2), B = offset(P, -w.t / 2), cA = offset(P, w.t / 2 + 0.05), cB = offset(P, -w.t / 2 - 0.05);
  const low = (p) => Math.min(p[2] - 0.3, (w.base ? w.base(p[0], p[1]) : groundY(p[0], p[1])) - 0.5); let bA = A.map(low), bB = B.map(low);
  const open = (i) => i >= 0 && i < P.length - 1 && !!onSteps((P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2);
  for (let i = 0; i < P.length - 1; i++) {
    if (open(i)) continue;
    const u = ss[i], v = ss[i + 1], a = A[i], b = A[i + 1], c = B[i], d = B[i + 1], ta = P[i][2] - 0.09, tb = P[i + 1][2] - 0.09, cap = w.cap ?? 5;
    k.of(w.kind ?? 0).color(w.color ?? '#ffffff');
    k.quad([a[0], bA[i], a[1]], [b[0], bA[i + 1], b[1]], [b[0], tb, b[1]], [a[0], ta, a[1]], [u, bA[i]], [v, tb]); k.quad([d[0], bB[i + 1], d[1]], [c[0], bB[i], c[1]], [c[0], ta, c[1]], [d[0], tb, d[1]], [-v, bB[i + 1]], [-u, tb]);
    k.of(cap); const e = cA[i], f = cA[i + 1], g = cB[i], h = cB[i + 1], y0 = ta, y1 = tb, z0 = P[i][2], z1 = P[i + 1][2];
    k.quad([e[0], z0, e[1]], [f[0], z1, f[1]], [h[0], z1, h[1]], [g[0], z0, g[1]], [u, 0], [v, w.t]); k.quad([e[0], y0, e[1]], [f[0], y1, f[1]], [f[0], z1, f[1]], [e[0], z0, e[1]]); k.quad([h[0], y1, h[1]], [g[0], y0, g[1]], [g[0], z0, g[1]], [h[0], z1, h[1]]);
    k.of(w.kind ?? 0); if (i === 0 || open(i - 1)) k.quad([c[0], bB[i], c[1]], [a[0], bA[i], a[1]], [a[0], z0, a[1]], [c[0], z0, c[1]]); if (i === P.length - 2 || open(i + 1)) k.quad([b[0], bA[i + 1], b[1]], [d[0], bB[i + 1], d[1]], [d[0], z1, d[1]], [b[0], z1, b[1]]);
  }
}
export function build(ctx) { const k = new Kit(); for (const w of WALLS) wallLine(k, w); return k.mesh(stone(ctx), 'walls'); }
