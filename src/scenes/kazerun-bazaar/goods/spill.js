// What the shops put out in the lane, half a metre and more before the sill (ava-1, com-kazerunhistoricalbazaar): blue plastic drums
// heaped with dried herbs and striped sacks at the grocers', suitcases and a full rail of dresses, crates and cartons, rolls of cloth stood in a bin.
import { hex } from '../geo.js';
import { box, turned, sack, garment, ground, at, viewer } from './kit.js';
export const meta = {
  id: 'kazerun-bazaar/spill', name: { fa: 'جنس‌های چیده در راسته', en: 'Goods put out in the lane' }, kind: 'prop', place: 'kazerun-bazaar', made: 'code',
  size: { w: 2.4, d: 0.8, h: 1.8 }, sources: ['places/kazerun-bazaar/SOURCES.md'], budget: { tris: 3000 },
};
const BLUE = hex('#1f5fa8'), HERBS = ['#4c5a2a', '#7d3a2c', '#8a7a3c', '#5d4630', '#a08a55', '#39482a'].map(hex), CASE = ['#7a1f2b', '#1f2f55', '#2a2a2c', '#5b2f6a'].map(hex), DRESS = ['#a3204a', '#1f6f6a', '#c98a1e', '#5a2a7a', '#22407f', '#b8432a', '#2c6b36'].map(hex), CARD = hex('#a98558');
const drum = (B, r, x, z) => {   // open drum with a ragged heap
  turned(B, 'body', x, 0, z, [[0.2, 0], [0.225, 0.03], [0.225, 0.26], [0.235, 0.28], [0.225, 0.3], [0.225, 0.56], [0.24, 0.58], [0.24, 0.62], [0.21, 0.62], [0.205, 0.56]], BLUE, 18); ground(B, x, z, 0.36); const col = HERBS[Math.floor(r() * 6)], p = B.of('paint');
  turned(B, 'paint', x, 0.55, z, [[0.21, 0], [0.17, 0.09], [0.09, 0.17], [0, 0.2]], col.map((v) => v * 0.8), 12);
  for (let i = 0; i < 44; i++) { const a = r() * 6.28, q = Math.sqrt(r()) * 0.19, y = 0.57 + 0.19 * (1 - (q / 0.2) ** 1.5), t = r() * 6.28, s = 0.03 + r() * 0.03, c = col.map((v) => v * (0.7 + r() * 0.8)), X = x + Math.cos(a) * q, Z = z + Math.sin(a) * q, A = [Math.cos(t) * s, Math.sin(t) * s], v = [[X - A[0], y, Z - A[1]], [X + A[0], y, Z + A[1]], [X + A[0] * 0.4, y + s * 1.6, Z - A[1]], [X - A[0], y + s, Z + A[1] * 0.3]]; p.quad(...v, { col: c, ...at(z) }); p.quad(...v.reverse(), { col: c, ...at(z) }); }
};
const cases = (B, r, x, z) => { let y = 0; const n = 2 + Math.floor(r() * 2); for (let i = 0; i < n; i++) { const w = 0.66 - i * 0.09, h = 0.25 - i * 0.02, t = (r() - 0.5) * 0.25, col = CASE[Math.floor(r() * 4)]; box(B, 'body', x, y, z, w, h, 0.44 - i * 0.05, col, t); box(B, 'paint', x, y + h * 0.46, z, w + 0.006, 0.02, 0.446 - i * 0.05, [0.03, 0.03, 0.03], t); box(B, 'metal', x, y + h * 0.4, z + 0.226 - i * 0.025, 0.12, 0.03, 0.012, [0.7, 0.68, 0.6], t); y += h + 0.004; } };
const crates = (B, r, x, z) => { let y = 0; for (let i = 0; i < 3; i++) { const h = 0.24 + r() * 0.12; box(B, 'paint', x + (r() - 0.5) * 0.06, y, z, 0.46 + r() * 0.08, h, 0.36, CARD.map((v) => v * (0.8 + r() * 0.3)), (r() - 0.5) * 0.3); box(B, 'paint', x, y + h - 0.002, z, 0.44, 0.004, 0.05, [0.5, 0.42, 0.28]); y += h; } };
const rail = (B, r, x, z) => {   // a clothes rail along the lane
  for (const e of [-1, 1]) { B.of('metal').bar([x + e * 0.62, 0, z], [x + e * 0.62, 1.62, z], 0.03, { col: [0.6, 0.6, 0.6], ...at(z) }); B.of('metal').bar([x + e * 0.62, 0.05, z - 0.22], [x + e * 0.62, 0.05, z + 0.22], 0.03, { col: [0.6, 0.6, 0.6], ...at(z) }); } B.of('metal').bar([x - 0.62, 1.62, z], [x + 0.62, 1.62, z], 0.03, { col: [0.6, 0.6, 0.6], ...at(z) });
  for (let i = 0; i < 9; i++) garment(B, x - 0.52 + i * 0.13 + (r() - 0.5) * 0.03, 1.56, z, Math.PI / 2 + (r() - 0.5) * 0.35, 0.4, 0.9 + r() * 0.3, DRESS[Math.floor(r() * 7)], { flare: 1.5, pat: i % 3 }); ground(B, x, z, 0.7);
};
export function spill(B, r, t, v) {
  const e = v % 2 ? 1 : -1;
  if (t === 'grocer' || t === 'spices') { for (const [i, z] of [[0, 0.52], [1, 0.62], [2, 0.5]].slice(0, 2 + v % 2)) drum(B, r, e * (0.95 - i * 0.52), z); for (let i = 0; i < 2; i++) sack(B, -e * (0.95 - i * 0.46), 0, 0.58 + r() * 0.1, 0.9, [[0.62, 0.6, 0.55], [0.5, 0.2, 0.16]][i], HERBS[i + 2]); }
  else if (t === 'clothes') { rail(B, r, e * 0.42, 0.68); cases(B, r, -e * 0.82, 0.58); }
  else if (t === 'shoes') { cases(B, r, e * 0.88, 0.8); }
  else if (t === 'cloth') { crates(B, r, -e * 0.95, 0.6); }
  else if (t === 'pots') { crates(B, r, e * 0.98, 0.72); }
}
export const build = viewer((B, r) => { ['grocer', 'clothes', 'pots'].forEach((t) => spill(B, r, t, 1)); });
