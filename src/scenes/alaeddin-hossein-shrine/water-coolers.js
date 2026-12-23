// The two drinking-water coolers (آبسردکن) of the east court. That there are two, square, with a cup holder, side by side before the red and blue
// awnings, to the right of the Fatimiyya tent past the big tree, is told by one who knows the place; no picture shows them, so the case itself is the ordinary Iranian
// public cooler of stainless steel: louvres below, two push taps over a sunk tray with a grate, a drain, a rack of steel cups. No words or marks on them.
import { CylinderGeometry, Group, SphereGeometry } from 'three';
import { shared } from './context.js';
import { Bag, box } from './kit.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/water-coolers', name: { fa: 'دو آبسردکن صحن شرقی', en: 'The two water coolers of the east court' },
  kind: 'prop', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 0.6, d: 0.74, h: 1.36 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#the-two-water-coolers'], budget: { tris: 4000 },
};
export const COOLERS = [[46.5, -6.6, -Math.PI / 2], [46.5, -5.2, -Math.PI / 2]];   // x, z of the back's middle, the way it faces: west, to the court
export function cooler(M) {   // its back at z = 0, facing +z
  const S = new Bag(), a = (m, g) => S.add(m, g), w = 0.3, d = 0.6;
  // the lower case with the cooling works, the niche with the taps, the tank above, all one square column
  a(M.stainless, box(-w, w, 0.1, 0.74, 0, d)); a(M.stainless, box(-w, w, 0.74, 1.08, 0, 0.3)); a(M.stainless, box(-w, w, 1.08, 1.33, 0, d)); a(M.stainless, box(-w - 0.012, w + 0.012, 1.33, 1.355, -0.005, d + 0.012)); for (const s of [-1, 1]) a(M.stainless, box(s * w - (s > 0 ? 0.014 : 0), s * w + (s > 0 ? 0 : 0.014), 0.74, 1.08, 0.3, d));
  for (const x of [-0.25, 0.25]) for (const z of [0.05, d - 0.05]) a(M.iron, box(x - 0.022, x + 0.022, 0, 0.1, z - 0.022, z + 0.022));
  // the tray, a hand's breadth out in front, its grate over the dark
  a(M.stainless, box(-w, w, 0.7, 0.745, d, d + 0.12)); a(M.stainless, box(-w, w, 0.745, 0.79, d + 0.108, d + 0.12)); a(M.stainless, new CylinderGeometry(0.011, 0.011, 2 * w, 10).rotateZ(Math.PI / 2).translate(0, 0.79, d + 0.113)); a(M.stainless, new CylinderGeometry(0.0225, 0.0225, 2 * w, 10).rotateZ(Math.PI / 2).translate(0, 0.7225, d + 0.12)); for (const s of [-1, 1]) a(M.stainless, box(s * w - 0.007, s * w + 0.007, 0.745, 0.79, d, d + 0.12)); a(M.dark, box(-w + 0.02, w - 0.02, 0.745, 0.748, 0.31, d + 0.1)); for (let i = 0; i < 18; i++) { const x = -w + 0.035 + i * 0.0312; a(M.iron, box(x - 0.005, x + 0.005, 0.762, 0.769, 0.31, d + 0.1)); }
  for (const x of [-0.13, 0.13]) { a(M.iron, new CylinderGeometry(0.017, 0.017, 0.12, 10).rotateX(Math.PI / 2).translate(x, 0.985, 0.36)); a(M.iron, new CylinderGeometry(0.013, 0.015, 0.09, 10).translate(x, 0.945, 0.42)); a(M.iron, new SphereGeometry(0.022, 10, 8).translate(x, 0.99, 0.42)); a(M.gateBlue, box(x - 0.014, x + 0.014, 1.008, 1.018, 0.39, 0.47)); }   // push taps
  for (let i = 0; i < 8; i++) for (const [x0, x1, z0, z1] of [[-0.22, 0.22, d, d + 0.003], [-w - 0.003, -w, 0.1, 0.5], [w, w + 0.003, 0.1, 0.5]]) a(M.dark, box(x0, x1, 0.2 + i * 0.045, 0.216 + i * 0.045, z0, z1)); a(M.dark, box(-w + 0.02, w - 0.02, 1.105, 1.109, d, d + 0.002)); a(M.gateBlue, box(0.2, 0.25, 1.27, 1.295, d, d + 0.003));
  // the cup holder on the side: two rails and four cups
  a(M.iron, box(w, w + 0.12, 0.93, 0.936, 0.2, 0.56)); a(M.iron, box(w + 0.114, w + 0.12, 0.93, 1.02, 0.2, 0.56)); for (const z of [0.2, 0.554]) a(M.iron, box(w, w + 0.12, 1.014, 1.02, z, z + 0.006)); for (let i = 0; i < 4; i++) a(M.stainless, new CylinderGeometry(0.036, 0.028, 0.085, 14, 1, true).translate(w + 0.058, 0.98, 0.25 + i * 0.087));
  a(M.iron, new CylinderGeometry(0.018, 0.018, 0.62, 8).translate(-0.18, 0.37, -0.025)); a(M.iron, new CylinderGeometry(0.018, 0.018, 0.34, 8).rotateZ(Math.PI / 2).translate(-0.35, 0.06, -0.025));   // the drain, down the back and away to the side
  a(M.cabin, new CylinderGeometry(0.012, 0.012, 0.6, 6).translate(-w + 0.04, 0.32, -0.02)); a(M.dark, box(-0.6, -0.5, 0.002, 0.008, -0.08, 0.03)); return S;
}
export function coolers(M, B) { for (const [x, z, r] of COOLERS) for (const [m, L] of cooler(M).m) for (const g of L) B.add(m, g.rotateY(r).translate(x, 0, z)); }
export function build(ctx) {
  const { M } = shared(ctx), B = new Bag('water-coolers'), G = new Group(); G.name = 'water-coolers'; coolers(M, B); const w = B.group(); G.add(w); G.userData.walls = [w]; return G;
}
