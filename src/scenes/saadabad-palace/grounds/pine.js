// The tall pines on the bank behind the palace's north corner: bare, slightly leaning trunks for the lower half, then a broad,
// broken crown of separate dark clumps (white-palace-082 at the right, 167 behind the corner; 264). 13-17 m.
import { Mesh, Group, Vector3 } from 'three';
import { rng } from '../../../tex.js';
import { leafMaterial, barkMaterial } from './foliage.js';
import { TreeSoup } from './plane-tree.js';

export const meta = {
  id: 'saadabad-palace/pine', name: { fa: 'کاج', en: 'Pine' },
  kind: 'tree', place: 'saadabad-palace', made: 'code', size: { w: 8, d: 8, h: 14 },
  sources: ['places/saadabad-palace/refs/white-palace (082, 167, 264)', 'places/saadabad-palace/refs/trees'], budget: { tris: 1500 },
};
export function pineGeometry(seed = 1, lod = 0) {
  const r = rng(seed * 211 + 5), W = new TreeSoup(), L = new TreeSoup(), H = 14, V = (x, y, z) => new Vector3(x, y, z), lx = (r() - 0.5) * 1.3, lz = (r() - 0.5) * 1.3, at = (t) => V(lx * t * t, H * t, lz * t * t);
  for (const [a, b] of lod ? [[0, 0.95]] : [[0, 0.3], [0.3, 0.6], [0.6, 0.95]]) W.limb(at(a), at(b), 0.23 * (1 - a * 0.85), 0.23 * (1 - b * 0.85), lod ? 5 : 8);
  const N = lod ? 11 : 24;
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1), y = 0.46 + 0.5 * t, a = i * 2.39996 + r(), R = (3.7 * Math.sin(Math.PI * (0.22 + 0.72 * t)) + 0.2) * (0.6 + 0.5 * r()), s = at(y), c = s.clone().add(V(Math.cos(a) * R * 0.75, 0.35 + 0.3 * r(), Math.sin(a) * R * 0.75)), z = 1.0 + 0.55 * r();
    if (!lod) W.limb(s, c, 0.075, 0.02, 4); const heart = c.clone().add(V(-Math.cos(a) * 0.9, -1.1, -Math.sin(a) * 0.9)), M = lod ? 3 : 12;
    for (let k = 0; k < M; k++) { const o = c.clone().add(V((r() - 0.5) * 2 * z, (r() - 0.35) * 0.9 * z, (r() - 0.5) * 2 * z)), q = (lod ? 1.35 : 0.62) * (0.8 + 0.5 * r()), b = r() * 6.28, X = V(Math.cos(b), (r() - 0.5) * 0.7, Math.sin(b)).setLength(q), Y = V(-Math.sin(b) * (r() - 0.5) * 1.6, 0.8, Math.cos(b) * (r() - 0.5) * 1.6).setLength(q * 0.8), d = (0.34 + 0.66 * Math.min(1, Math.max(0, (o.y - c.y + 0.4) / 1.1))) * (0.75 + 0.35 * r()); L.card(o, X, Y, heart, [d, d, d]); }
  }
  return { wood: W.geometry(), leaf: L.geometry() };
}
export const PINE_GREEN = [0x8d9a78, 0x84937a, 0x97a07c];
export function build() { const { wood, leaf } = pineGeometry(1, 0), g = new Group(), m = new Mesh(wood, barkMaterial('pine')), l = new Mesh(leaf, leafMaterial('pine').clone()); l.material.color.set(PINE_GREEN[0]); m.castShadow = l.castShadow = true; g.add(m, l); return g; }
