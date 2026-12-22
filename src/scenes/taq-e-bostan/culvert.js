// The low stone culvert where the spring's channel runs out under the walk to the pond: rough courses, a round mouth, a
// paved back that the walk crosses.
import { Shape, ExtrudeGeometry, Float32BufferAttribute } from 'three';
import { noise2, fbm } from '../../tex.js';
import { shared } from './context.js';
export const meta = {
  id: 'taq-e-bostan/culvert', name: { fa: 'آبگذر سنگی', en: 'Stone culvert' }, kind: 'building-part', place: 'taq-e-bostan', made: 'code',
  size: { w: 9.4, d: 5, h: 2.8 }, sources: ['refs itto-taghe-bustan-kermanshah, wm-01'], budget: { tris: 4000 },
};
export const CULVERT = { x: 42, z0: 3.6, z1: 8.4, w: 9.4, h: 1.5 };
export function build(ctx) {
  const T = shared(ctx), n = noise2(5411, 32), C = CULVERT, s = new Shape(), w = C.w / 2;
  s.moveTo(-w, -1.3); s.lineTo(1.0, -1.3); s.lineTo(1.0, -0.1); s.absarc(2.1, -0.1, 1.1, Math.PI, 0, true); s.lineTo(3.2, -1.3); s.lineTo(w, -1.3); s.lineTo(w - 0.2, C.h - 0.5); s.lineTo(w - 1.4, C.h - 0.05); s.lineTo(0, C.h); s.lineTo(-w + 1.3, C.h - 0.1); s.lineTo(-w, C.h - 0.6); s.closePath();
  const g = new ExtrudeGeometry(s, { depth: C.z1 - C.z0, steps: 8, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 2, curveSegments: 14 }), p = g.attributes.position, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = fbm(n, x * 0.8 + z, y + z * 0.7, 3), L = (0.7 + 0.5 * k) * (y < -0.3 ? 0.55 : 1); c.set([L * 0.8, L * 0.72, L * 0.62], i * 3); p.setXYZ(i, x + (k - 0.5) * 0.14, y + (fbm(n, x, z, 2) - 0.5) * 0.16, z + (fbm(n, y * 2 + 5, x * 1.2, 2) - 0.5) * 0.2); }
  g.setAttribute('color', new Float32BufferAttribute(c, 3)); g.computeVertexNormals(); const m = T.mesh(g, T.stone); m.position.set(C.x, 0, C.z0); return m;
}
