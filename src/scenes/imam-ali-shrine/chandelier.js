// The crystal chandeliers of the interior (d02, d05, d08, d10, d11): tiers of glowing drops on rings round a gilt stem;
// a small one for the riwaqs, the green glass ones before the corners of the tomb chamber, and the great one, about
// 4 m across and 7 m tall, that hangs under the inner dome. The drops are one instanced mesh per chandelier.
import { Group, Mesh, InstancedMesh, Object3D, OctahedronGeometry, CylinderGeometry, MeshBasicMaterial, Color } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { shared } from './context.js';

export const meta = {
  id: 'imam-ali-shrine/chandelier', name: { fa: 'لوستر بلور', en: 'Crystal chandelier' },
  kind: 'prop', place: 'imam-ali-shrine', made: 'code',
  size: { w: 4, d: 4, h: 7.6 },
  sources: ['src/scenes/imam-ali-shrine/PLAN.md#the-tomb-chamber', 'reference photos d05, d10, d11 (SOURCES.md)'],
  budget: { tris: 30000 },
};

const KINDS = {
  small: { rows: [[0, 0.12], [0.18, 0.75], [0.5, 0.95], [0.85, 0.6], [1.2, 0.72], [1.55, 0.32], [1.85, 0.4]], drop: 0.036, gap: 0.12, tint: ['#fff0d2', '#ffe0a8', '#ffffff'] },
  green: { rows: [[0, 0.1], [0.3, 0.8], [0.55, 1.0], [0.95, 0.7], [1.25, 0.78], [1.6, 0.4]], drop: 0.04, gap: 0.1, tint: ['#35c04e', '#1f8f38', '#b4ffb0'] },
  great: { rows: Array.from({ length: 36 }, (_, i) => { const t = i / 35; return [t * 7.2, t < 0.16 ? 0.35 + 1.6 * Math.sin(t / 0.16 * Math.PI / 2) : t < 0.72 ? 1.95 - 1.55 * Math.pow((t - 0.16) / 0.56, 1.15) : 0.4 + 0.55 * Math.sin((t - 0.72) / 0.28 * Math.PI * 0.8)]; }), drop: 0.05, gap: 0.125, tint: ['#ffe9bd', '#ffd48a', '#fffaf0'] },
};

// hung by its top at the origin
export function chandelier(M, kind = 'small', stem = 1) {
  const K = KINDS[kind], g = new Group(), d = new Object3D(), H = K.rows[K.rows.length - 1][0], pts = [], rings = [];
  for (const [y, r] of K.rows) { const n = Math.max(6, Math.round(r * 6.283 / K.gap)); for (let i = 0; i < n; i++) { const a = (i + (y * 7 % 1)) / n * 6.283; pts.push([Math.cos(a) * r, y - H - stem, Math.sin(a) * r]); } rings.push(new CylinderGeometry(r, r, 0.03, 20, 1, true).translate(0, y - H - stem + 0.07, 0)); }
  const m = new InstancedMesh(new OctahedronGeometry(K.drop).scale(1, 1.6, 1), new MeshBasicMaterial({ toneMapped: false }), pts.length), c = new Color();
  pts.forEach((p, i) => { d.position.set(...p); d.rotation.y = i; d.updateMatrix(); m.setMatrixAt(i, d.matrix); m.setColorAt(i, c.set(K.tint[(i * 7) % 3]).multiplyScalar(0.7 + ((i * 13) % 10) * 0.09)); });
  rings.push(new CylinderGeometry(0.03, 0.03, H + stem, 6).translate(0, -(H + stem) / 2, 0));
  const r = new Mesh(mergeGeometries(rings), M.goldIn); m.userData.noCollide = r.userData.noCollide = true;
  g.add(m, r); return g;
}
export function build(ctx) { return chandelier(shared(ctx).M, 'great'); }
