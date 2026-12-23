// The pear-shaped beaker of the museum, inventory 1710/1 (photo c2016-34): yellow-buff ware painted dark brown: a band at the lip, groups of rings, and on neck and belly a
// wide zigzag whose upper edge is cut in steps. Some 16 cm high (ours).
import { brush, clay, picture, vessel } from './kit.js';
export const meta = { id: 'shahr-e-sukhteh/pear-beaker', name: { fa: 'لیوان گلابی‌شکل منقوش', en: 'Painted pear-shaped beaker' }, kind: 'prop', place: 'shahr-e-sukhteh', made: 'code', size: { w: 0.08, d: 0.08, h: 0.16 }, sources: ['places/shahr-e-sukhteh/NOTES.md#the-museum'], budget: { tris: 12000 } };
export const card = { object: ['لیوان گلابی شکل نخودی منقوش', 'Painted buff ware pear-shaped beaker'], material: ['سفال', 'Pottery'], no: ['۱۷۱۰/۱', '1710/1'] };
const INK = '#3a2a20';
function paint(g, W, H, r) {
  clay(g, W, H, r, '#d8c27c', '120,96,48'); const Y = (h) => H * (1 - h), line = (h, w) => brush(g, r, Array.from({ length: 25 }, (_, i) => [W * i / 24, Y(h) + Math.sin(i / 24 * 12.566 + h * 30) * H * 0.003]), w * H, INK, 1); for (const [h, w] of [[0.985, 0.045], [0.885, 0.022], [0.845, 0.016], [0.8, 0.018], [0.575, 0.022], [0.53, 0.018], [0.485, 0.02], [0.275, 0.026], [0.235, 0.02], [0.195, 0.018]]) line(h, w);
  for (const [h, a] of [[0.69, 0.05], [0.385, 0.05]]) { const n = 4; g.fillStyle = INK; g.beginPath(); const up = [], dn = []; for (let i = 0; i <= n * 28; i++) { const u = i / (n * 28), f = (u * n) % 1, t = 1 - Math.abs(f * 2 - 1), x = u * W; up.push([x, Y(h + a * (t * 2 - 1) + 0.022 + (i % 2 ? 0.02 : 0))]); dn.push([x, Y(h + a * (t * 2 - 1) - 0.02)]); } up.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); dn.reverse().forEach((p) => g.lineTo(...p)); g.closePath(); g.fill(); }
  for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(216,194,124,${0.5 + r() * 0.5})`; g.beginPath(); g.ellipse(r() * W, r() * H, 2 + r() * 9, 2 + r() * 6, r() * 3, 0, 7); g.fill(); }   // paint worn off in spots
}
export function build() { const P = [[0.017, 0, 1], [0.0185, 0.003], [0.0185, 0.012], [0.023, 0.026], [0.034, 0.045], [0.0395, 0.062], [0.0385, 0.078], [0.031, 0.1], [0.0235, 0.12], [0.0215, 0.135], [0.0235, 0.15], [0.0275, 0.16]]; P.floor = 0.012; return vessel(P, { map: picture(2048, 1024, paint, 1710), wall: 0.0028, inside: { color: '#b09a5c' } }); }
