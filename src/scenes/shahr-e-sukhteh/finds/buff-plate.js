// The large painted plate of the museum (photo c2016-29): buff ware, two brown lines at its edge; three boughs of three wavy lines each from the middle to the rim, and
// between them leaves and hatched triangles on thin stems. Its card calls it a painted buff ware bowl. Some 34 cm wide (ours, by the card beside it).
import { Group } from 'three';
import { brush, clay, picture, vessel } from './kit.js';
export const meta = { id: 'shahr-e-sukhteh/buff-plate', name: { fa: 'بشقاب بزرگ منقوش', en: 'Large painted plate' }, kind: 'prop', place: 'shahr-e-sukhteh', made: 'code', size: { w: 0.34, d: 0.34, h: 0.05 }, sources: ['places/shahr-e-sukhteh/NOTES.md#the-museum'], budget: { tris: 9000 } };
export const card = { object: ['ظرف نخودی منقوش', 'Painted buff ware bowl'], material: ['سفال', 'Pottery'] };
const INK = '#6a3220';
function paint(g, W, H, r) {
  clay(g, W, H, r, '#d9bd7c', '130,92,44'); const C = W / 2, at = (a, q) => [C + Math.cos(a) * q * C, C + Math.sin(a) * q * C], S = (P, w, e = 0.9) => brush(g, r, P, w * C, INK, e), ring = (q, w) => S(Array.from({ length: 73 }, (_, i) => at(i / 72 * 6.2832, q)), w, 1); ring(0.955, 0.045); ring(0.9, 0.014); ring(0.865, 0.012);
  for (let k = 0; k < 3; k++) { const a = k * 2.0944 - 0.95;
    for (const e of [-0.055, 0, 0.055]) S(Array.from({ length: 34 }, (_, i) => { const q = 0.03 + i / 33 * 0.82, o = e + Math.sin(i * 1.15) * 0.018; return [C + (Math.cos(a) * q - Math.sin(a) * o) * C, C + (Math.sin(a) * q + Math.cos(a) * o) * C]; }), 0.026);
    for (const [d, q, w] of [[0.62, 0.62, 0.15], [1.5, 0.66, 0.17]]) { const A = a + d, tip = at(A, q + w), L = at(A + 0.13, q), R = at(A - 0.13, q), foot = at(A, q - w * 0.75), m = (P, Q, t) => [P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t]; S([tip, m(tip, L, 0.55).map((v, i) => v + (L[i] - C) * 0.03), L, foot], 0.016); S([tip, m(tip, R, 0.55).map((v, i) => v + (R[i] - C) * 0.03), R, foot], 0.016); S([tip, foot, at(A + 0.12, 0.22)], 0.013, 0.6); }          // leaves on thin stems
    { const A = a + 1.06, tip = at(A, 0.44), L = at(A + 0.15, 0.74), R = at(A - 0.15, 0.74); S([tip, L], 0.02); S([tip, R], 0.02); S([L, at(A, 0.69), R], 0.022); for (let i = 1; i < 7; i++) { const t = i / 7, p = [tip[0] + (L[0] - tip[0]) * t, tip[1] + (L[1] - tip[1]) * t], q = [tip[0] + (R[0] - tip[0]) * t, tip[1] + (R[1] - tip[1]) * t]; S([p, q], 0.013); } S([tip, at(A + 0.1, 0.1)], 0.014, 0.6); }   // a hatched triangle
  }
  g.strokeStyle = 'rgba(96,60,28,0.55)'; g.lineWidth = 2.2; for (const P of [[[0.2, 0.9], [0.35, 0.5], [0.3, 0.2], [0.62, -0.1], [0.93, -0.2]], [[-0.9, 0.3], [-0.4, 0.2], [0, 0.32], [0.3, 0.2]], [[-0.3, -0.93], [-0.12, -0.4], [0.62, -0.1]]]) { g.beginPath(); P.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](C + x * C + r() * 8, C + y * C + r() * 8)); g.stroke(); }   // mended breaks
}
export function build() { const P = [[0.055, 0, 1], [0.057, 0.004], [0.075, 0.007], [0.125, 0.022], [0.16, 0.041], [0.17, 0.05]]; P.floor = 0.006; const o = vessel(P, { base: '#c6a769', wall: 0.006, inside: { map: picture(2048, 2048, paint, 29), disc: true } }), g = new Group(); g.add(o); return g; }
