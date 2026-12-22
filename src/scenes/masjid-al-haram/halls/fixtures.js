// What hangs on the halls' columns and piers: the gilt cube clock with its red figure strip (halls-11, -17, -23, -61), the
// cream wall fan in its cage (halls-11, -61), the square glass wall lantern on a gilt bracket (halls-21, -23) and the white and
// green direction plate (halls-23, -25; left without words). The clock hangs from y = 0; the others stand off a wall toward +z.
import { CylinderGeometry, TorusGeometry, Group, Mesh } from 'three';
import { box, merge } from './geo.js';

export const meta = {
  id: 'masjid-al-haram/halls-fixtures', name: { fa: 'ساعت، پنکه، چراغ دیواری و تابلوی شبستان‌ها', en: 'Clock, wall fan, wall lantern and sign of the halls' }, kind: 'prop', place: 'masjid-al-haram', made: 'code',
  size: { w: 0.9, d: 0.9, h: 5.6 }, sources: ['places/masjid-al-haram/notes/halls2.md#fittings'], budget: { tris: 900 },
};
export const clock = () => ({ face: box(0.86, 0.96, 0.86, 0, -5.1, 0), brass: merge([new CylinderGeometry(0.018, 0.018, 4.5, 5).translate(0, -2.25, 0), new CylinderGeometry(0.03, 0.12, 0.14, 8).translate(0, -4.56, 0), box(0.94, 0.05, 0.94, 0, -4.61, 0), box(0.94, 0.05, 0.94, 0, -5.59, 0)]) });
export function wallFan() {
  const L = [box(0.12, 0.2, 0.06, 0, -0.1, 0.03), box(0.05, 0.05, 0.3, 0, -0.05, 0.16), new CylinderGeometry(0.07, 0.09, 0.2, 8).rotateX(Math.PI / 2).translate(0, 0, 0.32)];
  for (const [r, z] of [[0.3, 0.44], [0.3, 0.36], [0.2, 0.47], [0.1, 0.48]]) L.push(new TorusGeometry(r, 0.008, 3, 18).translate(0, 0, z));
  for (let i = 0; i < 6; i++) L.push(box(0.6, 0.006, 0.006, 0, 0, 0.47).rotateZ(i * Math.PI / 6)); for (let i = 0; i < 4; i++) L.push(box(0.22, 0.13, 0.012, 0.14, 0, 0.4).rotateZ(i * Math.PI / 2 + 0.3));
  return merge(L);
}
export const wallLantern = () => ({ glow: box(0.27, 0.5, 0.2, 0, 0, 0.2), brass: merge([box(0.36, 0.05, 0.28, 0, 0.28, 0.19), box(0.24, 0.07, 0.2, 0, 0.34, 0.17), box(0.36, 0.09, 0.28, 0, -0.29, 0.19), box(0.22, 0.12, 0.2, 0, -0.39, 0.12), box(0.1, 0.5, 0.06, 0, -0.05, 0.03), ...[-0.14, 0.14].flatMap((x) => [0.09, 0.31].map((z) => box(0.03, 0.52, 0.03, x, 0, z)))]) });
export const sign = () => box(1.0, 0.56, 0.05, 0, 0, 0.03);
export function build({ M } = {}) {
  const G = new Group(), c = clock(), w = wallLantern(), add = (g, m, x, y) => { const o = new Mesh(g, m); o.position.set(x, y, 0); G.add(o); };
  add(c.face, M?.gold, -1.5, 5.8); add(c.brass, M?.brass, -1.5, 5.8); add(wallFan(), M?.plaster, 0, 1); add(w.glow, M?.lampGlow, 1.1, 1); add(w.brass, M?.brass, 1.1, 1); add(sign(), M?.stoneW, 2.3, 1); return G;
}
