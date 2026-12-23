// The dog: figurines, a few bones and three skeletons in grave 1003 (nomination file p. 68). A lean, short-haired dog with a curled tail: its kind is ours.
import { Mesh } from 'three';
import { Beast, body, head } from './beast.js';
import { hide } from './hide.js';
export const meta = { id: 'shahr-e-sukhteh/dog', name: { fa: 'سگ', en: 'Dog' }, kind: 'animal', place: 'shahr-e-sukhteh', made: 'code', size: { w: 0.22, d: 0.95, h: 0.7 }, sources: ['places/shahr-e-sukhteh/NOTES.md#animals'], budget: { tris: 2600 } };
export function dog(pose = 'stand', fine = true) {
  const C = (t, a) => (a < -0.55 ? '#e6ded0' : '#cfc3b2'), m = new Beast(fine), s = { L: 0.66, top: 0.56, low: 0.33, belly: 0.33, w: 0.1, coat: C, legs: '#cfc3b2', hoof: '#a08a68', thick: 0.021, hock: 0.7, tuck: 0.45, neck: { from: [0.49, 0.86], len: 0.2, up: 48, graze: -30, w: [0.055, 0.045], h: [0.08, 0.055] }, face: -14, head: { len: 0.24, w: 0.052, h: 0.05, muzzle: 0.46, nose: '#1c1815', eye: 0.008 } }, B = body(m, s, pose), { at, j } = head(m, s, pose, B), y = B.dy, e = -B.e;
  for (const x of [1, -1]) m.tube([[at(x * 0.035, 0.03, -0.03), 0.02, 0.012], [at(x * 0.045, 0.075, -0.035), 0.016, 0.008], [at(x * 0.056, 0.082, -0.005), 0.012, 0.005], [at(x * 0.06, 0.06, 0.02), 0.003, 0.003]], '#a89a86', { n: 6, j });
  m.tube([[[0, 0.51 + y, e * 0.97], 0.02, 0.02], [[0, 0.56 + y, e * 1.2], 0.018, 0.018], [[0.02, 0.66 + y, e * 1.26], 0.018, 0.018], [[0.04, 0.72 + y, e * 1.1], 0.015, 0.015], [[0.05, 0.7 + y, e * 0.98], 0.004, 0.004]], C, { n: 7, j: [6, 0.5 + y, e] }); return m.geometry();
}
export function build() { return new Mesh(dog(), hide()); }
