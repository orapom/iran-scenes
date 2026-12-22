// What stands on the halls' floors: the rows of cream Zamzam water barrels on their steel trolleys (halls-07, halls-09,
// halls-02), the brass bookcases of Qurans by the piers (halls-04, halls-47) and the brass railings that mark off the
// prayer areas from the aisles (halls-09, halls-19). Foot at y = 0, the front toward +z.
import { CylinderGeometry, SphereGeometry, Group, Mesh } from 'three';
import { box, merge } from './geo.js';

export const meta = {
  id: 'masjid-al-haram/halls-furniture', name: { fa: 'بشکه‌های زمزم، قفسه‌های قرآن و نرده‌ها', en: 'Zamzam barrels, Quran shelves and railings' }, kind: 'prop', place: 'masjid-al-haram', made: 'code',
  size: { w: 3, d: 0.6, h: 1.3 }, sources: ['places/masjid-al-haram/notes/halls.md#furniture'], budget: { tris: 1500 },
};
const cyl = (r0, r1, h, n, x, y, z) => { const g = new CylinderGeometry(r1, r0, h, n); g.translate(x, y, z); return g; };
export function barrels(n = 6) {
  const body = [], dark = [], w = n * 0.47;
  for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 0.47; body.push(cyl(0.19, 0.215, 0.56, 12, x, 0.52, 0), cyl(0.225, 0.225, 0.05, 12, x, 0.82, 0), cyl(0.06, 0.05, 0.05, 6, x, 0.87, 0)); dark.push(box(0.05, 0.05, 0.08, x, 0.32, 0.22)); }
  dark.push(box(w, 0.04, 0.46, 0, 0.2, 0), box(w + 0.1, 0.035, 0.035, 0, 0.7, 0.26), box(w + 0.1, 0.035, 0.035, 0, 0.7, -0.26));
  for (const x of [-w / 2 - 0.03, w / 2 + 0.03]) for (const z of [-0.26, 0.26]) dark.push(box(0.035, 1.0, 0.035, x, 0.55, z), new SphereGeometry(0.06, 6, 4).translate(x, 0.06, z));
  return { body: merge(body), dark: merge(dark) };
}
export function shelves() {
  const w = 1.15, brass = [], books = [];
  for (const y of [0.12, 0.45, 0.8, 1.15]) brass.push(box(w, 0.035, 0.34, 0, y, 0));
  for (const x of [-w / 2, w / 2]) brass.push(box(0.05, 1.32, 0.36, x, 0.66, 0)); brass.push(box(w, 0.1, 0.03, 0, 1.27, 0.16), box(w, 1.1, 0.02, 0, 0.65, -0.17));
  for (const y of [0.27, 0.6, 0.95]) books.push(box(w - 0.1, 0.25, 0.22, 0, y, 0.02));
  return { brass: merge(brass), books: merge(books) };
}
export function railing(L = 2.2) {
  const g = []; for (const y of [0.12, 0.62, 1.05]) g.push(box(L, y > 1 ? 0.06 : 0.035, 0.05, 0, y, 0));
  for (let i = 0; i <= 11; i++) g.push(box(0.03, 0.95, 0.03, (i / 11 - 0.5) * L, 0.58, 0)); for (const x of [-L / 2, L / 2]) g.push(box(0.08, 1.2, 0.08, x, 0.6, 0), new SphereGeometry(0.07, 6, 4).translate(x, 1.24, 0));
  return merge(g);
}
export function build({ M } = {}) {
  const G = new Group(), b = barrels(), s = shelves(), add = (g, m, x) => { const o = new Mesh(g, m); o.position.x = x; G.add(o); };
  add(b.body, M?.plaster, -2.2); add(b.dark, M?.silver, -2.2); add(s.brass, M?.brass, 0.3); add(s.books, M?.stoneDark, 0.3); add(railing(), M?.brass, 2.4); return G;
}
