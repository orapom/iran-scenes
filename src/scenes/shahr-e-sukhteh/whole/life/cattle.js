// The humped cattle of Sistan: most of the animal figurines of the site show them (nomination file pp. 106-108: some 80 %), their bones are the
// largest share of the meat, and the breed still lives there, dark brown to black. Height at the withers about 1.3 m (the living breed).
import { Mesh } from 'three';
import { Beast, body, head } from './beast.js';
import { hide } from './hide.js';
export const meta = { id: 'shahr-e-sukhteh/cattle', name: { fa: 'گاو کوهان‌دار سیستانی', en: 'Humped cattle' }, kind: 'animal', place: 'shahr-e-sukhteh', made: 'code', size: { w: 0.6, d: 2.3, h: 1.5 }, sources: ['places/shahr-e-sukhteh/NOTES.md#animals'], budget: { tris: 3200 } };
export function cattle(pose = 'stand', fine = true) {
  const m = new Beast(fine), C = (t, a) => (a < -0.7 ? '#8a7a68' : '#a08c76'), s = { L: 1.52, top: 1.26, low: 0.62, belly: 0.62, w: 0.3, coat: C, legs: '#8a7763', thick: 0.055, hock: 1, neck: { from: [1.0, 0.86], len: 0.52, up: 22, graze: -52, w: [0.15, 0.1], h: [0.25, 0.15] }, face: -38, head: { len: 0.56, w: 0.115, h: 0.13, muzzle: 0.68, nose: '#3a332c', eye: 0.017 } }, B = body(m, s, pose), { at, j } = head(m, s, pose, B), y = B.dy;
  m.tube([[[0, 1.18 + y, 0.12], 0.08, 0.05], [[0, 1.25 + y, 0.24], 0.14, 0.12], [[0, 1.31 + y, 0.38], 0.15, 0.16], [[0, 1.27 + y, 0.52], 0.13, 0.15], [[0, 1.16 + y, 0.64], 0.05, 0.08]], '#94806b', { n: 10 });   // the hump
  if (pose !== 'graze') m.tube([[[0, 0.66 + y, 0.52], 0.02, 0.06], [[0, 0.7 + y, 0.72], 0.035, 0.1], [[0, 0.86 + y, 0.9], 0.02, 0.1], [[0, 1.04 + y, 1.06], 0.018, 0.06]], '#958270', { n: 6 });   // the dewlap
  for (const x of [1, -1]) { m.tube([[at(x * 0.09, 0.1, -0.05), 0.026, 0.026], [at(x * 0.16, 0.16, -0.06), 0.024, 0.024], [at(x * 0.23, 0.25, -0.05), 0.018, 0.018], [at(x * 0.24, 0.35, -0.02), 0.01, 0.01], [at(x * 0.22, 0.41, 0.0), 0.003, 0.003]], (t) => (t > 0.7 ? '#2a241e' : '#8f8472'), { n: 7, j }); m.tube([[at(x * 0.1, 0.045, -0.05), 0.02, 0.02], [at(x * 0.17, 0.03, -0.07), 0.05, 0.016], [at(x * 0.26, -0.01, -0.08), 0.045, 0.012], [at(x * 0.32, -0.04, -0.08), 0.008, 0.006]], '#7d6b58', { n: 6, j }); }
  const e = -B.e; m.tube([[[0, 1.16 + y, e * 0.98], 0.03, 0.03], [[0, 1.06 + y, e * 1.1], 0.022, 0.022], [[pose === 'lie' ? 0.2 : 0, Math.max(0.1, 0.7 + y), e * 1.12], 0.014, 0.014], [[pose === 'lie' ? 0.35 : 0, Math.max(0.06, 0.48 + y), e * 1.1], 0.032, 0.032], [[pose === 'lie' ? 0.42 : 0, Math.max(0.03, 0.32 + y), e * 1.08], 0.006, 0.006]], (t) => (t > 0.6 ? '#2b241d' : '#84725e'), { n: 6, j: [6, 1.14 + y, e] });
  return m.geometry();
}
export function build() { return new Mesh(cattle(), hide()); }
