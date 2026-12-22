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
export function shelves(B, side, levels, put, { y0 = 0.45, dy = 0.42, depth = 0.34, col = [0.6, 0.6, 0.58], from = -0.7, to = -3.9, step = 0.34 } = {}) {
  for (let l = 0; l < levels; l++) {
    const y = y0 + l * dy;
    if (side) { const x = side * (1.2 - depth / 2); box(B, 'paint', x, y - 0.025, (from + to) / 2, depth, 0.025, from - to, col); for (let z = from - step / 2; z > to; z -= step) put(x, y, z, step, side < 0 ? Math.PI / 2 : -Math.PI / 2, l); }
    else { const z = -4.2 + depth / 2; box(B, 'paint', 0, y - 0.025, z, 2.3, 0.025, depth, col); for (let x = -1.15 + step / 2; x < 1.15; x += step) put(x, y, z, step, 0, l); }
  }
}
// a full sack, its mouth rolled open on a heap of `fill`, or tied (fill null)
export function sack(B, x, y, z, s, col, fill) {
  turned(B, 'cloth', x, y, z, [[0.02, 0], [0.24, 0.01], [0.28, 0.12], [0.285, 0.3], [0.265, 0.46], [0.28, 0.5], [0.24, 0.5]].map(([a, b]) => [a * s, b * s]), col, 14);
  if (fill) turned(B, 'cloth', x, y, z, [[0.26, 0.47], [0.2, 0.55], [0.1, 0.62], [0.005, 0.65]].map(([a, b]) => [a * s, b * s]), fill, 14);
}
// a hanging piece of clothing or cloth seen from both sides: width, length, how much it widens below
export function garment(B, x, y, z, yaw, w, len, col, { flare = 1.15, sleeves = true, pat = 0 } = {}) {
  const b = B.of(pat ? 'print' : 'cloth'), c = Math.cos(yaw), s = Math.sin(yaw), o = at(z), ph = x * 7 + y * 3 + z * 5;
  b.sheet(6, 5, (u, v) => { const k = (u - 0.5) * w * (0.8 + (flare - 0.8) * v), f = 0.025 * Math.sin(u * 15 + ph) * (0.3 + v), yy = y - v * len - (v === 0 ? Math.abs(u - 0.5) * 0.16 : 0); return { p: [x + k * c + f * s, yy, z - k * s + f * c], uv: pat ? cell(pat, u, v) : [u * w, v * len], ...o }; }, { col, flip: true });
  if (sleeves) for (const e of [-1, 1]) b.sheet(2, 3, (u, v) => { const k = e * (w * 0.38 + v * 0.1 + u * 0.11), f = 0.03; return { p: [x + k * c + f * s, y - 0.06 - v * len * 0.55 - u * 0.02, z - k * s + f * c], uv: pat ? cell(pat, u * 0.2, v * 0.6) : [u * 0.1, v], ...o }; }, { col: shade(col, 0.9), flip: e > 0 });
}
// a shoe, toe towards +z turned by yaw
export function shoe(B, x, y, z, yaw, col, sole = [0.05, 0.05, 0.05]) {
  const b = B.of('paint'), o = at(z), c = Math.cos(yaw), s = Math.sin(yaw), P = (a, h, d) => [x + a * c + d * s, y + h, z - a * s + d * c];
  b.box(x, y, z, 0.085, 0.022, 0.26, { yaw, col: sole, ...o });
  // heel to toe: half width, height, how far the opening is let in
  const S = [[-0.128, 0.022, 0.05, 0], [-0.118, 0.034, 0.088, 0.4], [-0.05, 0.037, 0.078, 1], [0.01, 0.041, 0.068, 0.7], [0.05, 0.044, 0.056, 0], [0.1, 0.039, 0.042, 0], [0.126, 0.024, 0.03, 0], [0.135, 0.006, 0.02, 0]];
  b.sheet(7, 6, (u, v) => { const [d, w, h, q] = S[Math.round(u * 7)], a = v * Math.PI, top = Math.sin(a); return { p: P(-Math.cos(a) * w, 0.018 + Math.pow(top, 0.7) * h - (top > 0.8 ? q * 0.05 : 0), d), uv: [u, v], col: top > 0.8 && q > 0.5 ? shade(col, 0.4) : col, ...o }; }, { col, flip: false });
}
// an open crate or tray with a heap in it
export function tray(B, x, y, z, w, d, h, wood, fill, heap = 0.08) {
  box(B, 'paint', x, y, z, w, h, d, wood); const b = B.of('cloth'), o = at(z);
  b.sheet(6, 6, (u, v) => { const a = u * 2 - 1, c = v * 2 - 1; return { p: [x + a * w * 0.46, y + h + 0.004 + heap * (1 - a * a) * (1 - c * c) + heap * 0.12 * Math.sin(u * 31 + v * 23), z - c * d * 0.46], uv: [u * w, v * d], ...o }; }, { col: fill });
}
// cartons and bales put away on the topmost board, up to the ceiling, along both walls and the back
export function attic(B, r, { y = 2.5, k = [0, 1, 3, 1, 0], side = true } = {}) {
  const put = (x, z, yaw) => { let h = 0; for (let i = 0; i < 1 + (r() < 0.45); i++) { const e = 0.17 + r() * 0.1; if (y + h + e > 2.98) break; pack(B, x, y + h, z, 0.3 + r() * 0.1, e, 0.3, pick(r, k), { yaw: yaw + (r() - 0.5) * 0.16, lamp: 1.05 }); h += e; } };
  if (side) for (const s of [-1, 1]) { box(B, 'paint', s * 1.02, y - 0.025, -2.3, 0.36, 0.025, 3.2, [0.6, 0.6, 0.58]); for (let z = -0.95; z > -3.8; z -= 0.42) if (r() < 0.86) put(s * 1.0, z, s < 0 ? Math.PI / 2 : -Math.PI / 2); }
  box(B, 'paint', 0, y - 0.025, -4.0, 2.3, 0.025, 0.36, [0.6, 0.6, 0.58]); for (let x = -0.7; x < 0.8; x += 0.42) if (r() < 0.9) put(x, -3.98, 0);
}
// what one trade's `stock` looks like alone, for the part viewer
export const viewer = (stock) => (ctx) => { const B = new Bufs(); stock(B, rng(4)); return B.meshes(mats(ctx), new Group()); };
