// The crown over the army's panel (1958): a low cap with stepped battlements, a flower of ten petals between two leaves, a bent band with beads and a plain hoop, cut in relief and standing in
// a niche of its own. Read off the close photo c59: broader above than below, worn, with traces of green paint.
import { BufferAttribute, CylinderGeometry, ExtrudeGeometry, Group, Mesh, MeshStandardMaterial, Shape, SphereGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { carvedLit } from './light.js';
import { shared } from './shared.js';
export const meta = {
  id: 'shapur-cave/crown', name: { fa: 'تاج بالای لوح نخست', en: 'Crown over the first panel' }, kind: 'relief', place: 'shapur-cave', made: 'code',
  size: { w: 0.26, d: 0.06, h: 0.22 }, sources: ['places/shapur-cave/NOTES.md#inscriptions', 'c59'], budget: { tris: 5000 },
};
const poly = (P, depth, z, bev = 0.0025) => { const s = new Shape(); P.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return new ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 2, curveSegments: 6 }).translate(0, 0, z); };
export function geometry() {
  const X = (px) => (px - 455) / 2700, Y = (py) => (675 - py) / 2700, L = [], arc = (cx, cy, rx, ry, a, b, n) => Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; return [cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]; });
  const cap = [[X(225), Y(660)], ...arc(X(455), Y(645), X(690) - X(455), -0.008, Math.PI, 0, 8), [X(690), Y(660)], [X(790), Y(180)], [X(730), Y(185)], ...arc(X(455), Y(200), X(725) - X(455), 0.058, 0, Math.PI, 14), [X(120), Y(175)]]; L.push(poly(cap, 0.02, 0));
  const step = [[190, 285], [190, 210], [225, 210], [225, 245], [285, 235], [285, 195], [345, 185], [345, 140], [405, 135], [405, 95], [515, 95], [515, 135], [575, 140], [575, 185], [620, 195], [620, 235], [700, 245], [700, 205], [735, 205], [735, 285], [640, 268], [555, 225], [535, 180], [480, 165], [480, 115], [440, 115], [440, 165], [385, 180], [370, 225], [330, 262]].map(([x, y]) => [X(x), Y(y)]); L.push(poly(step, 0.008, 0.02));
  for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + 0.3, p = new SphereGeometry(1, 10, 6); p.scale(0.0145, 0.021, 0.008); p.translate(0, 0.033, 0); p.rotateZ(a); p.scale(1.12, 0.92, 1); p.translate(X(470), Y(345), 0.022); L.push(p); }
  L.push(new CylinderGeometry(0.012, 0.014, 0.01, 14).rotateX(Math.PI / 2).translate(X(470), Y(345), 0.029), new CylinderGeometry(0.004, 0.005, 0.006, 8).rotateX(Math.PI / 2).translate(X(470), Y(345), 0.035));
  for (const s of [-1, 1]) { const p = new SphereGeometry(1, 10, 6); p.scale(0.018, 0.026, 0.008); p.translate(X(455 + s * 205), Y(370), 0.021); L.push(p, poly([[X(455 + s * 175) - 0.004, Y(415)], [X(455 + s * 175) + 0.004, Y(415)], [X(455 + s * 165) + 0.004, Y(490)], [X(455 + s * 165) - 0.004, Y(490)]], 0.005, 0.02, 0.001)); }
  const band = (y, h, z, dp, bow) => { const a = [], b = []; for (let i = 0; i <= 12; i++) { const t = i / 12, x = X(255 + 400 * t), q = Math.sin(t * Math.PI) * bow; a.push([x, Y(y) + q]); b.unshift([x, Y(y) + q - h]); } return poly([...a, ...b], dp, z, 0.0018); };
  L.push(band(520, 0.012, 0.02, 0.006, 0.014), band(560, 0.022, 0.02, 0.004, 0.012), band(625, 0.016, 0.02, 0.012, 0.01));
  for (let i = 0; i < 9; i++) { const t = (i + 0.5) / 9, b = new SphereGeometry(0.0055, 8, 6); b.scale(1, 1, 0.7); b.translate(X(265 + 380 * t), Y(512) + Math.sin(t * Math.PI) * 0.014 - 0.004, 0.028); L.push(b); }
  const g = mergeGeometries(L.map((q) => { const p = q.index ? q.toNonIndexed() : q; p.deleteAttribute('uv'); return p; })), p = g.attributes.position, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = Math.sin(x * 310 + y * 190) * 0.5 + Math.sin(x * 97 - y * 230 + 2) * 0.5, m = Math.sin(x * 41 + y * 57 + 1) * 0.5 + 0.5; p.setZ(i, z + n * 0.0013); const v = 0.9 + n * 0.1 - (z < 0.021 ? 0.12 : 0), green = z < 0.022 ? 0.05 * m : 0; c.set([v * (0.98 - green), v * 0.94, v * (0.88 + green * 0.4)], i * 3); }
  g.setAttribute('color', new BufferAttribute(c, 3)); g.computeVertexNormals(); return g;
}
export function build(ctx) { const G = new Group(); G.name = 'crown'; G.add(new Mesh(geometry(), carvedLit(new MeshStandardMaterial({ color: 0xd2c8bc, roughness: 0.95, vertexColors: true }), shared(ctx).light))); return G; }
