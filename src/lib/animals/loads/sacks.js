// A pair of big woven bags (khorjin, juwal) in one piece with the cloth that joins them over the back: stuffed, bulging low, dented, striped lengthwise in
// narrow bands of dark goat hair and madder or indigo, a rope biting in twice. After the right-hand animal of the print of 1891 (../SOURCES.md).
// top: a rolled blanket across the back between them.
import { COL, mix } from '../tack.js';
import { saddle, onBack } from './saddle.js';
const GROUND = [[0.4, 0.315, 0.215], [0.3, 0.205, 0.13], [0.34, 0.285, 0.215], [0.235, 0.15, 0.1]];   // undyed wool, never clean
const soil = (c, y, k) => mix(c, [0.2, 0.15, 0.1], Math.max(0, Math.min(0.5, 0.18 - y * 0.5 + 0.12 * k)));
// one bag: X, y, z its middle; w, h, L: half width, half height, length; s: which side (1, -1); accent 0 madder, 0.3 indigo
function bag(G, [X, y, z], [w, h, L], s, lv, col, accent, seed) {
  const nu = lv > 1 ? 6 : lv ? 12 : 40, nv = lv > 1 ? 8 : lv ? 14 : 40, pw = (v, e) => Math.sign(v) * Math.abs(v) ** e;
  G.kind = 4 + accent; const at = (u, v, grow = 1) => {
    const e = Math.sin((u - 0.5) * Math.PI), t = v * 6.28319, c = Math.cos(t), q = Math.sin(t), end = Math.max(0, 1 - Math.abs(e) ** 3.4) ** 0.45, high = Math.max(0, q), low = Math.max(0, -q);
    const pin = lv > 1 ? 1 : 1 - 0.15 * (Math.exp(-(((e - 0.42) / 0.09) ** 2)) + Math.exp(-(((e + 0.42) / 0.09) ** 2)));
    const dent = 1 + 0.06 * Math.sin(e * 3.1 + seed + t) + 0.05 * Math.sin(t * 3 - e * 4 + seed * 2.3) + (lv ? 0 : 0.022 * Math.sin(e * 19 + 2.2 * Math.sin(t + seed) + seed) * (0.3 + high) + 0.016 * Math.sin(t * 5 + e * 9 + seed) * (0.4 + low) + 0.012 * Math.sin(e * 34 + t * 4) * Math.abs(e));
    const W = w * (0.1 + 0.9 * end) * pin * dent * (0.8 + 0.42 * low - 0.18 * high) * grow, H = h * (0.42 + 0.58 * end) * (pin * 0.5 + 0.5) * dent * grow, shut = u < 0.001 || u > 0.999 ? 0 : 1;   // the ends sewn shut
    return [X + s * shut * W * pw(c, 0.86), y + shut * H * pw(q, 0.9) - 0.035 * (1 - e * e) * low, z + e * L / 2 + 0.012 * Math.sin(t * 2 + seed)];
  };
  G.sheet(nu, nv, (u, v) => { const p = at(u, v), t = v * 6.28319; return { p, c: soil(col, p[1] - y, Math.sin(u * 9 + v * 14 + seed)), w: [t * (w + h) * 0.56 + seed, p[2] + (Math.abs(u - 0.5) * 2) ** 8 * 0.1] }; }, { from: (u) => [X, y, z + Math.sin((u - 0.5) * Math.PI) * L * 0.4] });
  if (lv) return at; G.kind = 3; for (const e of [-0.42, 0.42]) { const u = Math.asin(e) / Math.PI + 0.5, q = []; for (let i = 0; i <= 28; i++) q.push(at(u, i / 28, 1.02)); G.rope(q, 0.0085, COL.rope, 5); }
  return at;
}
export function build(G, B, lv, { top = false, cloth = COL.dark, variant = 0, hide = null, ...o } = {}) {
  saddle(G, B, lv, { cloth, hide, bows: false, ...o }); const big = B.hump ? 1.45 : 1, zc = (B.z0 + B.z1) / 2 - 0.02, L = (B.z1 - B.z0) * (B.hump ? 1.1 : 1.24), w = 0.165 * big, h = 0.265 * big, y = B.y + (B.hump ? 0.0 : 0.005), hue = variant % 2 ? 0.3 : 0, S = variant * 1.7 + 0.6, tops = [];
  for (const s of [-1, 1]) { const X = s * (B.a + w * 0.72), col = GROUND[(variant * 2 + (s > 0 ? 0 : variant % 3 ? 1 : 0)) % 4]; tops.push(bag(G, [X, y - (s > 0 ? 0 : 0.02), zc + s * 0.012], [w, h, L], s, lv, col, hue, S + s)); }
  // the cloth between them over the saddle, slack and creased
  const col = GROUND[(variant * 2) % 4], arch = (u, v, lift) => { const x = v * 2 - 1, z = zc + (u - 0.5) * L * 0.84; return onBack(B, z, x * 0.62, lift + 0.085 + 0.01 * Math.sin(u * 21 + x * 3 + S) + 0.012 * Math.sin(u * 8 - x * 5) + 0.02 * x * x); };
  G.kind = 4 + hue; G.sheet(lv > 1 ? 2 : lv ? 6 : 24, lv > 1 ? 4 : lv ? 8 : 20, (u, v) => ({ p: arch(u, v, 0), c: soil(col, 0.1, Math.sin(u * 7 + v * 5)), w: [v * 0.72, u * L] }), { from: [0, B.y - 0.1, zc], both: !lv });
  if (lv < 2) { G.kind = 3; for (const e of [-0.42, 0.42]) { const u = 0.5 + e / 1.68, p = []; for (let i = 0; i <= (lv ? 6 : 14); i++) p.push(arch(u, i / (lv ? 6 : 14), 0.012)); G.rope(p, 0.0085, COL.rope, lv ? 3 : 5); } }
  if (top) roll(G, [0, B.y + B.h + (B.hump ? B.hump.h : 0) + 0.155, zc], 0.085, L * 0.8, lv, S);
}
// a blanket rolled up and tied, a little bent, its spiral seen at the ends
function roll(G, [x, y, z], r, L, lv, seed) {
  const n = lv > 1 ? 6 : lv ? 10 : 22, m = lv > 1 ? 3 : lv ? 6 : 20, A = [0.17, 0.11, 0.075], C = [0.33, 0.25, 0.17]; G.kind = 5;
  const at = (u, t, k = 1) => { const e = u * 2 - 1, R = r * k * (1 - (lv ? 0 : 0.16) * (Math.exp(-(((e - 0.5) / 0.1) ** 2)) + Math.exp(-(((e + 0.5) / 0.1) ** 2)))) * (1 + 0.07 * Math.sin(t * 2 + e * 5 + seed) + 0.04 * Math.sin(t * 5 + e * 3)); return [x + R * 1.12 * Math.cos(t) + 0.02 * Math.sin(e * 2 + seed), y + R * 0.9 * Math.sin(t) - 0.03 * e * e, z + e * L / 2]; };
  G.sheet(m, n, (u, v) => ({ p: at(u, v * 6.28319), c: Math.floor(u * 13) % 4 === 1 ? C : A, w: [v * 0.5, u * L] }), { from: (u) => [x, y - 0.03 * (u * 2 - 1) ** 2, z + (u - 0.5) * L] });
  for (const e of [0, 1]) G.sheet(4, n, (u, v) => { const p = at(e, v * 6.28319, 1 - u * 0.98); p[2] += (e ? -1 : 1) * 0.012 * u; return { p, c: Math.floor(u * 8 + v * 2) % 2 ? A : mix(A, COL.dark, 0.7), w: [v, u] }; }, { dir: [0, 0, e ? 1 : -1] });
  if (!lv) { G.kind = 3; for (const e of [0.25, 0.75]) { const q = []; for (let i = 0; i <= 16; i++) q.push(at(e, i / 16 * 6.28319, 1.04)); G.rope(q, 0.007, COL.rope, 5); } }
}
