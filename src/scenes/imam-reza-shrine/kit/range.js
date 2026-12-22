// A two-storey arcade range: bays of 4.5 m (fitted to the wall's length), each with a pointed niche on both floors, real
// recesses with their reveals, a coping, and the flat-roofed rooms behind. One instanced bay per range.
import { Group, InstancedMesh, Matrix4, Mesh } from 'three';
import { mats, BAY, BAY_H, OPEN, openPts } from './mats.js';
import { box, deep, merge, planarUV, plate, reveal } from './geo.js';
export const meta = {
  id: 'imam-reza-shrine/arcade-range', name: { fa: 'رشتهٔ رواق دوطبقه', en: 'Two-storey arcade range' }, kind: 'building-part', place: 'imam-reza-shrine', made: 'code',
  size: { w: 27, d: 7, h: 12 }, sources: ['src/scenes/imam-reza-shrine/PLAN.md#arcades'], budget: { tris: 4000 },
};
const BG = {};
export function bayGeometry(one) { // one: a single tall arch instead of two storeys
  if (BG[!!one]) return BG[!!one];
  const h = BAY / 2, O = one ? [OPEN.one] : [OPEN.low, OPEN.up], pts = O.map(openPts), uv = (g) => planarUV(g, -h, BAY, BAY_H), D = O.map((o) => o.d);
  return (BG[!!one] = merge([
    deep(uv(plate([[-h, 0], [h, 0], [h, BAY_H], [-h, BAY_H]], pts, 0)), 0),
    ...pts.map((p, i) => deep(uv(plate(p, [], -D[i])), 1)),
    // archPts runs anticlockwise from the bottom left along the sill: the reveal starts at the bottom right and goes over
    ...pts.map((p, i) => reveal([...p].slice(1).concat([p[0]]), 0, -D[i], (x, y, z) => [0.5 + (Math.abs(x) > 1.2 ? 0.46 : 0.46 * Math.sign(x || 1)) + z * 0.02, y / BAY_H])),
  ]));
}
// segs: [[s0, s1], ...] stretches along the wall; H: height; d: depth of the rooms behind
export function range(ctx, { segs, H = 12, d = 8, look = 'tile', one }) {
  const K = mats(ctx), list = [], back = [], roof = [], M = new Matrix4();
  for (const [a, b] of segs) {
    const n = Math.max(1, Math.round((b - a) / BAY)), w = (b - a) / n; if (b - a < 1.5) { back.push(box(a, b, 0, H, -d, 0)); continue; }
    for (let i = 0; i < n; i++) list.push([a + (i + 0.5) * w, w / BAY]);
    back.push(box(a, b, 0, H - 0.5, -d, one ? -1.82 : -1.32), box(a, b, H - 0.5, H, -0.45, -0.02)); roof.push(box(a, b, H - 0.52, H - 0.45, -d + 0.05, -0.45), box(a, b, H - 0.12, H + 0.04, -0.5, 0.1));
  }
  // every other bay carries the second pattern of the same tilework
  const two = look !== 'brick', out = []; for (const v of two ? [0, 1] : [0]) { const L = list.filter((_, i) => !two || i % 2 === v); if (!L.length) continue; const m = new InstancedMesh(bayGeometry(one), K.front(look, one, v), L.length); L.forEach(([x, k], i) => m.setMatrixAt(i, M.makeScale(k, H / BAY_H, 1).setPosition(x, 0, 0))); m.computeBoundingSphere(); m.castShadow = false; m.receiveShadow = true; out.push(m); }
  const bk = new Mesh(merge(back), K.brick); bk.castShadow = bk.receiveShadow = true; out.push(bk); if (roof.length) out.push(new Mesh(merge(roof), K.roofing)); return out;
}
export function build(ctx) { const G = new Group(); G.add(...range(ctx, { segs: [[-13.5, 13.5]] })); return G; }
