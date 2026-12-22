// The muqarnas hood of the gold iwan (a13, e12, a08; TM p.91): four tiers build up out of the two back corners, meet on
// the centre line at the fifth, three more follow and close in a small ribbed half-dome under the arch's point, nine in all.
// Every cell is a hanging cup about 0.68 m wide that swells toward the court, a bright half-round band along its edge, dark up
// inside, a pair of ribs between two cups running down to the middle of the one below (the shared cups.js makes them; the plan
// lines are here; the gates' tiled hoods and the mirror ones use the scoops of scallops.js instead: `scoops`). Frame: the front's own (x along it, the iwan's mouth at z = 0, the
// iwan running back into -z), y from the courtyard.
import { Mesh, BufferGeometry, Float32BufferAttribute } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { IWAN } from './plan.js';
import { archAt } from '../../lib/shrine/arch.js';
import { scallops } from '../../lib/shrine/scallops.js';
import { cups } from '../../lib/shrine/cups.js';
import { shared } from './context.js';

export const meta = {
  id: 'imam-ali-shrine/hood', name: { fa: 'مقرنس ایوان طلا', en: 'Muqarnas hood of the gold iwan' },
  kind: 'building-part', place: 'imam-ali-shrine', made: 'code',
  size: { w: 8.8, d: 4.9, h: 6.2 },
  sources: ['src/scenes/imam-ali-shrine/PLAN.md#the-gold-iwan', 'reference photos a13, e12, a08 (SOURCES.md)'],
  budget: { tris: 36000 },
};

// o: another iwan's size ({ w, depth, spring, apex, hood: where the lowest tier starts, tiers, cell, pow, top: height of the closing cap }); the
// gates' tiled hoods are made with it too (gates.js)
export function hoodGeometry(o = {}) {
  const q0 = { ...IWAN, tiers: 9, cell: 0.68, top: 0.62, rim: 0.085, dark: 0.02, shade: 0.3, ...o }, hw = q0.w / 2, D = q0.depth, SP = q0.spring, AP = q0.apex, N = q0.tiers, Z0 = q0.hood, ZT = AP - q0.top, H = (ZT - Z0) / N, CELL = q0.cell, START = N * 0.4, SN = [40, 6, 3.6, 2.9, 2.5, 2.4, 2.25, 2.15, 2.1, 2];
  if (q0.corner) SN.splice(0, 10, 1.02, 1.1, 1.2, 1.35, 1.5, 1.65, 1.8, 1.9, 1.95, 2);   // a squinch: its plan starts as the corner itself
  const aAt = (k) => Math.max(0.42, archAt(hw, SP, AP, Z0 + k * H, q0.pow) - 0.02);
  // the plan line at the foot of tier k: a superellipse from one side of the mouth round the back to the other
  const line = (k) => {
    const a = aAt(k), t = Math.max(0, (k - START) / (N - START)), d = D - (D - 0.62) * Math.pow(t, 1.12), n = SN[Math.round(k / N * 9)], M = 240, S = []; let len = 0;
    for (let i = 0; i <= M; i++) { const p = Math.PI * (1 - i / M), c = Math.cos(p), s = Math.max(0, Math.sin(p)), zz = -d * Math.pow(s, 2 / n), q = [Math.sign(c) * a * Math.pow(Math.abs(c), 2 / n) * (1 - (q0.scoops || q0.corner ? 0 : 0.028 * k * Math.min(1, -zz / 0.5))), zz]; if (i) len += Math.hypot(q[0] - S[i - 1][0], q[1] - S[i - 1][1]); S.push([q[0], q[1], len]); }
    const f = (u) => { const w = u * len; let lo = 0, hi = M; while (hi - lo > 1) { const m = (lo + hi) >> 1; S[m][2] <= w ? lo = m : hi = m; } const A = S[lo], B = S[hi], q = (w - A[2]) / Math.max(1e-6, B[2] - A[2]); return [A[0] + (B[0] - A[0]) * q, Math.min(-0.02, A[1] + (B[1] - A[1]) * q)]; };
    f.len = len; return f;
  };
  const lines = Array.from({ length: N + 1 }, (_, k) => line(k)), ys = lines.map((_, k) => Z0 + k * H);
  const counts = Array.from({ length: N }, (_, k) => { const n = Math.round((lines[k].len + lines[k + 1].len) / 2 / CELL); return Math.max(3, n % 2 === k % 2 ? n : n + 1); });
  const body = q0.scoops ? scallops({ lines, ys, counts, seg: 6, rim: q0.rim, dark: q0.dark, min: 0.07, shade: q0.shade }) : cups({ lines, ys, counts, seg: 8, bulge: 0.36, band: 0.13, min: 0.045, dark: q0.corner ? 0.42 : 0.05 });
  // the closing half-dome, folded into a star, and the plain cheek that closes the tiers' ends at the mouth
  const P = [], C = [], tri = (a, b, c, k = 0.8) => { P.push(...a, ...b, ...c); for (let i = 0; i < 9; i++) C.push(k); }, last = lines[N], R = 28, rim = Array.from({ length: R + 1 }, (_, i) => last(i / R));
  const ring = (k, y, st) => rim.map(([x, z], i) => { const q = k * (i % 2 ? st : 1); return [x * q, y, z * q - 0.01]; }), tp = AP - 0.02 - ZT, rs = [ring(1, ZT, 1), ring(0.9, ZT + tp * 0.3, 0.86), ring(0.68, ZT + tp * 0.55, 0.8), ring(0.4, ZT + tp * 0.8, 0.72), ring(0.02, AP - 0.02, 1)];   // folded into a star of small lozenges (a13)
  for (let r = 0; r < 4; r++) for (let i = 0; i < R; i++) { tri(rs[r][i], rs[r][i + 1], rs[r + 1][i + 1], [1, 0.8, 0.6, 0.45][r]); tri(rs[r][i], rs[r + 1][i + 1], rs[r + 1][i], [0.55, 0.5, 0.35, 0.25][r]); }
  // the cheeks follow the arch itself, so no step or slot shows beside the tiers
  if (!q0.corner) for (let k = 0; k < N * 3; k++) for (const s of [-1, 1]) { const x0 = aAt(k / 3) - 0.05, x1 = aAt((k + 1) / 3) - 0.05, y0 = Z0 + k * H / 3, y1 = y0 + H / 3, o = hw + (q0.corner ? 0 : 0.1), q = [[s * x0, y0, -0.02], [s * o, y0, -0.02], [s * o, y1, -0.02], [s * x1, y1, -0.02]]; tri(q[0], q[1], q[2]); tri(q[0], q[2], q[3]); }
  for (const s of [-1, 1]) { const x = aAt(N), q = [[s * x, ZT, -0.02], [s * hw, ZT, -0.02], [s * hw, AP + 0.1, -0.02], [0, AP + 0.1, -0.02], [0, AP, -0.02]]; tri(q[0], q[1], q[2]); tri(q[0], q[2], q[3]); tri(q[0], q[3], q[4]); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('color', new Float32BufferAttribute(C, 3)); g.setAttribute('uv', new Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.computeVertexNormals();
  const out = mergeGeometries([body, g]); if (!q0.scoops) { const p = out.attributes.position; for (let i = 0; i < p.count; i++) { if (p.getZ(i) > -0.015) p.setZ(i, -0.015); if (q0.corner) { const m = hw * (1 + p.getZ(i) / D * 0.98); if (Math.abs(p.getX(i)) > m) p.setX(i, Math.sign(p.getX(i)) * Math.max(0, m)); } } }   // nothing swells out past the mouth, or through the walls of a corner
  if (q0.corner) {   // the first cups beside the mouth would hang over the band that runs there: left out
    const p = out.attributes.position, keep = []; for (let i = 0; i < p.count; i += 3) { let near = true; for (let j = i; j < i + 3; j++) if (p.getZ(j) < -0.5 || Math.abs(p.getX(j)) < hw - 0.6) near = false; if (!near || p.getY(i) > SP + 2) keep.push(i, i + 1, i + 2); }
    const c = new BufferGeometry(); for (const k of ['position', 'normal', 'color', 'uv']) { const t = out.attributes[k], n = t.itemSize, d = new Float32Array(keep.length * n); keep.forEach((v, i) => { for (let q = 0; q < n; q++) d[i * n + q] = t.array[v * n + q]; }); c.setAttribute(k, new Float32BufferAttribute(d, n)); } return c;
  }
  return out;
}
export function build(ctx) { const m = new Mesh(hoodGeometry(), shared(ctx).M.goldHood); m.name = 'hood'; m.receiveShadow = true; m.userData.noCollide = true; return m; }
