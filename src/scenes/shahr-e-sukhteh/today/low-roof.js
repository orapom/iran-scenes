// The second, low roof: poles and brush laid flat from wall to wall over one room at the top of a dig, thick with mud (photos c2019-16, -22). Over which room is ours.
import { BoxGeometry, CylinderGeometry, Group, InstancedMesh, Mesh, MeshLambertMaterial, Object3D } from 'three';
import { skin, build as material } from '../land/material.js';
import { bounced } from '../land/light.js';
export const meta = { id: 'shahr-e-sukhteh/low-roof', name: { fa: 'سقف کوتاه حفاظتی', en: 'Low roof over a room' }, kind: 'building-part', place: 'shahr-e-sukhteh', made: 'code', size: { w: 4.2, d: 3.2, h: 0.35 }, sources: ['src/scenes/shahr-e-sukhteh/PLAN.md#today'], budget: { tris: 1400 } };
export const ROOM = [707.3, -204.8, 0.1];
export function lowRoof(mat, w = 4.2, d = 3.2) {
  const G = new Group(), n = 13, L = new InstancedMesh(new CylinderGeometry(0.05, 0.042, 1, 7), bounced(new MeshLambertMaterial({ color: '#7a6047' })), n), o = new Object3D(); for (let i = 0; i < n; i++) { const v = Math.sin(i * 91.7) * 0.5; o.position.set(((i + 0.5) / n - 0.5) * w * 0.94, 0.05, v * 0.12); o.rotation.set(Math.PI / 2, 0, v * 0.05); o.scale.set(1, d + 0.25 + v * 0.3, 1); o.updateMatrix(); L.setMatrixAt(i, o.matrix); } L.castShadow = true; L.computeBoundingSphere(); G.add(L);
  const g = new BoxGeometry(w, 0.16, d, 22, 1, 16), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), e = Math.sin(x * 3.1 + z * 2.3) * 0.03 + Math.sin(x * 7.7 - z * 5.1) * 0.018; P.setXYZ(i, x * (1 + 0.02 * Math.sin(z * 6)), 0.19 + y * (y > 0 ? 1 : 0.7) + (y > 0 ? e - 0.05 * (x * x / (w * w) + z * z / (d * d)) * 2 : 0), z * (1 + 0.025 * Math.sin(x * 5))); } g.computeVertexNormals(); const m = new Mesh(skin(g), mat); m.castShadow = m.receiveShadow = true; G.add(m); G.name = 'low-roof'; return G;
}
export function build(ctx) { return lowRoof(material(ctx)); }
