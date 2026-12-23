// The Royal City's east gate and the keep at its southern tip, about 500 BC. Only their places are known (ref c108); the forms
// here are inferred: a gate of two towers with a passage between, and a walled block with a higher tower on the tip of the mound.
import { Mesh, Group, InstancedMesh, Matrix4 } from 'three';
import { Geo } from './geo.js';
import { surf } from './materials.js';
import { standalone } from './env.js';
import { EAST_GATE, KEEP } from './cityplan.js';
export const meta = { id: 'apadana-of-susa/citygate', name: { fa: 'دروازهٔ خاوری و دژ جنوبی', en: 'East gate and southern keep' }, kind: 'building', place: 'apadana-of-susa', made: 'code', size: { w: 34, d: 150, h: 13 }, sources: ['NOTES.md#city'], budget: { tris: 6000 } };
export function build(env) {
  env = standalone(env, 'complete'); const G = new Group(), g = new Geo(), y = env.ground, mer = []; G.name = 'citygate';
  const low = (x0, z0, x1, z1) => Math.min(y(x0, z0), y(x1, z0), y(x0, z1), y(x1, z1)) - 1.5, high = (x, z) => y(x, z);
  /** a block with battered sides, buttresses and merlons round its top */
  const block = (x0, z0, x1, z1, top, t = 1) => { const b = low(x0, z0, x1, z1); g.tint(t, t * 0.97, t * 0.92); g.taper(x0, b, z0, x1, top, z1, 0.35);
    for (const [ax, az, bx, bz, r] of [[x0, z0, x1, z0, 0], [x1, z1, x0, z1, 0], [x0, z1, x0, z0, 1], [x1, z0, x1, z1, 1]]) { const L = Math.hypot(bx - ax, bz - az), n = Math.max(2, Math.round(L / 2.5)); for (let k = 0; k < n; k++) { const s = (k + 0.5) / n; mer.push([ax + (bx - ax) * s + (r ? (ax === x0 ? 0.7 : -0.7) : 0), top, az + (bz - az) * s + (r ? 0 : az === z0 ? 0.7 : -0.7), r ? Math.PI / 2 : 0]); }
      const m = Math.max(1, Math.round(L / 5)); g.tint(t * 1.03, t, t * 0.95); for (let k = 0; k < m; k++) { const s = (k + 0.5) / m, cx = ax + (bx - ax) * s, cz = az + (bz - az) * s, w = r ? 0.45 : 0.9, d = r ? 0.9 : 0.45; g.taper(cx - w, b, cz - d, cx + w, top - 0.9, cz + d, 0.08); } } };
  { const { x, z } = EAST_GATE, h = high(x, z); block(x - 14, z - 15, x + 14, z - 3.2, h + 11); block(x - 14, z + 3.2, x + 14, z + 15, h + 11); g.tint(0.62, 0.60, 0.60); g.box(x - 9, h + 6.2, z - 3.4, x + 9, h + 9.4, z + 3.4, '');
    block(x - 3, z - 75, x + 3, z - 14.6, h + 7, 0.98); block(x - 3, z + 14.6, x + 3, z + 75, h + 7, 0.98); }
  { const { x, z } = KEEP, h = high(x, z), w = 30, d = 24, t = 3.2; block(x - w, z - d, x + w, z - d + t, h + 7.5); block(x - w, z + d - t, x + w, z + d, h + 7.5); block(x - w, z - d + t, x - w + t, z + d - t, h + 7.5); block(x + w - t, z - d + t, x + w, z - 3, h + 7.5); block(x + w - t, z + 3, x + w, z + d - t, h + 7.5); block(x - 20, z - 12, x + 2, z + 12, h + 13, 1.02); block(x + 8, z - 18, x + 24, z - 8, h + 5, 0.96); }
  const mat = surf(env.u, { tex: 'plaster', tile: [4, 4], color: 0xe2cba6, stain: 0.45, far: true }), m = new Mesh(g.build(), mat); m.castShadow = m.receiveShadow = true; G.add(m);
  const e = new Geo(); for (let k = 0; k < 3; k++) e.box(-0.95 + k * 0.3, k * 0.5, -0.32, 0.95 - k * 0.3, (k + 1) * 0.5, 0.32); const M = new Matrix4(), im = new InstancedMesh(e.build(), mat, mer.length); mer.forEach(([a, b, c, r], k) => im.setMatrixAt(k, M.makeRotationY(r).setPosition(a, b - 0.02, c))); im.computeBoundingSphere(); im.userData.noCollide = true; G.add(im); return G;
}
