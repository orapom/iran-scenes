// The mosaic court's half-columns: rough stone under a thick coat of plaster, on a square base with a moulding of plaster between (report II pp. 78-79, g2-plan5: base 0.77 x 0.42 m, shaft about 0.54 m wide). Eight stand on each
// long side in the plan of 2017. Today only stumps are left (section B-B: 0.4 to 0.7 m, their round tops still in their coat); in 270 whole. Nothing of their upper part was found: a plain moulding under a level band, assumed.
import { Group, Mesh, BoxGeometry, LatheGeometry, Vector2, Matrix4, Matrix3, Vector3, BufferGeometry, Float32BufferAttribute, MeshStandardMaterial } from 'three';
import { COURT_COLS as K, TOP, mulberry } from './plan.js';

export const meta = {
  id: 'bishapur/palace-court-columns', name: { fa: 'نیم‌ستون‌های حیاط موزاییک', en: 'The mosaic court\'s half-columns' },
  kind: 'building-part', place: 'bishapur', made: 'code', size: { w: 0.77, d: 0.42, h: 5.6 },
  sources: ['g2-plan5-court', 'u-map-50', 'u-map-52', 'places/bishapur/NOTES.md#the-main-dig-reports-against-the-scene'], budget: { tris: 9000 },
};
const tint = (g, f) => { const p = g.attributes.position, c = []; for (let i = 0; i < p.count; i++) c.push(...f(p.getX(i), p.getY(i), p.getZ(i))); g.setAttribute('color', new Float32BufferAttribute(c, 3)); return g; };
// the forms set where they stand as one mesh (the plaster's grain is laid by place, which instancing would smear)
function spread(g, list) { const q = g.toNonIndexed(), P = [], N = [], C = [], U = [], v = new Vector3(), nm = new Matrix3(); for (const [m, k] of list) { nm.getNormalMatrix(m); for (let i = 0; i < q.attributes.position.count; i++) { v.fromBufferAttribute(q.attributes.position, i).applyMatrix4(m); P.push(v.x, v.y, v.z); v.fromBufferAttribute(q.attributes.normal, i).applyMatrix3(nm).normalize(); N.push(v.x, v.y, v.z); const c = q.attributes.color; C.push(c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k); U.push(0, 0); } } const o = new BufferGeometry(); for (const [n, a, s] of [['position', P, 3], ['normal', N, 3], ['color', C, 3], ['uv', U, 2]]) o.setAttribute(n, new Float32BufferAttribute(a, s)); return o; }
export const COLUMN = { r: 0.27, base: [0.77, 0.24, 0.42], h: 5.05 };
export function build(ctx = {}) {
  const G = new Group(), complete = ctx.era === 'complete', mat = ctx.plaster || new MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), r = mulberry(4471), M = new Matrix4(); G.name = 'palace-court-columns';
  const at = [...K.ne.map((z) => [K.xne, z, -1]), ...K.sw.map((z) => [K.xsw, z, 1])], white = (x, y, z) => { const side = Math.max(0, Math.min(1, z / 0.24)), k = (0.95 - 0.12 * Math.max(0, 1 - y / 0.7)) * (y > 5.1 ? 1 : 0.62 + 0.4 * side) * (x < 0 ? 0.93 : 1); return [k, k * 0.96, k * 0.89]; }, old = (x, y, z) => { const k = 0.62 + 0.25 * Math.abs(Math.sin(x * 31 + z * 17) * Math.sin(y * 23)); return [k * 0.92, k * 0.82, k * 0.69]; };
  const [bw, bh, bd] = COLUMN.base, R = COLUMN.r, put = (g, list, name, set) => { const m = new Mesh(spread(tint(g, complete ? white : old), list.map((q, i) => [set(q, i).clone(), complete ? 1 : 0.86 + r() * 0.26])), mat); m.castShadow = m.receiveShadow = true; m.name = name; G.add(m); };
  // the quarter turn that sets +z of a form out into the court; e: how far its middle stands out
  const pose = ([x, z, d], y, s = 1) => M.set(0, 0, d, x, 0, s, 0, y, -d, 0, 0, z, 0, 0, 0, 1);
  put(new BoxGeometry(bw, bh, bd * 2, 6, 2, 6).translate(0, bh / 2, 0), at, 'court-bases', (q) => pose(q, 0));
  if (complete) {
    const top = COLUMN.h, prof = [[0.345, bh], [0.355, bh + 0.05], [0.33, bh + 0.1], [0.285, bh + 0.14], [0.3, bh + 0.19], [R, bh + 0.24], [R - 0.02, top - 0.42], [R + 0.03, top - 0.38], [R + 0.03, top - 0.33], [R - 0.01, top - 0.3], [R + 0.03, top - 0.16], [R + 0.11, top - 0.05], [R + 0.13, top]];
    put(new LatheGeometry(prof.map((p) => new Vector2(...p)), 22, -Math.PI / 2, Math.PI), at, 'court-shafts', (q) => pose(q, 0)); put(new BoxGeometry(0.84, 0.16, 0.84).translate(0, top + 0.08, 0), at, 'court-abaci', (q) => pose(q, 0));
    const band = (x0, z0, x1, z1) => { const g = tint(new BoxGeometry(x1 - x0, 0.42, z1 - z0).translate((x0 + x1) / 2, top + 0.37, (z0 + z1) / 2), white), m = new Mesh(g, mat); m.castShadow = m.receiveShadow = true; m.name = 'court-band'; G.add(m); }; band(K.xne - 0.36, -29.63, K.xne, 17.9); band(K.xsw, -29.63, K.xsw + 0.36, 17.9); band(K.xsw, -29.63, K.xne, -29.27); void TOP;
  } else {
    const st = at.filter((q, i) => ![1, 6, 7, 9, 12, 15].includes(i)), g = new LatheGeometry([[0.33, 0.0], [0.3, 0.06], [R, 0.12], [R, 0.42], [R * 0.93, 0.6], [R * 0.72, 0.74], [R * 0.38, 0.83], [0, 0.86]].map((p) => new Vector2(...p)), 16, -Math.PI / 2, Math.PI), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const k = 1 + (Math.sin(p.getX(i) * 23 + p.getY(i) * 11) + Math.sin(p.getZ(i) * 19 - p.getY(i) * 15)) * 0.1; p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k); } g.computeVertexNormals(); put(g, st, 'court-stumps', (q) => pose(q, bh - 0.02, 0.4 + r() * 0.55));
  }
  return G;
}
