// The painted tile of the side faces, kept as pieces: each design of the wall is drawn once, 300 points a metre, in one square sheet (REG: where, in metres), and laid on the brick wall
// wherever it stands (`sideTiles`). Before, one sheet held the whole wall at 143 points a metre. After hel2022 and west-face-flat-rep05; drawings: side-motifs.js, side-bunch.js.
import { SIDE } from './plan.js';
import { arch, face, quads } from './kit.js';
import { C, bloom, field, fill, guard, lobed, medallion, poly, rose as ROSE, scroll } from './side-motifs.js';
import { bunch } from './side-bunch.js';
import { RIM, SHIELD } from './side-shields.js';
import { canvas, tex } from './sheets.js';

export const A = 6.83, TOP = 10.42;   // the sheet's side; the upper edge of the wall's fields
const E = SIDE.panel, w = SIDE.panelW;
// name: [x, y, breadth, height] in the sheet. Corner fields: the left half, up to the middle
export const REG = { bunchE: [0, 0, 2.55, 3.86], bunchW: [2.59, 0, 1.70, 3.86], strip: [4.33, 0, 0.94, 1.836], slim: [5.31, 0, 0.4, 1.474], cornW: [5.88, 0, 0.91, 1.9], cornE: [4.33, 1.9, 1.33, 1.9], cap: [5.75, 2.62, 0.94, 0.11], foot: [5.75, 2.77, 0.94, 0.345], band: [5.75, 1.95, 0.96, 0.14], blue: [5.75, 2.14, 0.88, 0.075], gold: [5.75, 2.26, 0.88, 0.09], turq: [5.75, 2.4, 0.9, 0.17], cart: [5.31, 1.5, 0.5, 0.36],
  net: [0, 3.9, 2.95, 2.89], cornB: [2.99, 3.9, 1.7, 2.32], small: [4.73, 3.9, 2.08, 0.52], end: [4.73, 4.46, 0.82, 0.74] };

function strip(g, W, H) {   // two medallions, one on white and one on straw, between them scrolls; it repeats upward
  const F = field(21), s = H / 2, G = 0.108; g.fillStyle = C.navy; g.fillRect(0, 0, W, H); const cx = W / 2; for (let i = -1; i < 3; i++) { const y = (i + 0.5) * s; for (let k = 0; k < 40; k++) { const t = k / 40 * Math.PI * 2; F.at.push([cx + 0.22 * Math.cos(t), y + 0.24 * Math.sin(t), 0.12]); } }
  for (const y of [0, s, H]) for (const t of [-1, 1]) scroll(g, F, cx + t * 0.187, y, 0.142, t > 0 ? Math.PI * 0.95 : 0.05 * Math.PI, -t, { w: 0.0135 });
  for (const y of [0, s, H]) for (const t of [-1, 1]) for (const u of [-1, 1]) scroll(g, F, cx + t * 0.295, y + u * 0.225, 0.07, t > 0 ? (u > 0 ? -1.4 : 1.4) : Math.PI - (u > 0 ? -1.4 : 1.4), t * u, { w: 0.0125 });
  fill(g, F, (x, y) => x > G + 0.02 && x < W - G - 0.02, [G, -0.04, W - G, H + 0.04], 1300, { sizes: [0.026, 0.02, 0.015, 0.011, 0.008] });
  for (let i = -1; i < 3; i++) medallion(g, F, cx, (i + 0.5) * s, i & 1); g.fillStyle = C.gold; for (const x of [G, W - G - 0.012]) g.fillRect(x, 0, 0.012, H); guard(g, 0, 0, H, G, 'white', true); guard(g, W - G, 0, H, G, 'white', true);
}
function foot(g, W, H) {   // the strip's two ends, scrolls alone
  const F = field(22), G = 0.108, cx = W / 2; g.fillStyle = C.navy; g.fillRect(0, 0, W, H); for (const t of [-1, 1]) { scroll(g, F, cx + t * 0.18, 0.175, 0.135, t > 0 ? Math.PI * 0.95 : 0.05 * Math.PI, -t); for (const y of [0.045, 0.31]) scroll(g, F, cx + t * 0.3, y, 0.035, 1, t); } fill(g, F, (x) => x > G + 0.02 && x < W - G - 0.02, [G, 0, W - G, H], 400, { sizes: [0.026, 0.019, 0.013, 0.01] }); g.fillStyle = C.gold; for (const x of [G, W - G - 0.012]) g.fillRect(x, 0, 0.012, H); guard(g, 0, 0, H, G, 'white', true); guard(g, W - G, 0, H, G, 'white', true);
}
function slim(g, W, H) {   // the narrow strips at both ends of the wall: a sprig in a lobed field, white and turquoise by turns, one scroll between
  const F = field(31), cx = W / 2; g.fillStyle = C.navy; g.fillRect(0, 0, W, H); for (const y of [-0.368, 0.368, 1.105, 1.842]) for (let k = 0; k < 24; k++) { const t = k / 24 * Math.PI * 2; F.at.push([cx + 0.1 * Math.cos(t), y + 0.16 * Math.sin(t), 0.08]); }
  for (const [y, d] of [[0, 1], [0.737, -1], [1.474, 1]]) { scroll(g, F, cx, y, 0.132, d > 0 ? 2.2 : 0.9, d, { w: 0.013 }); for (const t of [-1, 1]) scroll(g, F, cx + t * 0.135, y + t * d * 0.17, 0.05, 1.2 + t, -d, { w: 0.011 }); }
  fill(g, F, (x) => x > 0.03 && x < W - 0.03, [0.02, -0.03, W - 0.02, H + 0.03], 500, { sizes: [0.022, 0.016, 0.011] });
  for (const [y, c] of [[0.368, C.white], [1.105, C.sky]]) { poly(g, lobed(cx, y, 0.178, 0.25, { n: 4, d: 0.09, p: 1.75, tip: 0.06 }), C.gold); poly(g, lobed(cx, y, 0.167, 0.238, { n: 4, d: 0.09, p: 1.75, tip: 0.06 }), C.ink); poly(g, lobed(cx, y, 0.159, 0.229, { n: 4, d: 0.09, p: 1.75, tip: 0.06 }), c); g.save(); g.translate(cx, y); g.scale(1.06, 1.2); sprig(g); g.restore(); }
  for (const [x, c] of [[0, C.ink], [W - 0.012, C.ink], [0.006, C.sky], [W - 0.022, C.sky]]) { g.fillStyle = c; g.fillRect(x, 0, c === C.ink ? 0.012 : 0.016, H); }
}
function sprig(g) {
  g.strokeStyle = C.stem; g.lineWidth = 0.007; g.beginPath(); g.moveTo(-0.005, -0.12); g.quadraticCurveTo(0.03, -0.04, 0, 0); g.quadraticCurveTo(-0.03, 0.05, 0.005, 0.12); g.stroke();
  for (const [x, y, a] of [[0.02, -0.07, -0.6], [0.03, -0.02, 0.1], [-0.02, 0.03, 2.9], [0.02, 0.09, 0.5], [-0.03, -0.09, 3.9], [0.06, 0.1, 0.9], [-0.06, -0.11, 4.2], [-0.05, 0.02, 3.4]]) { g.fillStyle = C.leaf; g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(0.024, 0.02, 0.052, 0); g.quadraticCurveTo(0.024, -0.02, 0, 0); g.fill(); g.restore(); }
  for (const s of [-1, 1]) { ROSE(g, s * 0.075, s * 0.06); bloom(g, -s * 0.068, s * 0.068, 0.041, 8, C.gold, C.wine, { sharp: true }); bloom(g, 0, s * 0.138, 0.034, 5, C.pink, C.gold, { vein: C.rose }); } bloom(g, 0, 0, 0.041, 8, C.navy, C.sky, { sharp: true });
}
// the cream corner of an arch: navy scrolls round a navy shield whose name stands before it (side-shields.js: SHIELD, RIM); [how far from the outer edge, how far from the top, radius, winding]
const CORN = { b: { sh: SHIELD.b, S: [[0.93, 0.29, 0.19, 1], [0.27, 0.78, 0.16, -1], [1.25, 0.22, 0.12, -1], [0.6, 0.145, 0.055, -1], [0.19, 0.4, 0.085, 1], [0.21, 1.06, 0.1, 1], [0.7, 0.6, 0.08, 1], [1.41, 0.165, 0.065, 1], [1.56, 0.14, 0.05, -1], [0.17, 1.24, 0.07, -1], [0.17, 0.17, 0.07, -1], [0.33, 0.15, 0.05, 1], [0.5, 0.74, 0.05, 1], [1.05, 0.53, 0.05, -1]] },
  e: { sh: SHIELD.e, S: [[0.68, 0.24, 0.15, 1], [0.21, 0.6, 0.13, -1], [0.96, 0.2, 0.1, -1], [0.42, 0.115, 0.045, -1], [0.13, 0.27, 0.06, 1], [0.17, 0.87, 0.08, 1], [0.48, 0.52, 0.06, 1], [1.14, 0.14, 0.05, 1], [1.26, 0.12, 0.04, -1], [0.14, 0.12, 0.04, -1], [0.14, 1.06, 0.055, -1]] },
  w: { sh: SHIELD.w, S: [[0.46, 0.17, 0.09, 1], [0.15, 0.45, 0.075, -1], [0.62, 0.13, 0.055, -1], [0.29, 0.1, 0.03, 1], [0.105, 0.17, 0.04, 1], [0.13, 0.6, 0.05, 1], [0.32, 0.36, 0.04, 1], [0.73, 0.12, 0.035, 1], [0.12, 0.72, 0.035, -1]] } };
const shieldRim = (r) => RIM.map(([x, y]) => [x * r, y * r]);
function corner(g, W, H, k, kind, G) {
  const { sh, S } = CORN[k], F = field(41 + W * 10), X = sh[0], Y = H - sh[1]; g.fillStyle = C.cream; g.fillRect(0, 0, W, H); for (let i = 0; i < 9; i++) F.at.push([X + (i % 3 - 1) * sh[2] * 0.75, Y + ((i / 3 | 0) - 1) * sh[2] * 0.75, sh[2] * 0.62]);
  for (const [a, b, r, d] of S) scroll(g, F, a, H - b, r, d > 0 ? 3.4 : -0.2, d, { col: C.navy, cream: true, w: Math.max(0.0105, r * 0.115) }); fill(g, F, (x) => x > G + 0.015, [G, 0, W + 0.02, H - G], 2600, { cream: true, sizes: [0.03, 0.024, 0.018, 0.013, 0.009] });
  poly(g, shieldRim(sh[2] * 1.1).map(([a, b]) => [a + X, b + Y]), C.ink); poly(g, shieldRim(sh[2] * 1.06).map(([a, b]) => [a + X, b + Y]), C.sky); poly(g, shieldRim(sh[2]).map(([a, b]) => [a + X, b + Y]), C.navy);
  guard(g, 0, 0, H, G, kind, true); guard(g, 0, H - G, W + G, G, kind);
}
function net(g, W, H) {   // over the iwan: rosettes of twelve, navy with a yellow star and turquoise with a red one, by turns, red buds between, on white; the lower part stands beside the arch only
  const s = 0.17, v = 0.182, G = REG.turq[3]; g.fillStyle = C.white; g.fillRect(0, 0, W, H); for (let j = 0; j * v < H + v; j++) for (let i = 0; i * s < W + s; i++) { const x = W - i * s, k = i % 2, y = H - G - 0.06 - (j + k / 2) * v; bloom(g, x, y, s * 0.5, 12, k ? C.sky : C.navy, C.white); bloom(g, x, y, s * 0.35, k ? 10 : 8, k ? C.rose : C.gold, k ? C.gold : C.leaf, { sharp: true }); if (k) bloom(g, x, y, s * 0.2, 8, C.gold, C.gold, { sharp: true }); for (const q of [-1, 1]) { g.fillStyle = C.rose; g.beginPath(); g.ellipse(x + s / 2 + q * s * 0.16, y, s * 0.1, s * 0.055, 0, 0, 7); g.fill(); } }
  guard(g, 0, 0, H, G, 'turq', true); guard(g, 0, H - G, W, G, 'turq');
}
function small(g, W, H) {   // the lying panels between the storeys: small flowers on turquoise green, white guard
  const G = 0.075, F = field(61); g.fillStyle = C.teal; g.fillRect(0, 0, W, H); const big = [(x, y) => bloom(g, x, y, 0.034, 6, C.gold, C.wine), (x, y) => bloom(g, x, y, 0.032, 5, C.pink, C.gold, { vein: C.rose }), (x, y) => bloom(g, x, y, 0.032, 6, C.orange, C.white), (x, y) => bloom(g, x, y, 0.03, 6, C.blue, C.sky, { sharp: true })];
  for (let i = 0; i < 1500; i++) { const x = W * F.R(), y = G + 0.02 + (H - 2 * G - 0.04) * F.R(); if (F.free(x, y, 0.035)) { big[i % 4](x, y); F.at.push([x, y, 0.038]); } } fill(g, F, (x, y) => y > G + 0.01 && y < H - G - 0.01, [0, G, W, H - G], 900, { sizes: [0.02, 0.014, 0.012, 0.009] }); guard(g, 0, 0, W, G, 'white'); guard(g, 0, H - G, W, G, 'white'); guard(g, 0, 0, H, G, 'white', true); guard(g, W - G, 0, H, G, 'white', true);
}
function end(g, W, H) {   // small flowers on turquoise green: beside the long band's lobed end
  const F = field(71); g.fillStyle = C.teal; g.fillRect(0, 0, W, H); fill(g, F, () => true, [0, 0, W, H], 900, { cream: true, sizes: [0.036, 0.024, 0.015, 0.01] });
}
export const DRAW = { bunchE: (g, a, b) => bunch(g, a, b, true), bunchW: (g, a, b) => bunch(g, a, b, false), strip, foot, slim, cornW: (g, a, b) => corner(g, a, b, 'w', 'blue', 0.075), cornE: (g, a, b) => corner(g, a, b, 'e', 'blue', 0.075), cornB: (g, a, b) => corner(g, a, b, 'b', 'gold', 0.09), cap: (g, a, b) => guard(g, 0, 0, a, b, 'white'), band: (g, a, b) => guard(g, 0, 0, a, b, 'white'), blue: (g, a, b) => guard(g, 0, 0, a, b, 'blue'), gold: (g, a, b) => guard(g, 0, 0, a, b, 'gold'), turq: (g, a, b) => guard(g, 0, 0, a, b, 'turq'), cart: (g, a, b) => { g.fillStyle = '#1f2050'; g.fillRect(0, 0, a, b); }, net, small, end };
export function sideSheet(k = 1) {
  const W = Math.round(2048 * k), [c, g] = canvas(W, W), S = W / A; g.fillStyle = '#6f86a8'; g.fillRect(0, 0, W, W);
  for (const [n, [x, y, a, b]] of Object.entries(REG)) { g.save(); g.setTransform(S, 0, 0, -S, x * S, (A - y) * S); g.beginPath(); g.rect(0, 0, a, b); g.clip(); DRAW[n](g, a, b); g.restore(); } return tex(c, false);
}

// a piece of the sheet laid on the wall: outline L (metres on the wall) from the design's own point `at` (its lower left corner on the wall) and size there; m: turned left to right
const lay = (B, M, n, L, at, size, holes = [], m = false, z = 0.006) => { const [x, y, a, b] = REG[n], [wa, wb] = size ?? [a, b], su = A * wa / a * (m ? -1 : 1), sv = A * wb / b; B.add(M.side, face(L, holes, { u0: m ? at[0] + wa + x * wa / a : at[0] - x * wa / a, su, v0: at[1] - y * wb / b, sv }).translate(0, 0, z)); };
const box4 = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
// a guard along a line of points, `h` broad, outside it; its flowers keep their size and begin anew every length of the sheet's piece
function along(B, M, n, pts, h) {
  const [x, y, a, b] = REG[n], U = (s, v) => [(x + s) / A, (y + v * b) / A], Q = [], cx = pts.reduce((q, p) => q + p[0], 0) / pts.length, k = pts.length, nor = pts.map((p, i) => { const e = pts[Math.max(0, i - 1)], f = pts[Math.min(k - 1, i + 1)], l = Math.hypot(f[0] - e[0], f[1] - e[1]) || 1; let v = [-(f[1] - e[1]) / l, (f[0] - e[0]) / l]; if (v[1] < 0 || (Math.abs(v[1]) < 0.02 && v[0] * (p[0] - cx) < 0)) v = [-v[0], -v[1]]; return v; });
  { let t = 0; for (let i = 1; i < k; i++) if (pts[i][1] > pts[t][1]) t = i; nor[t] = [0, 1 / Math.max(0.5, Math.abs(nor[Math.max(0, t - 1)][1]))]; }
  let s = 0; const all = pts.slice(1).reduce((q, p, i) => q + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0), N = Math.max(1, Math.round(all / a)), z = N * a / all; for (let i = 0; i < k - 1; i++) { let p = pts[i], q = pts[i + 1], l = Math.hypot(q[0] - p[0], q[1] - p[1]) * z, d = 0; while (d < l - 1e-6) { const r = Math.min(l - d, a - s), at = (t) => { const e = t / l, m = [nor[i][0] + (nor[i + 1][0] - nor[i][0]) * e, nor[i][1] + (nor[i + 1][1] - nor[i][1]) * e], c = [p[0] + (q[0] - p[0]) * e, p[1] + (q[1] - p[1]) * e]; return [[c[0], c[1], 0.008], [c[0] + m[0] * h, c[1] + m[1] * h, 0.008]]; }, [p0, p1] = at(d), [q0, q1] = at(d + r), s0 = s; Q.push([p0, q0, q1, p1, [0, 0, 1], [U(s0, 0), U(s0 + r, 0), U(s0 + r, 1), U(s0, 1)]]); d += r; s += r; if (a - s < 1e-6) s = 0; } }
  B.add(M.side, quads(Q));
}
// every tiled field of one wall; x along the wall from the minaret (sides.js)
export function sideTiles(B, M, west) {
  const S = SIDE, u = (z) => 11.5 - z, t = S.tile0, P = west ? w : E, px = u(P.z), I = S.iwan, H = TOP - t;   // nine medallions 0.918 m apart in a pier strip, the lowest and the highest on white (west-face-flat-rep05)
  for (const z of S.strips) { const x = u(z), a = x - 0.47, U = 1.836, y = (i) => t + 0.735 - 0.75 * U + i * U; for (let i = 0; i < 6; i++) { const y0 = Math.max(t + 0.345, y(i)), y1 = Math.min(y(i) + U, TOP - 0.345); if (y1 > y0) lay(B, M, 'strip', box4(a, y0, a + 0.94, y1), [a, y(i)], [0.94, U]); } for (const q of [t, TOP - 0.345]) lay(B, M, 'foot', box4(a, q, a + 0.94, q + 0.345), [a, q]); for (const q of [t, TOP - 0.108]) B.add(M.side, face(box4(a, q, a + 0.94, q + 0.108), [], { u0: a - REG.cap[0], su: A, v0: q - REG.cap[1], sv: A }).translate(0, 0, 0.009)); }
  for (const [x, wd] of [[u(S.slim[west ? 1 : 0]), 0.4], [u(S.slim[2]), 0.4]]) { const a = x - wd / 2, st = H / 6; for (let i = 0; i < 6; i++) lay(B, M, 'slim', box4(a, t + i * st, a + wd, t + (i + 1) * st), [a, t + i * st], [wd, st]); }
  for (const [y0, sp, ap, yt] of [[6.24, 8.7, 10.1, TOP], [1.62, 4.0, 5.36, 5.55]]) {
    const o = arch({ x: px, w: P.w - 0.1, y0, spring: sp, apex: ap }); lay(B, M, west ? 'bunchW' : 'bunchE', o, [px - P.w / 2 + 0.05, y0], [P.w - 0.1, ap - y0]); corners(B, M, west ? 'cornW' : 'cornE', px - P.w / 2, px + P.w / 2, sp - 0.05, yt, o, 'blue', 0.075, 0.075); }
  for (const z of S.bays) { const x = u(z), a = x - 1.7, b = x + 1.7; for (const [o, yt] of [[S.up, TOP], [S.low, 5.55]]) corners(B, M, 'cornB', a, b, o.spring - 0.02, yt, arch({ x, w: S.bw, ...o }), 'gold', 0.09, 0.1); }
  { const x = u(I.z), o = arch({ x, w: I.hw * 2, y0: 0.02, spring: I.spring, apex: I.apex }, 16); corners(B, M, 'net', x - 2.95, x + 2.95, I.spring + 0.03, TOP, o, 'turq', 0.17, 0.12); }
  for (const [c, wd] of [[px, P.w], ...S.bays.map((z) => [u(z), 3.4])]) { const e = 0.6, a = c - wd / 2, b = c + wd / 2, [rx, , rw] = REG.small, y = 5.62, put = (x0, x1, at) => lay(B, M, 'small', box4(x0, y, x1, y + 0.52), [at, y]); put(a, a + e, a); put(b - e, b, b - rw); let x = a + e; while (x < b - e - 1e-6) { const q = Math.min(rw - 2 * e, b - e - x); put(x, x + q, x - e); x += q; } void rx; }
  if (west) { const c = u(S.bays[1]), y = 5.88; lay(B, M, 'cart', [[-0.64, 0], [-0.6, 0.06], [-0.55, 0.075], [-0.53, 0.12], [-0.48, 0.155], [0.48, 0.155], [0.53, 0.12], [0.55, 0.075], [0.6, 0.06], [0.64, 0], [0.6, -0.06], [0.55, -0.075], [0.53, -0.12], [0.48, -0.155], [-0.48, -0.155], [-0.53, -0.12], [-0.55, -0.075], [-0.6, -0.06]].map(([a, b]) => [c + a, y + b]), [c - 0.8, y - 0.2], [1.6, 0.4], [], false, 0.012); }   // the third panel's words (44:42) wait for a surer reading
  const [b0, b1] = S.band, x0 = west ? u(10.72) : 0.02, x1 = 19.55; for (const y of [b0, b1 - 0.14]) for (let x = x0; x < x1 - 1e-6; x += REG.band[2]) { const q = Math.min(REG.band[2], x1 - x); lay(B, M, 'band', box4(x, y, x + q, y + 0.14), [x, y]); }
  along(B, M, 'band', [[x0 + 0.14, b0], [x0 + 0.14, b1]].map(([a, b]) => [a, b]), 0.14); lay(B, M, 'end', box4(x0 + 0.14, b0 + 0.14, 1.75, b1 - 0.14), [x0 + 0.14, b0 + 0.14], [1.75 - x0 - 0.14, b1 - b0 - 0.28]);
}
// both halves of a field over an arch, cut by it, and the guard that follows the arch
function corners(B, M, n, a, b, y0, y1, hole, kind, h, gap) {
  const c = (a + b) / 2, [, , rw, rh] = REG[n], tip = hole.reduce((p, q) => (q[1] > p[1] ? q : p)), top = hole.filter(([, y]) => y >= y0 - 1e-6).sort((p, q) => p[0] - q[0]), L = top.filter(([x]) => x < tip[0] - 1e-6), R = top.filter(([x]) => x > tip[0] + 1e-6); void gap;
  const k = (b - a) / 2 / rw, foot = (s) => (s < 0 ? L[0][0] : R[R.length - 1][0]); lay(B, M, n, [[a, y1], [a, y0], [foot(-1), y0], ...L, tip, [c, y1]], [a, y1 - rh], [rw * k, rh]); lay(B, M, n, [[b, y1], [c, y1], tip, ...R, [foot(1), y0], [b, y0]], [c, y1 - rh], [rw * k, rh], [], true); along(B, M, kind, [[foot(-1), y0], ...L, tip, ...R, [foot(1), y0]].filter((p, i, Q) => !i || Math.hypot(p[0] - Q[i - 1][0], p[1] - Q[i - 1][1]) > 1e-4), h);
}
