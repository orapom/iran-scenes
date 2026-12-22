// The Sasanian compound's own wall: two parallel walls 134 m by 120 m with a vaulted passage between them, half-round
// buttresses outside, a gate in the middle of the north side. Mostly waist to head high; a stretch of the passage on
// the west still has its stone vault. Inside its west half, the halls and cells west of the hypostyle hall.
import { rng } from '../../tex.js';
import { masonryPart } from './context.js';
import { wall, drum, vault } from './wall.js';
import { uv, toUV, ringE } from './geo.js';

export const meta = { id: 'takht-e-soleyman/enclosure', name: { fa: 'حصار و راهروی پیرامونی مجموعهٔ ساسانی', en: 'Compound wall and its passage' }, kind: 'building', place: 'takht-e-soleyman', made: 'code',
  size: { w: 164, d: 155, h: 6 }, sources: ['places/takht-e-soleyman/NOTES.md#the-compound'], budget: { tris: 110000 } };

export function enclosure(B) {
  const R = rng(909); let n = 700;
  const W = (u0, v0, u1, v1, t, h, o = {}) => { const L = Math.hypot(u1 - u0, v1 - v0), k = n++; wall(B, uv(u0, v0), uv(u1, v1), { t, h: (s) => h * (0.86 + 0.24 * Math.sin(s * 0.31 + k) + 0.12 * Math.sin(s * 0.9 + k * 2)), kind: 0, s: 0.6, rag: 0.25, seed: k, ...o }); return L; };
  const D = (at, w = 1.6) => [{ at, w, spring: 6, rise: 0 }];
  // west, north and east sides, each in lengths that follow the ground
  for (let v = -92; v < 26; v += 14.8) { W(-66, v, -66, v + 14.9, 1.9, v < -40 ? 1.7 : 2.3); W(-62.3, v, -62.3, v + 14.9, 1.6, v < -40 ? 1.3 : 2.1, v > -18 && v < -10 ? { open: D(6) } : {}); }
  for (const [a, b] of [[-66, -36], [-36, -4], [0.4, 34], [34, 68]]) { W(a, -92.3, b, -92.3, 1.9, 1.9); W(Math.max(a, -62), -88.6, Math.min(b, 64.6), -88.6, 1.5, 1.4); }
  for (let v = -92; v < 19; v += 15.9) { W(68.3, v, 68.3, v + 16, 1.9, 1.5); W(64.6, v, 64.6, v + 16, 1.5, 1.2, v > -50 && v < -40 ? { open: D(8) } : {}); }
  for (let v = -84; v < 24; v += 12.4) drum(B, ...uv(-67.2, v), 1.7, 1.7 + R() * 0.8, { kind: 0, seed: n++, rag: 0.3 });
  for (let v = -84; v < 18; v += 12.4) drum(B, ...uv(69.5, v), 1.7, 1.2 + R() * 0.8, { kind: 0, seed: n++, rag: 0.3 });
  for (let u = -55; u < 66; u += 12.6) if (Math.abs(u + 2) > 4) drum(B, ...uv(u, -93.5), 1.7, 1.6 + R() * 0.8, { kind: 0, seed: n++, rag: 0.3 });
  for (const [u, v] of [[-67, -93], [69, -93]]) drum(B, ...uv(u, v), 2.6, 2.6, { kind: 0, seed: n++, rag: 0.4 });
  // the stretch of passage still under its vault
  vault(B, uv(-64.15, -6), uv(-64.15, 9), { w: 1.95, spring: 2.0, rise: 1.15, th: 0.5, kind: 2, inner: 0, seed: 9 });
  // the south front, west part
  W(-62, 28.9, -38.6, 28.9, 1.9, 2.6, { rag: 0.5, s: 0.45, open: [{ at: 12, w: 1.8, spring: 2, rise: 0.8 }] });
  W(-21, 29, -9.6, 29, 1.8, 2.9, { rag: 0.6, s: 0.45 });
  // the banquet halls: a cross-shaped hall between blocks of masonry, rooms round it
  for (const i of [-1, 1]) for (const j of [-1, 1]) W(-47 + i * 5 - 2.2, -33 + j * 4.3, -47 + i * 5 + 2.2, -33 + j * 4.3, 3.4, 2.2, { cap: 'mud' });
  W(-61.6, -43.5, -28, -43.5, 1.5, 1.8, { open: D(20) }); W(-61.6, -23.5, -28, -23.5, 1.5, 1.9, { open: D(10) }); W(-55.4, -43, -55.4, -24, 1.4, 1.7, { open: D(8) });
  W(-38.4, -43, -38.4, -24, 1.4, 1.8, { open: D(9) }); W(-28, -52, -28, -20, 1.5, 2.0, { open: D(14) }); W(-38, -33, -28.4, -33, 1.2, 1.5, { open: D(5) });
  // the cells and small courts between the passage and the hypostyle hall
  for (const u of [-55.5, -50, -44]) W(u, -18, u, 28, 0.9, 1.0, { open: [...D(5), ...D(18), ...D(31)] });
  for (let v = -18; v < 28; v += 7.6) W(-61.4, v, -39, v, 0.9, 1.0, { open: [...D(8.6, 1.2), ...D(14.4, 1.2)] });
}
export function build(ctx) { return masonryPart(ctx, 'enclosure', enclosure); }
export const inside = (x, z) => { const [u, v] = toUV(x, z); return u > -66 && u < 69 && v > -92 && v < 30 && ringE(x, z) < 1; };
