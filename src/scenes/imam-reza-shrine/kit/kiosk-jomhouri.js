// The water pavilion of the Jomhouri courtyard: a small square house with cut corners, tiled in dark blue and brown
// between bands of pale stone; in each broad side a panel with three cusped arches on marble posts over the taps, a
// stepped stone eave, and straight on it a low pointed dome of turquoise tile with pale scrolls (photo jom6).
// The lettered band over the arches is left plain: its text is not confirmed.
import { CylinderGeometry, DoubleSide, Group, LatheGeometry, MeshStandardMaterial, Vector2 } from 'three';
import { mats } from './mats.js';
import { bins, box, plate, reveal } from './geo.js';
import { archPts, painter, rectPts } from '../paint.js';
export const meta = {
  id: 'imam-reza-shrine/kiosk-jomhouri', name: { fa: 'سقاخانهٔ صحن جمهوری اسلامی', en: 'Water pavilion of the Jomhouri court' }, kind: 'building', place: 'imam-reza-shrine', made: 'code',
  size: { w: 6.4, d: 6.4, h: 8.3 }, sources: ['src/scenes/imam-reza-shrine/PLAN.md#details-taken-from-photos'], budget: { tris: 9000 },
};
const A = 2.8, F = 1.75, H = 4.6, SK = 0.85;      // half its width; half a broad side; the walls; the stone foot
const tile = (K, k) => K.memo('jomk-' + k, () => {
  const [W, Hh, bg, S, style] = { wall: [1.6, 1.6, '#263c66', 0.4, 1], dome: [2.4, 2.4, '#3f8f8f', 1.2, 0], span: [1.6, 1.6, '#4a4a35', 0.27, 0], in: [1.6, 1.6, '#1f3a52', 0.53, 1] }[k], p = painter(512, 512, W, Hh, 0, 83);
  p.arabesque(rectPts(0, W, 0, Hh), { bg, S, style, border: false }); return K.lit(new MeshStandardMaterial({ map: K.wrap(p.ca), roughness: k === 'dome' ? 0.22 : 0.35, side: DoubleSide }), 0.45);
});
export function kioskJomhouri(K, S, { x, z }) {
  const uv = (g, f) => { const u = g.attributes.uv, P = g.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, P.getX(i) / f, P.getY(i) / f); return g; }, at = (g, a, d = A) => g.translate(0, 0, d).rotateY(a).translate(x, 0, z), R = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]];
  const oct = (e) => { const f = F + e * 0.41, q = A + e; return [[f, -q], [q, -f], [q, f], [f, q], [-f, q], [-q, f], [-q, -f], [-f, -q]]; }, slab = (e, y0, y1) => { const P = oct(e), g = []; g.push(plate(P.map(([a, b]) => [a, b]), [], 0).rotateX(-Math.PI / 2).translate(x, y1, z), plate(P.map(([a, b]) => [a, b]), [], 0).rotateX(Math.PI / 2).translate(x, y0, z)); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, odd = i % 2, w = odd ? (A - F + e * 0.59) * Math.SQRT1_2 : F + e * 0.41, d = odd ? (A + F + e * 1.41) * Math.SQRT1_2 : A + e; g.push(at(plate(R(-w, w, y0, y1), [], 0), a, d)); } return g; };
  S.add(K.stone, ...slab(0.45, 0.02, 0.16), ...slab(0.1, 0.16, 0.3), ...slab(0.07, H, H + 0.14), ...slab(0.2, H + 0.14, H + 0.26), ...slab(0.34, H + 0.26, H + 0.44), ...slab(0.24, H + 0.44, H + 0.52));
  const p = 1.28, y1 = 3.42, w = p * 2 / 3;
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, c = a + Math.PI / 4, cd = (A + F) * Math.SQRT1_2, cw = (A - F) * Math.SQRT1_2;
    // the broad side: tiled jambs and frieze round an open panel
    S.add(tile(K, 'wall'), at(uv(plate(R(-F, F, SK, H), [R(-p, p, SK, y1 + 0.62)], 0), 1.6), a)); S.add(K.stone, at(plate([[-F, 0.2], [-p, 0.2], [-p, SK], [-F, SK]], [], 0.03), a), at(plate([[p, 0.2], [F, 0.2], [F, SK], [p, SK]], [], 0.03), a));
    for (const [q0, q1, r0, r1] of [[-p - 0.07, -p + 0.03, 0.2, y1 + 0.7], [p - 0.03, p + 0.07, 0.2, y1 + 0.7], [-p, p, y1 + 0.62, y1 + 0.7], [-p, p, y1, y1 + 0.07]]) S.add(K.stone, at(box(q0, q1, r0, r1, -0.1, 0.05), a));
    S.add(K.kioskTile('band'), at(uv(plate(R(-p, p, 0, 0.55), [], -0.03), 0.72).translate(0, y1 + 0.07, 0), a));
    for (let j = -1; j <= 1; j++) { const h = w / 2 - 0.09, q = archPts(-h, h, 1.2, 2.45, 8, 0.12), o = [[-w / 2, 1.9], [-h, 1.9], ...q.slice(1, -1), [h, 1.9], [w / 2, 1.9], [w / 2, y1], [-w / 2, y1]];
      S.add(tile(K, 'span'), at(uv(plate(o, [], -0.06), 1.6).translate(j * w, 0, 0), a)); S.add(K.stone, at(reveal(q.slice(1, -1), -0.05, -0.3).translate(j * w, 0, 0), a), at(plate([...archPts(-h - 0.06, h + 0.06, 1.9, 2.45, 8, 0.12), ...q.slice(1, -1).reverse()], [], -0.04).translate(j * w, 0, 0), a)); }
    for (const e of [-1.5, -0.5, 0.5, 1.5]) S.add(K.pinkMarble, at(box(e * w - 0.09, e * w + 0.09, 0.3, 1.95, -0.26, -0.05), a));
    // the taps' marble trough and the tiled wall behind it
    S.add(tile(K, 'in'), at(uv(plate(R(-p, p, 0.3, y1), [], -0.95), 1.6), a)); S.add(K.stone, at(box(-p, p, 0.3, 0.95, -0.95, -0.42), a), at(plate(R(-0.95, 0.95, 0, 0.95), [], 0).rotateX(-Math.PI / 2).translate(0, y1, 0), a)); for (const e of [-0.85, 0, 0.85]) S.add(K.gold, at(new CylinderGeometry(0.025, 0.025, 0.2, 8).rotateX(Math.PI / 2).translate(e, 1.3, -0.86), a));
    for (const s of [-1, 1]) S.add(K.stone, at(box(s * p - 0.02, s * p + 0.02, 0.3, y1, -0.95, 0), a));
    // the cut corner: a pale stone post with a tiled niche, a tile panel over it
    S.add(K.stone, at(plate(R(-cw, cw, 0.2, 3.0), [archPts(-cw * 0.55, cw * 0.55, SK, 2.1, 8, 0.12)], 0), c, cd)); S.add(tile(K, 'in'), at(uv(plate(R(-cw * 0.6, cw * 0.6, SK - 0.05, 2.9), [], -0.12), 1.6), c, cd)); S.add(tile(K, 'wall'), at(uv(plate(R(-cw, cw, 3.0, H), [], 0), 1.6), c, cd)); }
  const y = H + 0.5, prof = [[2.3, 0], [2.34, 0.12], [2.36, 0.4], [2.28, 0.75], [2.08, 1.12], [1.75, 1.5], [1.32, 1.84], [0.86, 2.12], [0.45, 2.36], [0.16, 2.6], [0.0, 2.74]].map(([a, b]) => new Vector2(a, b));
  S.add(K.stone, new CylinderGeometry(2.36, 2.42, 0.16, 48).translate(x, y, z)); { const g = new LatheGeometry(prof, 56).translate(x, y + 0.06, z), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 6, u.getY(i) * 1.5); S.add(tile(K, 'dome'), g); }
  S.add(K.gold, new CylinderGeometry(0.02, 0.09, 0.6, 8).translate(x, y + 3.0, z));
}
export function build(ctx) { const S = bins(), G = new Group(); kioskJomhouri(mats(ctx), S, { x: 0, z: 0 }); G.add(...S.mesh('kiosk').children); G.name = meta.id; return G; }
