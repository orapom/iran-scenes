// What stands in the coffee house: tables with carved chairs set close together, wooden day-beds under woven rugs with an iron rail and bolsters,
// pictures leaning on a ledge, a low counter before the bright niche (tangetikabkazerun2.jpg, -3.jpg). The kinds are the photos'; their exact
// places are read off the same two pictures, taken from the west mouth. What the pictures show cannot be read: they are plain fields.
import { Kit, plain } from './kit.js';
import { TWIN, CAFE_Y } from './site.js';
import { twinCave } from './field.js';
export const meta = {
  id: 'tang-e-tikab/cafe-furniture', name: { fa: 'میز و تخت‌های قهوه‌خانه', en: 'Tables and day-beds of the coffee house' }, kind: 'prop', place: 'tang-e-tikab', made: 'code',
  size: { w: 14, d: 13, h: 1.4 }, sources: ['tangetikabkazerun2.jpg', 'tangetikabkazerun3.jpg', 'places/tang-e-tikab/NOTES.md#twin-cave'], budget: { tris: 24000 },
};
export const P = (a, q) => [TWIN.c[0] + a * TWIN.u[0] + q * TWIN.n[0], TWIN.c[2] + a * TWIN.u[1] + q * TWIN.n[1]];
const T0 = Math.atan2(-TWIN.u[1], TWIN.u[0]);
// [along the mouths, into the rock, turn]
export const TABLES = [[-2.5, 10.5, 0.35], [-0.1, 12.2, 0.75], [2.3, 12.5, 0.25], [3.7, 8.2, 1.1]], BENCHES = [[-4.9, 8.0, 1.42], [-4.9, 10.7, 1.25], [-2.9, 13.2, 0.12]];
export function build(ctx) {
  const k = new Kit(), y = CAFE_Y + 0.02, WOOD = '#4e2f1c', DARK = '#39200f';
  const chair = (a, q, t) => {
    const [x, z] = P(a, q); if (twinCave(x, y + 0.6, z) < 0.25) return; k.at(x, y, z, t).of(1).color(WOOD);
    for (const u of [-0.2, 0.2]) { k.tube([[u, 0, -0.19, 0.02], [u, 0.2, -0.19, 0.028], [u, 0.45, -0.19, 0.024]], 6); k.tube([[u, 0, 0.19, 0.022], [u, 0.45, 0.19, 0.026], [u, 1.02, 0.27, 0.022], [u, 1.07, 0.275, 0.032]], 6); }
    k.box(0, 0.46, 0, 0.46, 0.05, 0.44); for (const h of [0.14, 0.28]) { k.box(0, h, -0.19, 0.38, 0.03, 0.02); k.box(-0.2, h + 0.04, 0, 0.02, 0.03, 0.36); k.box(0.2, h + 0.04, 0, 0.02, 0.03, 0.36); }
    // the carved back: a top rail with a crest, an open panel of crossing bows
    k.box(0, 0.98, 0.262, 0.42, 0.09, 0.03); k.box(0, 0.62, 0.215, 0.4, 0.045, 0.028); k.tube([[-0.12, 1.02, 0.268, 0.018], [0, 1.09, 0.272, 0.024], [0.12, 1.02, 0.268, 0.018]], 5);
    k.color(DARK); for (const s of [-1, 1]) { k.tube([[s * 0.17, 0.64, 0.22, 0.012], [s * 0.02, 0.79, 0.238, 0.014], [s * 0.17, 0.94, 0.256, 0.012]], 5); k.tube([[s * 0.05, 0.64, 0.22, 0.01], [s * 0.13, 0.79, 0.238, 0.011], [s * 0.05, 0.94, 0.256, 0.01]], 5); }
  };
  for (const [a, q, t] of TABLES) {
    const [x, z] = P(a, q), w = T0 + t; k.at(x, y, z, w).of(1).color('#5e3a22').box(0, 0.75, 0, 1.12, 0.05, 0.78); k.color(WOOD); k.box(0, 0.68, 0.33, 0.96, 0.09, 0.03); k.box(0, 0.68, -0.33, 0.96, 0.09, 0.03);
    for (const u of [-0.47, 0.47]) for (const v of [-0.31, 0.31]) k.tube([[u, 0, v, 0.035], [u, 0.2, v, 0.026], [u, 0.45, v, 0.045], [u, 0.73, v, 0.04]], 7);
    k.of(0).color('#e6e0d2').tube([[0.18, 0.775, 0.05, 0.03], [0.18, 0.85, 0.05, 0.036]], 8); k.color('#8a2f22').tube([[-0.12, 0.775, -0.06, 0.05], [-0.12, 0.86, -0.06, 0.035]], 9);
    for (const [e, v, r] of [[-0.27, 0.62, 0], [0.27, 0.62, 0], [-0.27, -0.62, Math.PI], [0.27, -0.62, Math.PI]]) { const c = Math.cos(w), s = Math.sin(w), X = x + e * c + v * s, Z = z - e * s + v * c, dx = X - TWIN.c[0], dz = Z - TWIN.c[2]; chair(dx * TWIN.u[0] + dz * TWIN.u[1], dx * TWIN.n[0] + dz * TWIN.n[1], w + r); }
  }
  for (const [a, q, t] of BENCHES) {
    const [x, z] = P(a, q); if (twinCave(x, y + 0.7, z) < 0.35) continue; k.at(x, y, z, T0 + t).of(1).color('#4a2d1a'); for (const u of [-0.96, 0.96]) for (const v of [-0.58, 0.58]) k.box(u, 0.21, v, 0.09, 0.42, 0.09); k.box(0, 0.42, 0, 2.08, 0.08, 1.34);
    k.of(3).color('#ffffff').box(0, 0.475, 0, 2.02, 0.05, 1.3); k.box(0, 0.27, -0.685, 2.0, 0.4, 0.02); for (const s of [-1, 1]) k.box(s * 1.05, 0.33, 0, 0.02, 0.28, 1.24);
    for (const v of [-0.5, 0.5]) k.tube([[v - 0.36, 0.6, 0.45, 0.08], [v - 0.33, 0.6, 0.45, 0.115], [v + 0.33, 0.6, 0.45, 0.115], [v + 0.36, 0.6, 0.45, 0.08]], 12);
    // the iron rail along its back and ends, scrolls in it
    k.of(0).color('#15120f'); k.tube([[-1.0, 0.45, 0.62, 0.012], [-1.0, 0.86, 0.62, 0.012], [1.0, 0.86, 0.62, 0.012], [1.0, 0.45, 0.62, 0.012]], 5); for (let i = -3; i <= 3; i++) { const c = i * 0.29, S = Array.from({ length: 9 }, (_, j) => { const g = j / 8 * 5.2, r = 0.09 * (1 - j / 11); return [c + Math.cos(g) * r, 0.68 + Math.sin(g) * r, 0.62, 0.007]; }); k.tube(S, 4, false); }
  }
  // pictures in dark frames leaning in a row on a stone ledge at the back
  { const [x, z] = P(0.6, 14.3), w = T0; k.at(x, y, z, w).of(2).color('#8a7c66').box(0, 0.24, 0, 2.6, 0.48, 0.45); [[-0.95, 0.42, 0.34, '#8f8570'], [-0.35, 0.36, 0.5, '#6d5a42'], [0.3, 0.52, 0.4, '#a39a84'], [0.95, 0.38, 0.3, '#74654e']].forEach(([u, a, h, c]) => { k.of(1).color('#24150c').box(u, 0.5 + h / 2, 0.02, a + 0.07, h + 0.07, 0.03); k.of(0).color(c).box(u, 0.5 + h / 2, 0, a, h, 0.025); }); }
  // a low counter before the niche, a samovar's place on it
  { const [x, z] = P(6.1, 12.6); k.at(x, y, z, T0 - 0.52).of(2).color('#7d6e58').box(0.1, 0.3, 0.15, 0.55, 0.6, 0.9); k.of(0).color('#b08a4a').tube([[0.1, 0.6, 0.15, 0.09], [0.1, 0.66, 0.15, 0.07], [0.1, 0.74, 0.15, 0.13], [0.1, 0.94, 0.15, 0.14], [0.1, 1.0, 0.15, 0.07], [0.1, 1.08, 0.15, 0.05]], 14); }
  return k.mesh(plain(ctx), 'cafe');
}
