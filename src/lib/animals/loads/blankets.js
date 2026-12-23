// A rough heap of blankets and felts thrown over the pack saddle, about 0.4 m above the back, each lying on the one below it with its folds and uneven edges,
// roped down; and a dark cloth hanging over the haunch to the hock. After the middle animal of the print of 1891 (../SOURCES.md); the colours are guesses.
import { COL } from '../tack.js';
import { onBack, saddle } from './saddle.js';
const WOOL = [[0.13, 0.09, 0.065], [0.27, 0.2, 0.14], [0.14, 0.072, 0.05], [0.29, 0.225, 0.155], [0.17, 0.13, 0.1], [0.09, 0.075, 0.075]], PALE = [0.38, 0.31, 0.22], DARK = [0.05, 0.036, 0.028];
// haunch: 'right' | 'left' | 'both' | false: the hanging cloth; heap: how much is thrown on (1: about 0.4 m)
export function build(G, B, lv, { haunch = 'right', heap = 1, variant = 0, hide = null, cloth = COL.dark, ...o } = {}) {
  saddle(G, B, lv, { cloth, hide, bows: false, ...o }); let q = 17 + variant * 101; const R = () => (q = (q * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) R();
  const M = B.z1 - B.z0, zc = (B.z0 + B.z1) / 2 - 0.02, big = B.hump ? 1.25 : 1, ropes = [zc - 0.16 * M, zc + 0.2 * M];
  // each blanket: its middle and half length along the back, how far it hangs on either side (1: to the widest of the belly), its thickness on top
  const H = [[0.05, 0.59, 0.98, 0.03], [0, 0.55, 0.72, 0.05], [0.07, 0.5, 0.93, 0.08], [-0.02, 0.46, 0.8, 0.09], [0.04, 0.33, 0.42, 0.05]].map(([z, l, d, t], i) => ({ z: zc + (z + (R() - 0.5) * 0.07) * M, l: l * M, l2: 0.9 + R() * 0.2, d: d * (0.92 + R() * 0.16), skew: (R() - 0.5) * 0.16, t: t * heap * big, a: R() * 6.28, b: R() * 6.28, c: WOOL[(i * 2 + variant + (R() < 0.4 ? 1 : 0)) % 6], stripe: R() < 0.65 ? 5 + Math.floor(R() * 4) : 0 }));
  const reach = (b, e) => b.d * (1 + 0.1 * Math.sin(e * 2.6 + b.a) + 0.03 * Math.sin(e * 7 + b.b) + (lv ? 0 : 0.012 * Math.sin(e * 23 + b.a)));
  const on = (b, z, s) => {   // what this blanket adds there
    const e = (z - b.z - b.skew * s * 0.3) / b.l, r = (s - b.skew * 0.5) / reach(b, e), k = Math.max(0, 1 - Math.abs(e) ** 3) ** 0.7 * Math.max(0, 1 - Math.abs(r) ** 4) ** 0.6; if (!k) return 0;
    const side = Math.min(1, Math.abs(s) * 1.5), f = Math.sin(z * 27 / big + b.a + 2.2 * Math.sin(s * 2.4 + b.b) + 1.1 * Math.sin(z * 9 + b.b)), g = Math.sin(z * 58 / big + b.b + 2 * Math.sin(s * 3.1 + b.a));
    return k * (b.t * (0.2 + 0.8 * Math.exp(-((s / 0.5) ** 2))) + 0.005 + (lv > 1 ? 0 : 0.011 * f * (0.4 + side) + 0.0045 * g * (0.3 + side) + b.t * 0.3 * Math.sin(s * 7 + b.a) * Math.sin(z * 15 / big + b.b) * (1 - side * 0.7)));
  };
  const lift = (n, z, s) => { let h = 0.05; for (let i = 0; i <= n; i++) h += on(H[i], z, s); if (lv < 2) for (const r of ropes) h -= (h - 0.03) * 0.11 * Math.exp(-(((z - r) / (0.03 * big)) ** 2)); return h; };
  H.forEach((b, i) => { if (lv > 1 && i % 2) return; const nz = lv > 1 ? 6 : lv ? 12 : 44, nx = lv > 1 ? 8 : lv ? 14 : 44; G.kind = 5;
    G.sheet(nz, nx, (u, v) => { const e0 = u * 2 - 1, e = Math.sign(e0) * Math.abs(e0) ** 0.8, r = v * 2 - 1, s = reach(b, e) * Math.sign(r) * Math.abs(r) ** 0.85 + b.skew * 0.5, z = b.z + b.skew * s * 0.3 + e * b.l, edge = Math.max(Math.abs(e0), Math.abs(r)), k = b.stripe && Math.floor((e + 1) * b.stripe * 1.5) % 3 === 0;
      const h0 = lift(i, z, s), h = edge > 0.99 ? (lv > 1 ? 0.03 : i < 2 ? Math.max(0.006, h0 - 0.045) : h0 - 0.012) : h0, n = 0.92 + 0.18 * Math.sin(z * 27 / big + b.a + 2.2 * Math.sin(s * 2.4 + b.b) + 1.1 * Math.sin(z * 9 + b.b)) * Math.min(1, Math.abs(s) * 1.5) * 0.7; return { p: onBack(B, z, s, h), c: (k ? PALE : b.c).map((c) => c * n * (edge > 0.93 ? 0.72 : 1)), w: [s * 0.4, z] }; }, { from: (u) => [0, B.y - 0.05, b.z + (u - 0.5) * b.l * 1.7] }); });
  if (lv < 2) { G.kind = 3; for (const z of ropes) { const p = [], n = lv ? 12 : 34; for (let i = 0; i <= n; i++) { const c = i / n * 2 - 1, s = c * (z === ropes[0] && haunch && (haunch === 'both' || (haunch === 'left') === c > 0) ? 0.84 : 1.02); p.push(onBack(B, z + 0.012 * Math.sin(s * 5), s, (lift(4, z, s) + 0.006) * Math.min(1, (1.03 - Math.abs(s)) / 0.12) + 0.004)); } G.rope(p, 0.0085, COL.rope, lv ? 3 : 5); if (hide) G.wrap(hide, B.y, z, 0, 0.012, COL.rope, { n: lv ? 14 : 32, r: B.hump ? 0.85 : 0.36, lift: 0.004, round: lv ? 0 : 0.0085, from: 0.49, to: 1.01 }); } }   // over the heap and on under the belly (where the cloth hangs the hind rope goes in under it)
  if (haunch && hide) for (const s of haunch === 'both' ? [1, -1] : [haunch === 'left' ? 1 : -1]) hang(G, B, lv, hide, s, variant);
}
// a cloth thrown over the croup, falling plumb from the widest of the haunch; it follows the animal's own outline there
export function hang(G, B, lv, hide, s, seed = 0, { col = DARK } = {}) {
  const k = B.y / 0.775, z0 = B.z0 - 0.11 * k, z1 = B.z0 + 0.32 * k, low = B.y * 0.56, n = lv > 1 ? 4 : lv ? 9 : 30, m = lv > 1 ? 6 : lv ? 12 : 34;
  const cut = Array.from({ length: 9 }, (_, i) => { const z = z0 + (z1 - z0) * i / 8; let w = 0, y = B.y, top = 0; for (let j = 0; j < hide.length; j += 3) { if (Math.abs(hide[j + 2] - z) > 0.05 || hide[j + 1] < B.y - 0.2 * k) continue; top = Math.max(top, hide[j + 1]); if (Math.abs(hide[j]) > w) { w = Math.abs(hide[j]); y = hide[j + 1]; } } return [w, y, top]; });
  const soft = (i, a) => { const g = (j) => cut[Math.max(0, Math.min(8, j))][a]; return (g(i - 1) + 2 * g(i) + g(i + 1)) / 4; }, at = (u, a) => { const f = u * 8, i = Math.min(7, Math.floor(f)); return soft(i, a) + (soft(i + 1, a) - soft(i, a)) * (f - i); };
  G.kind = 5; G.sheet(n, m, (u, v) => {
    const w = at(u, 0) + 0.02, yw = Math.min(at(u, 1), at(u, 2) - 0.06), top = at(u, 2) + 0.018, z = z0 + (z1 - z0) * u, foot = low * (1 + 0.1 * Math.sin(u * 3 + 1 + seed) + 0.035 * Math.sin(u * 13 + seed)) + 0.12 * k * (u * 2 - 1) ** 4, V = v / 0.42;
    if (V < 1) { const a = -0.1 + (Math.PI / 2 + 0.1) * V, f = 0.005 * Math.sin(u * 24 + seed) * V; return { p: [s * (w + f) * Math.sin(a), yw + (top - yw) * Math.cos(a), z], c: col, w: [v, z] }; }
    const d = (v - 0.42) / 0.58, f = Math.sin(u * 15 + seed + 1.8 * Math.sin(d * 1.8) + 1.2 * Math.sin(u * 6)), g = Math.sin(u * 37 + seed * 2 + 2 * d); return { p: [s * (w + 0.045 * d + d ** 0.7 * (0.034 * f + 0.011 * g)), yw + (foot - yw) * d, z + 0.05 * k * d * Math.sin(u * 5 + seed) - (u - 0.5) * 0.05 * k * d], c: col.map((c) => c * (1 + 0.5 * f * d) * (d > 0.95 ? 1.4 : 1)), w: [v * 0.8, z] };
  }, { from: (u) => [0, B.y - 0.15, z0 + (z1 - z0) * u], both: lv < 2 });
}
