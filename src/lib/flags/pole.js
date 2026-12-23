// Flagpoles: a tapered steel tube on a base plate with bolts, a turned wooden staff, or a triangular lattice mast; with the truck and its pulley, the
// halyard, its cleat, and a finial. `poles(ctx, { at, ... })` makes any number as one mesh.
import { BoxGeometry, BufferAttribute, Color, CylinderGeometry, Group, Matrix4, Mesh, MeshStandardMaterial, Quaternion, TorusGeometry, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { finial } from './finials.js';

export const meta = {
  id: 'shared/flagpole', name: { fa: 'میلهٔ پرچم', en: 'Flagpoles' }, kind: 'prop', place: 'shared', made: 'code', size: { w: 4.4, d: 0.5, h: 6.3 }, budget: { tris: 9000 },
  sources: ['ordinary tapered poles: base plate, truck, halyard and cleat as makers show them; lattice mast after the one at Shapur Cave (places/shapur-cave/NOTES.md#terraces)'],
};
const A = new Vector3(), B = new Vector3(), D = new Vector3(), Q = new Quaternion(), UP = new Vector3(0, 1, 0);
export const bar = (a, b, r0, r1 = r0, n = 8) => { A.set(...a); B.set(...b); D.copy(B).sub(A); const l = D.length(); Q.setFromUnitVectors(UP, D.normalize()); return new CylinderGeometry(r1, r0, l, n, 1).applyMatrix4(new Matrix4().compose(A.add(B).multiplyScalar(0.5), Q, new Vector3(1, 1, 1))); };
// h: metres; r: radius at the foot, top: at the top; hoist: the flag's height on the staff (for the rope's rings) or 0
// arm (kind 'mast'): metres from the mast to the finial it stands beside, for the lamp over it
export function poleGeometry({ h = 6, arm = 0, kind = 'steel', r = kind === 'lattice' ? 0.17 : Math.max(0.022, h * 0.0075), top = kind === 'lattice' ? 0.02 : r * 0.55, color, finial: f = 'cap', finialSize, finialColor = '#c9a24c', rope = true, hoist = 0, light = false, base = kind === 'steel' && h > 2.5 } = {}) {
  const P = [], put = (g, c, metal) => { const q = g.index ? g.toNonIndexed() : g, n = q.attributes.position.count, k = new Color(c), C = new Float32Array(n * 3), U = q.attributes.uv; for (let i = 0; i < n; i++) { C.set([k.r, k.g, k.b], i * 3); U.setXY(i, metal, metal > 0.3 ? 0.34 : metal ? 0.45 : 0.7); } q.setAttribute('color', new BufferAttribute(C, 3)); P.push(q); };
  const col = color || { steel: '#c4c8ca', wood: '#6b4a2c', lattice: '#83888b', mast: '#75716a' }[kind], m = kind === 'wood' ? 0 : 0.18;   // (little metal: without surroundings to mirror it would go black)
  if (kind === 'lattice') {
    const y1 = h - 2, C = [0, 1, 2].map((i) => [Math.cos(i * 2.094) * r, Math.sin(i * 2.094) * r]); C.forEach(([x, z], i) => { put(bar([x, 0, z], [x * 0.75, y1, z * 0.75], 0.017), col, m); const [u, v] = C[(i + 1) % 3]; let s = 0; for (let y = 0.1; y < y1 - 0.3; y += 0.36, s ^= 1) { const e = 1 - 0.25 * y / y1, g = 1 - 0.25 * (y + 0.36) / y1; put(bar(s ? [x * e, y, z * e] : [u * e, y, v * e], s ? [u * g, y + 0.36, v * g] : [x * g, y + 0.36, z * g], 0.006, 0.006, 5), col, m); } });
    put(bar([0, y1 - 0.4, 0], [0, h, 0], 0.026, top), col, m); put(new CylinderGeometry(r * 0.8, r * 0.8, 0.02, 3).translate(0, y1, 0), col, m); put(new BoxGeometry(r * 3, 0.2, r * 3).translate(0, 0.02, 0), '#a8a398', 0);
  } else {
    const n = light ? 1 : Math.max(1, Math.round(h / 2.2)), sides = light ? 8 : 16; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; put(bar([0, a * h, 0], [0, b * h, 0], r + (top - r) * a, r + (top - r) * b, sides), col, m); if (kind === 'steel' && i) put(new CylinderGeometry(r + (top - r) * a + 0.0025, r + (top - r) * a + 0.0025, 0.03, 16).translate(0, a * h, 0), col, m); }
    if (base && light) put(new CylinderGeometry(r * 1.25, r * 1.7, r * 1.6, 8).translate(0, r * 0.8, 0), col, m); else if (base) { const s = r * 5.2; put(new BoxGeometry(s, 0.018, s).translate(0, 0.009, 0), '#8d9294', 0.18); put(new CylinderGeometry(r * 1.25, r * 1.7, r * 1.6, 16).translate(0, 0.018 + r * 0.8, 0), col, m); for (const x of [-1, 1]) for (const z of [-1, 1]) put(new CylinderGeometry(r * 0.22, r * 0.22, 0.03, 6).translate(x * s * 0.38, 0.03, z * s * 0.38), '#6f7476', 0.2); }
  }
  if (kind === 'mast') { // beside the finial of a great dome: a second, thinner rod close to the first, clamps, an arm over the finial with a small lamp
    put(bar([-r * 3.2, 0, 0], [-r * 3.2, h * 1.06, 0], r * 0.6, r * 0.5, 8), col, m); if (arm) { put(bar([-r * 3.2, h * 1.06, 0], [-r * 3.2 - arm, h * 1.075, 0], r * 0.35, r * 0.35, 6), col, m); put(new CylinderGeometry(r * 1.1, r * 1.1, r * 9, 10).translate(-r * 3.2 - arm, h * 1.075 - r * 5, 0), '#e9ebe8', 0); }
    for (const y of [0.03, 0.5, 0.97]) put(new BoxGeometry(r * 5.6, r * 0.9, r * 2.6).translate(-r * 1.6, h * y, 0), '#6f7476', 0.2);
  }
  if (rope && !light) { // the truck's little wheel, the halyard down both sides of the flag, its cleat at hand height
    const x = top + 0.016, y0 = h - 0.05, c = Math.min(1.25, h * 0.4), rf = kind === 'lattice' ? r + 0.02 : r + 0.012; put(new TorusGeometry(0.018, 0.007, 6, 14).translate(x, y0, 0), '#6f7476', 0.2);
    for (const z of [-0.012, 0.012]) put(bar([x, y0, z], [rf, c, z * 1.6], 0.0028, 0.0028, 5), '#d9d5c8', 0); if (h > 2.5) put(new BoxGeometry(0.02, 0.16, 0.022).translate(rf + 0.012, c, 0), '#6f7476', 0.2);
    if (hoist) for (const y of [h - 0.12, h - 0.12 - hoist]) put(new TorusGeometry(0.009, 0.0025, 5, 10).translate(x + 0.004, y, 0), '#b9a468', 0.3);
  }
  if (f && f !== 'none') { const g = finial(light && f === 'ball' ? 'dot' : f, finialSize || { ball: Math.max(0.04, top * 2.2), cap: top * 1.25, spear: 0.24, hand: 0.3, dragon: 0.5, knob: Math.max(0.12, top * 18) }[f]); g.translate(0, h - 0.002, 0); put(g, f === 'cap' ? col : finialColor, f === 'cap' ? m : 0.35); }
  return mergeGeometries(P);
}
// colour by vertex; how metallic and how rough each piece is comes in its uv
export function poleMaterial() {
  const m = new MeshStandardMaterial({ vertexColors: true, metalness: 1, roughness: 1, name: 'flagpole' }); m.defines = { ...m.defines, USE_UV: 1 };
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vUv.x;').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vUv.y;'); }; m.customProgramCacheKey = () => 'flagpole'; return m;
}
export function poles(ctx, { at = [[0, 0, 0]], ...o } = {}) { const g = poleGeometry({ light: at.length > 8, ...o }), L = at.map(([x, y, z], i) => (i === at.length - 1 ? g : g.clone()).translate(x, y, z)), q = new Mesh(L.length > 1 ? mergeGeometries(L) : L[0], poleMaterial()); q.name = 'flagpoles'; q.castShadow = q.receiveShadow = true; return q; }
export function build(ctx) { const G = new Group(); [{ h: 6, finial: 'ball', hoist: 1.1 }, { h: 3, kind: 'wood', finial: 'spear', rope: false }, { h: 6, kind: 'lattice', finial: 'none' }, { h: 3.2, kind: 'wood', finial: 'hand', rope: false }].forEach((o, i) => { const q = poles(ctx, o); q.position.x = i * 1.4 - 2.1; G.add(q); }); return G; }
