// Pack donkeys led along the main streets of the complete city: each follows its leader on a halter rope, its legs in the four-beat order
// of a donkey's walk, one step for the ground it covers (no sliding). ASSUMED, like all the city's traffic.
import { Group, InstancedMesh, InstancedBufferAttribute, Object3D, BoxGeometry, MeshStandardMaterial, Vector3 } from 'three';
import { loadAnimals } from '../sculta/load.js';
import { hideMat, animalParts } from './animal.js';
import { DONKEY } from './donkey.js';
export const meta = {
  id: 'bishapur/city-pack-train', name: { fa: 'خرهای بارکش در راه (بازسازی)', en: 'Pack donkeys on the move (reconstruction)' },
  kind: 'animal', place: 'bishapur', made: 'code', generator: 'src/scenes/bishapur/sculta/gen-animals.mjs',
  size: { w: 0.95, d: 1.7, h: 1.62 }, sources: ['places/bishapur/NOTES.md#people-and-animals'], budget: { tris: 28000 },
};
const HIP = 0.7, SWING = 0.33, STRIDE = 4 * HIP * Math.sin(SWING), GAP = 1.95;
// legs swing about the shoulder and the hip, the hoof lifted as it goes forward; the head nods twice a stride
const WALK = `if (transformed.y < 0.76 && abs(transformed.x) < 0.17 && transformed.z > -0.62) { float fr = step(-0.08, transformed.z), a = aStep + (transformed.x > 0.0 ? 0.0 : 3.14159) + fr * 1.5708, w = smoothstep(0.76, 0.5, transformed.y); vec2 c = vec2(${HIP.toFixed(2)}, mix(-0.42, 0.3, fr));
    float up = max(0.0, cos(a)) * w; turnX(transformed, c, -${SWING.toFixed(2)} * sin(a) * w); transformed.y += 0.07 * up * smoothstep(0.55, 0.1, transformed.y); }
  else { transformed.y += 0.008 * cos(aStep * 2.0); float nk = smoothstep(0.42, 0.74, transformed.z) * smoothstep(0.7, 0.95, transformed.y); if (nk > 0.0) turnX(transformed, vec2(0.95, 0.42), nk * (0.1 + 0.05 * sin(aStep * 2.0 + 0.6))); }
  if (transformed.z < -0.55 && transformed.y < 0.94) transformed.x += 0.12 * (0.94 - transformed.y) * sin(aStep);`;
// leaders: people of the crowd ({ x, z, rot, y, scale }) who move by themselves; ground(x, z)
export function packTrain(leaders, ground, afar = true) {
  const root = new Group(), mat = hideMat(WALK, 'attribute float aStep;'), o = new Object3D(), n = leaders.length, sets = [], at = leaders.map((r) => ({ r, x: r.x - Math.sin(r.rot) * GAP, z: r.z - Math.cos(r.rot) * GAP, rot: r.rot, step: r.phase || 0 })); root.name = 'pack-train';
  const A = new InstancedBufferAttribute(new Float32Array(n), 1), rope = new InstancedMesh(new BoxGeometry(0.01, 0.01, 1).translate(0, 0, 0.5), new MeshStandardMaterial({ color: 0x6b5638, roughness: 1 }), n), p = new Vector3(), q = new Vector3(); rope.frustumCulled = false; root.add(rope);
  const write = () => { at.forEach((e, i) => {
    o.position.set(e.x, e.y ??= ground(e.x, e.z), e.z); o.rotation.set(0, e.rot, 0); o.scale.setScalar(1); o.updateMatrix(); for (const [, m] of sets) m.setMatrixAt(i, o.matrix); A.setX(i, e.step);
    const s = Math.sin(e.rot), c = Math.cos(e.rot), r = e.r, S = Math.sin(r.rot), C = Math.cos(r.rot); p.set(e.x + s * 0.9, e.y + 0.92, e.z + c * 0.9); q.set(r.x + C * 0.3 - S * 0.1, r.y + 0.84, r.z - S * 0.3 - C * 0.1); o.position.copy(p); o.lookAt(q); o.scale.set(1, 1, p.distanceTo(q)); o.updateMatrix(); rope.setMatrixAt(i, o.matrix); });
    A.needsUpdate = rope.instanceMatrix.needsUpdate = true; for (const [, m] of sets) m.instanceMatrix.needsUpdate = true; };
  loadAnimals().then(() => { for (const lv of [0, 1]) for (const g of animalParts(DONKEY, lv, 1, mat)) { g.setAttribute('aStep', A); const m = new InstancedMesh(g, mat, n); m.name = 'pack-donkey-' + lv; m.frustumCulled = false; m.userData.noCollide = true; m.visible = (lv === 1) === afar; root.add(m); sets.push([lv, m]); } write(); });
  root.userData.follow = (cam) => {
    let d = 1e9; for (const e of at) { const r = e.r, dx = r.x - e.x, dz = r.z - e.z, l = Math.hypot(dx, dz) || 1, go = Math.max(0, l - GAP); d = Math.min(d, Math.hypot(e.x - cam.position.x, e.z - cam.position.z)); if (go > 0) { e.x += dx / l * go; e.z += dz / l * go; e.step = (e.step + go / STRIDE * 6.2832) % 6.2832; e.y = ground(e.x, e.z); const t = Math.atan2(dx, dz), k = Math.atan2(Math.sin(t - e.rot), Math.cos(t - e.rot)); e.rot += k * Math.min(1, go * 1.6); } }
    for (const [lv, m] of sets) m.visible = (lv === 1) === d > 22; write(); };
  return root;
}
export function build() { const g = packTrain([{ x: 0, y: 0, z: 1.2, rot: 0, phase: 0.8 }], () => 0, false); return g; }
