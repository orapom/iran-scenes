// What floats on the statue's pool (shapur-1, -3, -4): thousands of cream petals and flakes of 1 to 3 cm in drifts, clots of them, some brown and yellow
// leaves of 8 to 15 cm, thickest along the rim and in the lee of the statue's blocks.
import { rng } from '../../tex.js';
import { matt, shared } from './context.js';
import { Mould } from './geom.js';

export const meta = {
  id: 'bagh-e-nazar/floating', name: { fa: 'برگ و گلبرگ روی آب', en: 'Leaves and petals on the water' }, kind: 'prop', place: 'bagh-e-nazar', made: 'code',
  size: { w: 11, d: 25, h: 0.02 }, sources: ['places/bagh-e-nazar/NOTES.md#the-statues-pool-solved-23-dec-2026'], budget: { tris: 19000 },
};
const PALE = [[0.70, 0.64, 0.40], [0.76, 0.72, 0.52], [0.60, 0.52, 0.27], [0.66, 0.60, 0.44]], LEAF = [[0.42, 0.27, 0.10], [0.62, 0.52, 0.16], [0.50, 0.52, 0.16], [0.30, 0.17, 0.07], [0.68, 0.60, 0.34]];
const drift = (x, z) => 0.5 + 0.5 * Math.sin(x * 0.9 + 1.7 * Math.sin(z * 0.53 + 0.4)) * Math.sin(z * 0.71 - x * 0.35 + 0.8 * Math.sin(x * 1.3));
// box: { x0, x1, z0, z1 } the water, y its level; n flakes
export function floating(S, box, y, n, seed = 75) {
  const M = new Mould(), r = rng(seed), w = box.x1 - box.x0, l = box.z1 - box.z0;
  const flake = (x, z, s, wide, c, lift) => { const a = r() * 6.283, u = [Math.cos(a) * s, Math.sin(a) * s], v = [-u[1] * wide, u[0] * wide]; M.quad([x - u[0], y, z - u[1]], [x + v[0], y + lift, z + v[1]], [x + u[0], y + lift * 0.5, z + u[1]], [x - v[0], y, z - v[1]], c); };
  for (let i = 0; i < n;) {
    const x = box.x0 + 0.05 + r() * (w - 0.1), z = box.z0 + 0.05 + r() * (l - 0.1), e = Math.min(x - box.x0, box.x1 - x, z - box.z0, box.z1 - z), p = Math.pow(drift(x, z), 2.2) * 0.75 + 0.07 + 0.85 * Math.exp(-e / 0.28); if (r() > p) continue;
    if (r() < 0.045) { const c = LEAF[Math.floor(r() * 5)], s = 0.03 + 0.045 * r(); flake(x, z, s, 0.38, c, 0.012 * r()); flake(x, z, s * 0.9, 0.2, c.map((v) => v * 0.8), 0.016 * r()); i++; continue; }
    const k = r() < 0.2 ? 3 + Math.floor(r() * 5) : 1, c = PALE[Math.floor(r() * 4)]; for (let j = 0; j < k; j++) { const g = 0.8 + 0.35 * r(); flake(x + (r() - 0.5) * 0.09 * (k > 1), z + (r() - 0.5) * 0.09 * (k > 1), 0.005 + 0.013 * r() * r() + (k > 1 ? 0.004 : 0), 0.5 + 0.4 * r(), c.map((v) => v * g), 0.002); i++; }
  }
  return M.mesh(matt(S, 'floating', { grain: 0.15, size: 0.3 }, { side: 2 }), { cast: false, name: 'floating-leaves' });
}
export const build = (ctx) => floating(shared(ctx), { x0: -5, x1: 5, z0: -5, z1: 5 }, 0.01, 1500);
