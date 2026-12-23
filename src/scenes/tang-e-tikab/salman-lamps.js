// Lamps of Salman Park: tall grey posts with two or three floodlights on the lawns (salman-park-of-kazerun-6.jpg, -13.jpg), garden lanterns along the ways,
// the concrete poles with their wires beside the promenade (salman-park-of-kazerun-7.jpg, -8.jpg, -16.jpg), and the white bowed rail towards the square.
// The kinds are the photographs'; most of the places are inference.
import { Group, InstancedMesh, Matrix4, LineSegments, LineBasicMaterial, BufferGeometry, Float32BufferAttribute } from 'three';
import { Kit, plain, along, lengthOf } from './kit.js';
import { groundAt } from './parts.js';
import { lanternKit } from './furniture.js';
import { PMASTS, PLAMPS } from './salman-plan.js';
import { axisAt, AXIS_LEN } from './salman-field.js';
export const meta = {
  id: 'tang-e-tikab/salman-lamps', name: { fa: 'چراغ‌های پارک سلمان', en: 'Lamps of Salman Park' }, kind: 'prop', place: 'tang-e-tikab', made: 'code',
  size: { w: 200, d: 330, h: 9.6 }, sources: ['places/tang-e-tikab/NOTES.md#salman-park'], budget: { tris: 30000 },
};
export const PPOLES = [6, 36, 66, 96, 126, 152].map((s) => axisAt(Math.min(s, AXIS_LEN), -15.6)), RAIL = [[-117.4, 191.6], [-104, 202], [-90.4, 211.2]];
export function build(ctx) {
  const g = new Group(), k = new Kit(), W = [], M = new Matrix4();
  for (const [x, z] of PMASTS) { k.at(x, groundAt(x, z), z, x).of(2).color('#c9c2b2').box(0, 0, 0, 0.6, 0.5, 0.6); k.of(0).color('#8f9697').tube([[0, 0, 0, 0.1], [0, 9, 0, 0.06]], 9); k.color('#24282a').tube([[-0.45, 9, 0, 0.03], [0.45, 9, 0, 0.03]], 5); for (const e of [-0.42, 0, 0.42]) { k.of(0).color('#24282a').box(e, 9.18, 0.05, 0.34, 0.3, 0.14, e); k.of(9).color('#f2f4ff').box(e + 0.09 * e, 9.16, 0.13, 0.28, 0.24, 0.02, e).of(0); } }
  PPOLES.forEach(([x, z], i) => { const y = groundAt(x, z), H = 8.6; k.at(x, y, z, 0.7).of(2).color('#b9b3a4'); k.tube([[0, -0.3, 0, 0.19], [0, H, 0, 0.11]], 4); k.of(0).color('#55585a').box(0, H - 0.25, 0, 1.9, 0.08, 0.08); k.color('#c9cbc8').tube([[0, 6.4, 0, 0.03], [0, 7, 0.9, 0.028], [0, 7.1, 1.5, 0.026]], 6); k.of(9).color('#ffe3ae').box(0, 7.06, 1.65, 0.2, 0.03, 0.42).of(0); if (i) { const p = PPOLES[i - 1], py = groundAt(...p); for (const e of [-0.85, 0, 0.85]) for (let j = 0; j < 10; j++) for (const f of [j / 10, (j + 1) / 10]) W.push(p[0] + (x - p[0]) * f + e * 0.76, py + (y - py) * f + H - 0.2 - 2.4 * f * (1 - f), p[1] + (z - p[1]) * f - e * 0.64); } });
  // the rail: crossed bows between low posts
  { k.m = null; const T = lengthOf(RAIL), n = Math.round(T / 2); for (let i = 0; i < n; i++) { const a = along(RAIL, i * T / n), b = along(RAIL, (i + 1) * T / n), ya = groundAt(a[0], a[1]), yb = groundAt(b[0], b[1]); k.of(0).color('#e8e6dd').tube([[a[0], ya - 0.1, a[1], 0.04], [a[0], ya + 0.95, a[1], 0.04]], 7); k.tube([[a[0], ya + 0.9, a[1], 0.028], [b[0], yb + 0.9, b[1], 0.028]], 6, false); for (const [p, q] of [[0.1, 0.86], [0.86, 0.1]]) k.tube(Array.from({ length: 6 }, (_, j) => { const u = j / 5; return [a[0] + (b[0] - a[0]) * u, ya + (yb - ya) * u + p + (q - p) * u + 0.12 * Math.sin(u * 6.283), a[1] + (b[1] - a[1]) * u, 0.02]; }), 5, false); } }
  const L = new InstancedMesh(lanternKit().mesh(null).geometry, plain(ctx), PLAMPS.length); PLAMPS.forEach(([x, z], i) => L.setMatrixAt(i, M.makeTranslation(x, groundAt(x, z), z))); L.castShadow = true;
  const B = new BufferGeometry(); B.setAttribute('position', new Float32BufferAttribute(W, 3)); g.add(k.mesh(plain(ctx), 'salman-lamps'), L, new LineSegments(B, new LineBasicMaterial({ color: 0x2b2c2d }))); return g;
}
