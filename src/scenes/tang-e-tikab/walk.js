// The stepped stone walk from the plaza down through the grove: long slabs with a step between, a channel 1.2 m wide down the
// middle with a trickle after the rain (mount-tange-tikab-of-kazerun-2.jpg).
import { Group } from 'three';
import { Kit, along, lengthOf } from './kit.js';
import { stone } from './stone-material.js';
import { water } from './water-material.js';
import { WALK, WALK_W } from './site.js';

export const meta = {
  id: 'tang-e-tikab/walk', name: { fa: 'راه پلکانی با جوی میانی', en: 'Stepped walk with its channel' }, kind: 'building-part', place: 'tang-e-tikab', made: 'code',
  size: { w: 141.8, d: 112.3, h: 16.9 }, sources: ['places/tang-e-tikab/NOTES.md#built-things'], budget: { tris: 3000 },
};
const L = lengthOf(WALK), CH = 0.6, Y0 = WALK[0][2], N = Math.round((Y0 - WALK[WALK.length - 1][2]) / 0.3), DY = (Y0 - WALK[WALK.length - 1][2]) / N;
// the slabs: each a riser of 30 cm lower than the last, so long where the way is gentle and short where it is steep
const cut = [0]; { let i = 1; for (let s = 0; s < L && i < N; s += 0.02) if (Y0 - along(WALK, s)[2] >= i * DY) { cut.push(s); i++; } cut.push(L); }
const H = Array.from({ length: N }, (_, i) => Y0 - (i + 0.5) * DY);
// a crosswise frame that turns smoothly at the bends
function frame(s) { const a = along(WALK, Math.max(0, s - 1.4)), b = along(WALK, Math.min(L, s + 1.4)), q = along(WALK, s); const x = b[0] - a[0], z = b[1] - a[1], l = Math.hypot(x, z); return [q[0], q[1], x / l, z / l]; }
const P = (s, d) => { const f = frame(s); return [f[0] - f[3] * d, f[1] + f[2] * d]; };
const tilt = 0.05;
export function walkY(x, z, on) { // height of the walk at a place, or null beside it; on: onLine() of field.js
  if (Math.abs(on.d) > WALK_W / 2) return null; const k = Math.min(N - 1, Math.max(0, Math.floor((Y0 - on.y) / DY))); return H[k] - (Math.abs(on.d) < CH ? 0.28 : 0);
}
export function build(ctx) {
  const g = new Group(), k = new Kit(), w = new Kit(), up = [0, 1, 0]; k.color('#f3ead8');
  for (let i = 0; i < N; i++) {
    const a = cut[i], b = cut[i + 1], y = H[i], yn = i ? H[i - 1] : y + 0.3, yl = i < N - 1 ? H[i + 1] : y - 0.4;
    for (const [d0, d1, h] of [[-WALK_W / 2 - 0.1, -CH, y], [CH, WALK_W / 2 + 0.1, y], [-CH, CH, y - 0.28]]) {
      const M = 3; for (let m = 0; m < M; m++) { const s0 = a + (b - a) * m / M, s1 = a + (b - a) * (m + 1) / M, A = P(s0, d0), B = P(s0, d1), C = P(s1, d1), D = P(s1, d0), q = [A, B, C, D].map((p) => [p[0], h, p[1]]); k.of(5); k.tri(q[0], q[1], q[2], up, [s0, d0], [s0, d1], [s1, d1]); k.tri(q[0], q[2], q[3], up, [s0, d0], [s1, d1], [s1, d0]);
        if (d0 !== -CH) { const e = d0 < 0 ? [B, C] : [A, D]; k.of(0); k.quad([e[0][0], h - 0.4, e[0][1]], [e[1][0], h - 0.4, e[1][1]], [e[1][0], h, e[1][1]], [e[0][0], h, e[0][1]], [s0, 0], [s1, 0.4]); k.quad([e[1][0], h - 0.4, e[1][1]], [e[0][0], h - 0.4, e[0][1]], [e[0][0], h, e[0][1]], [e[1][0], h, e[1][1]], [s0, 0], [s1, 0.4]); } }
      // the riser at its lower end, of dressed blocks
      const A = P(b, d0), B = P(b, d1); k.of(0); k.quad([A[0], h - 1, A[1]], [B[0], h - 1, B[1]], [B[0], h, B[1]], [A[0], h, A[1]], [d0, -1], [d1, 0]); k.quad([B[0], h - 1, B[1]], [A[0], h - 1, A[1]], [A[0], h, A[1]], [B[0], h, B[1]], [d0, -1], [d1, 0]);
    }
    { const M = 3; for (let m = 0; m < M; m++) { const s0 = a + (b - a) * m / M, s1 = a + (b - a) * (m + 1) / M, q = [P(s0, -0.24), P(s0, 0.2), P(s1, 0.2), P(s1, -0.24)].map((p) => [p[0], y - 0.262, p[1]]); w.tri(q[0], q[1], q[2], up, [0, -s0], [0.44, -s0], [0.44, -s1]); w.tri(q[0], q[2], q[3], up, [0, -s0], [0.44, -s1], [0, -s1]); } }
  }
  g.add(k.mesh(stone(ctx), 'walk'), w.mesh(water(ctx, 'run'))); g.children[1].castShadow = false; return g;
}
