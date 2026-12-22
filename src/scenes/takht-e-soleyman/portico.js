// The Ilkhanid portico round the lake: a colonnade 122 m by 120 m whose rubble piers survive as blocks. On the west
// side they were built up again to 1.6-2.2 m, flat-topped, in a long broken row with a second row behind; on the north
// they stand along the front of the Sasanian halls; on the south and east only their footings show in the ground, with
// the two masses of the south iwan. Behind the west row, the low rooms of the palace.
import { rng } from '../../tex.js';
import { masonryPart } from './context.js';
import { wall, heap } from './wall.js';
import { uv, lakeD } from './geo.js';

export const meta = { id: 'takht-e-soleyman/portico', name: { fa: 'رواق ایلخانی گرد دریاچه', en: 'Ilkhanid portico round the lake' }, kind: 'building', place: 'takht-e-soleyman', made: 'code',
  size: { w: 161, d: 173, h: 3 }, sources: ['places/takht-e-soleyman/NOTES.md#portico'], budget: { tris: 60000 } };

export function portico(B) {
  const R = rng(77); let n = 200;
  // the west rows: the lakeward one leans out a little toward the south, as on the plan
  for (const [off, hk, miss] of [[0, 1, 0.06], [5.4, 0.85, 0.3]]) for (let v = 64.5; v < 181;) {
    const L = 2.4 + R() * 1.7, u = -50.3 - (v - 64) * 0.045 - off, g = 0.45 + R() * 1.3 + (R() < 0.12 ? 2.5 : 0);
    if (R() > miss) { const [x, z] = uv(u, v + L / 2); if (lakeD(x, z) > 2.6) {
      const old = R() < 0.16, h = (old ? 2.0 + R() * 1.0 : 1.35 + R() * 0.5) * hk;
      wall(B, uv(u + (R() - 0.5) * 0.12, v), uv(u, v + L), { t: 1.35 + R() * 0.3, h: old ? (s) => h * (0.6 + 0.4 * Math.sin(1 + s * 1.3)) : h, s: 0.4, rag: old ? 0.45 : 0.06, loss: old ? 0.16 : 0.04, end: old ? 0.4 : 0.05, sag: 0.04, seed: n++ });
      if (old || R() < 0.12) heap(B, x + R() * 2, z + R(), 1.6 + R(), 1.1, 0.5 + R() * 0.4, R() * 3, n);
    } }
    v += L + g;
  }
  // the palace's rooms behind them: low walls round courts, one round room
  const room = (u0, u1, v0, v1, h, door) => { const S = [[u0, v0, u1, v0], [u1, v0, u1, v1], [u1, v1, u0, v1], [u0, v1, u0, v0]];
    S.forEach(([a, b, c, d], i) => { const L = Math.hypot(c - a, d - b); wall(B, uv(a, b), uv(c, d), { t: 1.1, h: (s) => h * (0.75 + 0.3 * Math.sin(s * 0.8 + i + u0)), rag: 0.2, end: 0, seed: n++, open: i === door ? [{ at: L / 2, w: 1.6, spring: 3, rise: 0 }] : [] }); }); };
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283, b = (i + 1) / 10 * 6.283; if (i === 0) continue; wall(B, uv(-66 + 4.6 * Math.cos(a), 78 + 4.6 * Math.sin(a)), uv(-66 + 4.6 * Math.cos(b), 78 + 4.6 * Math.sin(b)), { t: 1.1, h: 1.1 + 0.4 * R(), rag: 0.2, end: 0, seed: n++ }); }
  room(-71, -61, 86, 98, 1.5, 1); room(-70, -62, 99.5, 108, 1.2, 1); room(-72, -62, 112, 124, 1.0, 1);
  // the north row, before the Sasanian front
  for (const [u0, u1] of [[-44.6, -14], [16, 46]]) for (let u = u0; u < u1; u += 5.7) if (R() > 0.12) wall(B, uv(u, 33.9), uv(u + 1.9, 33.9), { t: 1.5, h: 0.9 + R() * 1.5, s: 0.4, rag: 0.12, end: 0.08, seed: n++ });
  // the south and east rows: footings, flush with the trodden ground
  for (let u = -56; u < -8; u += 7) wall(B, uv(u, 184), uv(u + 1.7, 184), { t: 1.6, h: 0.3 + R() * 0.35, rag: 0.12, seed: n++ });
  for (let u = 14; u < 66; u += 7) wall(B, uv(u, 184.5), uv(u + 1.7, 184.5), { t: 1.6, h: 0.25 + R() * 0.3, rag: 0.12, seed: n++ });
  for (let v = 60; v < 182; v += 7) { const u = 62 + (v - 58) * 0.043; wall(B, uv(u, v), uv(u, v + 1.7), { t: 1.6, h: 0.25 + R() * 0.3, rag: 0.12, seed: n++ }); }
  // the south iwan's two masses
  wall(B, uv(-5.5, 183), uv(-5.5, 194), { t: 3.2, h: (s) => 1.5 + 0.8 * Math.sin(s * 0.7), rag: 0.4, seed: n++ });
  wall(B, uv(11.5, 183), uv(11.5, 194), { t: 3.2, h: (s) => 1.3 + 0.7 * Math.sin(s * 0.6 + 1), rag: 0.4, seed: n++ });
}
export function build(ctx) { return masonryPart(ctx, 'portico', portico); }
