// The sheep, a little more common than the goat among the bones (report 2, table 1). A hairy, thin-tailed to fat-tailed sheep of the region: which
// breed is not known; the form is a common one of eastern Iran (ours). About 0.66 m at the withers.
import { Mesh } from 'three';
import { Beast, body, head } from './beast.js';
import { hide } from './hide.js';
export const meta = { id: 'shahr-e-sukhteh/sheep', name: { fa: 'گوسفند', en: 'Sheep' }, kind: 'animal', place: 'shahr-e-sukhteh', made: 'code', size: { w: 0.42, d: 1.1, h: 0.85 }, sources: ['places/shahr-e-sukhteh/NOTES.md#animals'], budget: { tris: 3000 } };
export function sheep(pose = 'stand', fine = true) {
  const m = new Beast(fine), W = '#c9bba4', s = { L: 0.8, top: 0.72, low: 0.31, belly: 0.31, w: 0.2, n: 18, coat: W, legs: '#8a7a66', thick: 0.026, hock: 0.4, rough: 0.16, neck: { from: [0.56, 0.84], len: 0.22, up: 42, graze: -44, w: [0.105, 0.075], h: [0.14, 0.09] }, neckCoat: W, face: -36, head: { len: 0.28, w: 0.055, h: 0.068, muzzle: 0.62, nose: '#4a3f35', coat: '#8f7d68', eye: 0.009 } }, B = body(m, s, pose), { at, j } = head(m, s, pose, B), y = B.dy;
  for (const x of [1, -1]) m.tube([[at(x * 0.05, 0.02, -0.04), 0.01, 0.01], [at(x * 0.085, 0.0, -0.045), 0.024, 0.009], [at(x * 0.12, -0.035, -0.04), 0.02, 0.007], [at(x * 0.14, -0.06, -0.035), 0.003, 0.003]], '#8a7863', { n: 6, j });
  m.tube([[[0, 0.62 + y, -B.e * 0.96], 0.05, 0.04], [[0, 0.52 + y, -B.e * 1.1], 0.085, 0.045], [[0, Math.max(0.09, 0.38 + y), -B.e * 1.12], 0.075, 0.04], [[0, Math.max(0.04, 0.28 + y), -B.e * 1.08], 0.015, 0.012]], '#c0b199', { n: 9, rough: 0.12, j: [6, 0.62 + y, -B.e] }); return m.geometry();
}
export function build() { return new Mesh(sheep(), hide()); }
