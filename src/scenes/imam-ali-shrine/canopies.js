// The great tent roofs over the streets round the enclosure (b03, b07, b10, b11): buff membranes in a grid of shallow
// four-sided peaks on steel masts, along the north (two rows, wide), the east and the south sides, with gaps where the
// streets come in. Their outlines are read off the vertical photo b07 (0.546 m a pixel); the height is from b10 (D).
import { Group, Mesh, BufferGeometry, Float32BufferAttribute, InstancedMesh, CylinderGeometry, Object3D, MeshStandardMaterial, DoubleSide } from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { shared } from './context.js';

export const meta = {
  id: 'imam-ali-shrine/canopies', name: { fa: 'سایبان‌های خیابان‌های گرد حرم', en: 'Tent roofs over the streets' },
  kind: 'building', place: 'imam-ali-shrine', made: 'code',
  size: { w: 187, d: 192, h: 14.5 },
  sources: ['src/scenes/imam-ali-shrine/PLAN.md#surroundings', 'reference photos b03, b07, b10, b11 (SOURCES.md)'],
  budget: { tris: 4000 },
};
// x0, x1, z0, z1, cells along x and z
export const TENTS = [[-79, 7, -114, -70.5, 4, 2], [21, 107, -114, -70.5, 4, 2], [72, 98, -68, -10, 2, 6], [72, 98, 9, 78, 2, 7], [-36, 14, 51.5, 78, 5, 2], [-10 + 24, 72, 51.5, 78, 5, 2]];

export function build(ctx) {
  const { U } = shared(ctx), g = new Group(), P = [], posts = []; g.name = 'canopies';
  for (const [x0, x1, z0, z1, nx, nz] of TENTS) { const dx = (x1 - x0) / nx, dz = (z1 - z0) / nz, Y = 11.2; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const cx = x0 + (i + 0.5) * dx, cz = z0 + (j + 0.5) * dz, N = 6, at = (u, v) => { const r = Math.max(Math.abs(u), Math.abs(v)), h = 2.6 * Math.pow(1 - r, 1.5) - 0.5 * (1 - Math.min(Math.abs(u), Math.abs(v))) * r; return [cx + u * dx / 2, Y + h + 0.5, cz + v * dz / 2]; };
    for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) { const p = (k, l) => at((a + k) / N * 2 - 1, (b + l) / N * 2 - 1); P.push(...p(0, 0), ...p(1, 1), ...p(1, 0), ...p(0, 0), ...p(0, 1), ...p(1, 1)); } for (const [u, v] of [[-1, -1], [1, 1], [-1, 1], [1, -1]]) posts.push([cx + u * dx / 2 * 0.97, cz + v * dz / 2 * 0.97]); } }
  const geo = new BufferGeometry(); geo.setAttribute('position', new Float32BufferAttribute(P, 3)); { const g2 = mergeVertices(geo, 0.01); geo.copy(g2); } geo.computeVertexNormals(); const mat = new MeshStandardMaterial({ color: '#ddd2ba', roughness: 0.85, side: DoubleSide, emissive: '#ffd59a', emissiveIntensity: 0 }), m = new Mesh(geo, mat); m.castShadow = true; g.add(m);
  const c = new InstancedMesh(new CylinderGeometry(0.16, 0.2, 11, 8).translate(0, 6, 0), new MeshStandardMaterial({ color: '#d8d6cf', roughness: 0.5 }), posts.length), d = new Object3D(); posts.forEach(([x, z], i) => { d.position.set(x, 0, z); d.updateMatrix(); c.setMatrixAt(i, d.matrix); }); g.add(c);
  g.traverse((o) => { o.userData.noCollide = true; }); g.userData.applyColors = () => { mat.emissiveIntensity = 0.1 * U.uLamp.value; }; return g;
}
