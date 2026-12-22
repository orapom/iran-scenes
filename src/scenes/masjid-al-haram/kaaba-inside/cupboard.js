// The white marble cupboard between the south and the middle column, where the scents and oils for the washing of the
// Kaaba are kept: a long octagon a metre high on a gilt foot, panelled sides, two doors with ring handles facing the
// room, a green marble top in a white rim, and a brass bowl on it.
import { Group, Mesh, TorusGeometry, SphereGeometry, LatheGeometry, Vector2 } from 'three';
import { ROOM as R } from './dims.js';
import { asEnv } from './context.js';
import { geom, merge, box } from './geo.js';

export const meta = {
  id: 'masjid-al-haram/kaaba-cupboard', name: { fa: 'صندوق عطر کعبه', en: 'The cupboard of scents in the Kaaba' }, kind: 'prop', place: 'masjid-al-haram', made: 'code',
  size: { w: 0.9, d: 1.25, h: 1.06 }, sources: ['places/masjid-al-haram/notes/kaaba-inside.md#cupboard'], budget: { tris: 3000 },
};
// a prism over a chamfered rectangle (half sizes a, b, chamfer c), from y0 to y1, with a lid
const oct = (a, b, c) => [[a, -b + c], [a, b - c], [a - c, b], [-a + c, b], [-a, b - c], [-a, -b + c], [-a + c, -b], [a - c, -b]];
function prism(a, b, c, y0, y1, a1 = a, b1 = b) {
  const P = oct(a, b, c), Q = oct(a1, b1, c), L = [];
  P.forEach((p, i) => { const n = P[(i + 1) % 8], q = Q[i], o = Q[(i + 1) % 8], w = Math.hypot(n[0] - p[0], n[1] - p[1]); L.push(geom([n[0], y0, n[1], p[0], y0, p[1], q[0], y1, q[1], o[0], y1, o[1]], [0, 0, w / 2.4, 0, w / 2.4, (y1 - y0) / 2.4, 0, (y1 - y0) / 2.4], [0, 1, 2, 0, 2, 3])); });
  const top = [], uv = [], id = []; for (const [x, z] of Q) { top.push(x, y1, z); uv.push(x / 2.4 + 0.2, z / 2.4 + 0.3); } for (let i = 1; i < 7; i++) id.push(0, i + 1, i); L.push(geom(top, uv, id)); return merge(L);
}
export function build(env) {
  env = asEnv(env);
  const { mats: m } = env, G = new Group(); G.name = 'kaaba-cupboard'; G.position.set(0, R.y0, R.col.dz / 2); const a = 0.4, b = 0.57, c = 0.17, W = [], D = [];
  W.push(prism(a, b, c, 0.09, 0.9), prism(a, b, c, 0.9, 0.95, a + 0.04, b + 0.04), prism(a + 0.04, b + 0.04, c, 0.95, 1.0));
  // raised frames on the panels: doors toward the west side, a panel on the other sides and on the chamfers
  const frame = (w, h, y, place) => { for (const [bw, bh, x, yy] of [[w, 0.035, 0, y + h / 2], [w, 0.035, 0, y - h / 2], [0.035, h, -w / 2 + 0.017, y], [0.035, h, w / 2 - 0.017, y]]) W.push(place(box(bw, bh, 0.014, x, yy, 0.006))); W.push(place(box(w - 0.14, h - 0.14, 0.008, 0, y, 0.003))); };
  const side = (x) => (g) => g.rotateY(x > 0 ? Math.PI / 2 : -Math.PI / 2).translate(x, 0, 0), end = (z) => (g) => (z > 0 ? g : g.rotateY(Math.PI)).translate(0, 0, z);
  for (const x of [-a, a]) for (const q of [-0.2, 0.2]) frame(0.37, 0.72, 0.5, (g) => side(x)(g.translate(q, 0, 0)));
  for (const z of [-b, b]) frame(0.42, 0.72, 0.5, end(z));
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) frame(0.19, 0.72, 0.5, (g) => g.rotateY(Math.atan2(sx, sz)).translate(sx * (a - c / 2), 0, sz * (b - c / 2)));
  G.add(new Mesh(merge(W), m.white), new Mesh(prism(a - 0.05, b - 0.05, c - 0.02, 0.985, 1.022, a - 0.07, b - 0.07), m.green));
  D.push(prism(a + 0.025, b + 0.025, c, 0, 0.09)); for (const x of [-a, a]) for (const q of [-0.09, 0.09]) D.push(new TorusGeometry(0.035, 0.007, 8, 20).rotateY(Math.PI / 2).translate(x + Math.sign(x) * 0.026, 0.56, q), new SphereGeometry(0.016, 10, 8).translate(x + Math.sign(x) * 0.02, 0.6, q));
  D.push(new LatheGeometry([[0, 1.03], [0.06, 1.03], [0.05, 1.045], [0.13, 1.085], [0.14, 1.1], [0.13, 1.098], [0, 1.05]].map(([r, y]) => new Vector2(r, y)), 28)); G.add(new Mesh(merge(D), m.gold)); return G;
}
