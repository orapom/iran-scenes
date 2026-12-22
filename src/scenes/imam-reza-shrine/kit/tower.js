// A minaret of the complex: a tapering shaft with tile or brick bands, a corbelled balcony, the upper stage with its
// lamp-room and a small ribbed cap with a finial. The gold minarets have their own part (minaret.js).
import { CylinderGeometry, Group, LatheGeometry, Mesh, SphereGeometry, Vector2 } from 'three';
import { mats } from './mats.js';
import { merge } from './geo.js';
export const meta = {
  id: 'imam-reza-shrine/tile-minaret', name: { fa: 'منارهٔ کاشی و آجر', en: 'Tiled and brick minaret' }, kind: 'building-part', place: 'imam-reza-shrine', made: 'code',
  size: { w: 6.8, d: 6.8, h: 41 }, sources: ['src/scenes/imam-reza-shrine/PLAN.md#minarets'], budget: { tris: 9000 },
};
export function minaretInto(K, { r, foot, top, look }) {
  const G = new Group(), H = top - foot, y = (f) => foot + H * f, L = (pts, seg = 32) => new LatheGeometry(pts.map(([a, b]) => new Vector2(a, b)), seg);
  const shaft = L([[r * 1.12, foot], [r * 1.12, foot + 1.2], [r, foot + 1.4], [r * 0.9, y(0.7)]]), uv = shaft.attributes.uv, p = shaft.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * Math.round(2 * Math.PI * r / 3), (p.getY(i) - foot) / 6);
  const m1 = new Mesh(shaft, K.shaft(look));
  const R = r * 0.9, bal = [[R, y(0.7)], [R * 1.12, y(0.715)], [R * 1.2, y(0.725)], [R * 1.42, y(0.74)], [R * 1.62, y(0.755)], [R * 1.62, y(0.755) + 0.25], [R * 1.5, y(0.755) + 0.25]];
  const up = L([[r * 0.68, y(0.755)], [r * 0.64, y(0.9)], [r * 0.86, y(0.915)], [r * 0.86, y(0.925)], [r * 0.6, y(0.93)]]); const uv2 = up.attributes.uv, p2 = up.attributes.position; for (let i = 0; i < uv2.count; i++) uv2.setXY(i, uv2.getX(i) * 4, (p2.getY(i) - foot) / 6);
  const rail = []; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; rail.push(new CylinderGeometry(0.05, 0.05, 1.1, 5).translate(Math.cos(a) * R * 1.55, y(0.755) + 0.8, Math.sin(a) * R * 1.55)); }
  rail.push(L([[R * 1.6, y(0.755) + 1.3], [R * 1.6, y(0.755) + 1.42], [R * 1.5, y(0.755) + 1.42], [R * 1.5, y(0.755) + 1.3]]));
  const cap = L([[r * 0.62, y(0.93)], [r * 0.7, y(0.94)], [r * 0.6, y(0.958)], [r * 0.3, y(0.975)], [0.08, y(0.985)], [0.07, top], [0, top]], 24);
  G.add(m1, new Mesh(merge([L(bal)]), look === 'brick' ? K.plaster : look === 'goldtile' ? K.gold : K.stone), new Mesh(up, look === 'goldtile' ? K.gold : K.shaft(look)), new Mesh(merge(rail), K.stone), new Mesh(cap, look === 'brick' || look === 'razavi' ? K.turquoise : look === 'mosaic' ? K.stone : K.gold), new Mesh(new SphereGeometry(0.28, 10, 8).translate(0, y(0.755) + 2.6, r * 0.75), K.lampGlass));
  for (const o of G.children) { o.castShadow = o.receiveShadow = true; } return G;
}
export function build(ctx) { return minaretInto(mats(ctx), { r: 2.1, foot: 0, top: 41, look: 'mosaic' }); }
