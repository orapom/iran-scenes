// The fishermen's landing on the lake shore west of the city: nets on poles to dry, the catch gutted on a mat and hung or spread out in the sun, baskets of fish, net sinkers of
// clay, a heap of scales and shell. Bones of fish 11-30 cm long lie in every house, with hooks, nets and rope (nomination file pp. 128-130; report 3, pp. 554-570); the
// place, the rack and the way of drying are ours. Fish here are 0.2 m long, plain silver-brown: no species is named.
import { alone } from './index.js';
import { Yard, REED, WOOD, CLAY, ASH } from './kit.js';
import { basket } from '../things/stores.js';
import { hash, lin } from '../mesh.js';
export const meta = { id: 'shahr-e-sukhteh/fishers', name: { fa: 'بارانداز ماهیگیران', en: 'Fishermen\'s landing' }, kind: 'prop', place: 'shahr-e-sukhteh', made: 'code', size: { w: 9, d: 5, h: 1.7 }, sources: ['places/shahr-e-sukhteh/NOTES.md#daily-life-task-6'], budget: { tris: 9000 } };
const FISH = lin([150, 140, 122]), PALE = lin([196, 182, 156]), CORD = lin([150, 126, 88]), SHELL = lin([222, 212, 192]);
export const fish = (S, p, dir, up, l = 0.2, col = FISH) => { const n = Math.hypot(...dir), d = dir.map((e) => e / n), at = (t) => p.map((v, i) => v + d[i] * t * l); S.pole(at(-0.5), at(-0.12), 0.006, col, 0.85, { r2: 0.024, sides: 6 }); S.pole(at(-0.12), at(0.3), 0.024, col, 1, { r2: 0.021, sides: 6 }); S.pole(at(0.3), at(0.5), 0.021, col, 0.9, { r2: 0.004, sides: 6 }); S.pole(at(-0.46), [at(-0.68)[0] + up[0] * 0.03, at(-0.68)[1] + up[1] * 0.03, at(-0.68)[2] + up[2] * 0.03], 0.005, col, 0.8, { r2: 0.014, sides: 4 }); };
export function fishers(k, x, z, t = 0) {
  const Y = new Yard(k, x, z, t), p3 = (u, v, h) => { const [a, b] = Y.at(u, v); return [a, Y.y(u, v) + h, b]; };
  // a net over two rails, its meshes 12 cm wide as drawn here (finer in life), sagging between the poles
  const U0 = -4.2, U1 = -0.9; for (const u of [U0, (U0 + U1) / 2, U1]) Y.pole([u, -0.9, -0.25], [u + 0.03, -0.92, 1.62], 0.035, WOOD); Y.pole([U0 - 0.2, -0.9, 1.56], [U1 + 0.2, -0.9, 1.58], 0.022, WOOD);
  const net = (i, j) => { const a = i / 26, b = j / 11, sag = 0.16 * Math.abs(Math.sin(a * 6.283)) + 0.05 * hash(i, j); return p3(U0 + a * (U1 - U0), -0.86 + b * 0.45 + 0.07 * Math.sin(a * 19 + b * 3), Math.max(0.03, 1.55 - sag * (0.4 + b) - b * 1.32)); };
  for (let i = 0; i <= 26; i++) for (let j = 0; j < 11; j++) { if (i < 26) Y.S.pole(net(i, j), net(i + 1, j + 1), 0.0035, CORD, 1, { sides: 3 }); if (i > 0) Y.S.pole(net(i, j), net(i - 1, j + 1), 0.0035, CORD, 0.9, { sides: 3 }); }
  for (let i = 0; i < 9; i++) Y.lathe(U0 + 0.2 + i * 0.37, -0.36 + 0.06 * Math.sin(i * 2), [[0.012, 0], [0.03, 0.012], [0.03, 0.035], [0.012, 0.05]], CLAY, { sides: 8 });   // sinkers
  // the drying rack: fish by the tail on a cord
  for (const u of [0.6, 3.2]) { Y.pole([u, -1.0, -0.2], [u, -1.0, 1.45], 0.03, WOOD); } for (const [h, v] of [[1.38, -1.0], [0.98, -1.0]]) { Y.pole([0.5, v, h], [3.3, v, h], 0.01, CORD, { sides: 4 }); for (let i = 0; i < 17; i++) { const u = 0.75 + i * 0.145; if (hash(i, h * 9) < 0.14) continue; fish(Y.S, p3(u, v, h - 0.13), [0.05 * (hash(i, 2) - 0.5), -1, 0.1 * (hash(i, 3) - 0.5)], [1, 0, 0], 0.17 + 0.09 * hash(i, 4), i % 3 ? PALE : FISH); } }
  Y.mat(1.9, 0.75, 1.0, 0.65); for (let i = 0; i < 22; i++) { const u = 1.1 + (i % 8) * 0.22, v = 0.35 + Math.floor(i / 8) * 0.36, a = 1.35 + hash(i, 5) * 0.5, q = Math.cos(a + Y.t), w = Math.sin(a + Y.t); fish(Y.S, p3(u, v, 0.055), [q, 0, w], [w, 0, -q], 0.17 + 0.1 * hash(i, 6), i % 2 ? PALE : FISH); }
  for (const [u, v, s] of [[0.2, 1.3, 1.1], [3.5, 0.5, 1.2]]) { const [a, b] = Y.at(u, v); basket(Y.S, a, Y.y(u, v), b, s, 1); for (let i = 0; i < 11; i++) { const w = i * 2.4, r = 0.13 * Math.sqrt(hash(i, 8)); fish(Y.S, p3(u + Math.cos(w) * r, v + Math.sin(w) * r, 0.2 * s + 0.02 * (i % 5)), [Math.cos(w * 1.7), 0.12, Math.sin(w * 1.7)], [0, 1, 0], 0.19); } }
  Y.board(-0.35, 0.5, 0.03, 0.5, 0.05, 0.22, 0.1, WOOD); fish(Y.S, p3(-0.38, 0.5, 0.08), [Math.cos(Y.t), 0, -Math.sin(Y.t)], [0, 0, 1], 0.28); Y.chips(-0.2, 0.75, 0.6, 40, [SHELL, PALE, FISH], 0.022); Y.heap(4.4, -0.6, 0.6, 0.16, ASH); Y.chips(4.4, -0.6, 0.75, 70, [SHELL, SHELL, PALE, ASH], 0.05); Y.lathe(-2.2, 1.0, [[0.01, 0.01], [0.2, 0.01], [0.24, 0.05], [0.2, 0.1], [0.1, 0.07]], REED, { tile: 0.75 });
  Y.man(-0.37, 0.02, 0, 'shsCutPick', 'woman', 'gown', { load: 'knife' }); Y.man(1.7, -0.25, 0.1, 'shsWeavePick', 'woman', 'gown'); Y.man(-2.6, -0.05, Math.PI - 0.1, 'carryTray', 'man', 'kilt'); Y.man(0.75, 1.75, -2.4, 'stand', 'boy', 'kiltBoy'); return Y;
}
export const build = () => alone(fishers);
