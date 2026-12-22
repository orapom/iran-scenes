// The third expansion's own order (halls-64, -65, -67, h02-362518): a slender white marble column on a black flared base, a
// gilt ring, a petalled capital and a block of gilt grilles between pairs of small lamps; round-headed arches along the
// naves and wide flat lintels on stepped haunches across them; now and then a great square pier with a gilt pierced strip.
// uv flags: see arcade.js; u 12..13 the gilt grille, u 14..15 the pier's strip.
import { Shape, ExtrudeGeometry, CylinderGeometry, Group, Mesh } from 'three';
import { archBay, dress, flag, lathe, flatten, SPRING, HF } from './arcade.js';
import { box, merge } from './geo.js';

export const meta = {
  id: 'masjid-al-haram/halls-arcade-north', name: { fa: 'ستون و درگاه توسعهٔ سوم', en: 'Column, arch and lintel of the third expansion' }, kind: 'building-part', place: 'masjid-al-haram', made: 'code',
  size: { w: 12, d: 1.2, h: 12.3 }, sources: ['places/masjid-al-haram/notes/halls2.md#modules'], budget: { tris: 3000 },
};
export const LINTEL = 12, ARCH = 5.1;
const uvAll = (g, u, sides) => { const q = g.index ? g.toNonIndexed() : g, a = q.attributes.uv, n = q.attributes.normal; for (let i = 0; i < a.count; i++) if (Math.abs(n.getY(i)) > 0.5 || (sides && !sides(n.getX(i), n.getZ(i)))) a.setXY(i, -1, 0); else a.setX(i, u + a.getX(i)); return q; };
const shaft = (n) => lathe([[0.47, 0.8], [0.47, 0.86], [0.43, 0.92], [0.425, 2.6], [0.39, 5.0]], n);
function top(near) {
  const n = near ? 24 : 8, L = [flatten(flag(new CylinderGeometry(0.47, 0.64, 0.62, 8).rotateY(Math.PI / 8).translate(0, 0.49, 0), -2)), flag(new CylinderGeometry(0.66, 0.66, 0.18, 8).rotateY(Math.PI / 8).translate(0, 0.09, 0), -2)];
  L.push(flag(lathe([[0.4, 5.0], [0.44, 5.03], [0.44, 5.12], [0.4, 5.15]], n), -3));
  const c = new CylinderGeometry(0.62, 0.4, 0.45, near ? 32 : 8, near ? 4 : 1, true); if (near) { const p = c.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), t = p.getY(i) / 0.45 + 0.5, k = (0.4 + 0.24 * t * t) * (1 + 0.06 * t * Math.abs(Math.cos(a * 4))) / Math.hypot(p.getX(i), p.getZ(i)); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } c.computeVertexNormals(); }
  L.push(flag(c.translate(0, 5.375, 0), -1), flag(box(1.0, 0.08, 1.0, 0, 5.63, 0), -3), uvAll(box(0.9, 0.62, 0.9, 0, 5.98, 0), 12), flag(box(1.0, 0.08, 1.0, 0, 6.32, 0), -3), flag(box(0.94, 5.9, 0.94, 0, 9.34, 0), -1));
  return merge(L);
}
// two little lanterns side by side on the nave's two faces of the block: the glass, and their caps
const lampsAt = (f) => [-1, 1].flatMap((s) => [-0.22, 0.22].map((x) => f(x, s * 0.58)));
const glow = () => merge(lampsAt((x, z) => box(0.26, 0.42, 0.24, x, 5.98, z)));
const caps = () => merge(lampsAt((x, z) => merge([box(0.32, 0.05, 0.3, x, 6.21, z), box(0.32, 0.05, 0.3, x, 5.75, z), box(0.03, 0.42, 0.26, x - 0.13, 5.98, z), box(0.03, 0.42, 0.26, x + 0.13, 5.98, z)])));
const pier = () => { const strip = box(1.82, 9.6, 1.82, 0, 6.3, 0); return merge([flag(box(2.05, 0.95, 2.05, 0, 0.475, 0), -2), uvAll(strip, 14), flag(box(1.98, 0.3, 1.98, 0, 11.2, 0), -1), flag(box(2.1, 0.2, 2.1, 0, 11.5, 0), -3), flag(box(1.98, 0.7, 1.98, 0, 11.95, 0), -1)]); };
function lintel(near) {
  const H = LINTEL / 2, s = new Shape(), T = 0.9, P = [[-H, 0], [-H + 0.47, 0], [-H + 0.47, 2.3], [-H + 0.62, 2.3], [-H + 0.62, 2.75], [-H + 0.85, 3.15], [-H + 0.85, 3.4], [-H + 1.3, 3.85], [-H + 1.3, 4.1], [-H + 1.75, 4.1], [-H + 1.75, 4.25]];
  const all = [...P, ...P.slice().reverse().map(([x, y]) => [-x, y]), [H, HF], [-H, HF]]; all.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  const g = new ExtrudeGeometry(s, { depth: T, bevelEnabled: false }); g.translate(0, 0, -T / 2); const L = [flag(g, -1)];
  if (near) L.push(flag(box(LINTEL, 0.12, T + 0.12, 0, 4.75, 0), -3), flag(box(LINTEL, 0.1, T + 0.2, 0, 5.05, 0), -1), flag(box(LINTEL - 3.6, 0.06, T + 0.08, 0, 4.36, 0), -1));
  const o = merge(L); o.translate(0, SPRING, 0); return o;
}
let made = null;
export const parts = () => (made ||= { shaftN_north: shaft(24), shaftF_north: shaft(8), capN_north: top(true), capF_north: top(false), pier_north: pier(), archN_north: archBay('north', 12, true), archF_north: archBay('north', 5, false), beamN: lintel(true), beamF: lintel(false), colGlow: glow(), colCaps: caps() });
export function build({ M } = {}) {
  const G = new Group(), P = parts(), add = (g, m, x) => { const o = new Mesh(g, m); o.position.x = x; G.add(o); };
  for (const x of [-ARCH / 2, ARCH / 2]) { add(P.shaftN_north, M?.marble, x); add(P.capN_north, M?.stoneW, x); add(P.colGlow, M?.lampGlow, x); add(P.colCaps, M?.brass, x); }
  add(P.archN_north, M?.marble, 0); return G;
}
