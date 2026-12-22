// The park's low walls and parapets of squared cream stone with a flat coping: round the plaza, between the terraces, along
// both sides of the stepped walk (mount-tange-tikab-of-kazerun-2.jpg, -3.jpg, -6.jpg).
import { Kit, along, lengthOf, offset, groundY } from './kit.js';
import { stone } from './stone-material.js';
import { floorY } from './field.js';
import { WALK, WALK_W, BRIDGE, LAWN_Y, TERRACE_Y, RED_Y, plazaY, onSteps } from './site.js';

export const meta = {
  id: 'tang-e-tikab/walls', name: { fa: 'دیوارهای سنگ‌چین', en: 'Stone walls and parapets' }, kind: 'building-part', place: 'tang-e-tikab', made: 'code',
  size: { w: 187.4, d: 123.6, h: 22.9 }, sources: ['places/tang-e-tikab/NOTES.md#built-things'], budget: { tris: 20000 },
};
const walkSide = (d) => offset(WALK, d);
// [line, top: (x, z, y on the line) => y, thickness]
export const WALLS = [
  { pts: [[70.6, -13.6], [64.3, -17.7]], top: (x, z) => plazaY(x, z) + 0.55, t: 0.45 },
  { pts: [[61, -18], [45, -17.7], [38, -13.6], [32.9, -10.2], [34.8, -3.8], [39.6, 0.7]], top: (x, z) => plazaY(x, z) + 0.55, t: 0.45 },
  { pts: [[68.4, 1.1], [57, 3.7], [46, 3.3], [37, 7.7], [26.8, 11.9]], top: () => LAWN_Y + 0.12, t: 0.45 },
  { pts: [[67.5, 4.6], [60, 6.4], [48, 7.2], [44.5, 9.2]], top: () => TERRACE_Y + 0.06, t: 0.4 },
  { pts: [[44.5, 9.2], [37, 12.5], [31, 16.5], [28, 30]], top: () => RED_Y + 0.06, t: 0.4 },
  { pts: [[63.5, -2.6], [66.2, 1]], top: () => LAWN_Y + 0.12, t: 0.4 },
  { pts: walkSide(WALK_W / 2 + 0.25), top: (x, z, y) => Math.max(y + 0.8, floorY(x, z) + 0.25), t: 0.5, skip: 1 }, { pts: walkSide(-WALK_W / 2 - 0.25), top: (x, z, y) => Math.max(y + 1, floorY(x, z) + 0.3), t: 0.5, skip: 1 },
];
export function wallLine(k, w) {
  const L = lengthOf(w.pts), n = Math.max(1, Math.round(L / 1.2)), P = []; let s0 = 0; const S = new Set(); for (let i = 0; i <= n; i++) S.add(+(i * L / n).toFixed(3)); w.pts.forEach((p, i) => { if (i) s0 += Math.hypot(p[0] - w.pts[i - 1][0], p[1] - w.pts[i - 1][1]); S.add(+s0.toFixed(3)); });
  const ss = [...S].sort((a, b) => a - b).filter((v, i, a) => !i || v - a[i - 1] > 0.05); for (const s of ss) { const q = along(w.pts, s); P.push([q[0], q[1], w.skip && Math.hypot(q[0] - BRIDGE.x, q[1] - BRIDGE.z) < 4.6 ? Math.min(BRIDGE.y - 0.25, w.top(q[0], q[1], q[2])) : w.top(q[0], q[1], q[2])]); }
  const A = offset(P, w.t / 2), B = offset(P, -w.t / 2), cA = offset(P, w.t / 2 + 0.05), cB = offset(P, -w.t / 2 - 0.05);
  const low = (p) => Math.min(p[2] - 0.3, (w.base ? w.base(p[0], p[1]) : groundY(p[0], p[1])) - 0.5); let bA = A.map(low), bB = B.map(low);
  for (let i = 0; i < P.length - 1; i++) {
    const m = [(P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2]; if (onSteps(m[0], m[1])) continue;
    const u = ss[i], v = ss[i + 1], a = A[i], b = A[i + 1], c = B[i], d = B[i + 1], ta = P[i][2] - 0.09, tb = P[i + 1][2] - 0.09, cap = w.cap ?? 5;
    k.of(w.kind ?? 0).color(w.color ?? '#ffffff');
    k.quad([b[0], bA[i + 1], b[1]], [a[0], bA[i], a[1]], [a[0], ta, a[1]], [b[0], tb, b[1]], [-v, bA[i + 1]], [-u, tb]); k.quad([c[0], bB[i], c[1]], [d[0], bB[i + 1], d[1]], [d[0], tb, d[1]], [c[0], ta, c[1]], [u, bB[i]], [v, tb]);
    k.of(cap); const e = cA[i], f = cA[i + 1], g = cB[i], h = cB[i + 1], y0 = ta, y1 = tb, z0 = P[i][2], z1 = P[i + 1][2];
    k.quad([e[0], z0, e[1]], [f[0], z1, f[1]], [h[0], z1, h[1]], [g[0], z0, g[1]], [u, 0], [v, w.t]); k.quad([f[0], y1, f[1]], [e[0], y0, e[1]], [e[0], z0, e[1]], [f[0], z1, f[1]]); k.quad([g[0], y0, g[1]], [h[0], y1, h[1]], [h[0], z1, h[1]], [g[0], z0, g[1]]);
    k.of(w.kind ?? 0); if (i === 0) k.quad([a[0], bA[0], a[1]], [c[0], bB[0], c[1]], [c[0], z0, c[1]], [a[0], z0, a[1]]); if (i === P.length - 2) k.quad([d[0], bB[i + 1], d[1]], [b[0], bA[i + 1], b[1]], [b[0], z1, b[1]], [d[0], z1, d[1]]);
  }
}
export function build(ctx) { const k = new Kit(); for (const w of WALLS) wallLine(k, w); return k.mesh(stone(ctx), 'walls'); }
