// Small leafy weeds of joints and kerbs (spring-00, commons-20): tufts of 5 to 25 cm, short stalks with rounded leaves that turn round them, each leaf two folded
// halves. `tuft` puts one into a mould.
import { DoubleSide, Group } from 'three';
import { rng } from '../../tex.js';
import { shared, matt } from './context.js';
import { Mould } from './geom.js';

export const meta = {
  id: 'bagh-e-nazar/weeds', name: { fa: 'علف هرز لای درزها', en: 'Weeds in the joints' }, kind: 'plant', place: 'bagh-e-nazar', made: 'code',
  size: { w: 1, d: 0.3, h: 0.25 }, sources: ['places/bagh-e-nazar/NOTES.md#tree-beds-benches-the-bank'], budget: { tris: 3000 },
};
export function tuft(M, x, y, z, h, r) {
  const stalks = 3 + Math.floor(r() * 4), g = 0.75 + 0.5 * r();
  for (let s = 0; s < stalks; s++) {
    const a = r() * 6.283, out = 0.25 + 0.55 * r(), H = h * (0.55 + 0.45 * r()), n = Math.max(3, Math.min(8, Math.round(H / 0.022))), at = (t) => [x + Math.cos(a) * out * H * t * (0.5 + 0.5 * t), y + H * t * (1.1 - 0.25 * t), z + Math.sin(a) * out * H * t * (0.5 + 0.5 * t)], w = 0.0016;
    const p0 = at(0), p1 = at(0.55), p2 = at(1), c = [0.13 * g, 0.17 * g, 0.06 * g]; M.quad([p0[0] - w, p0[1] - 0.02, p0[2]], [p0[0] + w, p0[1] - 0.02, p0[2]], [p1[0] + w, p1[1], p1[2]], [p1[0] - w, p1[1], p1[2]], c).quad([p1[0] - w, p1[1], p1[2]], [p1[0] + w, p1[1], p1[2]], [p2[0] + w, p2[1], p2[2]], [p2[0] - w, p2[1], p2[2]], c);
    for (let i = 0; i < n; i++) {
      const p = at(0.12 + 0.88 * i / (n - 1)), b = a + i * 2.4 + r(), l = (0.022 + 0.022 * r()) * (1.25 - 0.5 * i / n) * (0.7 + 2.2 * h), q = l * (0.3 + 0.1 * r()), u = [Math.cos(b), Math.sin(b)], up = 0.35 - 0.5 * r(), v = g * (0.75 + 0.5 * r()) * (0.75 + 0.35 * i / n), f = (t, k, e) => [p[0] + u[0] * l * t - u[1] * k * q, p[1] + l * (up * t + e), p[2] + u[1] * l * t + u[0] * k * q];
      const A = f(0.1, 0, 0), T = f(1.05, 0, -0.12), c1 = [0.105 * v, 0.195 * v, 0.045 * v], c2 = [0.135 * v, 0.235 * v, 0.06 * v]; M.quad(A, f(0.35, 1, 0.1), f(0.78, 0.8, 0.06), T, c1).quad(A, T, f(0.78, -0.8, 0.06), f(0.35, -1, 0.1), c2);
    }
  }
}
export const weedStuff = (S) => matt(S, 'kerbweeds', { grain: 0.3, size: 0.2, map: 'diffuseColor.rgb *= 0.9 + 0.2 * float(gl_FrontFacing);' }, { side: DoubleSide });
export function build(ctx) { const S = shared(ctx), M = new Mould(), r = rng(7), G = new Group(); for (let i = 0; i < 9; i++) tuft(M, -0.45 + i * 0.11, 0, (r() - 0.5) * 0.1, 0.06 + 0.19 * i / 8, r); G.add(M.mesh(weedStuff(S), { cast: false })); return G; }
