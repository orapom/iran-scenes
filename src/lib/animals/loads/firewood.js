// Bundles of cut brushwood lashed on both flanks, the sticks uneven, some with bark, some split and pale.
import { COL, mix } from '../tack.js';
import { saddle } from './saddle.js';
export function build(G, B, lv, o = {}) {
  saddle(G, B, lv, o); const zc = (B.z0 + B.z1) / 2 - 0.08; let q = 11; const R = () => (q = (q * 16807) % 2147483647) / 2147483647;
  for (const s of [-1, 1]) { const X = s * (B.a + 0.15), y = B.y + 0.02, n = lv > 1 ? 7 : lv ? 16 : 44; G.kind = 3;
    for (let i = 0; i < n; i++) { const t = i * 2.39996, d = Math.sqrt((i + 0.5) / n), x = X + Math.cos(t) * d * 0.135, yy = y + Math.sin(t) * d * 0.175, L = 0.72 + R() * 0.42, z = zc + (R() - 0.5) * 0.22, r = (lv > 1 ? 0.04 : lv ? 0.024 : 0.011) + R() * 0.009, b = (R() - 0.5) * 0.11, c = mix([0.17, 0.115, 0.075], [0.42, 0.3, 0.18], R() ** 2), splay = 1.18;
      G.rope([[X + (x - X) * splay + b, y + (yy - y) * splay, z - L / 2], [x, yy, z - L * 0.1], [x, yy, z + L * 0.12], [X + (x - X) * splay, y + (yy - y) * splay + b, z + L / 2]], [r * 0.8, r, r, r * 0.65], c, lv ? 3 : 5);
      if (!lv && i % 3 === 0) { const e = [x, yy, z + L * 0.2]; G.rope([e, [x + (R() - 0.3) * 0.14 * s, yy + R() * 0.12, z + L * 0.55 + R() * 0.12]], [r * 0.55, 0.002], c, 3); } }
    for (const e of [-0.2, 0.2]) { const p = []; for (let i = 0; i <= 14; i++) { const t = i / 14 * 6.28319; p.push([X + Math.cos(t) * 0.152, y + Math.sin(t) * 0.192, zc + e]); } G.rope(p, 0.009, COL.rope, 4); if (lv < 2) G.rope([[0, B.y + B.h + 0.085, zc + e], [s * B.a * 0.85, B.y + B.h * 0.8 + 0.05, zc + e], [X, y + 0.19, zc + e]], 0.009, COL.rope, 4); }
  }
}
