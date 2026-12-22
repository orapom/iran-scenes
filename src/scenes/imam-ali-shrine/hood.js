// The muqarnas hood of the gold iwan (a13, e12, a08; TM p.91): four tiers build up out of the two back corners, meet on
// the centre line at the fifth, three more follow and close in a small ribbed half-dome under the arch's point, nine in all.
// Every cell is a hollow about 1.05 m wide (a13: 215 px between two feet of one tier, the arch 1650 px) with a bright rounded lip round its foot and a pair of ribs up its middle (`niches`
// below; the plan lines are here; the tomb chamber's corners use the shared cups.js, the gates' tiled hoods and the mirror ones use the scoops of scallops.js instead: `scoops`). Frame: the front's own (x along it, the iwan's mouth at z = 0, the
// iwan running back into -z), y from the courtyard.
import { Mesh, BufferGeometry, Float32BufferAttribute } from 'three';
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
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
  budget: { tris: 20000 },
};

// o: another iwan's size ({ w, depth, spring, apex, hood: where the lowest tier starts, tiers, cell, pow, top: height of the closing cap }); the
// gates' tiled hoods are made with it too (gates.js)
export function hoodGeometry(o = {}) {
  const q0 = { ...IWAN, tiers: 9, cell: 1.05, top: 1.0, rim: 0.085, dark: 0.02, shade: 0.3, ...o }, hw = q0.w / 2, D = q0.depth, SP = q0.spring, AP = q0.apex, N = q0.tiers, Z0 = q0.hood, ZT = AP - q0.top, H = (ZT - Z0) / N, CELL = q0.cell, START = N * 0.4, SN = o.scoops || o.corner ? [40, 6, 3.6, 2.9, 2.5, 2.4, 2.25, 2.15, 2.1, 2] : [12, 4.2, 3, 2.5, 2.25, 2.12, 2.05, 2, 2, 2];   // the gold iwan's plan rounds off early, so that its side cells face the court too (a13)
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
  const body = q0.scoops ? scallops({ lines, ys, counts, seg: 6, rim: q0.rim, dark: q0.dark, min: 0.07, shade: q0.shade }) : q0.corner ? cups({ lines, ys, counts, seg: 8, bulge: 0.36, band: 0.13, min: 0.045, dark: 0.42 }) : niches(lines, ys, counts);
  // the closing half-dome, folded into a star, and the plain cheek that closes the tiers' ends at the mouth
  const P = [], C = [], tri = (a, b, c, k = 0.8) => { P.push(...a, ...b, ...c); for (let i = 0; i < 9; i++) C.push(k); }, last = lines[N], R = 28, rim = Array.from({ length: R + 1 }, (_, i) => last(i / R));
  const ring = (k, y, st) => rim.map(([x, z], i) => { const q = k * (i % 2 ? st : 1); return [x * q, y, z * q - 0.01]; }), tp = AP - 0.02 - ZT, rs = [ring(1, ZT, 1), ring(0.9, ZT + tp * 0.3, 0.86), ring(0.68, ZT + tp * 0.55, 0.8), ring(0.4, ZT + tp * 0.8, 0.72), ring(0.02, AP - 0.02, 1)];   // folded into a star of small lozenges (a13)
  if (q0.scoops || q0.corner) for (let r = 0; r < 4; r++) for (let i = 0; i < R; i++) { tri(rs[r][i], rs[r][i + 1], rs[r + 1][i + 1], [1, 0.8, 0.6, 0.45][r]); tri(rs[r][i], rs[r + 1][i + 1], rs[r + 1][i], [0.55, 0.5, 0.35, 0.25][r]); }
  else cap(last, ZT, AP - 0.02, P, C);
  const CK = q0.scoops ? 0.8 : 0.3;
  // the cheeks follow the arch itself, so no step or slot shows beside the tiers
  if (!q0.corner) for (let k = 0; k < N * 3; k++) for (const s of [-1, 1]) { const x0 = aAt(k / 3) - 0.05, x1 = aAt((k + 1) / 3) - 0.05, y0 = Z0 + k * H / 3, y1 = y0 + H / 3, o = hw + (q0.corner ? 0 : 0.1), q = [[s * x0, y0, -0.02], [s * o, y0, -0.02], [s * o, y1, -0.02], [s * x1, y1, -0.02]]; tri(q[0], q[1], q[2], CK); tri(q[0], q[2], q[3], CK); }
  for (const s of [-1, 1]) { const x = aAt(N), q = [[s * x, ZT, -0.02], [s * hw, ZT, -0.02], [s * hw, AP + 0.1, -0.02], [0, AP + 0.1, -0.02], [0, AP, -0.02]]; tri(q[0], q[1], q[2], CK); tri(q[0], q[2], q[3], CK); tri(q[0], q[3], q[4], CK); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('color', new Float32BufferAttribute(C, 3)); g.setAttribute('uv', new Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.computeVertexNormals();
  const out = mergeGeometries([body, g]); if (!q0.scoops) { const p = out.attributes.position; for (let i = 0; i < p.count; i++) { if (p.getZ(i) > -0.015) p.setZ(i, -0.015); if (q0.corner) { const m = hw * (1 + p.getZ(i) / D * 0.98); if (Math.abs(p.getX(i)) > m) p.setX(i, Math.sign(p.getX(i)) * Math.max(0, m)); } } }   // nothing swells out past the mouth, or through the walls of a corner
  if (q0.corner) {   // the first cups beside the mouth would hang over the band that runs there: left out
    const p = out.attributes.position, keep = []; for (let i = 0; i < p.count; i += 3) { let near = true; for (let j = i; j < i + 3; j++) if (p.getZ(j) < -0.5 || Math.abs(p.getX(j)) < hw - 0.6) near = false; if (!near || p.getY(i) > SP + 2) keep.push(i, i + 1, i + 2); }
    const c = new BufferGeometry(); for (const k of ['position', 'normal', 'color', 'uv']) { const t = out.attributes[k], n = t.itemSize, d = new Float32Array(keep.length * n); keep.forEach((v, i) => { for (let q = 0; q < n; q++) d[i * n + q] = t.array[v * n + q]; }); c.setAttribute(k, new Float32BufferAttribute(d, n)); } return c;
  }
  return out;
}
// The gold iwan's cap (a13): zigzag courses of small lozenges, each folded forward along its upright middle, each course standing
// out a little under the next, closing under the arch's point in a small plain shell. `last`: the plan line at its foot.
function cap(last, y0, y1, P, C) {
  const ROWS = 7, M = 16, top = 0.16, put = (q, k) => { P.push(q[0], q[1], q[2]); C.push(k, k, k); };
  const at = (j, i, out) => { const u = Math.min(1, j / (ROWS + 1)), k = (1 - (1 - top) * Math.pow(u, 1.5)) * (1 - out), t = Math.min(1, Math.max(0, i / M)), [x, z] = last(t); return [x * k, y0 + (y1 - y0) * 0.9 * Math.pow(u, 0.8), Math.min(-0.03, z * k)]; };
  for (let j = -1; j < ROWS; j++) for (let i = 0; i <= M; i++) { const c = i + (((j % 2) + 2) % 2) * 0.5; if (c > M) continue;
    const lo = at(Math.max(0, j), c, 0.05), hi = at(j + 2, c, 0.05), a = at(j + 1, c - 0.5, 0), b = at(j + 1, c + 0.5, 0), foot = [at(j + 1, c - 0.5, -0.03), at(Math.max(0, j), c, -0.01), at(j + 1, c + 0.5, -0.03)], sh = 1 - 0.6 * Math.max(0, j) / ROWS, r = 0.8 + 0.2 * Math.sin(j * 12.9 + i * 78.2);
    for (const q of [lo, hi, a]) put(q, sh * r); for (const q of [lo, b, hi]) put(q, sh * r * 0.5);
    for (const q of [lo, a, foot[0], lo, foot[0], foot[1], lo, foot[1], foot[2], lo, foot[2], b]) put(q, 0.12); }   // the dark step under each course
  for (let i = 0; i < M * 2; i++) { put(at(ROWS, i / 2, 0), 0.3); put(at(ROWS, (i + 1) / 2, 0), 0.3); put([0, y1, -0.03], 0.12); }
}

// The gold iwan's own cells, as a13 shows them from below: each a hollow scooped back into the hood, a bright rounded lip
// running round its foot (furthest back in the middle, forward at both ends, where a square block ties it to the lips beside it), and a
// pair of ribs from the middle of the lip up to the block over it, before the deep amber hollow.
// The middle of a cell stands over the meeting of two cells below. Where two plan lines run together the wall is plain.
function niches(lines, ys, counts) {
  const P = [], C = [], SEG = 8, LIP = 0.15, OUT = 0.06, tri = (a, b, c) => { for (const q of [a, b, c]) { P.push(q[0], q[1], q[2]); C.push(q[3], q[3], q[3]); } }, quad = (a, b, c, d) => { tri(a, b, c); tri(a, c, d); };
  // the back wall between the two wings of tiers (a13): flat courses that step up and narrow as the tiers close in, each with a ledge at
  // its foot and thin raised lines that meet in low points. Half widths by course, metres.
  const FLAT = [3.75, 3.05, 2.4, 1.75, 1.1, 0.45];
  const block = (f, b, t, y0, y1) => { const d = 0.085 / f.len, p = f(Math.max(0, t - d)), q = f(Math.min(1, t + d)), c = f(t), o = b(t), g = Math.hypot(c[0] - o[0], c[1] - o[1]); if (g < 0.09) return; const nx = (c[0] - o[0]) / g * 0.07, nz = (c[1] - o[1]) / g * 0.07, v = (a, s, y, k) => [a[0] + nx * s, y, Math.min(-0.015, a[1] + nz * s), k];
    quad(v(p, 1, y0, 0.9), v(q, 1, y0, 0.9), v(q, 1, y1, 1), v(p, 1, y1, 1)); quad(v(p, -1, y0, 0.5), v(q, -1, y0, 0.5), v(q, 1, y0, 0.7), v(p, 1, y0, 0.7)); quad(v(p, -1, y0, 0.4), v(p, 1, y0, 0.6), v(p, 1, y1, 0.6), v(p, -1, y1, 0.4)); quad(v(q, 1, y0, 0.6), v(q, -1, y0, 0.4), v(q, -1, y1, 0.4), v(q, 1, y1, 0.6)); };
  for (let k = 0; k < counts.length; k++) {
    const row = (i) => {
      const w = (t, o, y, c) => { const [x, z] = lines[k](t); return [x, y, z + o, c]; }, T = (x) => (i + x) / n, Y = (h) => y0 + (y1 - y0) * h, E = [0, 0.05, 0.12, 0.25, 0.5, 0.75, 0.88, 0.95, 1], A = [0.5, 0.56, 0.64, 0.76, 0.94, 0.76, 0.64, 0.56, 0.5], N2 = E.length - 1;
      for (let e = 0; e < N2; e++) { const a = T(E[e]), b = T(E[e + 1]);
        quad(w(a, 0.05, y0, 0.62), w(b, 0.05, y0, 0.62), w(b, 0.05, Y(A[e + 1]), 0.62), w(a, 0.05, Y(A[e]), 0.62));   // below the pointed line, and above it leaning back
        quad(w(a, 0.08, Y(A[e]), 0.95), w(b, 0.08, Y(A[e + 1]), 0.95), w(b, 0.05, y1, 0.8), w(a, 0.05, y1, 0.8));
        quad(w(a, 0.05, Y(A[e]) - 0.012, 0.15), w(b, 0.05, Y(A[e + 1]) - 0.012, 0.15), w(b, 0.08, Y(A[e + 1]), 0.3), w(a, 0.08, Y(A[e]), 0.3));
        quad(w(a, 0.1, y0, 1), w(b, 0.1, y0, 1), w(b, 0.1, y0 + 0.05, 1), w(a, 0.1, y0 + 0.05, 1)); quad(w(a, 0, y0, 0.2), w(b, 0, y0, 0.2), w(b, 0.1, y0, 0.2), w(a, 0.1, y0, 0.2)); quad(w(a, 0.1, y0 + 0.05, 1), w(b, 0.1, y0 + 0.05, 1), w(b, 0.05, y0 + 0.05, 1), w(a, 0.05, y0 + 0.05, 1));
        const f0 = lines[k + 1](a), f1 = lines[k + 1](b); quad(w(a, 0, y1, 0.3), w(b, 0, y1, 0.3), [f1[0], y1, f1[1], 0.3], [f0[0], y1, f0[1], 0.3]); }
      for (const [x, s] of [[0, 1], [1, -1]]) quad(...[[x, Y(0.08)], [x + s * 0.012, Y(0.08)], [x + s * 0.012, Y(0.52)], [x, Y(0.52)]].map(([u, y]) => w(T(u), 0.065, y, 0.95)));
    };
    const back = lines[k], front = lines[k + 1], y0 = ys[k], y1 = ys[k + 1], n = counts[k], yl = y0 + LIP;
    const flat = (i) => k < FLAT.length && Math.abs(back((i + 0.5) / n)[0]) < FLAT[k];
    for (let i = 0; i < n; i++) if (flat(i)) row(i);
    for (let i = 0; i < n; i++) {
      if (flat(i)) continue;
      // a point of the cell: x = -1..1 across it, q = 0..1 from the back line to the front one, out = metres further to the court
      const at = (x, q, out, y, c) => { const t = (i + 0.5 + x / 2) / n, B = back(t), F = front(t), gx = F[0] - B[0], gz = F[1] - B[1], g = Math.hypot(gx, gz), m = Math.min(1, g / 0.2), d = g > 1e-4 ? out * m / g : 0; return [B[0] + gx * (q + d), y, B[1] + gz * (q + d), 0.85 + (c - 0.85) * m, m]; };
      const hol = (x, h) => 1 - Math.sqrt(Math.max(0, 1 - x * x)) * Math.sqrt(1 - h * h), hs = [0, 0.4, 0.75, 1]; let prev = null;
      for (let j = 0; j <= SEG; j++) {
        const x = -Math.cos(Math.PI * j / SEG), e = Math.sqrt(Math.max(0, 1 - x * x)), q = 1 - e, o = OUT * e;
        const s = [at(x, 0, 0, y0, 0.3), at(x, q, o, y0, 0.42), at(x, q, o, y0, 1), at(x, q, o * 1.02, y0 + LIP * 0.5, 1), at(x, q, o, yl, 1), at(x, q, 0, yl, 0.3), ...hs.map((h) => at(x, hol(x, h), 0, yl + (y1 - yl) * h, (1 - e) * 0.5 + e * (0.3 - 0.16 * h)))];
        if (prev) for (let m = 0; m < s.length - 1; m++) if (m !== 1 && m !== 5) { const v = m === 2 || m === 3 ? 0.84 + 0.16 * Math.abs(Math.sin(k * 7.3 + i * 3.7 + j * 2.1)) : 1; quad(...[prev[m], s[m], s[m + 1], prev[m + 1]].map((p) => [p[0], p[1], p[2], p[3] * v])); }   // the lip is made of short flat sheets, each mirroring something else
        prev = s;
      }
      // where the rims of two cells meet stands a square block (a13); from it a pair of ribs runs down to the middle of the rim below, so
      // every hollow is closed on all sides: rim, blocks and ribs read as one net
      for (const e of i === n - 1 ? [0, 1] : [0]) { const j = i + e; if (!flat(j) && !flat(j - 1)) block(front, back, j / n, y0 - 0.03, yl + 0.02); }
      if (at(0, 0, 0, y0, 1)[4] < 0.5) continue;   // no ribs on the plain wall
      const t = (i + 0.5) / n, up = lines[k + 2] || front, n2 = counts[k + 1] || n, A = at(0, 0, OUT, yl - 0.02, 1), B = up(k + 2 < lines.length ? Math.round(t * n2) / n2 : t);
      const e0 = back(Math.min(1, t + 0.01)), e1 = back(Math.max(0, t - 0.01)), el = Math.hypot(e0[0] - e1[0], e0[1] - e1[1]) || 1, tx = (e0[0] - e1[0]) / el, tz = (e0[1] - e1[1]) / el, side = Math.sign((B[0] - A[0]) * -tz + (B[1] - A[2]) * tx) || 1, nx = -tz * side, nz = tx * side;
      for (const r of [-1, 1]) {
        const col = [0, 0.35, 0.7, 1].map((h) => { const q = h ** 1.5, c = r * (0.15 - 0.09 * h), w = 0.032, x = A[0] + (B[0] - A[0]) * q, z = A[2] + (B[1] - A[2]) * q, y = A[1] + (y1 + 0.05 - A[1]) * h, p = (u, d, v) => [x + tx * u + nx * d, y, Math.min(-0.015, z + tz * u + nz * d), v]; return [p(c - w, -0.07, 0.3), p(c - w, 0.02, 0.95 - 0.15 * h), p(c + w, 0.02, 0.95 - 0.15 * h), p(c + w, -0.07, 0.3)]; });
        for (let m = 0; m < 3; m++) for (let f = 0; f < 3; f++) quad(col[m][f], col[m][f + 1], col[m + 1][f + 1], col[m + 1][f]);
      }
    }
  }
  const G = new BufferGeometry(); G.setAttribute('position', new Float32BufferAttribute(P, 3)); G.setAttribute('color', new Float32BufferAttribute(C, 3)); G.setAttribute('uv', new Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); return toCreasedNormals(G, 0.3);   // the hollows smooth, the edges of lips and ribs sharp
}
export function build(ctx) { const m = new Mesh(hoodGeometry(), shared(ctx).M.goldHood); m.name = 'hood'; m.receiveShadow = true; m.userData.noCollide = true; return m; }
