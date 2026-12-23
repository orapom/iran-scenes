// Drinking-water coolers (آبسردکن). ASSUMED: they were asked for by one who knows the place, but stand on none of the pictures looked through
// (NOTES.md#assumed-without-a-picture). So the ordinary Iranian public cooler of stainless steel: a tall case with louvres, four push taps over a sunk tray with a
// grate, a drain pipe, a rack of steel cups; three of them, in the shade of walls that have water and power near. No words or marks on them.
import { CylinderGeometry, Group, SphereGeometry } from 'three';
import { shared } from './context.js';
import { Bag, box } from './kit.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/water-coolers', name: { fa: 'آبسردکن‌های صحن (حدسی، بی‌عکس)', en: 'Water coolers of the courts (assumed, no picture)' },
  kind: 'prop', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 1.3, d: 0.75, h: 1.62 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#assumed-without-a-picture'], budget: { tris: 5000 },
};
export const COOLERS = [[-33.88, 14.7, Math.PI / 2], [-33.88, 18.35, Math.PI / 2], [25.33, -27.2, Math.PI / 2]];   // x, z of the back's middle, the way it faces
export function cooler(M) {   // its back at z = 0, facing +z
  const S = new Bag(), a = (m, g) => S.add(m, g), w = 0.62;
  a(M.steel, box(-w, w, 0.12, 0.78, 0, 0.5)); a(M.steel, box(-w, w, 0.96, 1.52, 0, 0.42)); a(M.steel, box(-w, w, 0.78, 0.96, 0, 0.08)); for (const s of [-1, 1]) a(M.steel, box(s * w - 0.015, s * w + 0.015, 0.76, 0.98, 0, 0.42)); a(M.steel, box(-w - 0.02, w + 0.02, 1.52, 1.55, -0.01, 0.45));
  for (const x of [-0.54, 0.54]) for (const z of [0.07, 0.43]) a(M.iron, box(x - 0.025, x + 0.025, 0, 0.12, z - 0.025, z + 0.025));
  // the tray stands out in front, its grate over the dark
  a(M.steel, box(-w, w, 0.72, 0.8, 0.5, 0.66)); a(M.steel, box(-w, w, 0.8, 0.86, 0.645, 0.66)); for (const s of [-1, 1]) a(M.steel, box(s * w - 0.012, s * w + 0.012, 0.78, 0.86, 0.1, 0.66)); a(M.dark, box(-w + 0.03, w - 0.03, 0.801, 0.803, 0.1, 0.64)); for (let i = 0; i < 30; i++) { const x = -w + 0.05 + i * 0.0393; a(M.iron, box(x - 0.006, x + 0.006, 0.815, 0.822, 0.1, 0.64)); }
  for (let i = 0; i < 4; i++) { const x = -0.42 + i * 0.28; a(M.iron, new CylinderGeometry(0.017, 0.017, 0.12, 10).rotateX(Math.PI / 2).translate(x, 1.12, 0.48)); a(M.iron, new CylinderGeometry(0.013, 0.015, 0.1, 10).translate(x, 1.075, 0.53)); a(M.iron, new SphereGeometry(0.022, 10, 8).translate(x, 1.125, 0.535)); a(i % 3 ? M.bikeBlue : M.gateBlue, box(x - 0.014, x + 0.014, 1.145, 1.155, 0.5, 0.58)); }   // push taps
  for (let i = 0; i < 9; i++) a(M.dark, box(-0.48, 0.48, 0.22 + i * 0.045, 0.235 + i * 0.045, 0.5, 0.503)); a(M.dark, box(-w + 0.03, w - 0.03, 1.4, 1.405, 0.42, 0.423)); a(M.bikeBlue, box(0.44, 0.5, 1.44, 1.47, 0.42, 0.424));
  // a rack of cups at the side, the drain and the supply down the wall
  { const x = w + 0.13; a(M.iron, box(w, w + 0.26, 1.1, 1.11, 0.1, 0.36)); a(M.iron, box(w, w + 0.26, 1.2, 1.205, 0.355, 0.36)); for (const [p, q] of [[-0.06, 0.17], [0.06, 0.17], [-0.06, 0.29], [0.06, 0.29]]) a(M.steel, new CylinderGeometry(0.036, 0.028, 0.085, 14, 1, true).translate(x + p, 1.155, q)); }
  a(M.iron, new CylinderGeometry(0.02, 0.02, 0.7, 8).translate(-0.5, 0.36, 0.58)); a(M.cabin, new CylinderGeometry(0.012, 0.012, 1.0, 6).translate(-w - 0.05, 0.5, 0.03)); a(M.dark, box(-0.62, -0.38, 0.002, 0.008, 0.46, 0.7)); return S;
}
export function build(ctx) {
  const { M } = shared(ctx), B = new Bag('water-coolers'), G = new Group(); G.name = 'water-coolers'; for (const [x, z, r] of COOLERS) for (const [m, L] of cooler(M).m) for (const g of L) B.add(m, g.rotateY(r).translate(x, 0, z)); const w = B.group(); G.add(w); G.userData.walls = [w]; return G;
}
