// The modern shelters, today only: the long shed over the mosaic court's SE piers, white corrugated sheet on slim tan
// posts, its underside ribbed (f190, b111; 20.5 x 7.5 m in the satellite picture), and the small white sheet over the stucco of the
// hall's NW arm (satellite picture, b105); with them the scaffold in the hall's standing door (f110, f029, b017).
import { Group, Mesh, MeshStandardMaterial, BufferGeometry, Float32BufferAttribute, InstancedMesh, CylinderGeometry, Object3D, Color } from 'three';

export const meta = {
  id: 'bishapur/palace-shelters', name: { fa: 'سایه‌بان‌ها و داربست', en: 'Palace: the modern shelters and the scaffold' },
  kind: 'prop', place: 'bishapur', made: 'code',
  size: { w: 45, d: 40, h: 5.6 },
  sources: ['f190', 'f183', 'b105', 'b111', 'f110', 'satellite picture z18'],
  budget: { tris: 9000 },
};

export function build(ctx = {}) {
  const G = new Group(); G.name = 'palace-shelters'; if (ctx.era === 'complete') return G;
  // a corrugated sheet x0..x1, z0..z1, ribs across the slope, y along z
  const sheet = (x0, x1, z0, z1, y0, y1, pitch) => {
    const n = Math.round((x1 - x0) / pitch), P = [], I = [], Y = (i) => (i % 2 ? 0.035 : 0);
    for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; P.push(x, y0 + Y(i), z0, x, y1 + Y(i), z1); if (i < n) { const a = i * 2; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } }
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setIndex(I); const f = g.toNonIndexed(); f.computeVertexNormals(); return f;
  };
  const white = new MeshStandardMaterial({ color: 0xe2e3de, roughness: 0.55, metalness: 0.15, side: 2 }), tan = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.6, metalness: 0.3 });
  const add = (g, m) => { const o = new Mesh(g, m); o.castShadow = o.receiveShadow = true; G.add(o); return o; };
  add(sheet(-46.3, -25.3, 14.2, 21.9, 4.75, 4.35, 0.16), white); add(sheet(-8.6, -4.1, -17.4, -9.2, 4.35, 4.15, 0.16), white);
  // posts, beams, purlins and the scaffold as rods between two points: [ax, ay, az, bx, by, bz, radius]
  const R = [], rod = (...a) => R.push(a);
  for (let i = 0; i <= 5; i++) { const x = -45.9 + i * 4.04; rod(x, 0, 14.5, x, 4.62, 14.5, 0.05); rod(x, 0, 21.3, x, 4.3, 21.3, 0.05); rod(x, 4.6, 14.2, x, 4.26, 21.9, 0.045); rod(x, 4.05, 14.5, x, 4.42, 17.5, 0.025); }
  for (let k = 0; k < 6; k++) rod(-46.3, 4.68 - k * 0.075, 14.3 + k * 1.5, -25.3, 4.68 - k * 0.075, 14.3 + k * 1.5, 0.035);
  for (const x of [-8.4, -4.35]) for (const z of [-17.1, -13.3, -9.5]) rod(x, 0, z, x, 4.3, z, 0.04);
  for (const z of [-17.1, -13.3, -9.5]) rod(-8.6, 4.2, z, -4.1, 4.2, z, 0.035);
  for (const x of [19.1, 20.4]) { for (const z of [-0.62, 0.62]) rod(x, 0, z, x, 5.0, z, 0.025); for (const y of [0.7, 2.2, 2.9, 3.6, 4.3]) rod(x, y, -0.8, x, y, 0.8, 0.022); }
  for (const z of [-0.62, 0.62]) for (const y of [2.1, 3.5, 4.7]) rod(18.9, y, z, 20.6, y, z, 0.022);
  for (const [z, y] of [[-2.2, 7.4], [-3.9, 7.1], [0.9, 7.8]]) rod(19.8, 5, z, 19.8, y + 0.4, z + 0.05, 0.02);   // the iron bars standing out of the wall's top
  const SC = R.findIndex((q) => q[0] === 19.1), im = new InstancedMesh(new CylinderGeometry(1, 1, 1, 6), tan, R.length), c = new Color(), o = new Object3D(), up = o.up.clone();
  R.forEach(([ax, ay, az, bx, by, bz, r], i) => { const l = Math.hypot(bx - ax, by - ay, bz - az); o.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2); const d = o.position.clone().set((bx - ax) / l, (by - ay) / l, (bz - az) / l); o.quaternion.setFromUnitVectors(up.set(0, 1, 0), d); o.scale.set(r, l, r); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, i >= SC ? c.set(0x4a4641) : c.set(0x9a8560)); });   // the scaffold bare rusty steel (f029)
  im.castShadow = true; im.receiveShadow = true; G.add(im);
  return G;
}
