// The perimeter arcade of today: pinkish pale stone on a plinth, bays of 4.3 m in groups of three latticed openings and one
// pointed arch, 5 m high, instanced round the outline; the visitors' gate in the west wall stands open.
import { BoxGeometry, ExtrudeGeometry, Shape, Path, PlaneGeometry, InstancedMesh, Group, Matrix4, Quaternion, Vector3, CanvasTexture, MeshStandardMaterial, DoubleSide, RepeatWrapping, SphereGeometry, SRGBColorSpace } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { OUTLINE, GATE, height } from './plan.js';
import { shared } from './soil.js';
export const meta = {
  id: 'baqi/wall-today', name: { fa: 'دیوار طاق‌دار امروز', en: 'The arcaded wall today' }, kind: 'building-part', place: 'baqi', made: 'code', size: { w: 577, d: 425, h: 15 },
  sources: ['src/scenes/baqi/PLAN.md#21-outline-wall-gates'], budget: { tris: 110000 },
};
const B = 4.3, box = (w, h, d, x, y, z) => new BoxGeometry(w, h, d).translate(x, y, z).toNonIndexed();
const frame = () => [box(B, 8, 0.7, 0, -3, 0), box(B, 0.14, 0.86, 0, 1.03, 0), box(0.62, 4.2, 0.9, -B / 2 + 0.05, 3.1, 0), box(B, 0.75, 0.62, 0, 4.67, 0), box(B, 0.16, 0.86, 0, 5.1, 0)];
function lattice() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.strokeStyle = '#fff'; g.lineWidth = 11;
  g.beginPath(); for (const [a, b, d, e] of [[0, 0, 128, 128], [128, 0, 0, 128]]) { g.moveTo(a, b); g.lineTo(d, e); } g.stroke(); g.lineWidth = 8; g.strokeRect(34, 34, 60, 60);
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(7, 6); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t;
}
export function build(ctx) {
  const M = shared(ctx), R = [], A = [], L = []; let n = 0;
  OUTLINE.forEach((p, i) => {
    const q = OUTLINE[(i + 1) % OUTLINE.length], len = Math.hypot(q[0] - p[0], q[1] - p[1]), k = Math.max(1, Math.round(len / B));
    for (let j = 0; j < k; j++, n++) {
      const t = (j + 0.5) / k, x = p[0] + (q[0] - p[0]) * t, z = p[1] + (q[1] - p[1]) * t;
      if (Math.hypot(x - GATE.x, z - GATE.z) < GATE.half + 1) continue;
      const m = new Matrix4().compose(new Vector3(x, height(x, z), z), new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), -Math.atan2(q[1] - p[1], q[0] - p[0])), new Vector3(len / k / B, 1, 1));
      (n % 4 === 3 ? A : R).push(m); if (n % 4 === 3) L.push(m);
    }
  });
  const s = new Shape(); s.moveTo(-1.95, 1); s.lineTo(1.95, 1); s.lineTo(1.95, 4.35); s.lineTo(-1.95, 4.35); const h = new Path(); h.moveTo(-1.05, 1.1); h.lineTo(1.05, 1.1); h.lineTo(1.05, 2.8); h.quadraticCurveTo(0.95, 3.65, 0, 4.1); h.quadraticCurveTo(-0.95, 3.65, -1.05, 2.8); s.holes.push(h);
  const inst = (g, mat, list) => { const o = new InstancedMesh(g, mat, list.length); list.forEach((m, i) => o.setMatrixAt(i, m)); o.castShadow = o.receiveShadow = true; return o; };
  const arch = new ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: false, curveSegments: 6 }).translate(0, 0, -0.25);
  const bars = new MeshStandardMaterial({ color: '#2c2f30', alphaMap: lattice(), alphaTest: 0.35, side: DoubleSide, roughness: 0.6, metalness: 0.3 });
  const glow = new MeshStandardMaterial({ color: '#e8dfcf', emissive: '#ffc98a', emissiveIntensity: 0 });
  const G = new Group();
  G.add(inst(mergeGeometries([...frame(), box(0.16, 3.2, 0.4, -0.7, 2.7, 0), box(0.16, 3.2, 0.4, 0.7, 2.7, 0)]), M.wall, R), inst(mergeGeometries([...frame(), arch.index ? arch.toNonIndexed() : arch]), M.wall, A),
    inst(new PlaneGeometry(3.7, 3.2).translate(0, 2.7, 0), bars, [...R, ...A]), inst(new SphereGeometry(0.2, 10, 8).translate(-B / 2, 5.4, 0), glow, L));
  // the gate: two taller piers either side of the opening
  const piers = [-1, 1].map((e) => new Matrix4().makeTranslation(GATE.x, 0, GATE.z + e * (GATE.half + 0.55))); G.add(inst(new BoxGeometry(1.6, 7, 1.6).translate(0, 2.4, 0), M.wall, piers));
  G.userData.applyColors = (col, night) => { glow.emissiveIntensity = 5 * M.U.uLamp.value; }; return G;
}
