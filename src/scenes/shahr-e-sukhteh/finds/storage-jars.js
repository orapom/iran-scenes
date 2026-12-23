// The row of eight pale storage jars in the museum (photo c2016-30): bare buff clay, egg-shaped on a small flat foot, a short neck and a rolled rim. Heights ours, from the
// case they stand in: the first some 75 cm, the others 45 to 60.
import { Group } from 'three';
import { clay, picture, vessel } from './kit.js';
export const meta = { id: 'shahr-e-sukhteh/storage-jars', name: { fa: 'ردیف خمره‌ها', en: 'Row of storage jars' }, kind: 'prop', place: 'shahr-e-sukhteh', made: 'code', size: { w: 6.6, d: 0.55, h: 0.76 }, sources: ['places/shahr-e-sukhteh/NOTES.md#the-museum'], budget: { tris: 60000 } };
export const find = { fa: ['خمره‌های سفالی', 'سفال نخودی، هزارهٔ سوم پ.م'], en: ['Storage jars', 'Buff ware, third millennium BC'] };
const SHAPE = [[0.17, 0, 1], [0.175, 0.012], [0.225, 0.12], [0.3, 0.3], [0.345, 0.48], [0.352, 0.6], [0.325, 0.74], [0.25, 0.87], [0.155, 0.935], [0.135, 0.955], [0.14, 0.975], [0.172, 0.99], [0.165, 1]];
export function jar(h = 0.6, fat = 1, seed = 1) {
  const P = SHAPE.map(([r, y, e]) => [r * h * fat * (y > 0.92 ? 1 : 1 + 0.02 * Math.sin(seed * 3 + y * 7)), y * h, e]); P.floor = 0.03; const map = picture(1024, 512, (g, W, H, r) => { clay(g, W, H, r, ['#d3c299', '#cdbb93', '#d8c8a2', '#c9b890'][seed % 4], '118,100,66'); for (let i = 0; i < 46; i++) { const x = r() * W, y = H * (0.3 + r() * 0.7), l = H * (0.05 + r() * 0.3); g.strokeStyle = `rgba(110,90,58,${0.04 + r() * 0.08})`; g.lineWidth = 3 + r() * 14; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 16, y + l); g.stroke(); } for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(240,232,208,${0.1 + r() * 0.2})`; g.beginPath(); g.ellipse(r() * W, r() * H, 5 + r() * 40, 4 + r() * 18, r() * 3, 0, 7); g.fill(); } }, 400 + seed); return vessel(P, { map, wall: 0.014, seg: 48, inside: { color: '#8f7f5e' } });
}
export const ROW = [[-3.35, 0.76, 1], [-2.2, 0.5, 1], [-1.3, 0.62, 0.92], [-0.45, 0.6, 0.94], [0.5, 0.52, 0.96], [1.4, 0.54, 0.8], [2.3, 0.52, 0.84], [3.15, 0.5, 0.86]];
export function build() { const g = new Group(); ROW.forEach(([x, h, f], i) => { const j = jar(h, f, i + 1); j.position.set(x, 0, Math.sin(i * 2.3) * 0.05); j.rotation.y = i * 1.9; g.add(j); }); return g; }
