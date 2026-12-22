// The land under a site map, for nature scenes: the heights come from the scene's own height function or from a grid
// sampled from it (tools/sitemap-relief.mjs), in scene metres.
//   relief: { box: [x0, z0, x1, z1], fn: (x, z) => y }
//   relief: { box, nx, nz, y0, step, grid: '<base64 of int16: (y - y0) / step, row by row from z0, x0 first>' }
// landOf(M) → null, or { at(e, n) → metres, box: [e0, n0, e1, n1], lo, hi }
import { enToScene, sceneToEN } from './geo.js';

export function landOf(M) {
  const { map } = M, r = map.relief; if (!r?.box) return null;
  const [x0, z0, x1, z1] = r.box, k = 1 / (map.scale || 1), N = map.north || 0;
  let f = r.fn;
  if (r.grid) {
    let H = r.grid; const { nx, nz, y0 = 0, step = 1 } = r;
    if (typeof H === 'string') { const b = Uint8Array.from(atob(H), (c) => c.charCodeAt(0)); H = new Int16Array(b.buffer); }
    f = (x, z) => { const u = Math.min(nx - 1.001, Math.max(0, (x - x0) / (x1 - x0) * (nx - 1))), v = Math.min(nz - 1.001, Math.max(0, (z - z0) / (z1 - z0) * (nz - 1))), i = u | 0, j = v | 0, a = u - i, b = v - j, q = j * nx + i;
      return y0 + step * ((H[q] * (1 - a) + H[q + 1] * a) * (1 - b) + (H[q + nx] * (1 - a) + H[q + nx + 1] * a) * b); };
  }
  if (typeof f !== 'function') return null;
  const at = (e, n) => { const [x, z] = enToScene(N, e / k, n / k); return f(Math.min(x1, Math.max(x0, x)), Math.min(z1, Math.max(z0, z))) * k; };
  const C = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([x, z]) => sceneToEN(N, x, z).map((v) => v * k));
  return { at, corners: C, box: [Math.min(...C.map((c) => c[0])), Math.min(...C.map((c) => c[1])), Math.max(...C.map((c) => c[0])), Math.max(...C.map((c) => c[1]))] };
}
