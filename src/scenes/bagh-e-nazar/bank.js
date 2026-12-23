// The cut bank beside the path before the building (commons-21): where the ground lies lower than the paving its bed stands bare, 0.3 to 0.4 m of rough
// mortar and earth with flat pieces of pink rendering left in it, leaves and twigs gathered at its foot. Its length is a guess (D).
import { Group } from 'three';
import { rng } from '../../tex.js';
import { shared, matt } from './context.js';
import { Mould } from './geom.js';
import { heightAt } from './ground.js';
import { LAWN } from './layout.js';

export const meta = {
  id: 'bagh-e-nazar/path-bank', name: { fa: 'لبهٔ خاکی کنار راه', en: 'Cut bank beside the path' }, kind: 'building-part', place: 'bagh-e-nazar', made: 'code',
  size: { w: 14, d: 1.6, h: 0.35 }, sources: ['places/bagh-e-nazar/NOTES.md#tree-beds'], budget: { tris: 9000 },
};
export const RUNS = [[23, 34], [39.9, 48.2]];
export function build(ctx) {
  const S = shared(ctx), G = new Group(), M = new Mould(), L = new Mould(), r = rng(2121), z0 = -73.22, y0 = LAWN - 0.24;
  for (const [a, b] of RUNS) {
    const n = Math.round((b - a) / 0.06), m = 7, g = (i, j) => { const t = j / m, x = a + (b - a) * i / n, w = 0.02 + 0.035 * Math.sin(x * 7.3) * Math.sin(t * 5 + x) + 0.025 * Math.sin(x * 19 + t * 9) + 0.022 * Math.max(0, Math.sin(x * 15 + 3 * Math.sin(x * 5) + t * 2)) * Math.sin(Math.min(1, t * 1.4) * 3.1) + 0.1 * Math.pow(1 - t, 2.2); return [x, y0 + (0.0 - 0.012 - y0) * t, z0 - 0.02 - Math.max(0, w)]; }, col = (i, j) => { return [0.47, 0.36, 0.205].map((v) => v * (0.72 + 0.3 * j / m)); };
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) M.quad(g(i + 1, j), g(i, j), g(i, j + 1), g(i + 1, j + 1), col(i, j));
    for (let i = 0; i < (b - a) * 60; i++) { const x = a + r() * (b - a), z = z0 - 0.12 - r() * r() * 1.7, s = 0.03 + r() * 0.05, q = r() * 6.283, y = heightAt(x, z) + 0.02 + r() * 0.03, u = [Math.cos(q) * s, Math.sin(q) * s], w = [-u[1] * 0.45, u[0] * 0.45], lift = r() * 0.025, k = [[0.42, 0.29, 0.1], [0.3, 0.2, 0.09], [0.46, 0.38, 0.17], [0.24, 0.17, 0.1]][Math.floor(r() * 4)]; L.quad([x - u[0], y, z - u[1]], [x - w[0], y + lift, z - w[1]], [x + u[0], y + lift * 0.4, z + u[1]], [x + w[0], y + lift, z + w[1]], k); }
  }
  const bank = M.mesh(matt(S, 'bank', { grain: 0, size: 0.45, stain: 0, map: `{ // gouges running down, a net of cracks and crumbs in the mortar, smooth pieces of pink rendering with broken edges (commons-21)
    vec2 q = vec2(vWp.x, vWp.y); float cut = texture2D(uNoise, vec2(q.x * 0.52, q.y * 0.12)).g, crumb = texture2D(uNoise, q * 1.9).a, net = abs(texture2D(uNoise, q * vec2(0.47, 0.36) + 0.2).g - 0.5), piece = texture2D(uNoise, q * vec2(0.085, 0.12) + 0.37).g + 0.05 * (texture2D(uNoise, q * 0.9).g - 0.5), high = step(-0.33, vWp.y) * step(vWp.y, -0.07), flat_ = smoothstep(0.64, 0.655, piece) * high;
    vec3 mud = diffuseColor.rgb * (1.0 - 0.55 * smoothstep(0.6, 0.85, cut)) * (1.0 - 0.5 * smoothstep(0.03, 0.0, net)) * (0.72 + 0.5 * crumb); diffuseColor.rgb = mix(mud, vec3(0.56, 0.36, 0.225) * (0.92 + 0.16 * crumb), flat_); diffuseColor.rgb *= 1.0 - 0.5 * smoothstep(0.625, 0.64, piece) * (1.0 - flat_) * high; }` }), { cast: false, name: 'bank' }), lm = L.mesh(matt(S, 'bankleaves', { grain: 0.25, size: 0.2 }, { side: 2 }), { cast: false, name: 'leaves' }); G.add(bank, lm);
  if (!ctx.standalone) G.userData.update = (_, __, c) => { lm.visible = c.position.y < 8 && Math.abs(c.position.z + 71) < 25 && c.position.x > 8 && c.position.x < 62; }; return G;
}
