// The movable stalls just inside the rib rows (p02): slim white posts with gold-yellow feet, thin light roofs sloping to the plaza, some open with a counter,
// some closed with white panels, some with a green cloth let down; and the brown timber kiosk with its flat slatted roof on the south side.
// Goods and counters are plain; the script on the panels is left out.
import { BoxGeometry, BufferAttribute, Color, CylinderGeometry, Group, InstancedMesh, Mesh, Object3D, PlaneGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../tex.js';
import { materials } from './mats.js';
import { KIOSK as K, RY, STALL as T, STALLS, uv } from './plaza-plan.js';

export const meta = {
  id: 'bayn-al-haramayn/stalls', name: { fa: 'غرفه‌ها و سایه‌بان‌های کوچک', en: 'Stalls and kiosk' },
  kind: 'prop', place: 'bayn-al-haramayn', made: 'code', size: { w: 4.1, d: 2.3, h: 2.9 }, sources: ['plaza-plan.js', 'NOTES.md'], budget: { tris: 20000 },
};
const box = (w, h, d, x, y, z) => new BoxGeometry(w, h, d).translate(x, y, z);
// cloth: a sheet that sags and folds; x along, hanging down from y0 to y1 at z
function cloth(w, y0, y1, z, z1 = z) { const g = new PlaneGeometry(1, 1, 24, 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i), t = 0.5 - p.getY(i), f = 0.05 * Math.sin(a * 46) * t; p.setXYZ(i, a * w, y0 + (y1 - y0) * t - 0.05 * Math.cos(a * 18.8) * (1 - t) * 0.6, z + (z1 - z) * t + f); } g.computeVertexNormals(); return g; }

// boxes, tins and jars in rows on the counter, lower in front; a second lot hangs from a rail at the back
const HUES = ['#c9a25a', '#8c3b32', '#e6dcc4', '#5f7f58', '#d8b98a', '#3f6a7c', '#a86a3a', '#efe9da'];
function goods(w) {
  const list = [], r = rng(33), c = new Color(), paint = (g, col) => { c.set(col); const n = g.attributes.position.count, C = new Float32Array(n * 3); for (let i = 0; i < n; i++) C.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new BufferAttribute(C, 3)); return g; };
  for (let row = 0; row < 3; row++) for (let x = -w / 2; x < w / 2 - 0.1;) { const k = 0.1 + 0.08 * r(), h = 0.07 + 0.07 * row + 0.09 * r(), col = HUES[Math.floor(r() * 8)]; list.push(paint((r() < 0.4 ? new CylinderGeometry(k * 0.42, k * 0.45, h, 7) : new BoxGeometry(k * 0.9, h, 0.14)).translate(x + k / 2, h / 2, 0.2 - row * 0.19), col)); x += k + 0.02 * r(); }
  for (let i = 0; i < 16; i++) { const h = 0.25 + 0.2 * r(); list.push(paint(new BoxGeometry(0.13, h, 0.03).translate(-w / 2 + 0.1 + i * (w - 0.2) / 15, 1.5 - h / 2, -1.25), HUES[Math.floor(r() * 8)])); }
  return mergeGeometries(list);
}

export function build(ctx) {
  const { M } = materials(ctx), g = new Group(), o = new Object3D(), c = new Color(), posts = []; g.name = 'stalls';
  // local axes: x along the row, +z towards the plaza's middle
  const inst = (geo, mat, list, name, tint, shadow = true) => { if (!list.length) return; const m = new InstancedMesh(geo, mat, list.length); list.forEach((q, i) => { const [x, z] = uv(q.u, q.side * T.d); o.position.set(x, 0, z); o.rotation.y = RY + (q.side > 0 ? 0 : Math.PI); o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (tint) m.setColorAt(i, tint(i)); }); m.name = name; m.castShadow = shadow; m.receiveShadow = true; m.userData.noCollide = true; g.add(m); };
  const { len: L, dep: D, h: H } = T, sx = L / 2 - 0.12, sz = D / 2 - 0.1, legs = [[-sx, -sz], [sx, -sz], [-sx, sz], [sx, sz]], S = STALLS, slope = 0.09;
  inst(mergeGeometries(legs.map(([x, z]) => box(0.07, H - 0.95, 0.07, x, 0.95 + (H - 0.95) / 2, z))), M.canopy, S, 'stall-posts');
  inst(mergeGeometries(legs.flatMap(([x, z]) => [box(0.085, 0.95, 0.085, x, 0.475, z), box(0.2, 0.03, 0.2, x, 0.015, z)])), M.ribGold, S, 'stall-feet');
  const roof = [box(L + 0.1, 0.035, D + 0.35, 0, 0.1, 0.05), box(L + 0.1, 0.07, 0.05, 0, 0.06, D / 2 + 0.2), ...[-1, -0.33, 0.33, 1].map((k) => box(0.045, 0.06, D + 0.2, k * sx, 0.04, 0.05))];
  inst(mergeGeometries(roof).rotateX(slope).translate(0, H, 0), M.canopy, S, 'stall-roofs');
  inst(cloth(L + 0.05, H - 0.09, H - 0.27, D / 2 + 0.2), M.cloth, S, 'stall-valances', (i) => c.set(['#e4e2da', '#2f7f6c', '#dcd8cc', '#dfe3e2', '#3b8a78'][i % 5]), false);
  const open = S.filter((q) => q.kind === 'o'), shut = S.filter((q) => q.kind === 'c'), all = S.filter((q) => q.kind === 'a');
  inst(mergeGeometries([box(L - 0.3, 0.9, 0.6, 0, 0.45, sz - 0.35), box(L - 0.2, 0.05, 0.75, 0, 0.93, sz - 0.35)]), M.stoneWhite, open, 'counters');
  inst(goods(L - 0.4).translate(0, 0.955, sz - 0.35), M.goods, open, 'goods', null, false);
  inst(cloth(L - 0.15, H - 0.12, 0.5, -sz), M.cloth, open, 'back-cloths', (i) => c.set(['#d9d5c8', '#3a7d70', '#cfc7b2'][i % 3]));
  inst(mergeGeometries([box(L - 0.2, H - 0.35, 0.04, 0, (H - 0.35) / 2 + 0.1, sz - 0.02), box(L - 0.2, H - 0.35, 0.04, 0, (H - 0.35) / 2 + 0.1, -sz), ...[-1, 1].map((s) => box(0.04, H - 0.35, D - 0.2, s * sx, (H - 0.35) / 2 + 0.1, 0))]), M.panelWhite, shut, 'panels', (i) => c.set(['#dddcd6', '#cfd6d8', '#d9d1bf', '#c6cbc4', '#e2e0da'][(i * 7) % 5]));
  inst(mergeGeometries([-0.34, 0, 0.34].map((k) => box(0.02, H - 0.4, 0.02, k * L, H / 2, sz + 0.01))), M.post, shut, 'panel-joints', null, false);
  inst(cloth(L, H - 0.1, H - 0.75, D / 2 + 0.2, D / 2 + 1.1), M.cloth, all.filter((_, i) => i % 4 === 1), 'awnings', () => c.set('#2f8a76'));
  inst(box(1.4, 0.05, 0.09, 0, H - 0.2, 0.5), M.tube, S.filter((q) => q.kind !== 'c'), 'stall-lamps', null, false);
  for (const q of S) for (const [x, z] of legs) posts.push([...uv(q.u + q.side * x, q.side * (T.d - z)), 0.12]);
  // the kiosk
  const k = new Group(), [kx, kz] = uv(K.u, K.d); k.position.set(kx, 0, kz); k.rotation.y = RY + Math.PI; const add = (geo, mat, n) => { const m = new Mesh(geo, mat); m.name = n; m.castShadow = m.receiveShadow = true; k.add(m); };
  add(mergeGeometries([...Array.from({ length: 5 }, (_, i) => box(K.len + 0.9 + 0.12 * i, 0.085, K.dep + 0.9 + 0.12 * i, 0, K.h - 0.3 + i * 0.1, 0)), ...[-1, 1].flatMap((a) => [-1, 1].map((b) => box(0.2, K.h - 0.3, 0.2, a * (K.len / 2 - 0.1), (K.h - 0.3) / 2, b * (K.dep / 2 - 0.1)))), box(K.len, 0.9, 0.08, 0, 0.6, K.dep / 2 - 0.1), box(K.len, 0.12, 0.3, 0, 1.08, K.dep / 2 - 0.1), box(K.len, K.h - 0.4, 0.08, 0, (K.h - 0.4) / 2, -K.dep / 2 + 0.1)]), M.timber, 'kiosk');
  add(mergeGeometries([box(K.len - 0.4, 0.15, K.dep - 0.3, 0, 0.08, 0), ...[-0.25, 0.25].map((a) => box(0.05, 1.7, 0.05, a * K.len, 1.95, K.dep / 2 - 0.1))]), M.stone, 'kiosk-base'); g.add(k);
  for (let i = 0; i <= 8; i++) for (const s of [-1, 1]) posts.push([...uv(K.u + (i / 8 - 0.5) * K.len, K.d + s * K.dep / 2), 0.55]);
  g.userData.posts = posts; return g;
}
