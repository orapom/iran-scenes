// The same motorcycle with its rider: upright, arms on the bars, feet on the pegs, open helmet; jacket by the car's seed. For motorcycles that drive.
import { MAT } from './model.js';
import * as moto from './moto.js';
import { one } from './show.js';

export const meta = {
  id: 'shared/motorcycle-rider', name: { fa: 'موتورسیکلت با راننده', en: 'Motorcycle with rider' }, kind: 'prop', place: 'shared', made: 'code',
  size: { w: 0.85, d: 1.94, h: 1.72 }, sources: ['src/lib/cars/SOURCES.md, moto-94878804, moto-52136988'], budget: { tris: 26000 },
};
export const spec = { l: 1.94, w: 0.6, h: 1.68, wheelbase: 1.2, track: 0, lamp: [0, 0.83], tail: [0, 0.74], lean: 1e-4, solid: 1 }, paints = { red: 45, black: 25, navy: 14, blue: 8, white: 5, green: 3 };
export function model(m) {
  moto.model(m, { stand: false }); const { q } = m, n = q > 1 ? 16 : q ? 9 : 6, TAU = Math.PI * 2;
  // rings [x, y, z, rx, rz] stacked upwards
  const body = (S, mat, k = n) => { const G = S.map(([x, y, z, a, b]) => Array.from({ length: k + 1 }, (_, i) => { const t = i / k * TAU; return [x + Math.cos(t) * a, y, z + Math.sin(t) * b]; })); const c = S[Math.floor(S.length / 2)]; m.grid(G, mat, [c[0], c[1], c[2]], { tag: 0 }); };
  body([[0, 0.8, -0.24, 0.1, 0.1], [0, 0.82, -0.24, 0.175, 0.15], [0, 0.92, -0.245, 0.18, 0.14], [0, 1.0, -0.24, 0.172, 0.128], [0, 1.12, -0.225, 0.185, 0.13], [0, 1.26, -0.205, 0.2, 0.132], [0, 1.34, -0.195, 0.195, 0.115], [0, 1.39, -0.185, 0.13, 0.085], [0, 1.42, -0.175, 0.065, 0.062], [0, 1.43, -0.175, 0.055, 0.055]], MAT.shirt);
  body([[0, 1.4, -0.17, 0.052, 0.055], [0, 1.47, -0.155, 0.052, 0.055]], MAT.skin, Math.min(n, 10));
  body([[0, 1.45, -0.125, 0.03, 0.04], [0, 1.465, -0.13, 0.055, 0.075], [0, 1.52, -0.135, 0.068, 0.088], [0, 1.58, -0.14, 0.07, 0.09], [0, 1.62, -0.145, 0.06, 0.08]], MAT.skin, Math.min(n, 12));
  // helmet: open at the front
  { const L = q > 1 ? 9 : 5, k = q > 1 ? 18 : 10, G = []; for (let i = 0; i <= L; i++) { const v = i / L * 2.05; G.push(Array.from({ length: k + 1 }, (_, j) => { const op = v > 1.25 ? 0.75 : 0, a = -Math.PI / 2 + op + (TAU - 2 * op) * j / k; return [Math.cos(a) * Math.sin(v) * 0.122, 1.575 + Math.cos(v) * 0.125, -0.15 - Math.sin(a) * Math.sin(v) * 0.142]; })); } m.grid(G, MAT.black, [0, 1.57, -0.15], { tag: 0 }); if (q) m.box([0, 1.617, 0.0], [0.17, 0.012, 0.07], MAT.black, { tilt: 0.25 }); }
  for (const s of [1, -1]) { m.tube([[s * 0.06, 1.33, -0.195], [s * 0.115, 1.325, -0.193], [s * 0.16, 1.305, -0.187], [s * 0.19, 1.275, -0.175], [s * 0.216, 1.235, -0.15], [s * 0.245, 1.2, -0.12], [s * 0.285, 1.09, -0.05], [s * 0.3, 1.06, 0.03], [s * 0.315, 1.05, 0.14]], [0.03, 0.058, 0.066, 0.066, 0.062, 0.057, 0.048, 0.044, 0.034], MAT.shirt, n - 4 > 5 ? n - 4 : 5); m.tube([[s * 0.316, 1.05, 0.13], [s * 0.32, 1.052, 0.165], [s * 0.322, 1.05, 0.19]], [0.026, 0.032, 0.03], MAT.skin, n - 4 > 5 ? n - 4 : 5); m.tube([[s * 0.29, 1.035, 0.235], [s * 0.325, 1.03, 0.205], [s * 0.36, 1.018, 0.175]], [0.028, 0.034, 0.028], MAT.skin, n - 4 > 5 ? n - 4 : 5);
    m.tube([[s * 0.09, 0.86, -0.25], [s * 0.14, 0.865, -0.12], [s * 0.19, 0.84, 0.06], [s * 0.205, 0.8, 0.14], [s * 0.2, 0.72, 0.13], [s * 0.185, 0.56, 0.02], [s * 0.18, 0.38, -0.09]], [0.1, 0.098, 0.08, 0.068, 0.062, 0.058, 0.05], MAT.trousers, n - 4 > 5 ? n - 4 : 5); m.box([s * 0.185, 0.315, -0.05], [0.088, 0.075, 0.26], MAT.black, { top: 0.8, topd: 0.75 }); }
  return m;
}
export const build = () => one('rider', { paint: 'navy', seed: 0.45 });
