// The perimeter arcade of today: pinkish pale stone on a plinth, bays of 4.3 m, three square grilles and then a pointed arch,
// between deep piers, 5 m high, instanced round the outline, with its mouldings near the eye only; the visitors' gate in the
// west wall stands open.
import { BoxGeometry, ExtrudeGeometry, Shape, Path, PlaneGeometry, InstancedMesh, Group, Matrix4, Quaternion, Vector3, CanvasTexture, MeshStandardMaterial, DoubleSide, RepeatWrapping, SphereGeometry, SRGBColorSpace } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { OUTLINE, GATE, height } from './plan.js';
import { shared } from './soil.js';
export const meta = {
  id: 'baqi/wall-today', name: { fa: 'دیوار طاق‌دار امروز', en: 'The arcaded wall today' }, kind: 'building-part', place: 'baqi', made: 'code', size: { w: 577, d: 425, h: 15 },
  sources: ['src/scenes/baqi/PLAN.md#21-outline-wall-gates'], budget: { tris: 110000 },
};
const B = 4.3, box = (w, h, d, x, y, z) => new BoxGeometry(w, h, d).translate(x, y, z).toNonIndexed();
// one bay for all distances: the stone base, a deep pier on the bay line, the lintel and the coping (today-commons-halimah)
const frame = () => [box(B, 8, 0.92, 0, -3, 0), box(0.78, 8.2, 1.3, -B / 2, 1.1, 0), box(B, 0.75, 0.8, 0, 4.67, 0), box(B, 0.18, 1.16, 0, 5.12, 0)];
// what is added near: the base's step and moulding, the pier's foot and cap, a fillet under the lintel, a second coping course
const detail = () => [box(B, 0.4, 1.12, 0, 0.18, 0), box(B, 0.12, 1.04, 0, 1.03, 0), box(0.94, 1.2, 1.46, -B / 2, 0.5, 0), box(0.86, 0.2, 1.4, -B / 2, 1.2, 0), box(0.94, 0.14, 1.46, -B / 2, 4.42, 0), box(0.9, 0.42, 1.42, -B / 2, 4.8, 0), box(B, 0.1, 0.94, 0, 4.36, 0), box(B, 0.1, 1.34, 0, 5.24, 0)];
// the raised band round an opening, on both faces: a square one round a grille, a pointed one round an arch
const point = (p, w, y0, top, sh) => { p.moveTo(-w, y0); p.lineTo(w, y0); p.lineTo(w, sh); p.quadraticCurveTo(w * 0.905, top - 0.45, 0, top); p.quadraticCurveTo(-w * 0.905, top - 0.45, -w, sh); return p; };
const band = (out, hole, d) => { out.holes.push(hole); return [-d - 0.1, d].map((z) => new ExtrudeGeometry(out, { depth: 0.1, bevelEnabled: false, curveSegments: 8 }).translate(0, 0, z)).map((g) => (g.index ? g.toNonIndexed() : g)); };
const rect = (p, w, y0, y1) => { p.moveTo(-w, y0); p.lineTo(w, y0); p.lineTo(w, y1); p.lineTo(-w, y1); p.lineTo(-w, y0); return p; };
function lattice() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.strokeStyle = '#fff'; g.lineWidth = 11;
  g.beginPath(); for (const [a, b, d, e] of [[0, 0, 128, 128], [128, 0, 0, 128]]) { g.moveTo(a, b); g.lineTo(d, e); } g.stroke(); g.lineWidth = 8; g.strokeRect(34, 34, 60, 60);
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(7, 6); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t;
}
export function build(ctx) {
  const M = shared(ctx), R = [], A = [], L = []; let n = 0;
  // Al-Baqi's outline, and the same arcade round the yard of the house for washing the dead (satellite picture)
  [...OUTLINE.map((p, i) => [p, OUTLINE[(i + 1) % OUTLINE.length]]), [[241.6, 67.1], [241.6, 168]], [[241.6, 168], [338, 167.1]]].forEach(([p, q]) => {
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]), k = Math.max(1, Math.round(len / B));
    for (let j = 0; j < k; j++, n++) {
      const t = (j + 0.5) / k, x = p[0] + (q[0] - p[0]) * t, z = p[1] + (q[1] - p[1]) * t;
      if (Math.hypot(x - GATE.x, z - GATE.z) < GATE.half + 1) continue;
      const m = new Matrix4().compose(new Vector3(x, height(x, z), z), new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), -Math.atan2(q[1] - p[1], q[0] - p[0])), new Vector3(len / k / B, 1, 1));
      (n % 4 === 3 ? A : R).push(m); if (n % 4 === 3) L.push(m);
    }
  });
  const s = rect(new Shape(), B / 2 - 0.3, 1, 4.35); s.holes.push(point(new Path(), 1.25, 1.1, 4.12, 2.7));
  const inst = (g, mat, list) => { const o = new InstancedMesh(g, mat, list.length); list.forEach((m, i) => o.setMatrixAt(i, m)); o.castShadow = o.receiveShadow = true; return o; };
  const arch = new ExtrudeGeometry(s, { depth: 0.7, bevelEnabled: false, curveSegments: 8 }).translate(0, 0, -0.35);
  const bars = new MeshStandardMaterial({ color: '#2c2f30', alphaMap: lattice(), alphaTest: 0.35, side: DoubleSide, roughness: 0.6, metalness: 0.3 });
  const glow = new MeshStandardMaterial({ color: '#e8dfcf', emissive: '#ffc98a', emissiveIntensity: 0 });
  const G = new Group();
  G.add(inst(mergeGeometries(frame()), M.wall, R), inst(mergeGeometries([...frame(), arch.index ? arch.toNonIndexed() : arch]), M.wall, A),
    inst(new PlaneGeometry(3.7, 3.2).translate(0, 2.7, 0), bars, [...R, ...A]), inst(new SphereGeometry(0.2, 10, 8).translate(-B / 2, 5.48, 0), glow, L));
  // the near relief, in lots of about ten bays, drawn within 170 m of the eye; the light bays below it stop the walker
  const near = [], one = mergeGeometries([...detail(), ...band(rect(new Shape(), 1.76, 1.09, 4.31), rect(new Path(), 1.6, 1.24, 4.16), 0.3)]), two = mergeGeometries([...detail(), ...band(point(new Shape(), 1.5, 1.09, 4.3, 2.75), point(new Path(), 1.25, 1.1, 4.12, 2.7), 0.35)]);
  for (const [list, g, n] of [[R, one, 9], [A, two, 3]]) for (let i = 0; i < list.length; i += n) { const o = inst(g, M.wall, list.slice(i, i + n)); o.userData.noCollide = true; o.visible = false; o.computeBoundingSphere(); near.push(o); G.add(o); }
  G.userData.update = (cam) => { let ch = false; for (const o of near) { const on = o.boundingSphere.center.distanceTo(cam.position) < 170; if (on !== o.visible) { o.visible = on; ch = true; } } return ch; };
  // the gate: two taller piers either side of the opening
  const piers = [-1, 1].map((e) => new Matrix4().makeTranslation(GATE.x, height(GATE.x, GATE.z), GATE.z + e * (GATE.half + 0.55))); G.add(inst(new BoxGeometry(1.6, 7, 1.6).translate(0, 2.4, 0), M.wall, piers));
  G.userData.applyColors = (col, night) => { glow.emissiveIntensity = 5 * M.U.uLamp.value; }; return G;
}
