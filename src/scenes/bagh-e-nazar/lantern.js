// A small oil lantern set down on the ground beside people who sit out after dark in 1891: a tin foot and cap, four wires, a glass with a
// flame in it. An invented detail (D): the prints show the garden by day only.
import { Group } from 'three';
import { shared, matt } from './context.js';
import { Mould } from './geom.js';

export const meta = {
  id: 'bagh-e-nazar/lantern', name: { fa: 'فانوس', en: 'Oil lantern' }, kind: 'prop', place: 'bagh-e-nazar', made: 'code',
  size: { w: 0.18, d: 0.18, h: 0.38 }, sources: ['places/bagh-e-nazar/README.md#eras'], budget: { tris: 800 },
};
// at: [[x, y, z, how strong (0.9)], ...]
export function lanterns(ctx, at) {
  const S = shared(ctx), G = new Group(), M = new Mould(), L = new Mould(), tin = '#5d564a';
  for (const [x, y, z, k = 0.9] of at) {
    M.lathe(x, z, [[0.001, 0], [0.085, 0], [0.09, 0.05], [0.055, 0.085], [0.055, 0.1]], tin, 12, { y }).lathe(x, z, [[0.06, 0.26], [0.07, 0.275], [0.035, 0.32], [0.02, 0.34], [0.001, 0.345]], tin, 12, { y });
    for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.4, c = Math.cos(a), s = Math.sin(a); M.tube([[x + c * 0.06, y + 0.08, z + s * 0.06, 0.004], [x + c * 0.082, y + 0.18, z + s * 0.082, 0.004], [x + c * 0.062, y + 0.27, z + s * 0.062, 0.004]], 4, tin); }
    M.tube([[x - 0.06, y + 0.27, z, 0.004], [x - 0.05, y + 0.37, z, 0.004], [x + 0.05, y + 0.37, z, 0.004], [x + 0.06, y + 0.27, z, 0.004]], 4, tin);
    L.lathe(x, z, [[0.045, 0.1], [0.066, 0.15], [0.062, 0.2], [0.042, 0.26]], '#d9d2bd', 12, { y }); S.lamps.push({ x, z, r: 8, k });
  }
  const g = matt(S, 'lantern-glass', { grain: 0, lamp: 0 }), k = g.onBeforeCompile;
  g.onBeforeCompile = (s, r) => { k(s, r); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight += vec3(1.0, 0.56, 0.2) * uLamp * (3.0 + 0.35 * sin(uTime * 8.0 + vWp.x) + 0.2 * sin(uTime * 13.7));\n#include <opaque_fragment>'); };
  G.add(M.mesh(matt(S, 'lantern-tin', { grain: 0.3, size: 0.2 }), { name: 'lantern' }), L.mesh(g, { cast: false, name: 'lantern-glass' })); G.traverse((o) => { o.userData.noCollide = true; }); return G;
}
export function build(ctx) { return lanterns(ctx, [[0, 0, 0]]); }
