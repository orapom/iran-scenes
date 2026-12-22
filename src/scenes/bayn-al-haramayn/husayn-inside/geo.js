// Shapes the inside is made of, all with uv in metres: flat plates with openings, the inside faces of arches, tubes and lamp strings along an arch.
import { BufferGeometry, Float32BufferAttribute, Path, Shape, ShapeGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { archPts } from '../../../lib/shrine/arch.js';

export const meta = { id: 'bayn-al-haramayn/inside-geo', name: { fa: 'شکل‌های پایهٔ درون حرم', en: 'Basic shapes of the inside' }, kind: 'building-part', place: 'bayn-al-haramayn', made: 'code', sources: ['src/lib/shrine/README.md'], budget: { tris: 0 } };

export const rectP = (x0, x1, y0, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
// an arched opening's outline, bottom left, over the top, bottom right
export const archP = (cx, w, y0, spring, apex, n = 9, pow = 1.9) => archPts(cx - w / 2, cx + w / 2, y0, spring, apex, n, pow);
const trace = (P, pts) => { pts.forEach(([x, y], i) => (i ? P.lineTo(x, y) : P.moveTo(x, y))); P.closePath(); return P; };
// a flat plate in the plane z, with holes; uv = x, y in metres
export const plate = (pts, holes = [], z = 0) => { const s = trace(new Shape(), pts); s.holes = holes.map((h) => trace(new Path(), h)); return new ShapeGeometry(s).translate(0, 0, z); };
export const quads = (P, U, N) => { const g = new BufferGeometry().setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); if (N) g.setAttribute('normal', new Float32BufferAttribute(N, 3)); else g.computeVertexNormals(); return g; };
// the faces between a line at z0 and the same line at z1 (an arch's soffit, a reveal); flip turns them round
export function sweep(pts, z0, z1, flip = false, closed = false) {
  const P = [], U = []; let l = 0; const n = pts.length - (closed ? 0 : 1);
  for (let i = 0; i < n; i++) { let a = pts[i], b = pts[(i + 1) % pts.length]; const d = Math.hypot(b[0] - a[0], b[1] - a[1]), l1 = l + d, q = [[a, z0, l], [b, z0, l1], [b, z1, l1], [a, z1, l]], o = flip ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]; for (const k of o) { const [p, z, t] = q[k]; P.push(p[0], p[1], z); U.push(t, Math.abs(z - z0)); } l = l1; }
  return quads(P, U);
}
// a flat ribbon of width w following a line in the plane z, pushed out by off (lamp strings, borders); u runs along it, v 0..1 across it
export function ribbon(pts, w, off, z) {
  const P = [], U = []; let l = 0; const nrm = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]; });
  const at = (i, o) => [pts[i][0] + nrm[i][0] * o, pts[i][1] + nrm[i][1] * o, z];
  for (let i = 0; i < pts.length - 1; i++) { const l1 = l + Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]), q = [at(i, off), at(i, off + w), at(i + 1, off + w), at(i + 1, off)], t = [[l, 0], [l, 1], [l1, 1], [l1, 0]]; for (const k of [0, 2, 1, 0, 3, 2]) { P.push(...q[k]); U.push(...t[k]); } l = l1; }
  return quads(P, U);
}
export const join = (l) => mergeGeometries(l.map((g) => { const q = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(k)) q.deleteAttribute(k); return q; }));
// uv scaled and shifted: metres to one drawing of w x h metres that starts at (x, y)
export const fit = (g, x, y, w, h) => { const a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, (a.getX(i) - x) / w, (a.getY(i) - y) / h); return g; };
// a level rectangle at height y (up: seen from above), uv in metres
export const level = (u0, u1, v0, v1, y, up = true) => { const c = up ? [[u0, v0], [u0, v1], [u1, v1], [u0, v0], [u1, v1], [u1, v0]] : [[u0, v0], [u1, v1], [u0, v1], [u0, v0], [u1, v0], [u1, v1]]; return quads(c.flatMap(([a, b]) => [a, y, b]), c.flat(), c.flatMap(() => [0, up ? 1 : -1, 0])); };
