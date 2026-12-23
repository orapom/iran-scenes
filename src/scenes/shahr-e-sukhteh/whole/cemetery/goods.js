// The dead and what was laid in with them, grave by grave: everybody lies on the side with drawn-up knees, wholly wrapped in cloth, a reed mat below, no fixed direction;
// round them bowls, beakers and jars (2 to more than 60; the richest in the chambered graves), baskets with food, a mirror, a comb, a string of beads near the head
// (nomination file pp. 62-69; report 3 pp. 32-60). How many things lie in each of these ten, and where, is ours; the vessels are of the kinds found.
import { Mesh, MeshLambertMaterial } from 'three';
import { jar, bowl, beaker, WARE } from '../things/jars.js';
import { basket } from '../things/stores.js';
import { Stuff, hash, lin } from '../mesh.js';
import { TEN } from './places.js';
export const meta = { id: 'shahr-e-sukhteh/grave-goods', name: { fa: 'هدیه‌های گور', en: 'Offerings in the graves' }, kind: 'prop', place: 'shahr-e-sukhteh', made: 'code', size: { w: 1.6, d: 1.4, h: 0.4 }, sources: ['places/shahr-e-sukhteh/NOTES.md#graves'], budget: { tris: 14000 } };
const LINEN = [[222, 210, 184], [204, 188, 158], [178, 152, 118], [168, 136, 106]].map(lin), CORD = lin([140, 112, 78]), COPPER = lin([128, 116, 78]), WOOD = lin([150, 118, 80]), BEAD = [[44, 72, 150], [84, 166, 156], [232, 222, 200], [160, 62, 36]].map(lin), FOOD = [[206, 170, 104], [74, 48, 52]].map(lin);
// a body as a bundle of cloth: no limb or face shows. Head towards `t` (0 north, + east), lying on its right side
export function wrapped(S, x, y, z, k = 1, t = 0, c = 0) {
  const C = Math.cos(t), N = Math.sin(t), at = ([a, h, b]) => [x + (a * C - b * N) * k, y + h * k, z + (a * N + b * C) * k], L = (P, r, col) => { for (let i = 1; i < P.length; i++) S.pole(at(P[i - 1]), at(P[i]), r[i - 1] * k, LINEN[col % 4], 0.8, { r2: r[i] * k, sides: 12, cap: 3, tile: 0.5 }); };
  L([[0.02, 0.1, -0.56], [0.0, 0.12, -0.44], [0, 0.14, -0.28], [-0.02, 0.15, -0.02], [-0.04, 0.15, 0.16]], [0.07, 0.115, 0.165, 0.15, 0.165], c); L([[-0.02, 0.13, 0.14], [0.26, 0.11, -0.04], [0.36, 0.1, -0.05]], [0.155, 0.105, 0.07], c); L([[0.33, 0.09, -0.03], [0.12, 0.08, 0.36], [0.16, 0.07, 0.47]], [0.095, 0.07, 0.04], c + 1); L([[0.08, 0.13, -0.26], [0.22, 0.1, -0.3]], [0.1, 0.06], c + 1);
  for (const [v, r] of [[-0.36, 0.15], [-0.14, 0.168], [0.08, 0.166]]) for (let i = 0; i < 12; i++) { const p = (w) => at([Math.cos(w) * r - 0.01, 0.14 + Math.sin(w) * r, v]); S.pole(p(i / 12 * 6.2832), p((i + 1) / 12 * 6.2832), 0.006 * k, CORD, 0.8, { sides: 5 }); }
}
const mirror = (S, x, y, z) => { S.lathe(x, y, z, [[0.066, 0], [0.068, 0.004], [0.055, 0.007], [0.002, 0.007]], COPPER, 1, { sides: 18, tile: 0.25 }); S.board(x + 0.09, y + 0.004, z + 0.02, 0.07, 0.006, 0.014, 0.2, COPPER, 0.9); };
const comb = (S, x, y, z, t) => { const c = Math.cos(t), s = Math.sin(t); S.board(x, y + 0.006, z, 0.1, 0.012, 0.04, t, WOOD, 1); for (let i = 0; i < 9; i++) { const u = (i - 4) * 0.011; S.board(x + u * c - 0.045 * s, y + 0.006, z + u * s + 0.045 * c, 0.005, 0.008, 0.055, t, WOOD, 0.9); } };
const beads = (S, x, y, z, n = 26) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283; S.lathe(x + Math.cos(a) * 0.075, y, z + Math.sin(a) * 0.055, [[0.003, 0], [0.007, 0.005], [0.003, 0.011]], BEAD[i % 7 ? i % 3 : 3], 0.95, { sides: 6 }); } };
// one thing at u, v: j jar, b bowl, f bowl with food, k beaker, s basket, m mirror, c comb, p beads
function lay(S, g, y, L, l = 0.75) { for (const [w, u, v, k = 1] of L) { const x = g.x + u, z = g.z + v, h = hash(u * 9, v * 7), c = WARE[Math.floor(h * 5)]; if (w === 'j') jar(S, x, y, z, 0.3 * k, c, l, h < 0.7, 16); else if (w === 'b' || w === 'f') { bowl(S, x, y, z, 0.85 * k, c, l, h < 0.7); if (w === 'f') S.lathe(x, y + 0.045 * k, z, [[0.09 * k, 0], [0.05 * k, 0.02], [0.004, 0.026]], FOOD[h < 0.5 ? 0 : 1], l, { sides: 10, tile: 0.25 }); } else if (w === 'k') beaker(S, x, y, z, 1.3 * k, WARE[h < 0.5 ? 3 : 0], l, true); else if (w === 's') basket(S, x, y, z, 0.6 * k, l); else if (w === 'm') mirror(S, x, y, z); else if (w === 'c') comb(S, x, y, z, 0.6); else beads(S, x, y + 0.004, z); } }
// grave: [the body's place, size, direction of the head, cloth; mat half sizes; things]
const LAID = {
  1: { d: [[-0.12, 0.02, 0.8, -1.5, 1]], m: [0.52, 0.34], t: [['b', 0.5, 0.16], ['k', 0.46, -0.16], ['p', -0.54, -0.17]] },
  5: { d: [[-0.18, 0.04, 0.86, -1.62, 0]], m: [0.62, 0.42], t: [['j', 0.62, 0.32], ['b', 0.64, -0.02], ['f', 0.55, -0.34], ['k', 0.36, 0.44], ['p', -0.76, 0.3]] },
  6: { d: [[-0.02, -0.06, 0.72, -0.7, 2]], m: [0.44, 0.44], t: [['b', 0.42, 0.42], ['k', 0.2, 0.5], ['k', 0.5, 0.14]] },
  7: { d: [[-0.16, -0.02, 0.8, 1.45, 3]], m: [0.55, 0.34], t: [['j', 0.66, -0.24], ['b', 0.68, 0.06], ['f', 0.62, 0.3], ['k', 0.44, -0.33], ['c', 0.42, 0.33], ['b', -0.72, 0.28], ['k', -0.74, -0.24]] },
  8: { d: [[-0.42, -0.12, 0.95, 0.15, 0], [0.4, 0.0, 0.9, 2.9, 2]], m: [1.0, 0.72], t: [['j', -0.95, 0.5, 1.2], ['j', -0.72, 0.78], ['j', 0.92, -0.52], ['b', -0.42, 0.72], ['f', -0.18, 0.84], ['b', 0.12, 0.88], ['b', -0.2, 0.62], ['k', 0.3, 0.72], ['k', 0.44, 0.84], ['k', -0.54, 0.95], ['s', 0.72, 0.66, 1.1], ['f', 0.5, -0.82], ['b', 0.2, -0.88], ['b', -0.1, -0.94], ['k', -0.36, -0.9], ['k', 0.02, -0.72], ['s', -0.76, -0.68], ['m', 0.02, -0.5], ['c', 0.08, -0.36], ['p', -0.12, -0.5], ['b', 1.0, 0.24], ['k', 0.94, 0.0]] },
  9: { d: [[-0.24, 0, 0.88, 0.2, 1]], m: [0.42, 0.56], t: [['j', 0.34, -0.46], ['b', 0.42, 0.3], ['f', 0.3, 0.52], ['k', 0.52, 0.04], ['k', 0.36, 0.08], ['s', -0.3, 0.62, 0.8]] },
  4: { t: [['j', 0.5, 0.05], ['b', -0.5, 0.1], ['k', -0.38, -0.12], ['f', 0.42, -0.2]] },
  3: { d: [[-0.02, -1.0, 0.8, -1.52, 0]], m: [0.6, 0.36], t: [['j', 0.62, -1.5, 1.1], ['j', 0.74, -1.2], ['b', 0.36, -0.72], ['f', -0.68, -1.5], ['b', -0.36, -0.7], ['b', -0.4, -1.62], ['k', 0.2, -0.68], ['k', -0.18, -0.66], ['k', 0.1, -1.55], ['k', -0.1, -1.6], ['k', 0.24, -1.5], ['s', -0.72, -1.7, 1.1], ['s', 0.36, -1.76], ['f', 0.05, -1.8], ['b', -0.26, -1.78], ['m', -0.66, -1.24], ['j', 0.55, 0.2, 0.9], ['b', -0.55, 0.15], ['k', -0.42, 0.35]] },
};
export function goods(k, H) {
  for (const g of TEN) { const q = LAID[g.n]; if (!q) continue; const y = g.n === 5 ? H(g.x, g.z) + 0.03 : H(g.x + g.a + 1.1, g.z) - g.d + 0.02, l = g.n === 5 || g.n === 6 ? 0.95 : 0.72;
    for (const [u, v, s, t, c] of q.d || []) { const [a, b] = q.m, X = g.x + (q.d.length > 1 ? 0 : u), Z = g.z + (q.d.length > 1 ? 0 : v); if (u === q.d[0][0]) k.R.mat([[[X - a, Z - b], [X + a, Z - b], [X + a, Z + b], [X - a, Z + b]]], y + 0.006, true, l, [186, 166, 128], 0); wrapped(k.S, g.x + u, y + 0.012, g.z + v, s, t, c); }
    lay(k.S, g, y, q.t, l); }
}
export function build() { const S = new Stuff(), R = new Stuff(); goods({ S, R }, () => 0); const m = new Mesh(S.geometry(), new MeshLambertMaterial({ vertexColors: true })); m.position.set(9, 1, 24); return m; }
