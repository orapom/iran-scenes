// The oval ring wall (Sasanian, about 1120 m round) with its 38 round towers: rubble and dressed blocks, from inside a
// low broken parapet, outside a cliff of masonry over the slope. The south-east gate (the visitors' way in, the lake's
// outflow beside it) and the north gate are arches of big dressed blocks between two heavy towers.
import { masonryPart } from './context.js';
import { wall, drum } from './wall.js';
import { TOWERS, RING, ringPoint, groundY } from './geo.js';
import { simplex2 } from './noise.js';

export const meta = { id: 'takht-e-soleyman/ring-wall', name: { fa: 'باروی بیضی و ۳۸ برج', en: 'Ring wall and its 38 towers' }, kind: 'building', place: 'takht-e-soleyman', made: 'code',
  size: { w: 332, d: 417, h: 21 }, sources: ['places/takht-e-soleyman/NOTES.md#the-plan'], budget: { tris: 90000 } };

const n1 = simplex2(811), ang = ([x, z]) => Math.atan2(z - RING.cz, x - RING.cx);
export const GATES = [[37, 0], [20, 21]];     // tower indices each gate stands between
export function ringWall(B) {
  const yIn = (t) => groundY(...ringPoint(t, 0.955)), hAt = (t) => Math.max(0.25, 1.7 + 1.5 * n1(Math.cos(t) * 2.4, Math.sin(t) * 2.4) + 0.7 * n1(Math.cos(t) * 9, Math.sin(t) * 9));
  for (let i = 0; i < 38; i++) {
    const a = ang(TOWERS[i]); let b = ang(TOWERS[(i + 1) % 38]); while (b < a) b += Math.PI * 2;
    const gate = GATES.some(([p]) => p === i), y = yIn((a + b) / 2);
    if (gate) {     // the arch of dressed blocks, a row of false niches over it, its towers
      const A = ringPoint(a + (b - a) * 0.12), C = ringPoint(b - (b - a) * 0.12), L = Math.hypot(C[0] - A[0], C[1] - A[1]);
      wall(B, A, C, { y: y - 0.2, t: 3.4, h: (s) => 6.6 + (Math.abs(s - L * 0.55) < 1.1 ? 0.7 : 0), kind: 4, s: 0.5, rag: 0.08, loss: 0.05, end: 0, sink: 7, seed: 820 + i,
        open: [{ at: L * 0.45, w: 2.5, spring: 1.7, rise: 1.25, round: true }], holes: [-3, -1.8, -0.6, 0.6, 1.8].flatMap((k) => [[L * 0.45 + k, 5.1, 1, 0.24], [L * 0.45 + k, 5.1, -1, 0.24]]) });
      for (const p of [TOWERS[i], TOWERS[(i + 1) % 38]]) drum(B, ...p, 5.6, 6.8, { y: y - 0.2, kind: 0, s: 0.8, rag: 0.9, loss: 0.25, sink: 8, bat: 0.03, seed: 830 + p[0] });
      continue;
    }
    const N = 4; for (let k = 0; k < N; k++) { const t0 = a + (b - a) * k / N, t1 = a + (b - a) * (k + 1) / N;
      wall(B, ringPoint(t0), ringPoint(t1 + 0.002), { y: yIn((t0 + t1) / 2), t: 3.6, h: (s) => hAt(t0 + (t1 - t0) * s / 7.4), kind: 0, s: 1.3, rag: 0.4, loss: 0.2, end: 0, sink: 8, seed: 840 + i * 4 + k }); }
    if (!GATES.some((g) => g.includes(i))) drum(B, ...TOWERS[i], 3.9, hAt(a) + 0.5, { y: yIn(a), kind: 0, s: 1.2, rag: 0.7, loss: 0.25, sink: 9, bat: 0.02, seed: 1000 + i });
  }
}
export function build(ctx) { return masonryPart(ctx, 'ring-wall', ringWall); }
