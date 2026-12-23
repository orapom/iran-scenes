// The goat: its bones, with the sheep's, are most of those found, and it is the animal the potters of the city drew most (NOTES.md, "Animals").
// Long hair, dark; horns swept back in a bow, as on the goblet of grave 731. About 0.68 m at the withers.
import { Mesh } from 'three';
import { Beast, body, head } from './beast.js';
import { hide } from './hide.js';
export const meta = { id: 'shahr-e-sukhteh/goat', name: { fa: 'بز', en: 'Goat' }, kind: 'animal', place: 'shahr-e-sukhteh', made: 'code', size: { w: 0.3, d: 1.1, h: 0.95 }, sources: ['places/shahr-e-sukhteh/NOTES.md#animals'], budget: { tris: 2800 } };
export function goat(pose = 'stand', fine = true) {
  const m = new Beast(fine), s = { L: 0.78, top: 0.7, low: 0.36, belly: 0.36, w: 0.15, coat: (t, a) => (a > 0.75 ? '#8f8276' : '#a29488'), legs: '#8c8074', thick: 0.027, hock: 0.5, rough: 0.1, tuck: 0.12, neck: { from: [0.58, 0.86], len: 0.27, up: 52, graze: -48, w: [0.07, 0.048], h: [0.105, 0.065] }, face: -34, head: { len: 0.27, w: 0.05, h: 0.06, muzzle: 0.6, nose: '#3d352e', eye: 0.009 } }, B = body(m, s, pose), { at, j } = head(m, s, pose, B), y = B.dy;
  for (const x of [1, -1]) { m.tube([[at(x * 0.022, 0.045, -0.03), 0.014, 0.02], [at(x * 0.032, 0.12, -0.07), 0.012, 0.018], [at(x * 0.05, 0.17, -0.15), 0.01, 0.015], [at(x * 0.075, 0.17, -0.24), 0.007, 0.01], [at(x * 0.1, 0.13, -0.3), 0.002, 0.003]], '#6e6454', { n: 7, j }); m.tube([[at(x * 0.042, 0.02, -0.04), 0.008, 0.008], [at(x * 0.075, 0.005, -0.035), 0.022, 0.008], [at(x * 0.11, -0.035, -0.02), 0.022, 0.006], [at(x * 0.13, -0.07, -0.01), 0.004, 0.003]], '#847769', { n: 6, j }); }
  m.tube([[at(0, -0.055, 0.1), 0.012, 0.014], [at(0, -0.1, 0.09), 0.011, 0.012], [at(0, -0.15, 0.07), 0.003, 0.003]], '#8a7d70', { n: 5, j });   // the beard
  m.tube([[[0, 0.66 + y, -B.e * 0.98], 0.02, 0.014], [[0, 0.72 + y, -B.e * 1.1], 0.022, 0.014], [[0, 0.78 + y, -B.e * 1.13], 0.004, 0.004]], '#8b7f72', { n: 6, j: [6, 0.66 + y, -B.e] }); return m.geometry();
}
export function build() { return new Mesh(goat(), hide()); }
