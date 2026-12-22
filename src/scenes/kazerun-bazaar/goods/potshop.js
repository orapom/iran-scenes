// A shop on the coppersmiths' square (koj-3, ava-6): half dark; a steel rack crammed with stacks of spun pots, lids, a sieve, rods
// and boxes; stools, basins leaning in the doorway, irons hung under the ceiling; burners, cartons and cauldrons outside.
import { viewer, box, turned, shelves, at, ground, shade } from './kit.js';
import { pot, stack, burner, dish } from './pots.js';
import { pack } from '../packs.js';
export const meta = {
  id: 'kazerun-bazaar/potshop', name: { fa: 'دکان میدان مسگرها', en: "Shop on the coppersmiths' square" }, kind: 'prop', place: 'kazerun-bazaar', made: 'code',
  size: { w: 2.6, d: 5, h: 2.6 }, sources: ['places/kazerun-bazaar/SOURCES.md'], budget: { tris: 30000 },
};
const ALU = [0.74, 0.745, 0.75], DULL = [0.46, 0.46, 0.455], WOOD = [0.42, 0.27, 0.14], IRON = [0.03, 0.03, 0.032];
export function kettle(B, x, y, z, s, c = ALU) {
  turned(B, 'metal', x, y, z, [[0.02, 0], [0.12, 0], [0.13, 0.05], [0.115, 0.13], [0.07, 0.17], [0.065, 0.18], [0.03, 0.2], [0.012, 0.21], [0.014, 0.235], [0.002, 0.24]].map(([a, b]) => [a * s, b * s]), c, 14); const m = B.of('metal'), o = { col: c, ...at(z) };
  m.bar([x + 0.1 * s, y + 0.07 * s, z], [x + 0.2 * s, y + 0.16 * s, z], 0.03 * s, o); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI, b = (i + 1) / 5 * Math.PI; B.of('paint').bar([x - Math.cos(a) * 0.09 * s, y + (0.15 + Math.sin(a) * 0.13) * s, z], [x - Math.cos(b) * 0.09 * s, y + (0.15 + Math.sin(b) * 0.13) * s, z], 0.014, { ...o, col: IRON }); }
}
export function sieve(B, x, y, z, r) {   // a ring of bent wood with a mesh, standing on its edge
  const b = B.of('paint'), o = { col: [0.55, 0.3, 0.1], ...at(z) }; for (let i = 0; i < 20; i++) { const a = i / 20 * 6.2832, c = (i + 1) / 20 * 6.2832; b.quad([x + Math.cos(a) * r, y + r + Math.sin(a) * r, z], [x + Math.cos(a) * r, y + r + Math.sin(a) * r, z + 0.09], [x + Math.cos(c) * r, y + r + Math.sin(c) * r, z + 0.09], [x + Math.cos(c) * r, y + r + Math.sin(c) * r, z], o); b.bar([x + Math.cos(a) * r, y + r + Math.sin(a) * r, z + 0.09], [x + Math.cos(c) * r, y + r + Math.sin(c) * r, z + 0.09], 0.016, o); }
}
function stool(B, x, y, z) { const w = B.of('wood'), o = { col: WOOD.map((k) => k * 2), ...at(z) }; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) w.bar([x + a * 0.13, y, z + b * 0.13], [x + a * 0.11, y + 0.24, z + b * 0.11], 0.03, o); w.box(x, y + 0.24, z, 0.32, 0.035, 0.32, o); }
export function stock(B, r) {
  const p = B.of('paint'), rk = { col: [0.33, 0.34, 0.34], ...at(-0.6) }, k = Math.floor(r() * 4), F = r() < 0.5 ? 1 : -1;
  // the rack on one side of the doorway
  for (const x of [0.12, 1.16]) for (const z of [-0.42, -0.86]) p.bar([F * x, 0.16, z], [F * x, 2.2, z], 0.035, rk);
  for (const y of [0.3, 0.72, 1.12, 1.62]) p.box(F * 0.64, y, -0.64, 1.06, 0.025, 0.46, { ...rk, skip: '' });
  for (let i = 2; i < 4; i++) stack(B, F * (0.24 + i * 0.26), -0.6 - (i % 2) * 0.1, 0.115 + r() * 0.02, 4 + Math.floor(r() * 3), () => 0.1 + r() * 0.3, 1.645, i % 3 ? ALU : DULL);
  pot(B, F * 0.32, 1.145, -0.62, 0.14, 0.13, ALU); sieve(B, F * 0.68, 1.145, -0.52, 0.16); kettle(B, F * 0.98, 1.145, -0.6, 1);
  for (let i = 0; i < 16; i++) p.bar([F * 0.14, 0.76 + r() * 0.16, -0.46 - r() * 0.3], [F * 1.14, 0.76 + r() * 0.16, -0.46 - r() * 0.3], 0.022, { col: i % 3 ? [0.32, 0.42, 0.5] : [0.62, 0.62, 0.6], ...at(-0.6) });
  for (let i = 0; i < 3; i++) pack(B, F * (0.3 + i * 0.33), 0.325, -0.62, 0.3, 0.24 + r() * 0.1, 0.34, Math.floor(r() * 4), { yaw: (r() - 0.5) * 0.2 });
  // the other side: stools, basins in the doorway, tools in the dark
  for (let i = 0; i < 4; i++) stool(B, -F * 0.62 + (r() - 0.5) * 0.06, 0.16 + i * 0.275, -1.3); for (let i = 0; i < 9; i++) p.bar([-F * (0.95 + r() * 0.2), 0.16, -0.9 - r() * 0.7], [-F * (1.1 + r() * 0.1), 1.3 + r() * 0.5, -1.0 - r() * 0.7], 0.03, { col: r() < 0.5 ? IRON : WOOD, ...at(-1) });
  dish(B, -F * 0.72, 0.52, -0.42, 0.36, 0.42, F * 0.15, ALU); dish(B, -F * 0.98, 0.5, -0.3, 0.33, 0.36, F * 0.3, DULL);
  for (let i = 0; i < 12; i++) { const x = -1.05 + r() * 2.1, z = -1 - r() * 1.6, l = 0.3 + r() * 0.4; p.bar([x, 2.58, z], [x, 2.58 - l, z], 0.018, { col: IRON, ...at(z) }); turned(B, 'metal', x, 2.5 - l, z, [[0.01, 0], [0.06, 0.02], [0.07, 0.06]], DULL, 9); }
  // the walls behind
  for (const s of [-1, 1, 0]) shelves(B, s, 4, (x, y, z, w, yaw, l) => { const q = r(); if (q < 0.1) return; if (q < 0.28) pack(B, x, y, z, 0.27, 0.2 + r() * 0.12, 0.24, Math.floor(r() * 4), { yaw: yaw + (r() - 0.5) * 0.2 }); else if (q < 0.4) kettle(B, x, y, z, 0.8 + r() * 0.3, r() < 0.3 ? DULL : ALU); else if (q < 0.65) stack(B, x, z, 0.1 + r() * 0.03, 2 + Math.floor(r() * 2), r, y, r() < 0.3 ? DULL : ALU); else pot(B, x, y, z, 0.09 + r() * 0.05, 0.1 + r() * 0.12, l % 2 ? ALU : shade(ALU, 0.8)); }, { from: s ? -1.7 : -0.7, step: 0.34, dy: 0.5, col: [0.3, 0.3, 0.29] });
  // on the pavement, four ways of setting out the trade
  if (k === 0) { stack(B, -0.95, 0.45, 0.3, 4, r, 0, ALU); burner(B, 0.85, 0.7, 0.2, 1); burner(B, 0.2, 0.95, -0.1, 0.85); }
  if (k === 1) { for (let i = 0; i < 5; i++) pack(B, 0.75 + (i % 2) * 0.42, Math.floor(i / 2) * 0.31, 0.35 + (r() - 0.5) * 0.08, 0.4, 0.3, 0.36, i % 4, { yaw: (r() - 0.5) * 0.3, sky: 0.55, lamp: 0.6 }); ground(B, 0.95, 0.35, 0.6); burner(B, -0.9, 0.6, 0.3, 1.1); burner(B, -0.88, 0.62, 0.1, 0.9, 0.36); }
  if (k === 2) { dish(B, 0.95, 0.42, 0.2, 0.42, 0.28, 0, ALU); dish(B, 0.5, 0.36, 0.28, 0.36, 0.3, -0.1, DULL); stack(B, -0.95, 0.5, 0.24, 3, r, 0, DULL); stack(B, -0.5, 0.75, 0.17, 5, r, 0, ALU); }
  if (k === 3) { pot(B, -0.85, 0, 0.6, 0.4, 0.42, ALU); pot(B, -0.85, 0.46, 0.6, 0.3, 0.3, DULL); burner(B, 0.9, 0.6, 0, 1.15); box(B, 'paint', 0.3, 0, 0.45, 0.5, 0.05, 0.4, IRON); kettle(B, 0.3, 0.05, 0.45, 1.5); }
}
export const build = viewer(stock); void box;
