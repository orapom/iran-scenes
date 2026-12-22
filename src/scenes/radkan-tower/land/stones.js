// Loose stones on the gravel: many small ones where the visitor stands at the opening, a few larger along the fence and the wall.
import { InstancedMesh, IcosahedronGeometry, Matrix4, Quaternion, Vector3, Euler, Color } from 'three';
import { rng } from '../../../tex.js';
import { WALL, inPoly } from './plan.js';
import { landMaterial } from './shade.js';

export const meta = {
  id: 'radkan-tower/stones', name: { fa: 'سنگ‌ریزه‌ها', en: 'Loose stones' }, kind: 'prop', place: 'radkan-tower', made: 'code',
  size: { w: 110, d: 115, h: 0.15 }, sources: ['photos o03, c05, c12'], budget: { tris: 45000 },
};
export function build() {
  const r = rng(77), n = 1900, g = new IcosahedronGeometry(1, 0), p = g.attributes.position, seen = {};
  for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map((v) => v.toFixed(2)).join(); const s = (seen[k] ||= 0.72 + r() * 0.5); p.setXYZ(i, p.getX(i) * s, p.getY(i) * s, p.getZ(i) * s); } g.computeVertexNormals();
  const o = new InstancedMesh(g, landMaterial({ key: 'stones', wrap: 0.1 }), n), M = new Matrix4(), q = new Quaternion(), e = new Euler(), v = new Vector3(), s = new Vector3(), c = new Color();
  for (let i = 0; i < n; i++) { let x, z, h; do { const near = i < 1350, a = near ? 2.05 + (r() - 0.5) * 2.2 : r() * 6.28, d = near ? 1.5 + r() * r() * 19 : 16 + r() * 50; x = (near ? -32 : 0) + (near ? Math.sin(a) : Math.cos(a)) * d; z = (near ? -18.5 : 0) + (near ? -Math.cos(a) : Math.sin(a)) * d; h = near ? 0.008 + r() * r() * 0.024 : 0.02 + r() * r() * 0.07; } while (!inPoly(WALL, x, z) || Math.hypot(x, z) < 15.2);
    e.set(r() * 6, r() * 6, r() * 6); s.set(h * (0.8 + r() * 0.5), h * (0.5 + r() * 0.3), h); o.setMatrixAt(i, M.compose(v.set(x, h * 0.25, z), q.setFromEuler(e), s)); const w = 0.2 + r() * 0.2; o.setColorAt(i, c.setRGB(w * 1.06, w, w * 0.88)); }
  o.name = 'stones'; o.receiveShadow = true; o.castShadow = false; o.frustumCulled = false; o.userData.noCollide = true; return o;
}
