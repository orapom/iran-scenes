// The lamps of the halls: the King Fahd halls' ring chandelier (a ring of opal glass in brass, a fluted drum and a tall
// flaring lantern in the middle, twelve fluted cups with green glass feet on curved arms: halls-18, -23, -72), the third
// expansion's eight-sided brass lantern and its great chandelier of lanterns on an octagon (halls-64, -65, -66, -69) and the
// older halls' ceiling fan (halls-03). Each hangs from y = 0 at the ceiling downward. uv: u below -0.5 is green glass.
import { CylinderGeometry, SphereGeometry, TorusGeometry, Group, Mesh } from 'three';
import { box, merge } from './geo.js';
import { flag } from './arcade.js';

export const meta = {
  id: 'masjid-al-haram/halls-lamps', name: { fa: 'چلچراغ و فانوس شبستان‌ها', en: 'Chandelier, lantern and fan of the halls' }, kind: 'prop', place: 'masjid-al-haram', made: 'code',
  size: { w: 4.2, d: 4.2, h: 6 }, sources: ['places/masjid-al-haram/notes/halls.md#lamps', 'places/masjid-al-haram/notes/halls2.md#fittings'], budget: { tris: 7600 },
};
const cyl = (r0, r1, h, n, x, y, z, open = false) => { const g = new CylinderGeometry(r1, r0, h, n, 1, open); g.translate(x, y, z); return g; };
const ball = (r, x, y, z, a = 8, b = 6) => new SphereGeometry(r, a, b).translate(x, y, z), DROP = 4.4;
export function chandelier() {
  const R = 1.55, y0 = -DROP, brass = [cyl(0.022, 0.022, DROP - 1.75, 5, 0, -(DROP - 1.75) / 2, 0), ball(0.09, 0, -1.2, 0), cyl(0.3, 0.1, 0.22, 14, 0, y0 + 1.68, 0), cyl(0.33, 0.33, 0.07, 14, 0, y0 + 1.54, 0), cyl(0.5, 0.44, 0.08, 18, 0, y0 + 0.42, 0), ball(0.13, 0, y0 + 1.86, 0)];
  for (const [r, h, y] of [[R + 0.05, 0.06, 0.17], [R + 0.05, 0.06, -0.17], [R - 0.07, 0.05, 0.17], [R - 0.07, 0.05, -0.17]]) brass.push(cyl(r, r, h, 40, 0, y0 + y, 0, true));
  brass.push(cyl(0.64, 0.64, 0.07, 24, 0, y0 + 0.3, 0), cyl(0.6, 0.66, 0.1, 24, 0, y0 - 0.2, 0, true), cyl(0.2, 0.34, 0.12, 14, 0, y0 - 0.34, 0));
  const glow = [cyl(R, R, 0.28, 40, 0, y0, 0, true), cyl(R - 0.06, R - 0.06, 0.28, 40, 0, y0, 0, true), cyl(0.6, 0.6, 0.42, 24, 0, y0 + 0.06, 0), cyl(0.42, 0.3, 1.02, 18, 0, y0 + 0.98, 0, true), flag(ball(0.13, 0, y0 - 0.42, 0), -1)];
  for (let i = 0; i < 4; i++) { const b = box(R * 2, 0.035, 0.05, 0, y0 - 0.16, 0); b.rotateY(i * Math.PI / 4); brass.push(b); glow.push(flag(ball(0.045, Math.cos(i * 1.571) * 0.3, y0 + 1.68, Math.sin(i * 1.571) * 0.3, 5, 4), -1)); }
  for (let i = 0; i < 8; i++) { const b = box(0.1, 0.4, 0.13, R, y0, 0); b.rotateY((i + 0.5) * Math.PI / 4); brass.push(b); }
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6 + (i % 2 ? 0.12 : -0.12), q = R + (i % 2 ? 0.3 : 0.42), x = Math.cos(a) * q, z = Math.sin(a) * q, y = y0 + (i % 2 ? 0.2 : 0.42);
    glow.push(cyl(0.115, 0.135, 0.34, 10, x, y, z, true), flag(cyl(0.05, 0.12, 0.09, 8, x, y - 0.22, z), -1)); brass.push(cyl(0.15, 0.03, 0.1, 9, x, y + 0.22, z), cyl(0.13, 0.13, 0.03, 9, x, y - 0.18, z));
    const arm = new TorusGeometry(0.24, 0.014, 4, 7, Math.PI * 0.9); arm.translate(q - 0.22, y + 0.24, 0); arm.rotateY(-a); brass.push(arm);
  }
  return { brass: merge(brass), glow: merge(glow) };
}
const oct = (r0, r1, h, y, open) => { const g = new CylinderGeometry(r1, r0, h, 8, 1, open); g.translate(0, y, 0); return g; };
export function lantern() {
  const d = 4.6, brass = [cyl(0.018, 0.018, d - 0.9, 4, 0, -(d - 0.9) / 2, 0), oct(0.4, 0.07, 0.36, -d + 0.76), oct(0.44, 0.44, 0.1, -d + 0.54), oct(0.36, 0.42, 0.14, -d - 0.46), oct(0.12, 0.34, 0.24, -d - 0.63), ball(0.07, 0, -d - 0.8, 0, 6, 4)];
  for (const y of [-0.9, -1.9, -2.9, -3.55]) brass.push(ball(0.07, 0, y, 0, 6, 4));
  for (let i = 0; i < 8; i++) { const a = (i + 0.5) * Math.PI / 4 + Math.PI / 8; brass.push(cyl(0.03, 0.034, 0.92, 4, Math.cos(a) * 0.37, -d + 0.05, Math.sin(a) * 0.37)); const h = box(0.27, 0.16, 0.02, 0, -d + 0.44, 0.35); h.rotateY(i * Math.PI / 4 + Math.PI / 8); brass.push(h); }
  return { brass: merge(brass), glow: merge([oct(0.33, 0.36, 0.9, -d + 0.05, true)]) };
}
// the third expansion's chandelier: a tall lantern standing in an octagon of gilt beams with sixteen small ones round it
export function octagonLamp() {
  const y0 = -4.3, R = 1.7, brass = [cyl(0.03, 0.03, 2.4, 5, 0, -1.2, 0), ball(0.14, 0, -1.1, 0), ball(0.11, 0, -2.0, 0), oct(0.5, 0.06, 0.5, y0 + 1.78), oct(0.54, 0.54, 0.08, y0 + 1.5), oct(0.78, 0.55, 0.3, y0 + 0.24), oct(0.6, 0.78, 0.16, y0 - 0.02), oct(0.08, 0.2, 0.14, y0 - 0.62)], glow = [oct(0.42, 0.46, 1.1, y0 + 0.92, true), oct(0.2, 0.58, 0.46, y0 - 0.32, true)];
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4, L = 2 * R * Math.sin(Math.PI / 8), b = box(L, 0.2, 0.16, 0, y0 + 0.02, R * Math.cos(Math.PI / 8)); b.rotateY(a); brass.push(b); const s = box(R - 0.6, 0.07, 0.07, (R + 0.6) / 2, y0 + 0.02, 0); s.rotateY(a + Math.PI / 8); brass.push(s);
    const m = cyl(0.03, 0.03, 1.1, 4, Math.cos(a + 0.3927) * 0.46, y0 + 0.92, Math.sin(a + 0.3927) * 0.46); brass.push(m);
    for (const k of [-0.13, 0.13]) { const t = a + Math.PI / 8 + k, x = Math.cos(t) * (R + 0.16), z = Math.sin(t) * (R + 0.16), y = y0 + (k > 0 ? 0.32 : 0.06); glow.push(cyl(0.13, 0.11, 0.3, 8, x, y, z, true), ball(0.115, x, y - 0.23, z, 8, 5)); brass.push(cyl(0.15, 0.1, 0.09, 8, x, y + 0.19, z), cyl(0.14, 0.14, 0.035, 8, x, y - 0.16, z)); }
  }
  return { brass: merge(brass), glow: merge(glow) };
}
// the same three from afar: only what still shows
export function farLamps() {
  const y = -DROP, z = -4.3, d = 4.6, R = 1.55, cups = (n, q, yy, r) => Array.from({ length: n }, (_, i) => cyl(r, r, 0.36, 4, Math.cos(i / n * 6.283) * q, yy + (i % 2 ? 0.12 : -0.05), Math.sin(i / n * 6.283) * q, true));
  return { chB: merge([cyl(0.025, 0.025, DROP - 1.5, 3, 0, -(DROP - 1.5) / 2, 0, true), cyl(R + 0.05, R + 0.05, 0.06, 14, 0, y + 0.17, 0, true), cyl(R + 0.05, R + 0.05, 0.06, 14, 0, y - 0.17, 0, true), cyl(0.33, 0.08, 0.25, 6, 0, y + 1.6, 0, true)]), chG: merge([cyl(R, R, 0.28, 14, 0, y, 0, true), cyl(0.6, 0.6, 0.42, 7, 0, y + 0.06, 0, true), cyl(0.42, 0.3, 1.02, 6, 0, y + 0.98, 0, true), ...cups(12, R + 0.36, y + 0.3, 0.13)]),
    laB: merge([cyl(0.02, 0.02, d - 0.9, 3, 0, -(d - 0.9) / 2, 0, true), cyl(0.42, 0.06, 0.4, 6, 0, -d + 0.74, 0, true), cyl(0.1, 0.4, 0.4, 6, 0, -d - 0.6, 0, true)]), laG: cyl(0.33, 0.36, 0.9, 6, 0, -d + 0.05, 0, true),
    ocB: merge([cyl(0.03, 0.03, 2.4, 3, 0, -1.2, 0, true), cyl(0.5, 0.06, 0.5, 6, 0, z + 1.75, 0, true), cyl(1.72, 1.72, 0.2, 8, 0, z + 0.02, 0, true), cyl(0.6, 0.7, 0.4, 8, 0, z + 0.1, 0, true)]), ocG: merge([cyl(0.42, 0.46, 1.1, 6, 0, z + 0.92, 0, true), cyl(0.2, 0.58, 0.46, 6, 0, z - 0.32, 0, true), ...cups(16, 1.86, z + 0.2, 0.14)]) };
}
export function fan() {
  const L = [cyl(0.02, 0.02, 3.4, 4, 0, -1.7, 0), cyl(0.15, 0.1, 0.2, 10, 0, -3.42, 0), cyl(0.08, 0.13, 0.08, 10, 0, -3.55, 0)];
  for (let i = 0; i < 3; i++) { const b = box(1.0, 0.015, 0.17, 0.65, -3.46, 0); b.rotateX(0.12); b.rotateY(i * Math.PI * 2 / 3 + 0.3); L.push(b); }
  return merge(L);
}
export function build({ M } = {}) {
  const G = new Group(); for (const [k, L, x] of [['a', chandelier(), -4.4], ['b', lantern(), 0], ['c', octagonLamp(), 3.4]]) { const b = new Mesh(L.brass, M?.brass), g = new Mesh(L.glow, M?.lampGlow); b.position.set(x, 5.4, 0); g.position.copy(b.position); b.name = k; G.add(b, g); }
  const f = new Mesh(fan(), M?.stoneDark); f.position.set(6.6, 5.4, 0); G.add(f); return G;
}
