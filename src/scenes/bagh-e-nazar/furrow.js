// The dark furrow along the avenue's edge in the print of 1891 (kitlv-81839): a hand or two wide, no stones, no water. Shallow, 5 to 9 cm, between low banks of its own earth rounded by feet and rain,
// here and there trodden in; crumbs and dry leaves lie in it. How far it ran is not known; here along the whole avenue (D).
import { rng } from '../../tex.js';
import { shared, matt } from './context.js';
import { Sheet } from './mansion/wall.js';
import { resample } from './geom.js';
import { LAWN } from './layout.js';

export const meta = {
  id: 'bagh-e-nazar/furrow', name: { fa: 'جوی خاکی کنار خیابان', en: 'Earth furrow along the avenue' }, kind: 'terrain', place: 'bagh-e-nazar', made: 'code',
  size: { w: 0.9, d: 125, h: 0.09 }, sources: ['places/bagh-e-nazar/NOTES.md#the-orange-avenue-in-1891-kitlv-81839'], budget: { tris: 24000 },
};
const LINE = [[1.62, -86], [1.62, -5], [2.3, 6], [4.75, 39]], ACROSS = [-0.47, -0.36, -0.27, -0.2, -0.14, -0.08, 0, 0.08, 0.14, 0.2, 0.27, 0.36, 0.47];
const nz = (n, s) => { const q = Math.sin(n * 12.9898 + s * 78.233) * 43758.5453; return q - Math.floor(q) - 0.5; };
export function build(ctx) {
  const S = shared(ctx), F = new Sheet(), r = rng(1839), L = resample(LINE, 0.2), floor = [0.15, 0.118, 0.08], bank = [0.335, 0.275, 0.195], leaf = [[0.36, 0.23, 0.09], [0.29, 0.19, 0.10], [0.42, 0.31, 0.13]];
  const cut = L.map((p, i) => {
    const k = 0.5 + 0.5 * Math.sin(i * 0.10) * Math.sin(i * 0.028 + 1), full = Math.min(1, Math.max(0.1, k * 1.8 - 0.1 + 0.3 * nz(i >> 2, 3))), off = 0.07 * Math.sin(i * 0.29) + 0.035 * Math.sin(i * 0.77), wide = 0.8 + 0.35 * k;
    return ACROSS.map((u, j) => { const a = Math.abs(u), s = Math.min(1, Math.max(0, (a - 0.02) / 0.42)), b = Math.sin(Math.PI * Math.pow(s, 0.62)) ** 1.3, side = 0.8 + 0.35 * Math.sin(i * 0.23 + (u > 0 ? 2 : 0)) + 1.1 * nz(i, j + 9) * b, out = a > 0.4 ? 0.045 : a > 0.3 ? 0.006 : 0, c = Math.min(1, b * 1.15 + (1 - full) * 0.7 + s * 0.25), t = 0.88 + 0.24 * (nz(i, j + 40) + 0.5) * (nz(i >> 1, j >> 1) + 1);
      return { p: [p[0] + off + u * wide + 0.02 * nz(i, j), LAWN + 0.081 + full * 0.034 * b * side - out, p[1] + 0.06 * nz(i, j + 20)], u: [u, i * 0.2], c: floor.map((v, e) => (v + (bank[e] - v) * c) * t) }; });
  });
  F.grid(cut, () => true, null);
  const lie = (x, y, z, l, w, col) => { const a = r() * 6.283, c = Math.cos(a), k = Math.sin(a), e = 0.35 * l * r(), P = (m, n, h) => ({ p: [x + m * c - n * k, y + h, z + m * k + n * c], u: [m, n], c: col }); F.grid([[P(-l, 0, e), P(-l, 0, e)], [P(-0.2 * l, w, 0.002), P(-0.2 * l, -w, 0.002)], [P(0.5 * l, 0.8 * w, 0.004), P(0.5 * l, -0.8 * w, 0.004)], [P(l, 0, e * 0.7), P(l, 0, e * 0.7)]].map((q) => q), () => true, null); };
  for (let i = 0; i < 620; i++) { const n = Math.floor(r() * L.length), j = 3 + Math.floor(r() * 7), q = cut[n][j].p, c = leaf[Math.floor(r() * 3)], k = 0.7 + 0.5 * r(); lie(q[0], q[1] + 0.008, q[2], 0.03 + 0.02 * r(), 0.013 + 0.008 * r(), c.map((v) => v * k)); }
  for (let i = 0; i < 650; i++) { const n = Math.floor(r() * L.length), j = 1 + Math.floor(r() * 11), q = cut[n][j].p, s = 0.007 + 0.022 * r() * r(), k = 0.8 + 0.4 * r(); F.lathe(q[0] + 0.05 * (r() - 0.5), q[2] + 0.1 * (r() - 0.5), [[s, -0.004], [0, s]], bank.map((v) => v * k), 5, { y: q[1] }); }   // crumbs of earth
  return F.mesh(matt(S, 'ditch', { grain: 0.55, size: 0.3, map: 'diffuseColor.rgb *= 0.72 + 0.56 * texture2D(uNoise, vWp.xz * 2.6).g;' }, { side: 2 }), { cast: false, name: 'ditch' });
}
