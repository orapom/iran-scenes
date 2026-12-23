// The round clay ovens (or jars) let into the floors of the rooms, ten on plan 9, 0.6-0.7 m across; the plan does not say which they are.
// Modelled as a baked clay ring standing a hand's breadth out of the floor, choked with earth.
import { LatheGeometry, Vector2, Mesh, MeshStandardMaterial, InstancedMesh, Object3D, Color } from 'three';
import { groundY } from '../site.js';
import { OVENS, xz, K } from './plan.js';

export const meta = { id: 'bishapur/rooms-oven', name: { fa: 'تنور یا خمرهٔ گلی', en: 'Clay oven or jar in the floor' }, kind: 'prop', place: 'bishapur', made: 'code', size: { w: 0.66, d: 0.66, h: 0.25 }, sources: ['p2-plan9'], budget: { tris: 500 } };
export function ovens(mat) {
  const p = [[0.0, -0.06], [0.7, -0.05], [0.84, 0.02], [0.86, 0.22], [0.9, 0.27], [0.97, 0.26], [1.0, 0.2], [1.03, 0.05], [1.12, -0.08]].reverse().map(([x, y]) => new Vector2(x, y)), g = new LatheGeometry(p, 28), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const a = Math.atan2(P.getZ(i), P.getX(i)); if (P.getY(i) > 0.1) P.setY(i, P.getY(i) - Math.max(0, Math.sin(a * 2.0 + 1) * 0.07 + Math.sin(a * 5) * 0.025)); } g.computeVertexNormals();
  const m = new InstancedMesh(g, mat, OVENS.length), o = new Object3D(), c = new Color(); OVENS.forEach(([x, y, r], i) => { const [X, Z] = xz(x, y), q = r / K; o.position.set(X, groundY(X, Z) + 0.02, Z); o.rotation.y = i * 1.7; o.scale.set(q, 0.8 + (i % 3) * 0.25, q); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.setRGB(1.05, 0.8, 0.6).multiplyScalar(0.85 + (i % 4) * 0.08)); }); m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); return m;
}
export function build(ctx = {}) { const m = ovens(ctx.stone || new MeshStandardMaterial({ color: '#c39a78', roughness: 0.95 })), o = new Mesh(m.geometry, m.material); o.scale.set(0.33, 1, 0.33); return o; }
