// What stands on the halls' floors: the rows of cream Zamzam water barrels on their steel trolleys (halls-07, halls-09,
// halls-02), the brass bookcases of Qurans by the piers (halls-04, halls-47) and the brass railings that mark off the
// prayer areas from the aisles (halls-09, halls-19). Foot at y = 0, the front toward +z.
import { CylinderGeometry, SphereGeometry, Group, Mesh } from 'three';
import { box, merge } from './geo.js';

export const meta = {
  id: 'masjid-al-haram/halls-furniture', name: { fa: 'بشکه‌های زمزم، قفسه‌های قرآن و نرده‌ها', en: 'Zamzam barrels, Quran shelves and railings' }, kind: 'prop', place: 'masjid-al-haram', made: 'code',
  size: { w: 3, d: 0.6, h: 1.3 }, sources: ['places/masjid-al-haram/notes/halls.md#furniture'], budget: { tris: 3600 },
};
const cyl = (r0, r1, h, n, x, y, z) => { const g = new CylinderGeometry(r1, r0, h, n); g.translate(x, y, z); return g; };
export function barrels(n = 6) {
  const body = [], dark = [], w = n * 0.47;
  for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 0.47; body.push(cyl(0.185, 0.215, 0.56, 18, x, 0.52, 0), cyl(0.225, 0.225, 0.045, 18, x, 0.82, 0), cyl(0.225, 0.14, 0.035, 18, x, 0.86, 0), cyl(0.05, 0.045, 0.045, 8, x, 0.895, 0)); dark.push(box(0.05, 0.05, 0.08, x, 0.32, 0.22)); }
  dark.push(box(w, 0.04, 0.46, 0, 0.2, 0), box(w + 0.1, 0.035, 0.035, 0, 0.7, 0.26), box(w + 0.1, 0.035, 0.035, 0, 0.7, -0.26));
  for (const x of [-w / 2 - 0.03, w / 2 + 0.03]) for (const z of [-0.26, 0.26]) dark.push(box(0.035, 1.0, 0.035, x, 0.55, z), new SphereGeometry(0.06, 6, 4).translate(x, 0.06, z));
  return { body: merge(body), dark: merge(dark) };
}
// a long low brass case, four rows of Qurans lying in stacks, a crest of little points and ball posts (halls-11, -21, -61)
export function shelves() {
  const w = 2.1, brass = [], books = [];
  for (const y of [0.14, 0.4, 0.66, 0.92, 1.16]) brass.push(box(w, 0.03, 0.36, 0, y, 0)); brass.push(box(w, 1.02, 0.015, 0, 0.66, 0));
  for (const x of [-w / 2, 0, w / 2]) brass.push(box(0.045, 1.2, 0.38, x, 0.6, 0)); for (const x of [-w / 2, w / 2]) for (const z of [-0.17, 0.17]) brass.push(box(0.06, 1.36, 0.06, x, 0.68, z), new SphereGeometry(0.05, 7, 5).translate(x, 1.41, z));
  for (const z of [-0.17, 0.17]) { brass.push(box(w, 0.02, 0.02, 0, 1.24, z)); for (let i = 0; i < 24; i++) { const c = new CylinderGeometry(0.006, 0.03, 0.12, 4); c.translate((i + 0.5) / 24 * w - w / 2, 1.24, z); brass.push(c); } }
  for (const y of [0.155, 0.415, 0.675, 0.935]) for (const x of [-w / 4, w / 4]) books.push(box(w / 2 - 0.12, 0.17, 0.3, x, y + 0.085, 0));
  return { brass: merge(brass), books: merge(books) };
}
// the third expansion's white marble case of pigeonholes (halls-58, -65)
export function marbleCase() {
  const w = 2.4, W = [box(w, 0.12, 0.5, 0, 1.12, 0), box(w, 0.14, 0.46, 0, 0.07, 0), box(w, 1.0, 0.02, 0, 0.6, 0)], B = []; for (let i = 0; i <= 8; i++) W.push(box(0.05, 0.95, 0.42, (i / 8 - 0.5) * (w - 0.05), 0.6, 0)); for (const y of [0.38, 0.62, 0.86]) W.push(box(w, 0.04, 0.42, 0, y, 0));
  for (const y of [0.14, 0.4, 0.64, 0.88]) B.push(box(w - 0.1, 0.12, 0.34, 0, y + 0.06, 0)); return { white: merge(W), books: merge(B) };
}
export function railing(L = 2.2) {
  const g = []; for (const y of [0.12, 0.62, 1.05]) g.push(box(L, y > 1 ? 0.06 : 0.035, 0.05, 0, y, 0));
  for (let i = 0; i <= 11; i++) g.push(box(0.03, 0.95, 0.03, (i / 11 - 0.5) * L, 0.58, 0)); for (const x of [-L / 2, L / 2]) g.push(box(0.08, 1.2, 0.08, x, 0.6, 0), new SphereGeometry(0.07, 6, 4).translate(x, 1.24, 0));
  return merge(g);
}
export function build({ M } = {}) {
  const G = new Group(), b = barrels(), s = shelves(), add = (g, m, x) => { const o = new Mesh(g, m); o.position.x = x; G.add(o); };
  add(b.body, M?.plaster, -2.2); add(b.dark, M?.silver, -2.2); add(s.brass, M?.brass, 0.6); add(s.books, M?.stoneDark, 0.6); add(railing(), M?.brass, 3.2); const c = marbleCase(); add(c.white, M?.marble, 6); add(c.books, M?.stoneDark, 6); return G;
}
