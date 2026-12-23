// The wire fence round the cemetery squares: rusty angle posts and five wires (paper C fig. 8); and the low posts with a
// rope that keep visitors off the walls by Building 1 (photos c2016-11, -13, -14).
import { BoxGeometry, BufferGeometry, CylinderGeometry, Float32BufferAttribute, Group, InstancedMesh, LineBasicMaterial, LineSegments, MeshLambertMaterial, Object3D } from 'three';
import { bounced } from '../land/light.js';
export const meta = { id: 'shahr-e-sukhteh/fence', name: { fa: 'حصار سیمی و طناب', en: 'Wire fence and rope' }, kind: 'prop', place: 'shahr-e-sukhteh', made: 'code', size: { w: 9, d: 0.1, h: 1.7 }, sources: ['src/scenes/shahr-e-sukhteh/PLAN.md#cemetery'], budget: { tris: 4000 } };
export function fence(line, height, { gap = 3, h = 1.65, wires = [0.25, 0.6, 0.95, 1.3, 1.58], post = 'angle', color = '#8d6a54', sag = 0 } = {}) {
  const pts = []; for (let i = 1; i < line.length; i++) { const [a, b] = [line[i - 1], line[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / gap)); for (let k = i === 1 ? 0 : 1; k <= n; k++) pts.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); }
  const G = new Group(), g = post === 'angle' ? new BoxGeometry(0.045, h + 0.4, 0.045) : new CylinderGeometry(0.035, 0.045, h + 0.4, 7), m = new InstancedMesh(g, bounced(new MeshLambertMaterial({ color })), pts.length), o = new Object3D(), P = [];
  pts.forEach((p, i) => { const y = height(p[0], p[1]); p.push(y); o.position.set(p[0], y + h / 2 - 0.2, p[1]); o.rotation.set(Math.sin(i * 5.1) * 0.05, i, Math.sin(i * 3.7) * 0.05); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
  for (let i = 1; i < pts.length; i++) for (const w of wires) { const a = pts[i - 1], b = pts[i], k = sag ? 5 : 1; for (let q = 0; q < k; q++) for (const t of [q / k, (q + 1) / k]) P.push(a[0] + (b[0] - a[0]) * t, a[2] + (b[2] - a[2]) * t + w - 4 * sag * t * (1 - t), a[1] + (b[1] - a[1]) * t); }
  const l = new BufferGeometry(); l.setAttribute('position', new Float32BufferAttribute(P, 3)); const w = new LineSegments(l, new LineBasicMaterial({ color: sag ? '#8a7a5e' : '#5d5148', transparent: true, opacity: sag ? 0.95 : 0.55 }));
  m.castShadow = true; m.computeBoundingSphere(); G.add(m, w); G.name = 'fence'; return G;
}
export function build() { return fence([[-4.5, 0], [4.5, 0]], () => 0); }
