// Potted geraniums (Pelargonium zonale, the courtyard's flowers in r23, r27, r28): clay pots of several sizes, an uneven mound of
// round scalloped leaves (leaf cards, ./foliage.js), flower heads of red, pink, salmon or white held over them, some pots
// with none. Three plants, instanced with their own turn, size and dye.
import { Group, InstancedMesh, LatheGeometry, CylinderGeometry, Vector2, Vector3, Matrix4, Quaternion, Color, MeshStandardMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { glassPatch, lightUniforms } from '../light.js';
import { shell, material } from './foliage.js';
import { rng } from '../../../tex.js';

export const meta = {
  id: 'nasir-al-mulk/geranium', name: { fa: 'شمعدانی گلدانی', en: 'Potted geranium' }, kind: 'plant', place: 'nasir-al-mulk', made: 'code',
  size: { w: 0.5, d: 0.5, h: 0.7 }, sources: ['SOURCES.md r23 r27 r28', 'NOTES.md#planting'], budget: { tris: 260 },
};
const FLOWER = ['#c81624', '#d42a3c', '#d8506a', '#c81624', '#e07a6a', '#efe6e0', '#b81430'];
// spots: [[x, y, z, scale]]
export function build(ctx = {}, spots = [[0, 0, 0, 1]]) {
  const g = new Group(); g.name = 'geraniums'; const U = ctx.U || lightUniforms();
  const potG = new LatheGeometry([[0, 0], [0.105, 0], [0.115, 0.02], [0.148, 0.2], [0.166, 0.21], [0.168, 0.26], [0.15, 0.262], [0.14, 0.235], [0, 0.23]].map(([r, y]) => new Vector2(r, y)), 18);
  const pots = new InstancedMesh(potG, glassPatch(new MeshStandardMaterial({ roughness: 0.92 }), U, { key: 'gpot2', out: true }), spots.length), m = new Matrix4(), q = new Quaternion(), up = new Vector3(0, 1, 0), c = new Color();
  const by = [[], [], []]; spots.forEach((s, i) => { const R = rng(i * 7 + 3), turn = R() * 6.28, k = (s[3] ?? 1) * (0.82 + R() * 0.36), p = new Vector3(s[0] + (R() - 0.5) * 0.06, s[1], s[2] + (R() - 0.5) * 0.06); by[i % 3].push({ p, turn, k, f: FLOWER[R() * 7 | 0] }); pots.setMatrixAt(i, m.compose(p, q.setFromAxisAngle(up, turn), new Vector3(k, k * (0.85 + R() * 0.3), k))); pots.setColorAt(i, c.setHSL(0.055 + R() * 0.03, 0.28 + R() * 0.16, 0.24 + R() * 0.14)); });
  pots.name = 'geranium-pots'; g.add(pots);
  by.forEach((L, v) => {
    if (!L.length) return; const R = rng(v + 11), green = (r, h) => { const y = r() < 0.1 ? 1 : 0, b = 0.7 + r() * 0.6, t = r(); return [(0.15 + 0.10 * t) * b + y * 0.3, (0.27 + 0.05 * t) * b + y * 0.16, 0.07 * b]; };
    const lean = [[0.17, 0.15, 0.2], [0.21, 0.19, 0.17], [0.15, 0.22, 0.16]][v], shoots = 7 + v,   // loose: a few shoots leaning out at their own heights, leaves at their ends, gaps between them (r23, r28, r38)
      leaves = mergeGeometries([shell(16, [lean[0] * 0.55, 0.09, lean[2] * 0.55], 0.30, 0.15, { seed: v + 5, lo: -0.5, color: green, inner: 0.4 }), ...Array.from({ length: shoots }, (_, i) => { const a = i * 2.4 + v * 1.3, o = 0.09 + R() * 0.12, up = 0.27 + R() * 0.24; return shell(7, [0.075, 0.05, 0.075], 0, 0.125 + R() * 0.05, { seed: v * 20 + i, lo: -0.3, color: green, inner: 0.5, tilt: 0.45 }).translate(Math.cos(a) * o * lean[0] * 5.4, up, Math.sin(a) * o * lean[2] * 5.4); })]);
    const nf = [5, 3, 7][v], heads = [], stalks = []; for (let i = 0; i < nf; i++) { const a = i * 2.4 + v, r = 0.05 + R() * 0.14, x = Math.cos(a) * r, z = Math.sin(a) * r, h = 0.5 + R() * 0.14; heads.push(shell(5, [0.028, 0.024, 0.028], h, 0.085, { seed: i + v * 9, lo: -0.5, tilt: 0.3 }).translate(x, 0, z)); const s = new CylinderGeometry(0.004, 0.005, 0.24, 4).toNonIndexed().translate(x, h - 0.12, z); s.setAttribute('color', s.attributes.normal.clone()); const col = s.attributes.color; for (let j = 0; j < col.count; j++) col.setXYZ(j, 0.16, 0.28, 0.08); s.attributes.uv.array.fill(0.5); stalks.push(s); }
    for (const [geo, mat, name, tint] of [[mergeGeometries([leaves, ...stalks]), material('geranium'), 'leaves', false], [mergeGeometries(heads), material('flower'), 'flowers', true]]) {
      const im = new InstancedMesh(geo, mat, L.length); L.forEach((s, i) => { im.setMatrixAt(i, m.compose(s.p, q.setFromAxisAngle(up, s.turn), new Vector3(s.k, s.k, s.k))); im.setColorAt(i, tint ? c.set(s.f) : c.setScalar(0.85 + (i * 37 % 10) * 0.04)); }); im.name = `geranium-${name}-${v}`; g.add(im);
    }
  });
  for (const im of g.children) { im.castShadow = im.receiveShadow = true; im.userData.noCollide = im !== pots; }
  return g;
}
