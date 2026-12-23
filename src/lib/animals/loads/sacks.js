// Two filled woven sacks (juwal) hanging along the flanks, tied at the mouth, lashed over the saddle; a third may lie on top.
import { COL, mix } from '../tack.js';
import { saddle } from './saddle.js';
// a stuffed sack: superellipse sections along z, sagging, puckered at both ends
export function sack(G, c, r, L, lv, col, stripe, { up = 1, sag = 0.04, lash = [-0.22, 0.22], seed = 0 } = {}) {
  const nu = lv > 1 ? 5 : lv ? 9 : 26, nv = lv > 1 ? 8 : lv ? 12 : 24;
  G.kind = 1; G.sheet(nu, nv, (u, v) => {
    const e = Math.sin((u - 0.5) * Math.PI), t = v * 6.28319, end = Math.pow(Math.max(0, 1 - Math.abs(e) ** 5), 0.42), pin = lash.reduce((m, q) => m * (1 - (lv ? 0 : 0.13) * Math.exp(-(((e - q * 2) / 0.07) ** 2))), 1), w = r * (0.12 + 0.88 * end) * pin * (1 + 0.035 * Math.sin(t * 3 + e * 5 + seed) + 0.02 * Math.sin(t * 7 - e * 11)), ct = Math.cos(t), st = Math.sin(t), pw = (q) => Math.sign(q) * Math.abs(q) ** 0.82;
    const k = Math.floor((e + 1) * 6.5 + 0.5); return { p: [c[0] + w * pw(ct), c[1] + w * up * pw(st) - sag * (1 - e * e) + (st < 0 ? 0 : -0.02 * (1 - e * e)), c[2] + e * L / 2], c: stripe && (k === 3 || k === 10) ? stripe : mix(col, COL.dark, 0.1 + 0.1 * Math.sin(t * 5 + e * 8 + seed)) };
  }, { from: (u) => { const e = Math.sin((u - 0.5) * Math.PI); return [c[0], c[1] - sag * (1 - e * e), c[2] + e * L / 2 * 0.86]; } });
  if (!lv) { G.kind = 1; for (const e of [-1, 1]) { const z = c[2] + e * L / 2, d = e * 0.02; G.sheet(5, 12, (u, v) => { const t = v * 6.28319, w = [r * 0.3, 0.03, 0.022, 0.035, 0.05, 0.03][Math.round(u * 5)] * (1 + 0.16 * Math.sin(t * 5 + seed)); return { p: [c[0] + Math.cos(t) * w, c[1] + Math.sin(t) * w * up ** 0.5, z - d * 2 + e * u * 0.11], c: mix(col, COL.dark, 0.12 + 0.12 * Math.sin(t * 5)) }; }, { from: (u) => [c[0], c[1], z - d * 2 + e * u * 0.11 - d], both: true }); G.kind = 3; G.rope(Array.from({ length: 11 }, (_, i) => [c[0] + Math.cos(i * 0.628) * 0.03, c[1] + Math.sin(i * 0.628) * 0.03 * up ** 0.5, z + e * 0.005]), 0.007, COL.rope, 5); G.kind = 1; } }   // the gathered mouth, tied
  if (!lv) for (const q of lash) { const pts = []; for (let i = 0; i <= 20; i++) { const t = i / 20 * 6.28319, pw = (z) => Math.sign(z) * Math.abs(z) ** 0.82; pts.push([c[0] + r * 0.9 * pw(Math.cos(t)), c[1] - sag * (1 - (2 * q) ** 2) + r * 0.9 * up * pw(Math.sin(t)), c[2] + q * L]); } G.rope(pts, 0.008, COL.rope, 5); }
}
export function build(G, B, lv, { top = false, cloth = COL.blue, stripe = COL.red, ...o } = {}) {
  saddle(G, B, lv, { cloth, ...o }); const zc = (B.z0 + B.z1) / 2, L = (B.z1 - B.z0) * 1.28, r = B.hump ? 0.225 : 0.155, y = B.y - (B.hump ? 0.02 : 0.0);
  for (const s of [-1, 1]) { sack(G, [s * (B.a + r * 0.8), y, zc], r, L, lv, COL.wool, s > 0 ? stripe : COL.dark, { up: 1.32, seed: s * 2 });
    if (lv < 2) { G.kind = 3; for (const q of [-0.22, 0.22]) G.rope([[0, B.y + B.h + 0.09 + (B.hump ? B.hump.h * Math.exp(-(((zc + q * L - B.hump.z) / B.hump.w) ** 2)) : 0), zc + q * L], [s * (B.a * 0.85), B.y + B.h * 0.82 + 0.05, zc + q * L], [s * (B.a + r * 0.8), y + r * 1.2, zc + q * L]], 0.009, COL.rope, lv ? 3 : 5); } }
  if (top && !B.hump) sack(G, [0, B.y + B.h + 0.17, zc], 0.13, L * 0.82, lv, COL.wool, COL.blue, { up: 0.85, sag: -0.02, seed: 5 });
}
