// Three farm ponds with earth banks: the one at the farm north-west of the tower and two farther off (satellite view).
import { Mesh, Shape, ShapeGeometry, Vector2, MeshStandardMaterial, Group, Color } from 'three';
import { PONDS } from './plan.js';
import { height } from './heights.js';

export const meta = {
  id: 'radkan-tower/ponds', name: { fa: 'استخرهای کشاورزی', en: 'Farm ponds' }, kind: 'water', place: 'radkan-tower', made: 'code',
  size: { w: 340, d: 300, h: 1 }, sources: ['places/radkan-tower/SOURCES.md'], budget: { tris: 60 },
};
export function build() {
  const g = new Group(); g.name = 'ponds'; const m = new MeshStandardMaterial({ color: 0x0c1c18, roughness: 0.08, metalness: 0, emissive: new Color(0, 0, 0) });
  for (const P of PONDS) { const x = P.reduce((s, p) => s + p[0], 0) / P.length, z = P.reduce((s, p) => s + p[1], 0) / P.length, s = new ShapeGeometry(new Shape(P.map(([a, b]) => new Vector2(a, -b)))); s.rotateX(-Math.PI / 2); const o = new Mesh(s, m); o.position.y = height(x, z) + 0.12; o.name = 'pond'; g.add(o); }
  g.userData.applyColors = (col) => { m.emissive.copy(col.sky2).multiplyScalar(0.32); }; return g;
}
