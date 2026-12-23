// Water jars, two a side, standing in a rope-and-pole carrier hung over the saddle.
import { COL } from '../tack.js';
import { saddle } from './saddle.js';
export function build(G, B, lv, o = {}) {
  saddle(G, B, lv, o); const zc = (B.z0 + B.z1) / 2, y = B.y - 0.24, n = lv > 1 ? 7 : lv ? 12 : 22;
  for (const s of [-1, 1]) { const X = s * (B.side + 0.0);
    for (const e of [-0.155, 0.155]) { G.kind = 0; G.lathe(X, zc + e, y, [[0.001, 0], [0.055, 0], [0.095, 0.06], [0.132, 0.16], [0.138, 0.24], [0.11, 0.33], [0.055, 0.385], [0.042, 0.41], [0.045, 0.45], [0.06, 0.47], [0.05, 0.47], [0.036, 0.44]], COL.clay, n, { tone: (t, i) => (i > 8 ? 0.8 : 0.9 + 0.1 * Math.sin(t * 2 + i)) * (i === 4 ? 1.08 : 1) });
      if (!lv) for (const q of [-1, 1]) G.rope([[X, y + 0.44, zc + e + q * 0.045], [X, y + 0.43, zc + e + q * 0.095], [X, y + 0.33, zc + e + q * 0.11]], 0.009, COL.clay, 6); }
    G.kind = 3; if (lv < 2) { for (const w of [-0.09, 0, 0.09]) G.sheet(1, 1, (u, v) => [X + w + (u - 0.5) * 0.075, y - 0.004, zc + (v - 0.5) * 0.64], { dir: [0, 1, 0], col: COL.wood, both: true }); for (const h of [0.1, 0.27]) for (const w of [-1, 1]) G.rope([[X + w * 0.145, y + h, zc - 0.33], [X + w * 0.145, y + h, zc + 0.33]], 0.014, COL.wood, lv ? 4 : 6);
      for (const e of [-0.31, 0, 0.31]) { G.rope([[X - 0.155, y + 0.27, zc + e], [X - 0.13, y + 0.0, zc + e], [X, y - 0.02, zc + e], [X + 0.13, y + 0.0, zc + e], [X + 0.155, y + 0.27, zc + e]], 0.008, COL.rope, 4); G.rope([[0, B.y + B.h + 0.085, zc + e * 0.6], [s * B.a * 0.85, B.y + B.h * 0.8 + 0.05, zc + e * 0.7], [X - s * 0.15, y + 0.28, zc + e]], 0.009, COL.rope, 4); } } }
}
