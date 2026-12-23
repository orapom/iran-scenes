// The camel's load: two big bales in sacking, corded lengthwise and across, hung each side of the hump from a wooden pack frame.
import { COL, mix } from '../tack.js';
import { saddle } from './saddle.js';
export function build(G, B, lv, { cloth = COL.red, bale = [0.35, 0.265, 0.175], ...o } = {}) {
  saddle(G, B, lv, { cloth, drop: 0.74, ...o }); const zc = (B.z0 + B.z1) / 2, h = B.hump ? 0.36 : 0.2, d = B.hump ? 0.21 : 0.13, L = (B.z1 - B.z0) * (B.hump ? 1.12 : 1.2), y = B.y - 0.05;
  for (const s of [-1, 1]) {
    const X = s * (B.a + d * 0.98), nu = lv > 1 ? 4 : lv ? 8 : 22, nv = lv > 1 ? 8 : lv ? 12 : 28, sq = (v, e) => Math.sign(v) * Math.abs(v) ** e;
    const P = (u, v, k = 1) => { const e = Math.sin((u - 0.5) * Math.PI), t = v * 6.28319, end = Math.pow(Math.max(0, 1 - Math.abs(e) ** 9), 0.35), cord = lv ? 1 : 1 - 0.09 * Math.exp(-(((Math.abs(e) - 0.42) / 0.06) ** 2)); return [X + d * k * end * cord * sq(Math.cos(t), 0.55) * (1 + 0.03 * Math.sin(e * 7 + t * 2 + s)), y + h * k * end * cord * sq(Math.sin(t), 0.55) * (1 + 0.03 * Math.sin(t * 5 + e * 3)), zc + e * L / 2]; };
    G.kind = 1; G.sheet(nu, nv, (u, v) => ({ p: P(u, v), c: mix(bale, COL.dark, 0.16 + 0.12 * Math.sin(u * 17 + v * 25 + s) * Math.sin(v * 13) + 0.14 * Math.max(0, -Math.sin(v * 6.28319)) + 0.1 * Math.sin(u * 5 + v * 9 + s * 2)) }), { from: (u) => [X, y, zc + Math.sin((u - 0.5) * Math.PI) * L * 0.38] });
    if (lv < 2) { G.kind = 3; for (const e of [0.36, 0.64]) { const q = []; for (let i = 0; i <= (lv ? 10 : 28); i++) q.push(P(e, i / (lv ? 10 : 28), 1.0)); G.rope(q, 0.011, COL.rope, lv ? 3 : 5); }
      if (!lv) { for (const v of [0, 0.25]) { const q = []; for (let i = 0; i <= 48; i++) { const g = i / 48, u = g < 0.5 ? g * 2 : 2 - g * 2; q.push(P(u, g < 0.5 ? v : v + 0.5, 1.015)); } G.rope(q, 0.01, COL.rope, 5); } /* all the way round, both ways */ }
      // the frame's crossed poles before and behind the hump, and the cords from them to the bale
      for (const e of [-0.42, 0.42]) { const z = zc + e * (B.z1 - B.z0), top = B.y + B.h + (B.hump ? B.hump.h * Math.exp(-(((z - B.hump.z) / B.hump.w) ** 2)) : 0) + 0.13; G.rope([[-s * 0.07, top + 0.06, z], [s * (B.a + 0.03), B.y + 0.12, z + (e > 0 ? 0.03 : -0.03)]], 0.019, COL.wood, lv ? 4 : 7); G.rope([[s * 0.03, top - 0.02, z], [X - s * d * 0.3, y + h * 0.98, z * 0.9 + zc * 0.1]], 0.01, COL.rope, 4); } }
  }
  if (lv < 2) { G.kind = 3; for (const s of [-1, 1]) G.rope([[s * (B.a + 0.02), B.y + 0.2, B.z0 + 0.02], [s * (B.a + 0.03), B.y + 0.2, B.z1 - 0.02]], 0.018, COL.wood, lv ? 4 : 7); }
}
