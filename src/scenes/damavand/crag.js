// The crag on the crater's eastern rim, the summit itself: broken red-brown lava blocks heaped along the edge.
import { InstancedMesh, MeshStandardMaterial, Object3D, Color, Group, IcosahedronGeometry } from 'three';
import { rng } from '../../tex.js';
import { addUniforms, hazeFrag } from './shade.js';
import { CRATER } from './heights.js';

export const meta = {
  id: 'damavand/summit-crag', name: { fa: 'صخره‌های قله', en: 'Summit crag' }, kind: 'terrain', place: 'damavand', made: 'code',
  size: { w: 120, d: 40, h: 8 }, sources: ['SOURCES.md crater-1.jpg', 'SOURCES.md summit-1.jpg'], budget: { tris: 42000 },
};

// a block with flat broken faces: a ball cut by random planes
function block(seed) {
  const r = rng(seed), g = new IcosahedronGeometry(1, 1), p = g.attributes.position, cuts = Array.from({ length: 13 }, () => { const u = r() * 2 - 1, a = r() * 6.2832, s = Math.sqrt(1 - u * u); return [s * Math.cos(a), u, s * Math.sin(a), 0.5 + r() * 0.34]; });
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); for (const [a, b, c, d] of cuts) { const k = a * x + b * y + c * z - d; if (k > 0) { x -= a * k; y -= b * k; z -= c * k; } } p.setXYZ(i, x, y, z); }
  g.computeVertexNormals(); return g;   // the ball's faces are separate, so the edges stay sharp
}

export function build({ height = () => 0 } = {}) {
  const g = new Group(), o = new Object3D(), c = new Color(), tint = ['#7d5a48', '#8f6b55', '#6b5146', '#9a7a62', '#5c4a42', '#87705f'];
  const m = new MeshStandardMaterial({ roughness: 1 }); m.onBeforeCompile = (sh) => { addUniforms(sh); sh.fragmentShader = hazeFrag(sh.fragmentShader); };
  const mid = Math.atan2(-0.66, 0.75);
  for (let k = 0; k < 4; k++) {
    const r = rng(77 + k), n = 100, K = new InstancedMesh(block(300 + k), m, n);
    for (let i = 0; i < n; i++) {
      const w = (r() + r() - 1), a = mid + w * 1.15, d = CRATER.r * (1.04 + (r() - 0.5) * 0.3), s = (0.5 + r() ** 2.2 * 3.6) * (1.1 - 0.6 * Math.abs(w)), x = CRATER.x + Math.cos(a) * d, z = CRATER.z + Math.sin(a) * d;
      o.position.set(x, height(x, z) + s * 0.12, z); o.rotation.set(r() * 6, r() * 6, r() * 6); o.scale.set(s, s * (0.7 + r() * 0.7), s * (0.7 + r() * 0.5)); o.updateMatrix(); K.setMatrixAt(i, o.matrix); K.setColorAt(i, c.set(tint[Math.floor(r() * 6)]).multiplyScalar(0.8 + r() * 0.35));
    }
    K.computeBoundingSphere(); g.add(K);
  }
  return g;
}
