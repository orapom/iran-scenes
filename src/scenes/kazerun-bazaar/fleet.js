// All the parked cars of the scene, drawn by instances in three grades: whole within a few steps, with half the facets up to the end of the
// street, a few boxes beyond. The builders of streets and squares only say where a car stands (park); fleet() draws them.
import { Group, InstancedMesh, Matrix4, Quaternion, Vector3, Color } from 'three';
import { Bufs, lite } from './geo.js';
import { mats } from './mats.js';
import { car, COLS } from './car.js';
export const meta = {
  id: 'kazerun-bazaar/fleet', name: { fa: 'خودروهای پارک‌شده', en: 'Parked cars' }, kind: 'prop', place: 'kazerun-bazaar', made: 'code',
  size: { w: 9, d: 4.3, h: 1.42 }, sources: ['places/kazerun-bazaar/NOTES.md#shohada-square-and-its-garden'], budget: { tris: 90000 },
};
let list = [];
export const clearCars = () => { list = []; };
export const park = (x, z, yaw, col, y = 0) => { list.push({ x, y, z, yaw, col }); };
// two round posts a car, for walking round it
export const carPosts = () => list.flatMap((c) => [-1.15, 1.15].map((k) => [c.x + Math.sin(c.yaw) * k, c.z + Math.cos(c.yaw) * k, 0.98]));
function plain(B, col) {   // far away: body, cabin with dark windows, wheels
  const p = B.of('body'), K = [0.03, 0.03, 0.03], G = [0.025, 0.035, 0.04]; p.box(0, 0.22, 0, 1.66, 0.62, 4.2, { col, skip: '' }); p.box(0, 0.32, 0, 1.68, 0.18, 4.34, { col: K, skip: '' });
  const a = [[-0.76, 0.84, 0.95], [0.76, 0.84, 0.95], [0.6, 1.37, 0.16], [-0.6, 1.37, 0.16]], b = [[0.76, 0.84, -1.42], [-0.76, 0.84, -1.42], [-0.6, 1.37, -0.95], [0.6, 1.37, -0.95]]; p.quad(...a, { col: G }); p.quad(...b, { col: G }); p.quad(a[1], b[0], b[3], a[2], { col: G }); p.quad(b[1], a[0], a[3], b[2], { col: G }); p.quad(a[3], a[2], b[3], b[2], { col });
  for (const e of [-1, 1]) for (const z of [-1.28, 1.27]) p.box(e * 0.76, -0.04, z, 0.2, 0.6, 0.58, { col: K, skip: '' });
  B.of('shade').quad([-1.15, 0.014, 2.45], [1.15, 0.014, 2.45], [1.15, 0.014, -2.45], [-1.15, 0.014, -2.45], { uv: [[0, 0], [1, 0], [1, 1], [0, 1]] });
}
export function fleet(M, { close = 11, middle = 42 } = {}) {
  const g = new Group(), sets = [], UP = new Vector3(0, 1, 0), one = new Vector3(1, 1, 1); g.name = 'cars';
  for (const [taxi, shape] of [[true, 0], [true, 2], [false, 0], [false, 1], [false, 2]]) {
    const L = list.filter((c) => (c.col[2] < 0.1 && c.col[0] > 0.6) === taxi && bodyOf(c, taxi) === shape).map((c) => ({ ...c, m: new Matrix4().compose(new Vector3(c.x, c.y, c.z), new Quaternion().setFromAxisAngle(UP, c.yaw), one), c: new Color(...(taxi ? [1, 1, 1] : c.col)) })); if (!L.length) continue;
    const col = taxi ? COLS[1] : [1, 1, 1], grade = [[new Bufs(), 6], [lite(), 30], [new Bufs(), L.length]].map(([B, cap], i) => { cap = Math.min(cap, L.length); if (i < 2) car(B, 0, 0, 0, col, { shape }); else plain(B, col); const t = new Group(); B.meshes(M, t);
      return { cap, m: t.children.map((s) => { const m = new InstancedMesh(s.geometry, s.material, cap); m.name = `car ${s.name}`; m.count = 0; m.frustumCulled = false; m.castShadow = i < 2 && s.castShadow; m.receiveShadow = true; m.userData.noCollide = true; if (s.name === 'body') for (let k = 0; k < cap; k++) m.setColorAt(k, one2); g.add(m); return m; }) }; });
    sets.push({ L, grade });
  }
  const last = new Vector3(1e9, 0, 0);
  g.userData.place = (cam) => {
    if (last.distanceToSquared(cam) < 1) return; last.copy(cam);
    for (const { L, grade } of sets) {
      const n = [0, 0, 0], d = L.map((c) => [Math.hypot(c.x - cam.x, c.z - cam.z, cam.y > 6 ? cam.y : 0), c]).sort((a, b) => a[0] - b[0]);
      for (const [q, c] of d) { const k = q < close && n[0] < grade[0].cap ? 0 : q < middle && n[1] < grade[1].cap ? 1 : 2; for (const m of grade[k].m) { m.setMatrixAt(n[k], c.m); if (m.instanceColor) m.setColorAt(n[k], c.c); } n[k]++; }
      grade.forEach((w, k) => { for (const m of w.m) { m.count = n[k]; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } });
    }
  }; return g;
}
const one2 = new Color(1, 1, 1), bodyOf = (c, taxi) => { const k = Math.abs(Math.round(c.x * 7.3 + c.z * 3.1)) % 10; return taxi ? (k < 4 ? 0 : 2) : k < 3 ? 0 : k < 7 ? 1 : 2; };
export function build(ctx) { const keep = list; clearCars(); park(-3, 0, 0, COLS[1]); park(0, 0, 0, COLS[0]); park(3, 0, 0, COLS[5]); const g = fleet(mats(ctx)); g.userData.place({ x: 0, y: 1.6, z: 5 }); list = keep; return g; }
