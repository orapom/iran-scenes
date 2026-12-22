// The lamps of the halls: the King Fahd halls' ring chandelier (a lit glass ring on brass, a drum in the middle, twelve
// glass cups round it: halls-18, halls-23, halls-49), the third expansion's eight-sided brass lantern (g01-094830,
// halls-06) and the older halls' ceiling fan (halls-03). Each hangs from y = 0 at the ceiling downward.
import { CylinderGeometry, SphereGeometry, Group, Mesh } from 'three';
import { box, merge } from './geo.js';

export const meta = {
  id: 'masjid-al-haram/halls-lamps', name: { fa: 'چلچراغ و فانوس شبستان‌ها', en: 'Chandelier, lantern and fan of the halls' }, kind: 'prop', place: 'masjid-al-haram', made: 'code',
  size: { w: 4, d: 4, h: 4 }, sources: ['places/masjid-al-haram/notes/halls.md#lamps'], budget: { tris: 1800 },
};
const cyl = (r0, r1, h, n, x, y, z, open = false) => { const g = new CylinderGeometry(r1, r0, h, n, 1, open); g.translate(x, y, z); return g; };
const DROP = 4.4;
export function chandelier() {
  const R = 1.55, brass = [cyl(0.025, 0.025, DROP - 1.2, 5, 0, -(DROP - 1.2) / 2, 0), cyl(R + 0.04, R + 0.04, 0.07, 32, 0, -DROP + 0.16, 0, true), cyl(R + 0.04, R + 0.04, 0.07, 32, 0, -DROP - 0.16, 0, true), cyl(0.5, 0.3, 0.12, 12, 0, -DROP - 0.3, 0), cyl(0.12, 0.3, 0.3, 10, 0, -DROP + 1.05, 0), cyl(0.5, 0.5, 0.08, 14, 0, -DROP + 0.3, 0)];
  const glow = [cyl(R, R, 0.28, 32, 0, -DROP, 0, true), cyl(0.46, 0.46, 0.5, 14, 0, -DROP, 0), cyl(0.26, 0.2, 0.55, 10, 0, -DROP + 0.62, 0)];
  for (let i = 0; i < 6; i++) { const b = box(R * 2, 0.03, 0.03, 0, -DROP - 0.12, 0); b.rotateY(i * Math.PI / 6); brass.push(b); }
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6, x = Math.cos(a) * (R + 0.34), z = Math.sin(a) * (R + 0.34), y = -DROP + (i % 2 ? 0.1 : 0.34);
    glow.push(cyl(0.1, 0.12, 0.3, 7, x, y, z)); brass.push(cyl(0.14, 0.05, 0.1, 7, x, y + 0.2, z), cyl(0.05, 0.12, 0.08, 7, x, y - 0.19, z));
    const arm = box(0.36, 0.025, 0.025, R + 0.17, y + 0.26, 0); arm.rotateY(-a); brass.push(arm);
  }
  return { brass: merge(brass), glow: merge(glow) };
}
export function lantern() {
  const d = 4.6, brass = [cyl(0.02, 0.02, d - 0.9, 4, 0, -(d - 0.9) / 2, 0), cyl(0.36, 0.08, 0.34, 8, 0, -d + 0.74, 0), cyl(0.4, 0.4, 0.1, 8, 0, -d + 0.54, 0), cyl(0.3, 0.4, 0.14, 8, 0, -d - 0.46, 0), cyl(0.05, 0.28, 0.22, 8, 0, -d - 0.62, 0)];
  for (const y of [-0.9, -1.9, -2.9]) brass.push(new SphereGeometry(0.07, 6, 4).translate(0, y, 0));
  for (let i = 0; i < 8; i++) { const a = (i + 0.5) * Math.PI / 4; brass.push(cyl(0.028, 0.028, 0.92, 4, Math.cos(a) * 0.35, -d + 0.05, Math.sin(a) * 0.35)); }
  return { brass: merge(brass), glow: merge([cyl(0.31, 0.33, 0.9, 8, 0, -d + 0.05, 0)]) };
}
export function fan() {
  const L = [cyl(0.02, 0.02, 3.4, 4, 0, -1.7, 0), cyl(0.13, 0.1, 0.24, 8, 0, -3.45, 0)];
  for (let i = 0; i < 3; i++) { const b = box(0.95, 0.015, 0.16, 0.6, -3.46, 0); b.rotateX(0.12); b.rotateY(i * Math.PI * 2 / 3 + 0.3); L.push(b); }
  return merge(L);
}
export function build({ M } = {}) {
  const G = new Group(); for (const [k, L, x] of [['a', chandelier(), -2.4], ['b', lantern(), 1.4]]) { const b = new Mesh(L.brass, M?.brass), g = new Mesh(L.glow, M?.lampGlow); b.position.set(x, 5.2, 0); g.position.copy(b.position); b.name = k; G.add(b, g); }
  const f = new Mesh(fan(), M?.stoneDark); f.position.set(3.4, 5.2, 0); G.add(f); return G;
}
