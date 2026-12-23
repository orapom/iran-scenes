// The painted jar of grave 712: buff clay under white, dark lines, and stepped fields of orange and green between slanting bands (report 2 fig. 16, no. 3).
// Its size is not given there: about 20 cm, like the medium jars of the graves (ours).
import { brush, clay, picture, vessel } from './kit.js';
export const meta = { id: 'shahr-e-sukhteh/polychrome-jar', name: { fa: 'کوزهٔ چندرنگ', en: 'Polychrome jar' }, kind: 'prop', place: 'shahr-e-sukhteh', made: 'code', size: { w: 0.165, d: 0.165, h: 0.2 }, sources: ['places/shahr-e-sukhteh/NOTES.md#the-finds-as-built'], budget: { tris: 14000 } };
export const find = { fa: ['کوزهٔ چندرنگ', 'گور ۷۱۲، هزارهٔ سوم پ.م'], en: ['Polychrome jar', 'Grave 712, third millennium BC'] };
const INK = '#2f211a', ORANGE = '#c0602c', GREEN = '#5c7050';
export function paint(g, W, H, r) {
  clay(g, W, H, r, '#d3bb93'); const Y = (h) => H * (1 - h), y0 = Y(0.18), y1 = Y(0.745), D = y0 - y1, N = 3, P = W / N; g.fillStyle = 'rgba(238,228,204,0.75)'; g.fillRect(0, y1, W, D);
  const steps = (x0, ya, x1, yb, n) => { const Q = [[x0, ya]]; for (let i = 0; i < n; i++) Q.push([x0 + (x1 - x0) * (i + 1) / n, ya + (yb - ya) * i / n], [x0 + (x1 - x0) * (i + 1) / n, ya + (yb - ya) * (i + 1) / n]); return Q; }, fill = (Q, c) => { g.fillStyle = c; g.globalAlpha = 0.88; g.beginPath(); Q.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fill(); g.globalAlpha = 1; };
  for (let i = 0; i < N; i++) { const x = i * P, a = x + P * 0.1, b = x + P * 0.97, up = steps(a, y0 - D * 0.02, b, y1 + D * 0.1, 5), dn = steps(b, y0 - D * 0.06, x + P * 0.42, y1 + D * 0.52, 3); fill([...up, [b, y1 + D * 0.28], [a, y0]], ORANGE); fill([...dn, [b, y1 + D * 0.38]], GREEN); fill([[a, y1], [a + P * 0.3, y1], [a, y1 + D * 0.22]], GREEN);
    brush(g, r, up, 11, INK, 1); brush(g, r, dn, 9, INK, 1); for (const e of [0, 13]) brush(g, r, [[a + e, y0], [b, y1 + D * 0.28 + e]], 7, INK, 1); { const Z = []; for (let k = 0; k <= 8; k++) Z.push([a + P * 0.34 + (k % 2) * P * 0.05 + k * P * 0.055, y1 + D * 0.03 + k * D * 0.022]); brush(g, r, Z, 8, INK, 0.9); } for (const [e, w] of [[-26, 12], [-6, 6], [10, 6], [28, 12]]) brush(g, r, [[x + P * 0.05 + e, y1], [x + P * 0.05 + e, y0]], w, INK, 1); }
  for (const [h, w] of [[0.745, 11], [0.775, 5], [0.8, 10], [0.86, 6], [0.905, 12], [0.18, 12], [0.145, 5], [0.99, 14]]) brush(g, r, Array.from({ length: 20 }, (_, i) => [W * i / 19, Y(h) + Math.sin(i + h * 30) * 2]), w, INK, 1);
}
const PROFILE = [[0.045, 0, 1], [0.0465, 0.002], [0.05, 0.02], [0.062, 0.06], [0.0745, 0.1], [0.0815, 0.128], [0.0795, 0.145], [0.068, 0.158], [0.0585, 0.165], [0.056, 0.172], [0.0625, 0.18, 1], [0.0605, 0.183], [0.0665, 0.194], [0.0675, 0.2]];
export function build() { const P = PROFILE.map((p) => [...p]); P.floor = 0.006; return vessel(P, { map: picture(2048, 1024, paint, 712), wall: 0.005, inside: { color: '#a98a5e' } }); }
