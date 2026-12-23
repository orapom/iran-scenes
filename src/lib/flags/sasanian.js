// A Sasanian standard as the reliefs at Naqsh-e Rostam show it behind the king: a lance with a cross-bar, three globes on short stems over it, a heavy tassel at
// each end. Read off the equestrian relief of Bahram II (relief III), where it stands beside the bearer's head: bar about two heads wide, globes most of a head.
// The stone has no colour: gold and red here are a guess.
import { BufferAttribute, Color, CylinderGeometry, Group, LatheGeometry, Mesh, SphereGeometry, SplineCurve, Vector2 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { bar, poleMaterial } from './pole.js';

export const meta = {
  id: 'shared/sasanian-standard', name: { fa: 'درفش ساسانی', en: 'Sasanian standard' }, kind: 'prop', place: 'shared', made: 'code', size: { w: 0.7, d: 0.2, h: 3 }, budget: { tris: 30000 },
  period: 'Sasanian, late 3rd century (Bahram II, 276 to 293)', grade: 'form: certain (carved beside the king); colours, metal and the lance below the hand: guess',
  sources: ['relief III, Naqsh-e Rostam: https://commons.wikimedia.org/wiki/File:Naqsh-e_Rostam_III_(3291730501).jpg', 'description of the reliefs: https://madainproject.com/naqsh_e_rostam'],
};
export function sasanianStandard(ctx, { h = 2.7, at = [0, 0, 0], turn = 0, red = '#8e1b1f', gold = '#c89a3c' } = {}) {
  const P = [], put = (g, col, metal) => { const q = g.index ? g.toNonIndexed() : g, n = q.attributes.position.count, k = new Color(col), C = new Float32Array(n * 3), U = q.attributes.uv; for (let i = 0; i < n; i++) { C.set([k.r, k.g, k.b], i * 3); U.setXY(i, metal, metal ? 0.38 : 0.85); } q.setAttribute('color', new BufferAttribute(C, 3)); P.push(q); };
  put(bar([0, 0, 0], [0, h, 0], 0.016, 0.014, 12), '#6b4a2c', 0); put(new SphereGeometry(0.035, 16, 10).translate(0, h - 0.16, 0), gold, 0.35); put(bar([-0.235, h, 0], [0.235, h, 0], 0.017, 0.017, 12), gold, 0.35);
  // the globes: ribbed, a little flattened (the middle one shows its ribs on the stone)
  for (const x of [-0.225, 0, 0.225]) { put(bar([x, h, 0], [x, h + 0.07, 0], 0.013, 0.02, 10), gold, 0.35); const g = new SphereGeometry(0.098, 40, 18), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), s = 1 + 0.035 * Math.cos(a * 14) * Math.hypot(p.getX(i), p.getZ(i)) / 0.098; p.setXYZ(i, p.getX(i) * s, p.getY(i) * 0.86, p.getZ(i) * s); } g.computeVertexNormals(); put(g.translate(x, h + 0.14, 0), gold, 0.35); }
  // the tassels: a cord, a knot, a full bell of threads drawn in at its foot
  for (const x of [-0.225, 0.225]) { put(new CylinderGeometry(0.005, 0.005, 0.06, 6).translate(x, h - 0.04, 0), red, 0); const g = new LatheGeometry(new SplineCurve([[0.001, 0], [0.03, 0.005], [0.06, 0.05], [0.082, 0.12], [0.074, 0.18], [0.04, 0.225], [0.022, 0.24], [0.028, 0.255], [0.016, 0.275], [0.001, 0.28]].map(([r, y]) => new Vector2(r, y))).getPoints(48).map((q) => q.setX(Math.max(0.001, q.x))), 96), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), y = p.getY(i), s = 1 + (y < 0.22 ? 0.07 * Math.sin(a * 24) : 0); p.setX(i, p.getX(i) * s); p.setZ(i, p.getZ(i) * s); } g.computeVertexNormals(); put(g.translate(x, h - 0.34, 0), red, 0); }
  const m = new Mesh(mergeGeometries(P), poleMaterial()), G = new Group(); m.castShadow = m.receiveShadow = true; m.name = 'sasanian-standard'; G.add(m); G.position.set(...at); G.rotation.y = turn; G.userData.grips = [{ y: 1.1 }, { y: 1.5 }]; return G;
}
export function build(ctx) { return sasanianStandard(ctx); }
