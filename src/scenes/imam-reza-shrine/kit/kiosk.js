// The water pavilion (saqqakhaneh) of the Quds courtyard: an octagon with three round arches a side on
// marble piers, green star tile over them, a deep eave, a tiled drum and a gold dome (photos qud0, qud3).
import { CylinderGeometry, Group, LatheGeometry, SphereGeometry, Vector2 } from 'three';
import { mats } from './mats.js';
import { bins, box, plate, reveal } from './geo.js';
import { archPts } from '../paint.js';
import { KIOSKS } from '../plan.js';
export const meta = {
  id: 'imam-reza-shrine/kiosk', name: { fa: 'سقاخانهٔ صحن قدس', en: 'Water pavilion of the Quds court' }, kind: 'building', place: 'imam-reza-shrine', made: 'code',
  size: { w: 12, d: 12, h: 13 }, sources: ['src/scenes/imam-reza-shrine/PLAN.md#courtyards'], budget: { tris: 16000 },
};
// the marble's grain at its true size, whatever the block's
const small = (g) => { const u = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, (p.getX(i) + p.getZ(i)) / 1.6, p.getY(i) / 1.6); return g; };
export function kiosk(K, S, k) {
  const { x, z, r } = k, A = r + 1.1, side = 2 * A * Math.tan(Math.PI / 8), w = side / 3, at = (g, a) => g.translate(0, 0, A).rotateY(a).translate(x, 0, z), oct = (r1, r0, h, y, n = 8) => new CylinderGeometry(r1 / (n === 8 ? Math.cos(Math.PI / 8) : 1), r0 / (n === 8 ? Math.cos(Math.PI / 8) : 1), h, n, 1).rotateY(Math.PI / 8).translate(x, y, z);
  S.add(K.stone, oct(A + 0.8, A + 0.9, 0.24, 0.12)); S.add(K.pinkMarble, oct(r * 0.55, r * 0.55, 3.8, 2.1)); S.add(K.stone, oct(r * 0.7, r * 0.72, 1.0, 0.7)); S.add(K.water, oct(r * 0.67, r * 0.67, 0.04, 1.22));
  const y1 = 4.7, yb = 3.98, sp = 2.75, hw = w * 0.36, arch = archPts(-hw, hw, 0.24, sp, 10, 0.02), outer = [[-w / 2, 2.55], [-hw, 2.55], ...arch.slice(1, -1), [hw, 2.55], [w / 2, 2.55], [w / 2, yb], [-w / 2, yb]], uv = (g, fx, fy) => { const u = g.attributes.uv, P = g.attributes.position; for (let q = 0; q < P.count; q++) u.setXY(q, fx(P.getX(q)), fy(P.getY(q))); return g; };
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; S.add(K.kioskTile('band'), at(uv(plate([[-side / 2, yb], [side / 2, yb], [side / 2, y1], [-side / 2, y1]], [], 0.02), (x) => (x + side / 2) / 2.4, (y) => (y - yb) / (y1 - yb)), a));
    for (let j = 0; j < 3; j++) { const dx = (j - 1) * w; S.add(K.kioskTile('loz'), at(uv(plate(outer, [], 0), (x) => x / 2.4, (y) => (y - 2.55) / 0.8).translate(dx, 0, 0), a));
      S.add(K.marbleIn, at(reveal(arch.slice(1, -1), 0.03, -0.55).translate(dx, 0, 0), a)); S.add(K.stone, at(plate([...archPts(-hw - 0.09, hw + 0.09, 2.55, sp, 10, 0.02), ...arch.slice(1, -1).reverse()], [], 0.03).translate(dx, 0, 0), a));
      // the marble alcoves of the core behind each arch
      { const cr = r * 0.55, q = archPts(-0.36, 0.36, 1.3, 2.7, 8, 0.1), z1 = cr - A + 0.03; if (Math.abs(dx) < cr * 0.41) S.add(K.pinkMarble, at(plate(q, [], 0).translate(dx * 0.62, 0, z1), a)); }
      { const c = j === 0, px = c ? 0 : dx - w / 2, zc = c ? A / Math.cos(Math.PI / 8) - A - 0.1 : 0, q = c ? 0.2 : 0.13, b = c ? a - Math.PI / 8 : a, pier = (e, y0, y2) => at(small(box(px - q - e, px + q + e, y0, y2, zc - 2 * q - 0.04 - e, zc + 0.02 + e)), b); S.add(K.pinkMarble, pier(0, 0.24, 2.42), pier(0.05, 2.42, 2.56), pier(0.04, 0.24, 0.4)); } } }
  S.add(K.plaster, oct(A - 0.3, A - 0.3, 0.1, 4.55)); S.add(K.stone, oct(A + 0.3, A + 0.04, 0.18, y1 + 0.09), oct(A + 0.32, A + 0.32, 0.09, y1 + 0.22), oct(r * 0.82, r * 0.86, 0.3, y1 + 0.35, 48)); { const g = oct(r * 0.74, r * 0.74, 1.35, y1 + 1.15, 48), u = g.attributes.uv; for (let q = 0; q < u.count; q++) u.setX(q, u.getX(q) * Math.round(5.5 * r / 2.4)); S.add(K.kioskTile('drum'), g); } S.add(k.gold ? K.gold : K.stone, oct(r * 0.8, r * 0.75, 0.14, y1 + 1.88, 48));
  const y = y1 + 1.93; S.add(k.gold ? K.goldSmooth : K.turquoise, new LatheGeometry([[0.95, 0], [0.955, 0.08], [0.95, 0.2], [0.925, 0.34], [0.87, 0.48], [0.77, 0.61], [0.63, 0.73], [0.45, 0.82], [0.24, 0.88], [0, 0.91]].map(([a, b]) => new Vector2(a * r * 0.86, b * r * 0.95)), 56).translate(x, y, z)); const t = y + r * 0.84; S.add(K.gold, new CylinderGeometry(0.04, 0.12, 2, 8).translate(x, t + 0.9, z), ...[[0.32, 0.35], [0.24, 0.9], [0.18, 1.35], [0.12, 1.7]].map(([q, h]) => new SphereGeometry(q, 12, 8).translate(x, t + h, z)));
}
export function build(ctx) { const S = bins(), G = new Group(); kiosk(mats(ctx), S, { ...KIOSKS[0], x: 0, z: 0 }); G.add(...S.mesh('kiosk').children); G.name = meta.id; return G; }
