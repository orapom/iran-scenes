// The felt makers, of whom one workshop is left (local news 2016; ava-4, koj-4): round and square felts with toothed edges all over the
// walls, three rugs being laid out in coloured wool on a striped sheet, heaps of dyed wool, rolls, a cooler. The round hats are inferred.
import { viewer, box, turned, pick, at, FLOOR } from './kit.js';
import { cell } from '../felts.js';
export const meta = {
  id: 'kazerun-bazaar/felt', name: { fa: 'نمدمالی', en: 'Felt maker' }, kind: 'prop', place: 'kazerun-bazaar', made: 'code',
  size: { w: 2.6, d: 5, h: 2.6 }, sources: ['places/kazerun-bazaar/NOTES.md#trades'], budget: { tris: 9000 },
};
const C = [[0.55, 0.46, 0.34], [0.36, 0.27, 0.19], [0.72, 0.67, 0.57], [0.16, 0.12, 0.1], [0.62, 0.56, 0.46]];
export const hat = (B, x, y, z, c) => turned(B, 'cloth', x, y, z, [[0.09, 0], [0.105, 0.02], [0.1, 0.09], [0.075, 0.135], [0.004, 0.15]], c, 9);
const DYED = [[0.5, 0.03, 0.02], [0.55, 0.16, 0.02], [0.13, 0.02, 0.06], [0.1, 0.2, 0.03], [0.02, 0.12, 0.07]];
// a felt of size s hung on a wall (side -1, 1; 0: the back), turned a little, its lower edge standing off
function hang(B, side, u, y, s, k, tilt, out = 0.02) {
  const X = 1.245 - out, c = Math.cos(tilt), n = Math.sin(tilt), P = (a, b) => { const p = a * c - b * n, q = a * n + b * c, o = 0.05 * (0.5 - b / s) ** 2 + 0.012 * Math.sin(a * 9 + u * 5); return side ? [side * (X - o), y + q, u + (side < 0 ? -p : p)] : [u + p, y + q, -4.24 + out + o]; }, z = side ? u : -4;
  B.of('felt').sheet(6, 6, (a, b) => ({ p: P((a - 0.5) * s, (b - 0.5) * s), uv: cell(k, a, b), ...at(z) }), { col: [0.62, 0.55, 0.5] });
}
const lay = (B, x0, z0, x1, z1, y, k, v1 = 1) => B.of('felt').quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], { uv: [cell(k, 0, 0), cell(k, 1, 0), cell(k, 1, v1), cell(k, 0, v1)], ...at(-1.5) });
// a loose heap of dyed wool
function wool(B, x, z, R, h, col, r) { const p = r() * 6; B.of('cloth').sheet(12, 6, (u, v) => { const a = u * 6.2832, q = R * Math.cos(v * 1.57) * (0.8 + 0.25 * Math.sin(a * 3 + p) + 0.12 * Math.sin(a * 7 + v * 9)); return { p: [x + Math.cos(a) * q, FLOOR + 0.02 + h * Math.sin(v * 1.57) * (0.85 + 0.2 * Math.sin(a * 2 + p)), z - Math.sin(a) * q], uv: [u * 2, v], ...at(z), col: col.map((c) => c * (0.65 + 0.5 * v)) }; }, {}); }
export function stock(B, r, old = false) {   // as the photo of the last workshop shows it; before plastic: a reed mat under the wool
  const K = [0, 1, 2, 3, 7]; let n = Math.floor(r() * 5); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { hang(B, s, -0.62 - i * 0.98 + (r() - 0.5) * 0.12, 1.12 + r() * 0.14, 0.9 + r() * 0.16, K[n++ % 5], (r() - 0.5) * 0.3); hang(B, s, -1.05 - i * 0.98 + (r() - 0.5) * 0.12, 1.92 + r() * 0.1, 0.78 + r() * 0.14, K[n++ % 5], (r() - 0.5) * 0.3, 0.06); }
  hang(B, 0, -0.6, 1.5, 1.05, 0, 0.1); hang(B, 0, 0.55, 1.55, 1.0, 3, -0.08);
  if (old) B.of('mat').quad([-0.8, FLOOR + 0.032, -0.35], [0.8, FLOOR + 0.032, -0.35], [0.8, FLOOR + 0.032, -4.0], [-0.8, FLOOR + 0.032, -4.0], at(-1.5)); else for (let i = 0; i < 2; i++) lay(B, -0.82, -0.35 - i * 1.8, 0.82, -2.15 - i * 1.8, FLOOR + 0.032, 6);
  lay(B, -0.52, -0.5, 0.52, -1.35, FLOOR + 0.04, 5); lay(B, -0.52, -1.6, 0.52, -2.3, FLOOR + 0.044, 4); lay(B, -0.52, -2.5, 0.52, -3.2, FLOOR + 0.044, 4);
  wool(B, -0.72, -1.5, 0.24, 0.17, DYED[0], r); wool(B, -0.95, -1.15, 0.17, 0.12, DYED[3], r); wool(B, -0.98, -0.9, 0.13, 0.1, DYED[4], r); wool(B, -0.42, -1.48, 0.11, 0.09, DYED[2], r); wool(B, 0.78, -2.4, 0.22, 0.14, DYED[1], r); wool(B, 0.95, -3.4, 0.32, 0.3, DYED[0], r);
  for (let i = 0; i < 5; i++) { const y = FLOOR + 0.1 + (i > 2 ? 0.18 : 0), z = -3.35 - (i % 3) * 0.25 - (i > 2 ? 0.12 : 0), b = B.of('cloth'), c = pick(r, C); b.bar([-1.15, y, z], [-0.35, y, z], 0.19, { col: c, ...at(z) }); }   // rolled felt waiting
  for (let i = 0; i < 6; i++) { const f = i < 3; hat(B, 1.02 - (i % 3) * 0.02, f ? 0.42 : 0.47, 0.18 + (i % 3) * 0.23, pick(r, C)); } box(B, 'wood', 1.0, 0, 0.42, 0.42, 0.42, 0.75, [0.8, 0.7, 0.6]);
  hang(B, -1, 0.02, 1.35, 0.95, 2, 0.12, -0.16); if (!old) { box(B, 'paint', -1.0, 0.12, 0.36, 0.36, 0.34, 0.56, [0.02, 0.2, 0.5]); box(B, 'paint', -1.0, 0.46, 0.36, 0.38, 0.07, 0.58, [0.03, 0.25, 0.58]); box(B, 'wood', -1.0, 0, 0.36, 0.42, 0.12, 0.62, [0.8, 0.65, 0.45]); }   // a water cooler on a crate
}
export const build = viewer(stock);
