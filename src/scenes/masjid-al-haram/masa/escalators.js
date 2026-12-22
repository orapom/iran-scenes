// The four escalator halls of the Mas'a: in each a flight from the ground to the first floor and one back up to the top floor,
// two moving stairs side by side in each, ribbed steps, glass sides with a black handrail (places and lanes from
// OpenStreetMap ways 949646358 to 949646369). The steps are the walked ground of both floors they join.
import { Group, BoxGeometry } from 'three';
import { LIFTS, FLOORS, SLAB, hole } from './survey.js';
import { merge, box, mesh } from './geo.js';

export const meta = {
  id: 'masjid-al-haram/masa-escalators', name: { fa: 'پله‌های برقی مسعی', en: "The Mas'a's escalators" }, kind: 'building-part', place: 'masjid-al-haram', made: 'code',
  size: { w: 36, d: 16, h: 23.4 }, sources: ['places/masjid-al-haram/notes/masa.md#escalators'], budget: { tris: 14000 },
};
const FL = LIFTS.flatMap((L) => [{ f: L.a, y0: FLOORS[0].y, y1: FLOORS[1].y }, { f: L.b, y0: FLOORS[1].y, y1: FLOORS[2].y }]);
// a slanting bar from foot to head: height h over the steps' line, starting `lift` over it
function slope([f, h, t0, t1], y0, y1, lift, th, ta, tb) {
  const g = new BoxGeometry(Math.abs(h - f), th, tb - ta), p = g.attributes.position; g.translate((f + h) / 2, 0, (ta + tb) / 2);
  for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + th / 2 + lift + y0 + (y1 - y0) * (p.getX(i) - f) / (h - f));
  g.computeVertexNormals(); void t0; void t1; return g;
}
// the steps of all flights between floors k and k + 1 (cheap, there from the start)
export function steps({ I }) {
  return [0, 1].map((k) => {
    const L = [];
    for (const { f: [f, h, t0, t1], y0, y1 } of FL.filter((x) => x.y0 === FLOORS[k].y)) {
      const n = Math.round((y1 - y0) / 0.2), d = (h - f) / n, r = (y1 - y0) / n;
      for (let i = 0; i < n; i++) { const a = f + d * i, b = a + d; L.push(box(Math.min(a, b), Math.max(a, b), y0 + r * i - 0.15, y0 + r * (i + 1), t0 + 0.12, t1 - 0.12)); }
    }
    const m = mesh(merge(L), I.step, `steps-${k}`); return m;
  });
}
// the sides, for explore mode: short boxes along each edge and the middle
export function solids(k) {
  const L = [];
  for (const { f: [f, h, t0, t1], y0, y1 } of FL.filter((x) => x.y0 === FLOORS[k].y)) { const n = 24; for (let i = 0; i < n; i++) for (const t of [t0, (t0 + t1) / 2, t1]) L.push([f + (h - f) * (i + 0.5) / n, y0 + (y1 - y0) * (i + 0.5) / n, t, Math.abs(h - f) / n + 0.02, 1.0, 0.12]); }
  return L;
}
// lids over the openings in floor k's slab, shown while the floor above them is not drawn
export function lids({ I }, k) { return mesh(merge(FL.filter((x) => x.y1 === FLOORS[k].y).map(({ f, y1 }) => { const h = hole(f); return box(h.s0 - 0.3, h.s1 + 0.3, y1 + 0.02, y1 + 0.05, h.t0 - 0.3, h.t1 + 0.3); })), I.cream, `lids-${k}`); }
export function build({ I, glass }) {
  const G = new Group(); G.name = 'masa-escalators';
  const gl = [], rail = [], st = [], cr = [], wh = [];
  for (const { f, y0, y1 } of FL) {
    const [a, b, t0, t1] = f, m = (t0 + t1) / 2;
    cr.push(slope(f, y0, y1, -0.75, 0.5, t0 - 0.12, t1 + 0.12));
    for (const t of [t0, m, t1]) { st.push(slope(f, y0, y1, -0.1, 0.32, t - 0.12, t + 0.12)); gl.push(slope(f, y0, y1, 0.22, 0.68, t - 0.015, t + 0.015)); rail.push(slope(f, y0, y1, 0.9, 0.09, t - 0.05, t + 0.05)); }
    // the parapet round the opening on the floor above, but for the head of the stair
    const h = hole(f), y = y1, up = b > a;
    for (const t of [h.t0 - 0.1, h.t1 + 0.1]) wh.push(box(h.s0, h.s1, y, y + 1.05, t - 0.1, t + 0.1));
    wh.push(up ? box(h.s0 - 0.2, h.s0, y, y + 1.05, h.t0 - 0.2, h.t1 + 0.2) : box(h.s1, h.s1 + 0.2, y, y + 1.05, h.t0 - 0.2, h.t1 + 0.2));
  }
  void SLAB;
  G.add(mesh(merge(gl), glass, 'glass'), mesh(merge(rail), I.black ||= I.make('c = lit(c, n, 0.5);', { tint: 0x151515 }), 'handrails'), mesh(merge(st), I.steel, 'skirts'), mesh(merge(cr), I.cream, 'soffits'), mesh(merge(wh), I.white, 'parapets'));
  return G;
}
