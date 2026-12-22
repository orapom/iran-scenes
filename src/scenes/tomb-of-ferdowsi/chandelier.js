// The chandelier over the grave: two tiers of curved arms with candle lamps and hanging glass drops, on a long chain
// from the top of the tiled shaft (r070).
import { TorusGeometry, CylinderGeometry, SphereGeometry, OctahedronGeometry, Mesh, Group, InstancedMesh, Object3D, MeshBasicMaterial, LatheGeometry, Vector2 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { bake, lit } from './glow.js';
import { glows } from './lamps.js';

export const meta = {
  id: 'tomb-of-ferdowsi/chandelier', name: { fa: 'چلچراغ', en: 'Chandelier' }, kind: 'prop', place: 'tomb-of-ferdowsi', made: 'code', size: { w: 2.4, d: 2.4, h: 2.3 },
  sources: ['places/tomb-of-ferdowsi/NOTES.md#the-hall-under-the-terrace'], budget: { tris: 30000 },
};
// its foot at y = 0; the chain runs up `chain` metres
export function chandelier(chain = 0) {
  const g = new Group(), M = [], tips = [], drops = [], po = new Object3D();
  M.push(new LatheGeometry([[0, 0], [0.05, 0.03], [0.09, 0.1], [0.05, 0.2], [0.03, 0.35], [0.08, 0.5], [0.1, 0.6], [0.04, 0.7], [0.03, 1.1], [0.09, 1.25], [0.05, 1.4], [0.02, 1.6], [0, 1.6]].map(([x, y]) => new Vector2(x, y)), 14));
  for (const [n, R, y, o] of [[10, 1.1, 0.45, 0], [6, 0.62, 1.05, 0.3]]) for (let k = 0; k < n; k++) {
    const a = k / n * 6.283 + o, arc = new TorusGeometry(R / 2, 0.014, 6, 14, Math.PI); arc.rotateZ(Math.PI); arc.scale(1, 0.55, 1); arc.translate(R / 2, y + 0.1, 0); arc.rotateY(-a); M.push(arc);
    const x = Math.cos(a) * R, z = Math.sin(a) * R; M.push(new CylinderGeometry(0.06, 0.03, 0.04, 10).translate(x, y + 0.12, z), new CylinderGeometry(0.016, 0.016, 0.16, 8).translate(x, y + 0.22, z)); tips.push([x, y + 0.34, z]);
    for (let q = 0; q < 6; q++) { const b = q / 6 * 6.283; drops.push([x + Math.cos(b) * 0.055, y + 0.05 - (q % 2) * 0.05, z + Math.sin(b) * 0.055]); }
    for (let q = 1; q < 6; q++) { const t = q / 6, yy = y + 0.1 - Math.sin(t * Math.PI) * R * 0.275; drops.push([x * t, yy - 0.06, z * t]); }
  }
  for (let y = 1.62; y < 1.6 + chain; y += 0.075) { const l = new TorusGeometry(0.026, 0.007, 4, 8); l.scale(0.7, 1.35, 1); l.rotateY((Math.round(y / 0.075) % 2) * Math.PI / 2); l.translate(0, y, 0); M.push(l); }
  const metal = new Mesh(bake(mergeGeometries(M.map((q) => { q.deleteAttribute('uv'); return q.index ? q.toNonIndexed() : q; })), null, 0.55), lit({ color: 0x9a8a70 })); g.add(metal);
  const glass = new InstancedMesh(new OctahedronGeometry(0.02, 0).scale(0.8, 1.7, 0.8), new MeshBasicMaterial({ color: 0xfff3dc, transparent: true, opacity: 0.55, fog: false }), drops.length); drops.forEach(([x, y, z], i) => { po.position.set(x, y, z); po.rotation.set(0, i, 0); po.updateMatrix(); glass.setMatrixAt(i, po.matrix); }); g.add(glass);
  const fl = new InstancedMesh(new SphereGeometry(0.02, 6, 6).scale(0.8, 2.0, 0.8), new MeshBasicMaterial({ color: 0xffdf9e, fog: false, toneMapped: false }), tips.length); tips.forEach(([x, y, z], i) => { po.position.set(x, y, z); po.updateMatrix(); fl.setMatrixAt(i, po.matrix); }); g.add(fl);
  const h = glows(tips.flat(), 0.42, 0xffd9a0); h.visible = true; h.material.opacity = 0.8; h.material.fog = false; g.add(h);
  return g;
}
export function build() { return chandelier(0.6); }
