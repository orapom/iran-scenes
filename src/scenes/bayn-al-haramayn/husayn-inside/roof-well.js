// The open square in the court's roof, seen from above and through the opening over the tarma (ho49, ho86, ho102, ho13): the sanctuary's own roof sunk
// 4 m below, the stepped foot of the gold dome, the raised skylight over the tarma, small white domes and cooling boxes, the rim with its arched windows,
// gilt columns and glass along the south edge. Always there, lit like the rest of the roofs. The boxes' places are assumed.
import { BoxGeometry, Color, CylinderGeometry, Group, InstancedMesh, LatheGeometry, Mesh, MeshStandardMaterial, Object3D, SphereGeometry, Vector2 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { onNight } from '../night.js';
import { HUSAYN, HUSAYN_DOME, HUSAYN_MINARET } from '../plan.js';
import { archP, join, level, plate, rectP } from './geo.js';
import { BLK, FLOOR, H, LANTERNS, seat, toLocal, UC } from './plan.js';
import { materials } from '../mats.js';

export const meta = { id: 'bayn-al-haramayn/roof-well', name: { fa: 'بام گود حرم', en: 'Sunken roof of the sanctuary' }, kind: 'building-part', place: 'bayn-al-haramayn', made: 'code', size: { w: 41, d: 56, h: 4 }, sources: ['refs ho49, ho86, ho102, ho13', 'NOTES.md#roof'], budget: { tris: 20000 } };

export const SUNK = FLOOR + H.roof;      // height of the sunken roof over the plaza
export function build(ctx) {
  const { M } = materials(ctx), g = seat(new Group()), o = new Object3D(), B = BLK, y = H.roof, top = HUSAYN.court.roofH - FLOOR; g.name = 'roof-well';
  const std = (color, k = 0.2, p = {}) => { const m = new MeshStandardMaterial({ color, roughness: 0.85, ...p }); onNight('well-' + color, (n) => m.emissive.copy(m.color).multiplyScalar(k * n)); return m; }, pale = std('#cfc5ae', 0.3), cream = std('#ddd2b8', 0.42), box = std('#a9a8a2', 0.18), lit = std('#9fc4d6', 0.1), white = std('#ebe7dc', 0.25), glass = new MeshStandardMaterial({ color: '#0d1a24', roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.28, depthWrite: false });
  onNight('well-lit', (n) => lit.emissive.copy(new Color('#5fb4e0')).multiplyScalar(0.9 * n)); const add = (q, m, name) => { const e = new Mesh(Array.isArray(q) ? join(q) : q, m); e.name = name; e.castShadow = e.receiveShadow = true; g.add(e); return e; }, bx = (w, h, d, x, y0, z) => new BoxGeometry(w, h, d).translate(x, y0 + h / 2, z);
  const e0 = UC - 4.35, e1 = UC + 4.35, b0 = 14.5, b1 = B.v1 - 0.5, floor = add([level(B.u0, B.u1, B.v0, b0, y), level(B.u0, e0, b0, b1, y), level(e1, B.u1, b0, b1, y)], pale, 'sunken-roof');
  const up = add([bx(8.7, 0.2, b1 - b0, UC, H.mid - 0.2, (b0 + b1) / 2), bx(0.15, H.mid - y, b1 - b0, e0, y, (b0 + b1) / 2), bx(0.15, H.mid - y, b1 - b0, e1, y, (b0 + b1) / 2), bx(8.7, H.mid - y, 0.15, UC, y, b0), bx(6.6, 0.25, 10, UC, H.mid, 18)], cream, 'tarma-skylight');      // hollow: the painted vault rises into it
  // the dome's foot in three eight-sided steps, down from the drum; the minarets' shafts down to this roof
  const [du, dv] = toLocal(...HUSAYN_DOME.c), h = HUSAYN_DOME.y0 - 0.45 - FLOOR, foot = add(new LatheGeometry([[8.6, y], [8.6, y + 0.7], [7.6, y + 0.8], [7.6, y + 1.7], [6.7, y + 1.8], [6.7, h], [5.7, h + 0.02]].map(([r, t]) => new Vector2(r, t)), 8).toNonIndexed().rotateY(Math.PI / 8).translate(du, 0, dv), cream, 'dome-foot'); foot.geometry.computeVertexNormals();
  add(HUSAYN.minarets.map((m) => { const [u, v] = toLocal(...m.c), e = HUSAYN_MINARET.foot - FLOOR + 0.05; return new CylinderGeometry(HUSAYN_MINARET.r + 0.15, HUSAYN_MINARET.r + 0.2, e - y, 48).translate(u, (e + y) / 2, v); }), M.gold, 'minaret-feet');
  // rim: windows on three sides, columns and glass on the fourth
  const rim = [], pane = []; for (const [u, v, ry, l] of [[(B.u0 + B.u1) / 2, B.v0, 0, B.u1 - B.u0], [B.u1, (B.v0 + B.v1) / 2, -Math.PI / 2, B.v1 - B.v0], [B.u0, (B.v0 + B.v1) / 2, Math.PI / 2, B.v1 - B.v0]]) { const n = Math.round(l / 3.42), w = Array.from({ length: n }, (_, i) => archP(-l / 2 + (i + 0.5) * l / n, 2.3, 8.75, 9.9, 11.0, 6)); rim.push(plate(rectP(-l / 2, l / 2, y, top), w, 0.36).rotateY(ry).translate(u, 0, v)); pane.push(plate(rectP(-l / 2, l / 2, 8.7, 11.1), [], 0.26).rotateY(ry).translate(u, 0, v)); } add(rim, cream, 'rim'); add(pane, lit, 'rim-windows');
  const posts = [-17.6, -13.4, -9.2, -5, 5, 9.2, 13.4, 17.6].map((x) => new LatheGeometry([[0.3, y], [0.3, y + 0.25], [0.2, y + 0.35], [0.19, H.ceil - 0.8], [0.24, H.ceil - 0.75], [0.36, H.ceil - 0.15], [0.36, H.ceil + 0.1]].map(([r, t]) => new Vector2(r, t)), 14).translate(UC + x, 0, B.v1 - 0.3)); add(posts, M.gold, 'terrace-columns'); add([bx(B.u1 - B.u0, top - H.ceil, 0.5, (B.u0 + B.u1) / 2, H.ceil, B.v1 - 0.25)], cream, 'terrace-beam');
  const gl = add([-1, 1].map((s) => plate(rectP(0, 16.2, y, H.ceil)).translate(s > 0 ? UC + 4.3 : UC - 20.5, 0, B.v1 - 0.45)), glass, 'terrace-glass'); gl.castShadow = false; gl.renderOrder = 2;
  // low domes, cooling boxes
  const inst = (q, m, l) => { const e = new InstancedMesh(q, m, l.length); l.forEach(([u, v, s, ry = 0], i) => { o.position.set(u, y, v); o.rotation.y = ry; o.scale.setScalar(s); o.updateMatrix(); e.setMatrixAt(i, o.matrix); }); e.castShadow = e.receiveShadow = true; g.add(e); };
  inst(new SphereGeometry(1, 20, 8, 0, 6.2832, 0, 1.5708), white, [[-13, -9, 1.7], [-13, 3, 1.7], [11.5, -9, 1.7], [11.5, 3, 1.7], [-6.5, -14.5, 1.5], [3.5, -14.5, 1.5], [-1.5, -17, 1.7], [-14.5, -20, 1.4], [12, -20, 1.4]]);
  inst(mergeGeometries([bx(2.4, 1.3, 1.6, 0, 0.1, 0), bx(2, 0.08, 1.3, 0, 1.4, 0)]), box, [[-18, 10, 1], [-18, 6.5, 1], [-18, -4, 1.1, 1.57], [-18, -14, 1], [15.5, 10, 1], [15.5, 6.5, 1], [15.5, -2, 1.1, 1.57], [15.5, -13, 1], [-8, -24, 1], [-2, -24, 1.1], [5, -24, 1], [-9, 12, 0.9], [7, 12, 0.9]]);
  // the lanterns' square drums under the white domes, with their windows
  const drum = [], win = []; for (const [u, v, s] of LANTERNS) for (let k = 0; k < 4; k++) { const e = s + 0.12, w = Array.from({ length: 7 }, (_, i) => archP(-e + (i + 0.5) * 2 * e / 7, e * 0.17, top + 0.08, top + 0.55, top + 0.8, 4)); drum.push(plate(rectP(-e, e, top - 0.05, top + 1.05), w, e).rotateY(k * Math.PI / 2).translate(u, 0, v)); win.push(plate(rectP(-e + 0.1, e - 0.1, top, top + 0.9), [], e - 0.06).rotateY(k * Math.PI / 2).translate(u, 0, v)); } add(drum, white, 'lantern-drums'); add(win, lit, 'lantern-windows');
  g.userData.floors = [floor, up]; g.userData.glass = glass; for (const c of g.children) c.userData.noCollide = true; void Color; return g;
}
