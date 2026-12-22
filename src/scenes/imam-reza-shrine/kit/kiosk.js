// The water pavilions (saqqakhaneh) of the Quds and Jomhouri courtyards: an octagon with three round arches a side on
// marble piers, green star tile over them, a deep eave, a tiled drum and a gold or turquoise dome (photos qud0, qud3).
import { CylinderGeometry, Group, SphereGeometry } from 'three';
import { mats } from './mats.js';
import { bins, box, plate, reveal } from './geo.js';
import { archPts } from '../paint.js';
import { KIOSKS } from '../plan.js';
export const meta = {
  id: 'imam-reza-shrine/kiosk', name: { fa: 'سقاخانهٔ صحن قدس و جمهوری', en: 'Water pavilion of the Quds and Jomhouri courts' }, kind: 'building', place: 'imam-reza-shrine', made: 'code',
  size: { w: 12, d: 12, h: 13 }, sources: ['src/scenes/imam-reza-shrine/PLAN.md#courtyards'], budget: { tris: 16000 },
};
export function kiosk(K, S, k) {
  const { x, z, r } = k, A = r + 1.1, side = 2 * A * Math.tan(Math.PI / 8), w = side / 3, at = (g, a) => g.translate(0, 0, A).rotateY(a).translate(x, 0, z), oct = (r1, r0, h, y, n = 8) => new CylinderGeometry(r1 / (n === 8 ? Math.cos(Math.PI / 8) : 1), r0 / (n === 8 ? Math.cos(Math.PI / 8) : 1), h, n, 1).rotateY(Math.PI / 8).translate(x, y, z);
  S.add(K.stone, oct(A + 0.8, A + 0.9, 0.24, 0.12)); S.add(K.dado, oct(r * 0.55, r * 0.55, 3.8, 2.1)); S.add(K.stone, oct(r * 0.7, r * 0.72, 1.0, 0.7)); S.add(K.water, oct(r * 0.67, r * 0.67, 0.04, 1.22));
  const y1 = 4.7, sp = 2.75, hw = w * 0.36, arch = archPts(-hw, hw, 0.24, sp, 10, 0.02), outer = [[-w / 2, 2.55], [-hw, 2.55], ...arch.slice(1, -1), [hw, 2.55], [w / 2, 2.55], [w / 2, y1], [-w / 2, y1]];
  for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) { const a = i * Math.PI / 4, dx = (j - 1) * w, g = plate(outer, [], 0), u = g.attributes.uv, P = g.attributes.position; for (let q = 0; q < P.count; q++) u.setXY(q, P.getX(q) / 1.6 + 0.5, P.getY(q) / 1.6); S.add(K.tileOut, at(g.translate(dx, 0, 0), a)); S.add(K.stone, at(reveal(arch.slice(1, -1), 0.03, -0.55).translate(dx, 0, 0), a), at(plate([...archPts(-hw - 0.09, hw + 0.09, 2.55, sp, 10, 0.02), ...arch.slice(1, -1).reverse()], [], 0.03).translate(dx, 0, 0), a));
    for (const s of j === 2 ? [-1, 1] : [-1]) S.add(K.stone, at(box(dx + s * w / 2 - 0.2, dx + s * w / 2 + 0.2, 0.24, 2.4, -0.5, 0.02), a), at(box(dx + s * w / 2 - 0.27, dx + s * w / 2 + 0.27, 2.4, 2.58, -0.56, 0.08), a), at(box(dx + s * w / 2 - 0.27, dx + s * w / 2 + 0.27, 0.24, 0.5, -0.56, 0.08), a)); }
  S.add(K.plaster, oct(A - 0.3, A - 0.3, 0.1, 4.55)); S.add(K.stone, oct(A + 0.5, A + 0.05, 0.32, y1 + 0.16), oct(A + 0.55, A + 0.55, 0.1, y1 + 0.37), oct(r * 0.95, r * 1.0, 0.2, y1 + 0.5, 48)); S.add(K.tileOut, oct(r * 0.86, r * 0.88, 1.35, y1 + 1.2, 48)); S.add(k.gold ? K.gold : K.stone, oct(r * 0.95, r * 0.88, 0.16, y1 + 1.92, 48));
  const y = y1 + 2.0; S.add(k.gold ? K.gold : K.turquoise, new SphereGeometry(r * 0.92, 48, 22, 0, 7, 0, Math.PI / 2).scale(1, 0.98, 1).translate(x, y, z)); const t = y + r * 0.9; S.add(K.gold, new CylinderGeometry(0.04, 0.12, 2, 8).translate(x, t + 0.9, z), ...[[0.32, 0.35], [0.24, 0.9], [0.18, 1.35], [0.12, 1.7]].map(([q, h]) => new SphereGeometry(q, 12, 8).translate(x, t + h, z)));
}
export function build(ctx) { const S = bins(), G = new Group(); kiosk(mats(ctx), S, { ...KIOSKS[0], x: 0, z: 0 }); G.add(...S.mesh('kiosk').children); G.name = meta.id; return G; }
