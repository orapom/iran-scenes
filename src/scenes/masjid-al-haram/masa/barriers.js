// What parts the ways on the Mas'a's floor: the central lanes (for the old and for wheelchairs) between railings of dark
// gilt grille with white marble posts, steel tubes where they open, and the row of short white posts with a rail down
// the middle (masa-07, masa-28); on the ground floor also the two footbridges across the halls (masa-10, masa-13).
import { Group, PlaneGeometry, SphereGeometry, CylinderGeometry } from 'three';
import { ROWS, BAY, BAYS, PIER, BRIDGES } from './survey.js';
import { merge, box, repeat, mesh } from './geo.js';

export const meta = {
  id: 'masjid-al-haram/masa-barriers', name: { fa: 'نرده‌های میانی مسعی', en: "The Mas'a's central barriers" }, kind: 'prop', place: 'masjid-al-haram', made: 'code',
  size: { w: 306, d: 9, h: 1.3 }, sources: ['places/masjid-al-haram/notes/masa.md#lanes'], budget: { tris: 40000 },
};
const ps = PIER.s / 2;
export const openBay = (i) => i % 5 === 3;      // every fifth bay the lanes open to the halls
export function solids(F) {
  const L = [];
  for (let i = 0; i < BAYS; i++) { if (!openBay(i)) { for (const t of ROWS) L.push([(i + 0.5) * BAY, F.y, t, BAY - 2 * ps + 0.1, 1.05, 0.2]); L.push([(i + 0.5) * BAY, F.y, 22, BAY, 1.0, 0.24]); } }
  return L;
}
export function build({ I }, F) {
  const G = new Group(); G.name = `masa-barriers-${F.id}`;
  const y = F.y, shut = [], open = []; for (let i = 0; i < BAYS; i++) (openBay(i) ? open : shut).push([i * BAY, 0, 0]);
  const w = [], g = [], d = [];
  for (const t of ROWS) {
    w.push(box(ps, BAY - ps, y + 0.94, y + 1.05, t - 0.1, t + 0.1), box(ps, BAY - ps, y, y + 0.12, t - 0.12, t + 0.12));
    for (const s of [ps + 0.12, 3.4, 5.6, BAY - ps - 0.12]) { w.push(box(s - 0.1, s + 0.1, y, y + 1.12, t - 0.1, t + 0.1)); const b = new SphereGeometry(0.1, 8, 6); b.translate(s, y + 1.2, t); w.push(b); }
    for (const [s, l] of [[2.32, 1.95], [4.5, 2.0], [6.68, 1.95]]) for (const k of [1, -1]) { const q = new PlaneGeometry(l, 0.82); if (k < 0) q.rotateY(Math.PI); q.translate(s, y + 0.53, t + k * 0.02); g.push(q); }
  }
  // the middle row: posts with a round head each 1.5 m and a rail between
  for (let k = 0; k < 6; k++) { const s = 0.75 + k * 1.5; d.push(box(s - 0.1, s + 0.1, y, y + 0.92, 21.9, 22.1), box(s - 0.13, s + 0.13, y, y + 0.14, 21.87, 22.13), box(s - 0.13, s + 0.13, y + 0.84, y + 0.92, 21.87, 22.13)); const b = new SphereGeometry(0.115, 8, 6); b.translate(s, y + 1.02, 22); d.push(b); }
  d.push(box(0, BAY, y + 0.62, y + 0.7, 21.96, 22.04), box(0, BAY, y + 0.3, y + 0.36, 21.97, 22.03));
  G.add(repeat(merge([...w, ...d]), I.white, shut, 'railings'), repeat(merge(g), I.grille, shut, 'railing-grilles'));
  if (F.id === 'g') for (const s of BRIDGES) {
    const c = [], wh = [], gr = [], b0 = 5.0;
    for (const [a, b] of [[1.8, 17.2], [19, 25], [26.8, 42.9]]) {
      c.push(box(s - 1.9, s + 1.9, b0, b0 + 0.75, a, b));
      for (const k of [-1, 1]) { const e = s + k * 1.8; wh.push(box(e - 0.1, e + 0.1, b0 + 0.75, b0 + 0.9, a, b), box(e - 0.1, e + 0.1, b0 + 1.65, b0 + 1.8, a, b)); const n = Math.round((b - a) / 2.6), l = (b - a) / n; for (let i = 0; i <= n; i++) wh.push(box(e - 0.12, e + 0.12, b0 + 0.75, b0 + 1.9, a + i * l - 0.12, a + i * l + 0.12)); for (let i = 0; i < n; i++) for (const q of [1, -1]) { const p = new PlaneGeometry(l - 0.2, 0.78); p.rotateY(q * Math.PI / 2); p.translate(e + q * 0.02, b0 + 1.27, a + (i + 0.5) * l); gr.push(p); } }
    }
    G.add(mesh(merge(c), I.cream, 'bridge'), mesh(merge(wh), I.white, 'bridge-parapet'), mesh(merge(gr), I.grille, 'bridge-grilles'));
  }
  return G;
}
// a steel railing post by post along a line of plan points, with glass between (the rocks): used by rock.js
export function steelRail(P, y, h) {
  const st = [], bar = (a, b, yy, r) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), g = new CylinderGeometry(r, r, l, 6); g.rotateZ(Math.PI / 2); g.rotateY(-Math.atan2(b[1] - a[1], b[0] - a[0])); g.translate((a[0] + b[0]) / 2, yy, (a[1] + b[1]) / 2); return g; };
  P.forEach((p, i) => {
    const c = new CylinderGeometry(0.05, 0.05, h, 8); c.translate(p[0], y + h / 2, p[1]); const f = new CylinderGeometry(0.13, 0.15, 0.05, 10); f.translate(p[0], y + 0.03, p[1]); st.push(c, f);
    if (!i) return; const q = P[i - 1]; for (const yy of [0.12, 0.5]) st.push(bar(q, p, y + yy, 0.025)); st.push(bar(q, p, y + h, 0.045));
    for (let k = 1; k < 8; k++) { const e = new CylinderGeometry(0.016, 0.016, 0.38, 5); e.translate(q[0] + (p[0] - q[0]) * k / 8, y + 0.31, q[1] + (p[1] - q[1]) * k / 8); st.push(e); }
  });
  return merge(st);
}
