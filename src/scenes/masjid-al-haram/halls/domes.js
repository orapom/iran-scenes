// The domes over the halls: a white marble drum of arched bronze-grilled windows, a low bronze-brown ribbed dome and a
// gilded crescent (halls-50, g01-776144); from below, ribs meeting in a small boss, a blue band at the foot and a drum
// of amber and red glass (halls-08, halls-43).
import { Group, InstancedMesh, LatheGeometry, CylinderGeometry, Vector2, TorusGeometry, SphereGeometry } from 'three';
import { archPanel } from '../ottoman.js';
import { merge, mesh, setAt } from './geo.js';

export const meta = {
  id: 'masjid-al-haram/halls-dome', name: { fa: 'گنبد شبستان‌ها', en: 'Dome of the halls' }, kind: 'building-part', place: 'masjid-al-haram', made: 'code',
  size: { w: 14.6, d: 14.6, h: 11.5 }, sources: ['places/masjid-al-haram/notes/halls.md#domes'], budget: { tris: 4000 },
};
export const curve = (r, h, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n * Math.PI / 2; return new Vector2(Math.max(0.001, r * Math.cos(t)), h * Math.pow(Math.sin(t), 0.92)); });
export function dome({ M, bronze }, x, z, r, y, drum, rise, n = 16) {
  const G = new Group(); G.position.set(x, y, z); G.name = 'dome'; const add = (g, m, s = true) => { const o = mesh(g, m, 'dome', s); G.add(o); return o; };
  add(merge([new CylinderGeometry(r, r, drum, n * 2, 1, true).translate(0, drum / 2, 0), new CylinderGeometry(r + 0.12, r + 0.35, 0.5, n * 2, 1, true).translate(0, 0.25, 0), new CylinderGeometry(r + 0.4, r + 0.15, 0.55, n * 2, 1, true).translate(0, drum - 0.1, 0)]), M.stoneW);
  const w = Math.PI * 2 * r / n, a = archPanel(w * 0.94, drum * 0.86, drum * 0.5, drum * 0.74, w * 0.12, 0.3), f = new InstancedMesh(a, M.stoneW, n), k = new InstancedMesh(new CylinderGeometry(w * 0.36, w * 0.36, 0.1, 12).rotateX(Math.PI / 2).scale(1, drum * 0.36 / (w * 0.36), 1), M.opening, n);
  for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2; setAt(f, i, Math.sin(t) * (r + 0.08), 0.3, Math.cos(t) * (r + 0.08), t); setAt(k, i, Math.sin(t) * (r + 0.02), 0.3 + drum * 0.38, Math.cos(t) * (r + 0.02), t); } G.add(f, k);
  const g = new LatheGeometry(curve(r + 0.1, rise), n * 4), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = Math.atan2(p.getX(i), p.getZ(i)), q = 1 + 0.012 * Math.cos(t * n * 2); p.setX(i, p.getX(i) * q); p.setZ(i, p.getZ(i) * q); } g.computeVertexNormals(); g.translate(0, drum + 0.1, 0); add(g, bronze);
  const top = drum + rise, moon = new TorusGeometry(0.34, 0.07, 5, 14, Math.PI * 1.55); moon.rotateZ(Math.PI * 0.72); moon.translate(0, 2.3, 0);
  add(merge([new CylinderGeometry(0.05, 0.12, 1.9, 6).translate(0, 0.95, 0), new SphereGeometry(0.24, 8, 6).translate(0, 0.5, 0), new SphereGeometry(0.16, 8, 6).translate(0, 1.15, 0), moon]).translate(0, top, 0), M.gold, false);
  return G;
}
// the same dome from below; hung in the interior group
export function domeInside(I, x, z, r, y, drum, rise) {
  const G = new Group(); G.position.set(x, y, z); const d = new CylinderGeometry(r, r, drum + 1.2, 48, 1, true); d.translate(0, drum / 2 - 0.6, 0); G.add(mesh(d, I.drum, 'drum-inside'));
  const c = new LatheGeometry(curve(r, rise * 0.95, 14), 64); c.translate(0, drum, 0); G.add(mesh(c, I.dome, 'dome-inside')); return G;
}
export function build({ M } = {}) { return dome({ M: M || {}, bronze: M?.stoneDark }, 0, 0, 7, 0, 4.4, 4.9); }
