// Shapes the goods share. A shop's stock is drawn in the shop's own frame: x to the right as seen from the lane, y up,
// z towards the lane, 0 on the wall line; the room is x -1.25..1.25, z -0.35..-4.2, its floor at y FLOOR.
import { Group } from 'three';
import { Bufs, hex } from '../geo.js';
import { mats } from '../mats.js';
import { cell } from '../fabrics.js';
import { pack } from '../packs.js';
import { rng } from '../../../tex.js';

export const FLOOR = 0.16;
export const at = (z) => (z > -0.25 ? { sky: 0.5, lamp: 0.62 } : { sky: 0.24, lamp: 1.15 });   // light before the shop, light in it
// the soft dark where a thing of radius r stands on the ground
export function ground(B, x, z, r, y = 0.012) { B.of('shade').quad([x - r, y, z + r], [x + r, y, z + r], [x + r, y, z - r], [x - r, y, z - r], { uv: [[0, 0], [1, 0], [1, 1], [0, 1]] }); }
export const cols = (...a) => a.map(hex);
export const pick = (r, a) => a[Math.floor(r() * a.length)];
export const shade = (c, k) => c.map((v) => v * k);

export function box(B, m, x, y, z, w, h, d, col, yaw = 0) { if (y === 0 && z > -0.25) ground(B, x, z, Math.max(w, d) * 0.85); B.of(m).box(x, y, z, w, h, d, { yaw, col, ...at(z) }); }
export function turned(B, m, x, y, z, prof, col, n = 16) { B.of(m).lathe(x, y, z, prof, n, { col, ...at(z) }); }
// shelves along the left (-1), right (1) or back (0) wall; put(x, y, z, room, yaw) fills one compartment
// nobody sets goods out with a ruler: three numbers for each place on a shelf, always the same
const loose = (l, i, s) => [1, 2, 3].map((k) => { const v = Math.sin(l * 12.9 + i * 78.2 + (s + 2) * 37.7 + k * 4.1) * 43758.5453; return v - Math.floor(v); });
// each kind of shop has its boards at heights of its own, left and right never quite level
let LOOK = 0; export const look = (v) => { LOOK = v; };
export function shelves(B, side, levels, put, { y0 = 0.45, dy = 0.42, depth = 0.34, col = [0.6, 0.6, 0.58], from = -0.7, to = -3.9, step = 0.34 } = {}) {
  for (let l = 0; l < levels; l++) {
    const y = y0 + l * dy + (l ? (loose(l, LOOK * 5 + 1, side * 3)[0] - 0.5) * 0.11 : 0), dim = [[0.5, 0.5], [0.5, 0.5], [1, 0.5], [1, 0.5]], F = side * 1.19;
    if (side) { const v = [[F, y - 0.026, from], [F, y - 0.026, to], [F, y - 0.026 - dy * 0.6, to], [F, y - 0.026 - dy * 0.6, from]]; B.of('shade').quad(...(side < 0 ? v : [v[1], v[0], v[3], v[2]]), { uv: dim }); } else B.of('shade').quad([1.15, y - 0.026, -4.19], [-1.15, y - 0.026, -4.19], [-1.15, y - 0.026 - dy * 0.6, -4.19], [1.15, y - 0.026 - dy * 0.6, -4.19], { uv: dim });   // the dark under each board
    if (side) { const x = side * (1.2 - depth / 2); box(B, 'paint', x, y - 0.025, (from + to) / 2, depth, 0.025, from - to, col); for (let z = from - step / 2, i = 0; z > to; z -= step, i++) { const [a, b, c] = loose(l, i + LOOK * 31, side); if (a > 0.035) put(x - side * b * 0.03, y, z + (c - 0.5) * step * 0.22, step, (side < 0 ? Math.PI / 2 : -Math.PI / 2) + (a - 0.5) * 0.22, l); } }
    else { const z = -4.2 + depth / 2; box(B, 'paint', 0, y - 0.025, z, 2.3, 0.025, depth, col); for (let x = -1.15 + step / 2, i = 0; x < 1.15; x += step, i++) { const [a, b, c] = loose(l, i + LOOK * 31, 0); if (a > 0.035) put(x + (c - 0.5) * step * 0.18, y, z + b * 0.03, step, (a - 0.5) * 0.2, l); } }
  }
}
// a round heap of grains filling a drum, a sack or a pan
export function heap(B, x, y, z, R, h, fill, n = 16) {
  B.of('grain').sheet(n, 4, (u, v) => { const a = u * 6.2832, q = R * (1 - v * 0.985), px = Math.cos(a) * q, pz = Math.sin(a) * q; return { p: [x + px, y + h * (1 - (q / R) ** 1.7) + 0.004 * Math.sin(px * 60 + pz * 47), z + pz], uv: [px, pz], ...at(z) }; }, { col: fill, flip: true });
}
// a full sack, its mouth rolled open on a heap of `fill`, or tied (fill null)
export function sack(B, x, y, z, s, col, fill) {
  turned(B, 'cloth', x, y, z, [[0.02, 0], [0.24, 0.01], [0.28, 0.12], [0.285, 0.3], [0.265, 0.46], [0.28, 0.5], [0.24, 0.5]].map(([a, b]) => [a * s, b * s]), col, 14);
  if (fill) heap(B, x, y + 0.47 * s, z, 0.26 * s, 0.18 * s, fill);
}
// a hanging piece of clothing or cloth seen from both sides: width, length, how much it widens below; full before the shop, plainer behind
export function garment(B, x, y, z, yaw, w, len, col, { flare = 1.15, sleeves = true, pat = 0, light, near = z > -0.5 } = {}) {
  const b = B.of(pat ? 'print' : 'cloth'), c = Math.cos(yaw), s = Math.sin(yaw), o = light || at(z), ph = x * 7 + y * 3 + z * 5, P = (k, h, f) => [x + k * c + f * s, y + h, z - k * s + f * c];
  if (!sleeves) { b.sheet(near ? 12 : 6, near ? 6 : 3, (u, v) => { const f = 0.028 * Math.sin(u * 15 + ph) * (0.35 + v) + 0.012 * Math.sin(u * 34 + ph * 2 + v * 2); return { p: P((u - 0.5) * w * (0.86 + (flare - 0.86) * v), -v * len - 0.007 * Math.abs(Math.sin(u * 12.6 + ph)) * (1 - v), f), uv: pat ? cell(pat, u, v) : [u * w, v * len], ...o }; }, { col, flip: true }); return; }
  // body: sloping shoulders, a neck cut out, drawn in at the waist, folds that deepen downwards, dark in their hollows
  const half = (v) => w * 0.5 * (v < 0.06 ? 0.8 + v * 1.2 : v < 0.45 ? 0.87 - 0.13 * (v - 0.06) / 0.39 : 0.74 + (flare * 0.92 - 0.74) * ((v - 0.45) / 0.55) ** 0.9);
  const K = near ? 11 + (ph % 1) * 3 : 5, dark = (k) => shade(col, k), wave = (a, v) => Math.sin(a * K + ph + v * 1.3) * 0.75 + 0.25 * Math.sin(a * K * 0.43 + ph * 2.1 - v * 2.6);
  b.sheet(near ? 24 : 8, near ? 10 : 5, (u, v) => { const a = u * 2 - 1, m = Math.max(0, 1 - Math.abs(a) / 0.3), top = (1 - v) ** 6, e = 1 - a ** 8, g = wave(a, v), f = (0.006 + 0.034 * v ** 0.8) * g * e + 0.055 * Math.sqrt(1 - Math.min(1, a * a)) * Math.sin(Math.min(1, v * 2.4) * 1.57);
    return { p: P(a * half(v), -v * len - top * (0.075 * Math.abs(a) ** 1.4 + 0.085 * Math.sqrt(m)) - 0.012 * v * g, f), uv: pat ? cell(pat, u, v) : [u * w, v * len], ...o, col: dark(1.08 - (0.16 + 0.42 * v ** 0.6) * (0.5 - 0.5 * g) - 0.26 * a ** 6) }; }, { col, flip: true });
  // sleeves: each runs on from the armhole, falls beside the body and narrows to the cuff
  const L = Math.min(0.56, len * 0.62), v1 = Math.min(0.3, 0.25 / len), A = [half(0), -0.075], C = [half(v1) * 0.96, -v1 * len], out = 0.05 + (Math.abs(ph * 3.7) % 1) * 0.05, cx = half(0.05) + out, ex = (Math.abs(ph * 1.9) % 1) * 0.03;
  for (const e of [-1, 1]) b.sheet(near ? 5 : 2, near ? 6 : 3, (u, v) => { const t = v ** 0.85, q = (u - 0.5) * 0.105, X = (A[0] + (C[0] - A[0]) * u) * (1 - t) + (cx - q) * t + 0.03 * Math.sin(v * 3.14) * (1 - u), Y = (A[1] + (C[1] - A[1]) * u) * (1 - t) - (0.06 + L + ex * e + q * 0.25) * t;
    return { p: P(e * X, Y, 0.004 + 0.034 * Math.sin(u * 3.14) * Math.min(1, 0.3 + v * 3) + 0.006 * Math.sin(v * 11 + ph)), uv: pat ? cell(pat, u * 0.3, v * 0.6) : [u * 0.12, v * L], ...o, col: dark(1.0 - 0.42 * u ** 2 - 0.1 * (0.5 + 0.5 * Math.sin(v * 11 + ph))) }; }, { col, flip: e > 0 });
  if (near) { b.sheet(6, 1, (u, v) => { const a = (u * 2 - 1); return { p: P(a * w * 0.115, -0.012 - (1 - a * a) * (0.02 + 0.04 * v) - v * 0.03, -0.02), uv: [u, v], ...o }; }, { col: shade(col, 0.45), flip: true }); B.of('paint').bar(P(0, 0.02, 0), P(0, 0.075, 0), 0.008, { col: [0.5, 0.5, 0.5], ...o }); }   // the back of the collar, the hanger's hook
}
// a dressed dummy on its stand: neck, shoulders, waist and a skirt or tunic of length `len` falling in folds
export function dummy(B, x, y, z, yaw, col, len = 0.9) {
  const c = Math.cos(yaw), s = Math.sin(yaw), o = at(z), S = [[0, 0.075, 0.07], [0.05, 0.13, 0.09], [0.1, 0.2, 0.105], [0.18, 0.205, 0.12], [0.3, 0.185, 0.13], [0.44, 0.15, 0.105], [0.6, 0.19, 0.13]], n = 9, top = 1.42, prof = (h) => { for (let i = 1; i < S.length; i++) if (h <= S[i][0]) { const t = (h - S[i - 1][0]) / (S[i][0] - S[i - 1][0]); return [1, 2].map((k) => S[i - 1][k] + (S[i][k] - S[i - 1][k]) * t); } const e = (h - 0.6) * 0.2; return [0.19 + e, 0.13 + e]; };
  B.of('cloth').sheet(18, n, (u, v) => { const h = v * len, a = u * 6.2832, [w, d] = prof(h), f = 1 + 0.09 * Math.max(0, h - 0.45) * Math.sin(a * 7 + x * 9), A = Math.cos(a) * w * f, D = Math.sin(a) * d * f; return { p: [x + A * c + D * s, y + top - h, z - A * s + D * c], uv: [u * 1.1, h], ...o }; }, { col, flip: true });
  turned(B, 'paint', x, y + top - 0.01, z, [[0.07, 0], [0.05, 0.05], [0.052, 0.1], [0.02, 0.13], [0.002, 0.135]], [0.72, 0.62, 0.5], 10); B.of('paint').bar([x, y, z], [x, y + top - len + 0.1, z], 0.03, { col: [0.3, 0.3, 0.3], ...o }); turned(B, 'paint', x, y, z, [[0.15, 0], [0.15, 0.015], [0.02, 0.04]], [0.2, 0.2, 0.2], 12);
  const L = Math.min(0.42, len * 0.6); for (const e of [-1, 1]) B.of('cloth').sheet(6, 3, (u, v) => { const a = u * 6.2832, R = 0.055 - 0.008 * v, A = e * (0.2 + v * 0.05) + Math.cos(a) * R, D = Math.sin(a) * R; return { p: [x + A * c + D * s, y + top - 0.1 - v * L, z - A * s + D * c], uv: [u * 0.3, v * L], ...o }; }, { col: shade(col, 0.95), flip: true });
}
// a filled bag lying on its side, bulging, its ends drawn in; the print is a band of another colour, no lettering
export function bag(B, x, y, z, w, h, d, yaw, col, band) {
  const c = Math.cos(yaw), s = Math.sin(yaw), o = at(z), n = 8, ph = x * 5 + y * 11 + z * 3;
  B.of('cloth').sheet(10, n, (u, v) => { const t = u * 2 - 1, k = Math.max(0.12, (1 - Math.abs(t) ** 5) ** 0.5), a = v / n * n * 6.2832, C = Math.cos(a), S = Math.sin(a), q = (e) => Math.sign(e) * Math.abs(e) ** 0.62, X = q(C) * w / 2 * (0.8 + 0.2 * k), Y = q(S) * h / 2 * k * (1 + 0.05 * Math.sin(t * 5 + ph)), Z = t * d / 2 * (1 - 0.05 * Math.abs(S)); return { p: [x + X * c + Z * s, y + h / 2 + Y, z - X * s + Z * c], uv: [t * d, v * 1.4], ...o, col: band && Math.abs(t) < 0.42 ? band : Math.abs(t) > 0.93 ? shade(col, 0.6) : col }; }, { col, flip: true });
}
// a shoe, toe towards +z turned by yaw
// kind: 0 a slip-on, 1 a sports shoe on a thick pale sole, 2 an ankle boot, 3 a woman's shoe with a heel, 4 a laced leather shoe
export function shoe(B, x, y, z, yaw, col, sole = [0.05, 0.05, 0.05], kind = 0, m = 'paint') {
  if (kind === 1) sole = [0.72, 0.72, 0.7];
  const b = B.of(m), o = at(z), c = Math.cos(yaw), s = Math.sin(yaw), P = (a, h, d) => [x + a * c + d * s, y + h, z - a * s + d * c];
  const up = kind === 1 ? 0.018 : kind === 3 ? 0.03 : 0, hi = [1, 1.15, 1, 0.8, 1.05][kind], ww = [1, 1.08, 1, 0.8, 0.95][kind];
  if (kind === 3) { const q = P(0, 0, -0.1); b.box(q[0], q[1], q[2], 0.035, 0.05, 0.035, { yaw, col: sole, ...o }); const t = P(0, 0, 0.07); b.box(t[0], t[1], t[2], 0.065, 0.02, 0.12, { yaw, col: sole, ...o }); } else b.box(x, y, z, 0.085 * ww, 0.022 + up, 0.26, { yaw, col: sole, ...o });
  if (kind === 2) b.sheet(8, 1, (u, v) => { const a = u * 6.2832; return { p: P(Math.cos(a) * 0.036, 0.07 + v * 0.1, -0.08 + Math.sin(a) * 0.046), uv: [u, v], ...o }; }, { col, flip: true });
  if (kind === 1 || kind === 4) for (let i = 0; i < 3; i++) { const q = P(0, 0.075 + up - i * 0.009, 0.012 + i * 0.024); b.box(q[0], q[1], q[2], 0.04, 0.004, 0.007, { yaw, col: kind === 1 ? [0.75, 0.75, 0.73] : shade(col, 0.4), ...o }); }
  // heel to toe: half width, height, how far the opening is let in
  const S = [[-0.128, 0.022, 0.05, 0], [-0.118, 0.034, 0.088, 0.4], [-0.05, 0.037, 0.078, 1], [0.01, 0.041, 0.068, 0.7], [0.05, 0.044, 0.056, 0], [0.1, 0.039, 0.042, 0], [0.126, 0.024, 0.03, 0], [0.135, 0.006, 0.02, 0]];
  b.sheet(7, z > -0.9 ? 6 : 4, (u, v) => { const [d, w, h, q] = S[Math.round(u * 7)], a = v * Math.PI, top = Math.sin(a); return { p: P(-Math.cos(a) * w * ww, 0.018 + up * (kind === 3 ? Math.max(0, 0.06 - d) * 8 * 0.7 : 1) + Math.pow(top, 0.7) * h * hi - (top > 0.8 && kind !== 2 ? q * (kind === 3 ? 0.06 : 0.05) : 0), d), uv: [u, v], col: top > 0.8 && q > 0.5 ? shade(col, 0.4) : col, ...o }; }, { col, flip: false });
}
// whatever `draw` adds to material m, turned about the x axis through (y, z): a shoe hung by its heel, a pan on its rim
export function tip(B, m, y, z, ang, draw) {
  const b = B.of(m), i0 = b.p.length; draw(); const c = Math.cos(ang), s = Math.sin(ang);
  for (let i = i0; i < b.p.length; i += 3) { const Y = b.p[i + 1] - y, Z = b.p[i + 2] - z; b.p[i + 1] = y + Y * c - Z * s; b.p[i + 2] = z + Y * s + Z * c; const n = b.n[i + 1], q = b.n[i + 2]; b.n[i + 1] = n * c - q * s; b.n[i + 2] = n * s + q * c; }
}
// a palm-leaf basket heaped with `fill`
export function basket(B, x, y, z, R, h, fill, up = 0.08) { turned(B, 'mat', x, y, z, [[0.01, 0], [R * 0.78, 0], [R * 0.95, h * 0.5], [R, h * 0.94], [R * 1.05, h], [R * 0.96, h], [R * 0.93, h * 0.85]], [0.72, 0.58, 0.36], 14); heap(B, x, y + h * 0.88, z, R * 0.95, up, fill, 14); }
// an open crate or tray with a heap in it
export function tray(B, x, y, z, w, d, h, wood, fill, heap = 0.08) {
  box(B, 'paint', x, y, z, w, h, d, wood); const b = B.of('grain'), o = at(z);
  b.sheet(8, 8, (u, v) => { const a = u * 2 - 1, c = v * 2 - 1; return { p: [x + a * w * 0.46, y + h + 0.004 + heap * (1 - a * a) * (1 - c * c) + heap * 0.1 * Math.sin(u * 31 + v * 23), z - c * d * 0.46], uv: [u * w, v * d], ...o }; }, { col: fill });
}
// a compartment filled as shopkeepers fill it: packets side by side with hardly a gap, small ones in two or three layers, up to the board above
export function crammed(B, r, x, y, z, w, yaw, { room = 0.37, d = 0.2, kinds = [4, 12], face = 0.115 } = {}) {
  const c = Math.cos(yaw), s = Math.sin(yaw), k0 = kinds[0] + Math.floor(r() * kinds[1]), n = Math.max(2, Math.round(w / face)), one = r() < 0.6, h0 = 0.1 + r() * 0.17;
  for (let i = 0; i < n; i++) { const u = ((i + 0.5) / n - 0.5) * w, k = one ? k0 : kinds[0] + Math.floor(r() * kinds[1]), h = one ? h0 : 0.1 + r() * 0.17, m = Math.max(1, Math.floor((room - r() * 0.08) / h)), out = (r() - 0.5) * 0.03; for (let l = 0; l < m; l++) pack(B, x + u * c + out * s, y + l * h, z - u * s + out * c, w / n * 0.97, h * 0.985, d, k, { yaw: yaw + (r() - 0.5) * 0.05 }); }
}
// a shop scale: a steel pan on a low body, its small display on a post, no maker's name
export function scale(B, x, y, z) {
  box(B, 'paint', x, y, z, 0.3, 0.07, 0.3, [0.62, 0.63, 0.62]); box(B, 'metal', x, y + 0.085, z - 0.01, 0.31, 0.012, 0.25, [0.66, 0.66, 0.65]); box(B, 'paint', x, y + 0.02, z + 0.153, 0.2, 0.035, 0.006, [0.02, 0.05, 0.03]);
  box(B, 'paint', x + 0.1, y + 0.07, z - 0.14, 0.025, 0.24, 0.025, [0.5, 0.5, 0.5]); box(B, 'paint', x + 0.06, y + 0.31, z - 0.14, 0.22, 0.09, 0.05, [0.62, 0.63, 0.62]); box(B, 'paint', x + 0.06, y + 0.33, z - 0.112, 0.17, 0.045, 0.004, [0.02, 0.09, 0.03]);
}
// cartons and bales put away on the topmost board, up to the ceiling, along both walls and the back
export function attic(B, r, { y = 2.5, k = [0, 1, 3, 1, 0], side = true } = {}) {
  const put = (x, z, yaw) => { let h = 0; for (let i = 0; i < 1 + (r() < 0.45); i++) { const e = 0.17 + r() * 0.1; if (y + h + e > 2.98) break; pack(B, x, y + h, z, 0.3 + r() * 0.1, e, 0.3, pick(r, k), { yaw: yaw + (r() - 0.5) * 0.16, lamp: 1.05 }); h += e; } };
  if (side) for (const s of [-1, 1]) { box(B, 'paint', s * 1.02, y - 0.025, -2.3, 0.36, 0.025, 3.2, [0.6, 0.6, 0.58]); for (let z = -0.95; z > -3.8; z -= 0.42) if (r() < 0.86) put(s * 1.0, z, s < 0 ? Math.PI / 2 : -Math.PI / 2); }
  box(B, 'paint', 0, y - 0.025, -4.0, 2.3, 0.025, 0.36, [0.6, 0.6, 0.58]); for (let x = -0.7; x < 0.8; x += 0.42) if (r() < 0.9) put(x, -3.98, 0);
}
// what one trade's `stock` looks like alone, for the part viewer
export const viewer = (stock) => (ctx) => { const B = new Bufs(); stock(B, rng(4)); return B.meshes(mats(ctx), new Group()); };
