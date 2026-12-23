// The promenade's lamps and benches: black iron posts about 4 m high with a white lantern, seven metres apart along the raised strip, and benches in the
// gaps of the middle beds (taleghani-park-of-kazerun-6.jpg; the lamps' distance measured from their heights in the picture).
import { Group, InstancedMesh, Matrix4, Quaternion, Vector3 } from 'three';
import { Kit, plain } from './kit.js';
import { PROM } from './north-plan.js';
import { at, headingAt } from './promenade.js';
import { MID_BEDS, northG } from './north-field.js';
import { benchKit, lanternKit } from './furniture.js';
export const meta = {
  id: 'tang-e-tikab/prom-lamps', name: { fa: 'چراغ‌ها و نیمکت‌های پیاده‌راه', en: 'Lamps and benches of the promenade' }, kind: 'prop', place: 'tang-e-tikab', made: 'code',
  size: { w: 297, d: 366, h: 26 }, sources: ['places/tang-e-tikab/NOTES.md#north-west-half-and-promenade'], budget: { tris: 60000 },
};
export const PROM_LAMPS = Array.from({ length: 67 }, (_, i) => { const a = 5 + i * 7, [x, z] = at(a, PROM.strip - 0.72); return [x, z, a]; });
export const PROM_SEATS = MID_BEDS.slice(0, -1).map((b, i) => { const a = (b[1] + MID_BEDS[i + 1][0]) / 2, [x, z] = at(a, PROM.row + 1.1); return [x, z, headingAt(a) + Math.PI]; });
// lanterns by the ways of the lawns: their places are inference
export const WAY_LANTERNS = [[-500, -352.6], [-487.6, -326.6], [-471.6, -333], [-452.6, -329], [-447.6, -296], [-427.6, -274.6], [-408.2, -252.4], [-394.2, -235.6], [-383.4, -221.4], [-437.6, -346.6], [-419.4, -321], [-404.4, -296.6], [-391.8, -264], [-376, -232], [-468.6, -393.4], [-497.6, -390.6]];
function lamp() {
  const k = new Kit(); k.of(0).color('#131517'); k.box(0, 0.015, 0, 0.3, 0.03, 0.3); k.tube([[0, 0, 0, 0.075], [0, 0.75, 0, 0.07], [0, 0.8, 0, 0.09], [0, 0.86, 0, 0.05], [0, 3.35, 0, 0.042], [0, 3.42, 0, 0.075], [0, 3.5, 0, 0.05], [0, 3.62, 0, 0.13]], 10);
  k.of(9).color('#f2f7ff').tube([[0, 3.62, 0, 0.1], [0, 3.72, 0, 0.15], [0, 3.95, 0, 0.19]], 10); k.of(0).color('#131517'); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283, c = Math.cos(a), s = Math.sin(a); k.tube([[c * 0.13, 3.62, s * 0.13, 0.009], [c * 0.2, 3.96, s * 0.2, 0.009]], 4); } k.tube([[0, 3.95, 0, 0.23], [0, 3.99, 0, 0.2], [0, 4.1, 0, 0.06], [0, 4.2, 0, 0.012]], 10); return k;
}
export function build(ctx) {
  const g = new Group(), M = new Matrix4(), Q = new Quaternion(), U = new Vector3(0, 1, 0), P = new Vector3(), S = new Vector3(1, 1, 1);
  for (const [n, kit, L, up] of [['prom-lamp', lamp(), PROM_LAMPS, PROM.up + 0.05], ['prom-bench', benchKit(), PROM_SEATS, 0.05], ['way-lantern', lanternKit(), WAY_LANTERNS, 0.08]]) { const m = new InstancedMesh(kit.mesh(null).geometry, plain(ctx), L.length); L.forEach(([x, z, t], i) => m.setMatrixAt(i, M.compose(P.set(x, northG(x, z) + up, z), Q.setFromAxisAngle(U, n === 'prom-bench' ? t : x), S))); m.castShadow = m.receiveShadow = true; m.name = n; m.computeBoundingSphere(); g.add(m); }
  return g;
}
