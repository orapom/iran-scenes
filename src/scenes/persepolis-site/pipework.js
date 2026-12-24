// Small helpers for today's fittings: rods between two points, boxes, rails on posts, panes of glass; each list is merged into one mesh. Terrace metres.
import { BoxGeometry, BufferGeometry, CylinderGeometry, Float32BufferAttribute, Mesh, MeshStandardMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const flat = (q) => { const g = q.index ? q.toNonIndexed() : q; g.deleteAttribute('uv'); return g; };
export class Pipes {
  constructor() { this.g = []; }
  rod(p, q, r = 0.024, n = 6) { const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], L = Math.hypot(dx, dy, dz); if (L > 1e-3) this.g.push(flat(new CylinderGeometry(r, r, L, n, 1, true).rotateZ(-Math.acos(dy / L)).rotateY(-Math.atan2(dz, dx)).translate((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2))); return this; }
  // its middle at (x, y, z), turned by a about the upright
  box(x, y, z, w, h, d, a = 0) { this.g.push(flat(new BoxGeometry(w, h, d).rotateY(a).translate(x, y, z))); return this; }
  // a rail along points: posts every `every` metres, bars at the given heights
  rail(P, { h = 1.0, every = 2, bars = [1, 0.52], r = 0.024 } = {}) {
    for (let k = 1; k < P.length; k++) { const a = P[k - 1], b = P[k], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / every)); for (let i = k > 1 ? 1 : 0; i <= n; i++) { const t = i / n, p = a.map((v, c) => v + (b[c] - v) * t); this.rod(p, [p[0], p[1] + h, p[2]], r); } for (const q of bars) this.rod([a[0], a[1] + h * q, a[2]], [b[0], b[1] + h * q, b[2]], r * 0.9); }
    return this;
  }
  mesh(material, name, { cast = true, solid = true } = {}) { const m = new Mesh(mergeGeometries(this.g), material); m.name = name; m.castShadow = cast; m.receiveShadow = true; if (!solid) m.userData.noCollide = true; return m; }
}
// upright panes: [x0, z0, x1, z1, y0, y1, (y0 at the far end, y1 there)]; two metres' runs are cut into panes with a hand's gap
export function panes(L, { len = 1.9, gap = 0.03 } = {}) {
  const p = [], n = [];
  for (const [x0, z0, x1, z1, a, b, a2 = a, b2 = b] of L) { const D = Math.hypot(x1 - x0, z1 - z0), m = Math.max(1, Math.round(D / len)), nx = -(z1 - z0) / D, nz = (x1 - x0) / D;
    for (let i = 0; i < m; i++) { const s = i / m + gap / 2 / D, t = (i + 1) / m - gap / 2 / D, at = (k, y, y2) => [x0 + (x1 - x0) * k, y + (y2 - y) * k, z0 + (z1 - z0) * k], A = at(s, a, a2), B = at(t, a, a2), C = at(t, b, b2), E = at(s, b, b2); p.push(...A, ...B, ...C, ...A, ...C, ...E); for (let q = 0; q < 6; q++) n.push(nx, 0, nz); } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('normal', new Float32BufferAttribute(n, 3)); return g;
}
let gl = null; export const greenGlass = () => (gl ??= new MeshStandardMaterial({ color: 0x9cc2b4, roughness: 0.07, metalness: 0.15, transparent: true, opacity: 0.15, depthWrite: false, side: 2 }));
export const meta = {
  id: 'persepolis-site/pipework', name: { fa: 'نرده و شیشهٔ امروز', en: 'Today\'s rails and panes' }, kind: 'prop', place: 'persepolis-site', made: 'code',
  size: { w: 6, d: 0.1, h: 1.1 }, sources: ['places/persepolis-site/NOTES.md#from-the-official-sources'], budget: { tris: 400 },
};
export async function build() { const { Group } = await import('three'), g = new Group(); g.add(new Pipes().rail([[-3, 0, 0], [3, 0, 0]]).mesh(new MeshStandardMaterial({ color: 0x9a9d9c, metalness: 0.5, roughness: 0.4 }), 'rail'), new Mesh(panes([[-3, 0.05, 3, 0.05, 0.1, 1.1]]), greenGlass())); return g; }
