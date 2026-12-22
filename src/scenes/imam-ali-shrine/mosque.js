// Al-Ra's mosque, joined to the shrine's west side (p01, TM pp.82, 91: rebuilt in 2006 on 24 columns), outside: its
// mass between the shrine block and the west arcade, and its flat roof with the small turquoise-blue domes and gilded
// finials of the aerial photos (b07, b10). Its prayer hall (6 rows of 4 columns on p01) is for a later pass.
import { Group, Mesh, LatheGeometry, Vector2, CylinderGeometry, SphereGeometry, InstancedMesh, Object3D, MeshStandardMaterial } from 'three';
import { MOSQUE, COURT, BLOCK, ARC_D } from './plan.js';
import { shared } from './context.js';
import { boxGeometry } from './arcade.js';

export const meta = {
  id: 'imam-ali-shrine/mosque', name: { fa: 'مسجد الرأس', en: "Al-Ra's mosque (outside)" },
  kind: 'building', place: 'imam-ali-shrine', made: 'code',
  size: { w: 28, d: 41.2, h: 14.9 },
  sources: ['src/scenes/imam-ali-shrine/PLAN.md#al-ras-mosque', 'reference photos p01, b07, b10 (SOURCES.md)'],
  budget: { tris: 12000 },
};

export function build(ctx) {
  const { M } = shared(ctx), Q = MOSQUE, root = new Group(); root.name = 'mosque';
  const mass = new Mesh(boxGeometry(Q.x0, BLOCK.x0 - 0.5, 0, Q.h, BLOCK.z0 + 0.06, BLOCK.z1 - 0.06), M.brick); mass.castShadow = true;
  const roof = new Mesh(boxGeometry(Q.x0, BLOCK.x0, Q.h - 0.02, Q.h + 0.05, BLOCK.z0 + 0.06, BLOCK.z1 - 0.06), M.roof); roof.receiveShadow = true; root.add(mass, roof);
  // ribbed blue domes in rows over the hall
  const blue = new MeshStandardMaterial({ color: '#3f93a8', roughness: 0.4 });
  const dg = new LatheGeometry([[1.75, 0], [1.72, 0.3], [1.45, 0.72], [0.95, 1.08], [0.4, 1.3], [0, 1.36]].map(([r, y]) => new Vector2(r, y)), 32);
  { const p = dg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), k = 1 - 0.05 * Math.abs(Math.cos(Math.atan2(z, x) * 8)); p.setX(i, x * k); p.setZ(i, z * k); } dg.computeVertexNormals(); }
  const nx = 3, nz = 4, N = nx * nz, D = new InstancedMesh(dg, blue, N), R = new InstancedMesh(new CylinderGeometry(1.8, 1.85, 0.8, 16), M.stone, N), F = new InstancedMesh(new SphereGeometry(0.16, 8, 6), M.goldTrim, N), d = new Object3D();
  for (let i = 0; i < N; i++) {
    const x = -40.5 + (i % nx) * 9.3, z = -12.6 + Math.floor(i / nx) * 8.4;
    for (const [m, y] of [[R, Q.h + 0.4], [D, Q.h + 0.8], [F, Q.h + 2.3]]) { d.position.set(x, y, z); d.updateMatrix(); m.setMatrixAt(i, d.matrix); }
  }
  D.castShadow = true; root.add(D, R, F);
  void COURT; void ARC_D;
  return root;
}
