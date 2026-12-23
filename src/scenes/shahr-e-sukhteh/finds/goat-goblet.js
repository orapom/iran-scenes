// The goblet of grave 731: buff ware painted dark brown, five pictures of one goat and a plant round its bowl, in order: it looks at the plant, draws near
// and gathers itself, leaps at the leaves, eats, comes down (nomination file p. 138; frieze: report 2 fig. 40a and the public-domain drawing c-072). Some 10 cm high.
import { brush, clay, picture, vessel } from './kit.js';
export const meta = { id: 'shahr-e-sukhteh/goat-goblet', name: { fa: 'جام بز و گیاه', en: 'The goblet with the goat' }, kind: 'prop', place: 'shahr-e-sukhteh', made: 'code', size: { w: 0.083, d: 0.083, h: 0.1 }, sources: ['places/shahr-e-sukhteh/NOTES.md#the-finds-as-built'], budget: { tris: 14000 } };
export const find = { fa: ['جام با پنج نگارهٔ بز و گیاه', 'سفال نخودی، گور ۷۳۱، حدود ۲۶۰۰ تا ۲۴۰۰ پ.م'], en: ['Goblet with five pictures of a goat and a plant', 'Buff ware, grave 731, about 2600-2400 BC'] };
const INK = '#43201a';
// one goat, facing right; (x, y): the middle of its trunk, k: its size; tilt: how far the fore part rises; legs as [x, y] from hip and shoulder
function goat(g, r, x, y, k, { tilt = 0, fore, hind, head = [0.62, -0.5], eat = 0 }) {
  const c = Math.cos(tilt), s = Math.sin(tilt), T = (u, v) => [x + (u * c + v * s) * k, y + (v * c - u * s) * k], S = (P, w, e) => brush(g, r, P.map((p) => T(...p)), w * k, INK, e);
  S([[-0.5, 0.02], [-0.25, -0.05], [0.05, 0.02], [0.32, -0.04], [0.46, -0.12]], 0.36, 0.95); S([[-0.55, -0.02], [-0.36, 0.06]], 0.36, 0.9); S([[-0.6, -0.1], [-0.72, -0.3]], 0.1, 0.4);           // trunk, haunch, tail
  S([[0.4, -0.1], [0.52, -0.3], [head[0], head[1]]], 0.2, 0.7); S([head, [head[0] + 0.26, head[1] + 0.09 + eat]], 0.17, 0.45); S([[head[0] + 0.14, head[1] + 0.12], [head[0] + 0.15, head[1] + 0.3]], 0.05, 0.4);     // neck, head, beard
  for (const e of [0, 0.075]) { const P = []; for (let i = 0; i <= 12; i++) { const a = -0.25 + i / 12 * 3.5; P.push([head[0] - 0.42 + Math.cos(a) * (0.44 - e), head[1] - 0.12 - Math.sin(a) * (0.44 - e * 1.3)]); } S(P, 0.085, 0.45); }   // the great bow of the horns
  for (const L of fore) S([[0.36, 0.06], ...L], 0.15, 0.55); for (const L of hind) S([[-0.46, 0.1], ...L], 0.17, 0.5);
}
function plant(g, r, x, y0, y1, k) {   // two stems side by side, and on either side two boughs that rise outward from them, each a feather of eight or nine strokes on its outer side
  for (const e of [-0.085, 0.085]) brush(g, r, [[x + e * k * 0.8, y0], [x + e * k * 1.1, (y0 + y1) / 2], [x + e * k, y1]], 0.082 * k, INK, 0.92);
  for (const s of [1, -1]) for (const t of [0.52, 0.99]) { const a = [x + s * 0.1 * k, y0 + (y1 - y0) * t], b = [a[0] + s * 0.66 * k, a[1] - 0.66 * k], n = t < 0.6 ? 8 : 9; brush(g, r, [a, [(a[0] + b[0]) / 2 - s * 0.02 * k, (a[1] + b[1]) / 2 - 0.03 * k], b], 0.075 * k, INK, 0.75);
    for (let i = 0; i < n; i++) { const u = (i + 0.9) / n, X = a[0] + (b[0] - a[0]) * u, Y = a[1] + (b[1] - a[1]) * u, l = 0.27 * k * (0.75 + 0.3 * Math.sin(u * 3)) * (0.9 + 0.2 * r()); brush(g, r, [[X, Y], [X + s * l * 0.42, Y + l * 0.62], [X + s * l * 0.55, Y + l]], 0.062 * k, INK, 0.62); } }
}
const POSES = [
  { y: 0.1, tilt: 0, fore: [[[0.38, 0.4], [0.36, 0.72]], [[0.5, 0.38], [0.52, 0.7]]], hind: [[[-0.44, 0.4], [-0.5, 0.72]], [[-0.3, 0.4], [-0.32, 0.72]]] },
  { y: 0.12, tilt: 0.22, head: [0.6, -0.42], fore: [[[0.52, 0.3], [0.42, 0.52]], [[0.6, 0.26], [0.6, 0.5]]], hind: [[[-0.5, 0.38], [-0.38, 0.72]], [[-0.36, 0.4], [-0.22, 0.7]]] },
  { y: -0.2, tilt: 0.42, fore: [[[0.62, 0.16], [0.86, 0.02]], [[0.58, 0.26], [0.84, 0.2]]], hind: [[[-0.62, 0.4], [-0.86, 0.62]], [[-0.5, 0.42], [-0.6, 0.72]]] },
  { y: -0.06, tilt: 0.3, eat: -0.05, head: [0.6, -0.52], fore: [[[0.6, 0.2], [0.5, 0.42]], [[0.66, 0.1], [0.76, 0.3]]], hind: [[[-0.58, 0.42], [-0.74, 0.74]], [[-0.4, 0.44], [-0.4, 0.78]]] },
  { y: -0.02, tilt: -0.12, head: [0.6, -0.5], fore: [[[0.52, 0.34], [0.64, 0.62]], [[0.42, 0.36], [0.46, 0.68]]], hind: [[[-0.62, 0.22], [-0.9, 0.36]], [[-0.56, 0.32], [-0.78, 0.54]]] },
];
export function frieze(g, W, H, r) {
  clay(g, W, H, r, '#e6cc9c', '150,112,70'); const Y = (h) => H * (1 - h), line = (h, w) => { const P = []; for (let i = 0; i <= 24; i++) P.push([W * i / 24, Y(h) + Math.sin(i / 24 * 18.85 + h * 40) * H * 0.0035]); brush(g, r, P, w, INK, 1); };
  for (const [h, w] of [[0.985, 15], [0.945, 5], [0.9, 6], [0.535, 6], [0.5, 4], [0.458, 5]]) line(h, w * H / 1024);
  const y1 = Y(0.89), y0 = Y(0.545), k = (y0 - y1) * 0.56; for (let i = 0; i < 6; i++) { plant(g, r, W * (i / 5 + 0.01), y1, y0, k * 0.9); if (i === 5) break; const p = POSES[i]; goat(g, r, W * ((i + 0.51) / 5), y1 + (y0 - y1) * (0.53 + p.y * 0.42), k * 0.76, p); }
}
const PROFILE = [[0.0205, 0, 1], [0.0224, 0.0014], [0.0212, 0.0036], [0.0165, 0.006], [0.0108, 0.0105], [0.0093, 0.0165], [0.0095, 0.0215], [0.0145, 0.027], [0.0265, 0.0325], [0.0352, 0.04], [0.0392, 0.05], [0.0402, 0.062], [0.0394, 0.078], [0.0398, 0.09], [0.0418, 0.098], [0.042, 0.1]];
export function build() { const P = PROFILE.map((p) => [...p]); P.floor = 0.0265; return vessel(P, { map: picture(2560, 1024, frieze, 731), wall: 0.0032, base: '#e2c594', inside: { color: '#d8ba88' } }); }
