// The long hall west of the fire temple: eight round brick piers, 2.4 m thick (one pair thicker), stumps of every
// height with grass between them, then a double row of square brick piers running south to the front.
import { masonryPart } from './context.js';
import { wall, drum } from './wall.js';
import { uv, FLOOR } from './geo.js';

export const meta = { id: 'takht-e-soleyman/hypostyle', name: { fa: 'تالار ستون‌دار ساسانی', en: 'Sasanian hypostyle hall' }, kind: 'building', place: 'takht-e-soleyman', made: 'code',
  size: { w: 30, d: 52, h: 4 }, sources: ['places/takht-e-soleyman/NOTES.md#hypostyle-hall'], budget: { tris: 36000 } };

const Y = FLOOR - 0.1;
export function hypostyle(B) {
  const o = { y: Y, kind: 0, s: 0.5, rag: 0.2 };
  wall(B, uv(-38.2, -18), uv(-38.2, 28.5), { ...o, t: 1.6, h: (s) => 2.4 + 0.5 * Math.sin(s * 0.3), seed: 501, open: [{ at: 14, w: 1.5, spring: 1.8, rise: 0.6 }, { at: 34, w: 1.5, spring: 5, rise: 0 }] });
  wall(B, uv(-21.2, -18), uv(-21.2, 28.5), { ...o, t: 1.5, h: (s) => 2.6 + 0.6 * Math.sin(s * 0.35 + 1), seed: 502, open: [{ at: 20, w: 1.5, spring: 1.8, rise: 0.6 }] });
  wall(B, uv(-38.2, -18.4), uv(-21.2, -18.4), { ...o, t: 1.6, h: 3.4, seed: 503, rag: 0.08, open: [{ at: 8.5, w: 1.6, spring: 1.9, rise: 0.7 }] });
  wall(B, uv(-38.2, 29), uv(-21.2, 29), { ...o, t: 2, h: (s) => 2.2 + 0.7 * Math.sin(s * 0.7), seed: 504, open: [{ at: 8.5, w: 2.4, spring: 5, rise: 0 }] });
  const hs = [[2.6, 2.1], [3.1, 1.5], [1.9, 2.7], [2.4, 1.3]];
  [-12.7, -8.0, -3.3, 1.6].forEach((v, i) => [-33.2, -25.9].forEach((u, j) => drum(B, ...uv(u, v), i === 3 ? 1.55 : 1.2, hs[i][j], { y: Y, kind: 3, cap: 'mud', s: 0.32, rag: 0.05, loss: 0.045, seed: 510 + i * 2 + j })));
  for (let k = 0; k < 4; k++) for (const u of [-33.4, -26.1]) wall(B, uv(u, 6.6 + k * 5.6), uv(u, 8.8 + k * 5.6), { y: Y, t: 1.7, h: 0.9 + ((k * 7 + (u < -30 ? 3 : 0)) % 5) * 0.22, kind: 3, rag: 0.05, loss: 0.04, end: 0.04, cap: 'mud', s: 0.4, seed: 530 + k + (u < -30 ? 9 : 0) });
}
export function build(ctx) { return masonryPart(ctx, 'hypostyle', hypostyle); }
