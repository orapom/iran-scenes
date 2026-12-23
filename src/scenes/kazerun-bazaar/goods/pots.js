// The coppersmiths' trade today: spun aluminium cauldrons in stacks, round trays, black iron gas burners, blue stove frames,
// cardboard boxes, kitchen ware on shelves (koj-3, ava-6). In the 1920s the same in tinned copper.
import { pack } from '../packs.js';
import { ground, viewer, box, turned, shelves, at, pick, cols, FLOOR, shade, attic } from './kit.js';
export const meta = {
  id: 'kazerun-bazaar/pots', name: { fa: 'دیگ و سینی و اجاق', en: 'Cauldrons, trays and burners' }, kind: 'prop', place: 'kazerun-bazaar', made: 'code',
  size: { w: 2.6, d: 5, h: 2.6 }, sources: ['places/kazerun-bazaar/NOTES.md#trades'], budget: { tris: 16000 },
};
const ALU = [0.56, 0.565, 0.57], COPPER = [0.34, 0.17, 0.105], TIN = [0.42, 0.41, 0.385], IRON = [0.022, 0.022, 0.024], BOX = cols('#b98d5c', '#c9a071', '#5f9a3c', '#d8d2c4');

export function pot(B, x, y, z, r, h, c = ALU, lid = true) {   // a belly, a wide rim, a flat domed lid
  if (y === 0 && z > -0.25) ground(B, x, z, r * 1.5);
  turned(B, 'metal', x, y, z, [[0.02, 0], [r * 0.94, 0.0], [r, h * 0.08], [r * 0.99, h * 0.35], [r * 0.9, h * 0.72], [r * 0.84, h * 0.9], [r * 1.04, h * 0.985], [r * 1.05, h], ...(lid ? [[r * 1.0, h * 1.02], [r * 0.6, h * 1.02 + r * 0.05], [0.004, h * 1.02 + r * 0.06]] : [[r * 0.84, h * 0.97], [r * 0.9, h * 0.4], [0.004, h * 0.06]])], c, r > 0.3 ? 30 : r > 0.18 ? 18 : 10);
}
export function stack(B, x, z, r0, n, r, y = 0, c = ALU) { let k = r0; for (let i = 0; i < n; i++) { const h = k * (0.75 + r() * 0.25); pot(B, x + (r() - 0.5) * 0.02, y, z, k, h, c); y += h * 1.02 + k * 0.05; k *= 0.74 + r() * 0.1; } }
export function burner(B, x, z, yaw = 0, s = 1, y0 = 0, c = IRON) {   // a square frame on legs with a ringed burner
  if (y0 === 0 && z > -0.25) ground(B, x, z, 0.5 * s); const co = Math.cos(yaw), si = Math.sin(yaw), b = B.of('paint'), o = { col: c, ...at(z) }, h = 0.32 * s, w = 0.52 * s, P = (a, y, d) => [x + a * co + d * si, y0 + y, z - a * si + d * co];
  for (const [a, d] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) b.bar(P(a * w / 2, 0, d * w / 2), P(a * w / 2, h, d * w / 2), 0.045 * s, o);
  for (const y of [h - 0.05 * s, h * 0.6]) for (const [a, d, e, f] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) b.bar(P(a * w / 2, y, d * w / 2), P(e * w / 2, y, f * w / 2), 0.05 * s, o);
  for (const [a, d, e] of [[0, 1, 0], [0, -1, 0], [1, 0, 1], [-1, 0, 1]]) { const q = P(a * w / 2, h * 0.62, d * w / 2); b.box(q[0], q[1], q[2], w, h * 0.34, 0.012, { yaw: yaw + e * Math.PI / 2, ...o, col: shade(c, 1.3) }); }   // the skirt
  for (const r of [0.2, 0.15, 0.08]) turned(B, 'paint', x, y0 + h - 0.09 * s, z, [[r * s * 0.8, 0], [r * s, 0], [r * s, 0.05], [r * s * 0.8, 0.05], [r * s * 0.8, 0]], shade(c, 1.5), 18);
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; b.bar(P(Math.cos(a) * 0.1 * s, h, Math.sin(a) * 0.1 * s), P(Math.cos(a) * 0.25 * s, h + 0.012, Math.sin(a) * 0.25 * s), 0.028 * s, o); }
}
// pots put one on another, each smaller; black, cream and red ones stand among the aluminium (com-kazerunhistoricalbazaar)
const WARE = [[0.03, 0.03, 0.033], [0.03, 0.03, 0.033], [0.3, 0.035, 0.03], [0.6, 0.56, 0.48], [0.05, 0.1, 0.2]];
function nest(B, r, x, y, z, k, c) { for (let i = 0; i < 3; i++) { const h = k * (0.75 - i * 0.08); pot(B, x + (r() - 0.5) * 0.02, y, z, k, h, c); y += h * 1.04; k *= 0.82; } }
export function dish(B, x, y, z, r, tilt, yaw, c = ALU) {   // a tray leaning on something: faces the lane, leaning back by tilt
  const b = B.of('metal'), ct = Math.cos(tilt), st = Math.sin(tilt), cy = Math.cos(yaw), sy = Math.sin(yaw), o = at(z);
  b.sheet(r > 0.3 ? 32 : 14, 4, (u, v) => { const a = -u * Math.PI * 2, k = [0.002, 0.45, 0.9, 1, 1.05][Math.round(v * 4)] * r, d = [0, 0, 0.005, 0.03, 0.03][Math.round(v * 4)], X = Math.cos(a) * k, Y = Math.sin(a) * k, yy = Y * ct + d * st, zz = d * ct - Y * st; return { p: [x + X * cy + zz * sy, y + yy, z - X * sy + zz * cy], uv: [u, v], ...o }; }, { col: c });
}
export function stock(B, r, old = false) {
  const c = old ? COPPER : ALU, c2 = old ? TIN : ALU;
  stack(B, -0.95, 0.42, 0.3, 4, r, 0, c); stack(B, -0.45, 0.62, 0.21, 3, r, 0, c2); stack(B, 0.98, 0.5, 0.26, 3, r, 0, c);
  if (!old) { burner(B, 0.35, 0.75, 0.2, 0.9); burner(B, 0.92, 1.05, -0.15, 1.05); pack(B, 0.35, 0, 0.3, 0.4, 0.3, 0.32, 0, { yaw: 0.2, sky: 0.5, lamp: 0.62 }); pack(B, 0.33, 0.3, 0.3, 0.36, 0.24, 0.3, 2, { yaw: -0.1, sky: 0.5, lamp: 0.62 }); }
  dish(B, 1.0, 0.36, 0.14, 0.34, 0.3, 0, c2);
  for (const s of [-1, 1]) shelves(B, s, 5, (x, y, z, w, yaw, l) => { if (r() < 0.04) return; const k = 0.1 + r() * 0.05; r() < 0.2 && !old ? pack(B, x, y, z, 0.26, 0.22, 0.26, Math.floor(r() * 4), { yaw }) : r() < 0.3 ? nest(B, r, x, y, z, k * 0.95, old ? c2 : pick(r, WARE)) : pot(B, x, y, z, k * (0.75 + r() * 0.4), k * (0.8 + r() * 1.1), !old && r() < 0.22 ? pick(r, WARE) : l % 2 ? c2 : c); }, { step: 0.27, dy: 0.42, col: old ? [0.3, 0.2, 0.13] : undefined });
  shelves(B, 0, 4, (x, y, z) => { if (r() < 0.6) dish(B, x, y + 0.17, z - 0.1, 0.16, 0.15, 0, c2); else pot(B, x, y, z, 0.13, 0.2, c); }, { dy: 0.5, step: 0.38, col: old ? [0.3, 0.2, 0.13] : undefined });
  if (!old) attic(B, r, { y: 2.56 }); { let q = FLOOR; for (let i = 0; i < 5; i++) { pot(B, -0.3, q, -2.2, 0.34 - i * 0.035, 0.3 - i * 0.03, c); q += 0.32 - i * 0.03; } q = FLOOR; for (let i = 0; i < 4; i++) { pot(B, 0.42, q, -2.7, 0.3 - i * 0.03, 0.27, c2); q += 0.29; } }
  for (let i = 0; i < 9; i++) { const x = -1.08 + i * 0.27; pot(B, x, 2.06 + (i % 2) * 0.1, -0.08, 0.075 + r() * 0.03, 0.11, i % 2 ? c : c2); B.of('paint').bar([x, 2.6, -0.08], [x, 2.2, -0.08], 0.006, { col: [0.1, 0.1, 0.1], ...at(-0.1) }); }   // kettles and pans strung over the door
  for (let i = 0; i < 5; i++) dish(B, -0.8 + i * 0.4, 2.32 + r() * 0.05, -0.3, 0.13, 0.1, 0, i % 2 ? c : c2);
}
export const build = viewer(stock); void FLOOR;
