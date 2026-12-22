// The sanctuary block seen from the court's north, east and west aisles (ho05, ho149): a foot of green onyx, tall blind arches of tile, a blue band, and
// over it, up to the court's ceiling, a row of arched windows that look onto the block's sunken roof. A door in the middle of each side stands
// closed: the north and west ones are seen on photos (ho149, hi12), the east one is assumed.
import { BoxGeometry, Color, Group, InstancedMesh, Mesh, MeshBasicMaterial, Object3D } from 'three';
import { archP, fit, join, plate, rectP, ribbon, sweep } from './geo.js';
import { day } from './light.js';
import { make } from './mats.js';
import { BLK, H, UC } from './plan.js';

export const meta = { id: 'bayn-al-haramayn/inside-block', name: { fa: 'دیوار بیرونی حرم از درون صحن', en: 'Sanctuary block, from the court' }, kind: 'building-part', place: 'bayn-al-haramayn', made: 'code', size: { w: 41.1, d: 55.8, h: 11.6 }, sources: ['refs ho05, ho149', 'NOTES.md'], budget: { tris: 9000, textures: 1 } };

export function* steps(ctx) {
  const M = yield* make(ctx), g = new Group(), o = new Object3D(), B = BLK, W = 3.42; g.name = 'inside-block';
  const sides = [[(B.u0 + B.u1) / 2, B.v0, Math.PI, B.u1 - B.u0, UC, B.v0], [B.u1, (B.v0 + B.back) / 2, Math.PI / 2, B.back - B.v0, B.u1, 0], [B.u0, (B.v0 + B.back) / 2, -Math.PI / 2, B.back - B.v0, B.u0, 0]], bays = [], solids = [];
  for (const [u, v, ry, l] of sides) { const n = Math.round(l / W); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n * l - l / 2; bays.push([u + Math.cos(ry) * t, v - Math.sin(ry) * t, ry, l / n / W]); } }
  const put = (geo, mat, list = bays) => { const m = new InstancedMesh(geo, mat, list.length); list.forEach(([u, v, ry, k], i) => { o.position.set(u, 0, v); o.rotation.y = ry; o.scale.set(k * 1.001, 1, 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); g.add(m); return m; };
  const blind = archP(0, 2.1, 2.85, 5.4, 6.6), R = rectP(-W / 2, W / 2, 0, H.wall), win = archP(0, 2.3, 8.75, 9.9, 11.0), shift = (q, z) => fit(q, -W / 2, 0, 1, 1).translate(0, 0, z);
  put(join([shift(plate(R, [blind]), 0), shift(plate(blind), -0.22), shift(sweep(blind, 0, -0.22), 0)]), M.block); yield;
  // the windows, also over the ends of the tarma
  const high = [...bays]; for (const [u, ry] of [[B.u1, Math.PI / 2], [B.u0, -Math.PI / 2]]) for (const v of [17.7, 21.0, 24.3]) high.push([u, v, ry, 3.3 / W]);
  put(join([plate(rectP(-W / 2, W / 2, H.wall, H.ceil), [win]), sweep(win, 0, -0.3)]), M.floral, high); put(ribbon(win, 0.12, 0.02, 0.03), M.gold, high); put(join([plate(rectP(-0.03, 0.03, 8.75, 11), [], -0.14), plate(rectP(-1.15, 1.15, 9.78, 9.84), [], -0.14)]), M.wood, high);
  const pane = new MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), D = new Color('#eef4ff'), K = new Color('#2c5f86'); put(plate(rectP(-1.2, 1.2, 8.7, 11.05), [], -0.2), pane, high);
  // three closed doors
  for (const [, , ry, , u, v] of sides) { const a = archP(0, 2.7, 0, 3.7, 5.3, 12), l = [[plate(rectP(-2, 2, 0, 7.12), [a], 0.16), M.portal], [sweep(a, 0.16, 0.02), M.floral], [ribbon(a, 0.16, 0, 0.18), M.gold], [plate(a, [], 0.03), M.net], [fit(plate(rectP(-1.3, 0, 0, 3.3), [], 0.06), -1.3, 0, 1.3, 3.3), M.goldDoor], [fit(plate(rectP(0, 1.3, 0, 3.3), [], 0.06), 0, 0, 1.3, 3.3), M.goldDoor], [plate(rectP(-1.35, 1.35, 3.32, 3.72), [], 0.07), M.vineGold], [sweep([[-2, 0], [-2, 7.12], [2, 7.12], [2, 0]], 0.16, 0), M.gold]]; for (const [q, m] of l) g.add(new Mesh(q.rotateY(ry).translate(u, 0, v), m)); }
  for (const [u, v, ry, l] of sides) solids.push(new BoxGeometry(l, 2.6, 0.5).translate(0, 1.3, -0.1).rotateY(ry).translate(u, 0, v));
  g.traverse((q) => { q.userData.noCollide = true; }); g.userData.solids = [new Mesh(join(solids), M.onyx)]; g.userData.update = () => { pane.color.copy(K).lerp(D, day.value); }; return g;
}
export function build(ctx) { let r; const s = steps(ctx); do r = s.next(); while (!r.done); return r.value; }
