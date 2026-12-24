// The free-standing entrance statues of the place, each in its own words to the gate's sculptor (gate-sculpt.js): a standing bull of life size with a pillar under its belly (two flanked the small stair of Palace G), a standing ibex, a little
// over a metre with a pillar likewise (two in the Apadana's north-eastern tower, two by a stair of the southern plain's court), a leopard lying with its chin on its paws (two in the court of the southern plain). The 1957 report, pp. 69 f., pls 36 and 37, looked at only: what each is, how it
// stands, its size; the bodies are our own construction from joints and masses. Frame: metres, +x forward, y up from the ground, the middle of the body at 0.
import { Float32BufferAttribute, Mesh } from 'three';
import { ell, box, cap, cut, ridge, eye } from './gate-head-carving.js';
import { sculpt } from './gate-sculpt.js';

const loft = (ax, st, o = {}) => ({ t: 'loft', ax, st, k: 0.05, rf: 0.85, ...o }), both = (f) => [-1, 1].forEach(f);
// a leg by stations [y, x, half length, half breadth] at z
const leg = (z, L, k = 0.05) => loft(1, L.map(([y, x, a, b]) => [y, x, z, a, b]), { k, rf: 0.9, re: 0.01 });
export function bull() {
  const P = [box([0, 0.05, 0], [1.2, 0.05, 0.36], 0.01, 0), box([-0.05, 0.36, 0], [0.33, 0.36, 0.1], 0.02, 0.03)];
  P.push(loft(0, [[-1.02, 1.06, 0, 0.2, 0.19], [-0.88, 1.02, 0, 0.34, 0.3], [-0.55, 0.98, 0, 0.38, 0.33], [-0.15, 0.95, 0, 0.37, 0.355], [0.25, 0.95, 0, 0.4, 0.345], [0.6, 1.0, 0, 0.46, 0.33], [0.88, 1.03, 0, 0.39, 0.25]], { k: 0.08, rf: 0.95, re: 0.08 }));
  P.push(loft(1, [[0.92, 0.74, 0, 0.34, 0.24], [1.14, 0.84, 0, 0.35, 0.25], [1.36, 0.95, 0, 0.31, 0.215], [1.54, 1.02, 0, 0.22, 0.17]], { k: 0.12, rf: 0.9, re: 0.05 }));
  P.push(loft(1, [[1.14, 1.375, 0, 0.1, 0.1], [1.23, 1.35, 0, 0.125, 0.108], [1.36, 1.28, 0, 0.145, 0.122], [1.5, 1.2, 0, 0.16, 0.16], [1.64, 1.11, 0, 0.14, 0.15]], { k: 0.04, rf: 0.6, re: 0.03 }));
  both((s) => { const z = s * 0.17;
    P.push(leg(z, [[0.1, 0.62, 0.095, 0.08], [0.18, 0.6, 0.085, 0.07], [0.24, 0.57, 0.058, 0.052], [0.46, 0.57, 0.058, 0.05], [0.55, 0.585, 0.075, 0.066], [0.68, 0.57, 0.085, 0.07], [0.88, 0.56, 0.15, 0.1], [1.05, 0.56, 0.21, 0.12]], 0.08), leg(z, [[0.1, -0.8, 0.095, 0.08], [0.18, -0.82, 0.085, 0.07], [0.24, -0.85, 0.058, 0.052], [0.44, -0.87, 0.062, 0.05], [0.56, -0.88, 0.085, 0.06], [0.68, -0.8, 0.105, 0.072], [0.85, -0.7, 0.19, 0.105], [1.02, -0.68, 0.25, 0.125]], 0.08));
    P.push(cut(cap([0.72, 0.1, z], [0.72, 0.2, z], 0.012, 0.01, 0.004))); eye(P, s, 1.235, 1.5, 0.138, 0.95, 0.045);
    ridge(P, [[1.08, 1.59, s * 0.12, 0.03], [1.04, 1.6, s * 0.22, 0.045], [0.99, 1.61, s * 0.31, 0.024]], 0.012); ridge(P, [[1.13, 1.67, s * 0.09, 0.052], [1.15, 1.71, s * 0.19, 0.047], [1.21, 1.755, s * 0.24, 0.036], [1.28, 1.82, s * 0.235, 0.02]], 0.012);
    P.push(ell([1.42, 1.22, s * 0.05], [0.03, 0.03, 0.03], 0.01), cut(ell([1.475, 1.22, s * 0.045], [0.02, 0.014, 0.016], 0.004))); ridge(P, [[-0.45, 1.24, s * 0.27, 0.02], [-0.62, 1.02, s * 0.31, 0.03], [-0.6, 0.82, s * 0.27, 0.018]], 0.05); ridge(P, [[0.38, 1.3, s * 0.24, 0.02], [0.32, 1.05, s * 0.31, 0.03], [0.42, 0.82, s * 0.27, 0.02]], 0.05); });
  ridge(P, [[-1.0, 1.24, 0, 0.045], [-1.1, 1.15, 0, 0.04], [-1.12, 0.9, 0, 0.034], [-1.1, 0.6, 0.02, 0.032], [-1.08, 0.46, 0.03, 0.055], [-1.07, 0.32, 0.03, 0.03]], 0.02); ridge(P, [[0.98, 0.78, 0, 0.05], [1.09, 0.96, 0, 0.07], [1.17, 1.12, 0, 0.06], [1.22, 1.24, 0, 0.04]], 0.06);
  // the locks of the brow, the breast and the neck: rolled ends in rows
  for (let j = 0; j < 5; j++) for (let i = -2; i <= 2; i++) P.push(ell([1.255 - 0.045 * j - 0.012 * i * i, 1.6 + 0.03 * j, i * 0.042], [0.024, 0.022, 0.022], 0.004)); for (let j = 0; j < 6; j++) both((s) => { for (let i = 0; i < 3; i++) P.push(ell([0.66 + 0.055 * j - 0.02 * i, 1.33 + 0.055 * j - 0.02 * i, s * (0.05 + 0.055 * i)], [0.035, 0.032, 0.032], 0.006)); });
  return P;
}
// after the one that kept its head: a heavy, short-coupled beast, the thick neck upright, the chin's beard lying on the breast; as preserved (without its lower legs) about 1.1 m high; the horns, broken off at the crown, are ours
export function ibex() {
  const P = [box([0, 0.045, 0], [0.62, 0.045, 0.22], 0.008, 0), box([-0.02, 0.3, 0], [0.18, 0.26, 0.055], 0.01, 0.03)];
  P.push(loft(0, [[-0.5, 0.74, 0, 0.13, 0.11], [-0.42, 0.73, 0, 0.205, 0.17], [-0.2, 0.71, 0, 0.215, 0.185], [0.05, 0.71, 0, 0.22, 0.185], [0.28, 0.72, 0, 0.25, 0.185], [0.42, 0.75, 0, 0.215, 0.14]], { k: 0.06, rf: 0.95, re: 0.06 }));
  P.push(loft(1, [[0.72, 0.31, 0, 0.19, 0.145], [0.92, 0.325, 0, 0.17, 0.13], [1.1, 0.34, 0, 0.155, 0.115], [1.28, 0.35, 0, 0.135, 0.1], [1.38, 0.36, 0, 0.09, 0.075]], { k: 0.08, rf: 0.92, re: 0.05 }));
  P.push(loft(1, [[1.05, 0.575, 0, 0.05, 0.05], [1.1, 0.57, 0, 0.075, 0.06], [1.2, 0.53, 0, 0.105, 0.078], [1.3, 0.48, 0, 0.13, 0.095], [1.39, 0.45, 0, 0.1, 0.085]], { k: 0.05, rf: 0.7, re: 0.03 }));
  both((s) => { const z = s * 0.105;
    P.push(leg(z, [[0.09, 0.4, 0.05, 0.042], [0.16, 0.385, 0.034, 0.03], [0.3, 0.38, 0.036, 0.03], [0.37, 0.385, 0.047, 0.039], [0.5, 0.36, 0.075, 0.054], [0.66, 0.33, 0.13, 0.08]], 0.05), leg(z, [[0.09, -0.4, 0.05, 0.042], [0.16, -0.42, 0.034, 0.03], [0.3, -0.45, 0.038, 0.03], [0.38, -0.45, 0.055, 0.037], [0.5, -0.38, 0.1, 0.056], [0.66, -0.33, 0.17, 0.09]], 0.05));
    eye(P, s, 0.545, 1.275, 0.075, 1.0, 0.034); ridge(P, [[0.39, 1.31, s * 0.09, 0.02], [0.33, 1.33, s * 0.15, 0.028], [0.28, 1.31, s * 0.195, 0.013]], 0.008);
    P.push(cut(ell([0.632, 1.135, s * 0.03], [0.014, 0.01, 0.012], 0.003))); ridge(P, [[0.63, 1.095, 0, 0.004], [0.59, 1.09, s * 0.05, 0.005], [0.54, 1.1, s * 0.07, 0.004]], 0.003, 0, true);
    const H = [[0.45, 1.37, 0.04], [0.43, 1.52, 0.055], [0.34, 1.65, 0.08], [0.2, 1.7, 0.105], [0.06, 1.64, 0.125], [-0.03, 1.53, 0.135]]; ridge(P, H.map(([x, y, w], i) => [x, y, s * w, 0.043 - 0.0055 * i]), 0.01);
    for (let i = 0; i < 5; i++) for (const t of [0.25, 0.75]) { const a = H[i], b = H[i + 1], c = [0, 1, 2].map((k) => a[k] + (b[k] - a[k]) * t); P.push(ell([c[0] + 0.014, c[1] + 0.01, s * c[2]], [0.045 - 0.005 * i, 0.043 - 0.005 * i, 0.037 - 0.005 * i], 0.007)); }
    ridge(P, [[0.2, 0.96, s * 0.13, 0.012], [0.14, 0.76, s * 0.185, 0.02], [0.22, 0.55, s * 0.16, 0.012]], 0.04); ridge(P, [[-0.22, 0.9, s * 0.15, 0.012], [-0.31, 0.72, s * 0.18, 0.02], [-0.27, 0.56, s * 0.15, 0.012]], 0.04); });
  ridge(P, [[0.565, 1.06, 0, 0.045], [0.54, 0.98, 0, 0.042], [0.52, 0.89, 0, 0.036], [0.515, 0.82, 0, 0.018]], 0.02); ridge(P, [[-0.5, 0.86, 0, 0.034], [-0.58, 0.83, 0, 0.034], [-0.6, 0.72, 0, 0.018]], 0.015); return P;
}
export function leopard() {
  const P = [box([0.02, 0.035, 0], [0.34, 0.035, 0.15], 0.006, 0)];
  P.push(loft(0, [[-0.27, 0.13, 0, 0.055, 0.075], [-0.2, 0.15, 0, 0.082, 0.105], [-0.08, 0.15, 0, 0.082, 0.092], [0.06, 0.148, 0, 0.08, 0.088], [0.15, 0.15, 0, 0.066, 0.07]], { k: 0.03, rf: 0.95, re: 0.03 }));
  P.push(ell([0.2, 0.15, 0], [0.07, 0.052, 0.056], 0.025), ell([0.262, 0.13, 0], [0.036, 0.032, 0.036], 0.014), box([0.258, 0.108, 0], [0.028, 0.013, 0.026], 0.01, 0.008));
  both((s) => { P.push(ell([-0.16, 0.128, s * 0.082], [0.09, 0.064, 0.036], 0.012), cap([-0.2, 0.085, s * 0.105], [-0.06, 0.086, s * 0.115], 0.019, 0.017, 0.01)); for (let i = 0; i < 3; i++) P.push(ell([-0.045, 0.084, s * (0.1 + 0.014 * i)], [0.02, 0.014, 0.009], 0.004));
    P.push(ell([0.1, 0.125, s * 0.07], [0.06, 0.055, 0.03], 0.014), cap([0.08, 0.088, s * 0.085], [0.25, 0.086, s * 0.05], 0.018, 0.016, 0.008)); for (let i = 0; i < 4; i++) P.push(ell([0.282, 0.084, s * (0.03 + 0.0125 * i)], [0.02, 0.014, 0.008], 0.003));
    eye(P, s, 0.232, 0.163, 0.034, 0.8, 0.013); ridge(P, [[0.165, 0.195, s * 0.03, 0.01], [0.15, 0.21, s * 0.042, 0.012], [0.135, 0.205, s * 0.05, 0.007]], 0.005); });
  ridge(P, [[-0.27, 0.12, 0.03, 0.016], [-0.25, 0.085, 0.1, 0.014], [-0.16, 0.08, 0.135, 0.013], [-0.06, 0.08, 0.138, 0.012]], 0.006); return P;
}
export const KINDS = { bull: { f: bull, b: [-1.26, -0.01, -0.42, 1.56, 1.95, 0.42], cell: 0.022 }, ibex: { f: ibex, b: [-0.68, -0.01, -0.26, 0.74, 1.8, 0.26], cell: 0.015 }, leopard: { f: leopard, b: [-0.34, -0.01, -0.17, 0.38, 0.24, 0.17], cell: 0.0065 } };
// one statue as it stood; at: [x, y, z] of its foot's middle, turn about the upright (0 looks along +x); finish: aS.y of the place's stone
export async function statue(kind, material, { at = [0, 0, 0], turn = 0, scale = 1, finish = 0, tone = 0.5 } = {}) {
  const K = KINDS[kind], geo = await sculpt({ prims: K.f(), cell: K.cell, bounds: K.b, noise: 0 }), n = geo.attributes.position.count, s = new Float32Array(n * 2); for (let i = 0; i < n; i++) { s[i * 2] = tone; s[i * 2 + 1] = finish; } geo.setAttribute('aS', new Float32BufferAttribute(s, 2));
  const m = new Mesh(geo, material); m.name = 'statue-' + kind; m.position.set(...at); m.rotation.y = turn; m.scale.setScalar(scale); m.castShadow = m.receiveShadow = true; return m;
}
export const meta = {
  id: 'persepolis-site/beast-statues', name: { fa: 'تندیس‌های جانوران', en: 'The statues of beasts' }, kind: 'statue', place: 'persepolis-site', made: 'code',
  size: { w: 5.5, d: 1, h: 1.95 }, sources: ['places/persepolis-site/NOTES.md#from-the-official-sources'], budget: { tris: 160000 },
};
export async function build() { const { Group } = await import('three'), { HALL } = await import('./hundred-stone.js'), g = new Group(), m = HALL.stone({ fresh: true }); for (const o of await Promise.all([statue('bull', m, { at: [-2, 0, 0] }), statue('ibex', m, { at: [0.7, 0, 0] }), statue('leopard', m, { at: [2.4, 0, 0] })])) g.add(o); return g; }
