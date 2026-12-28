// People in the prayer hall on an ordinary morning: men in loose rows towards the qibla wall, one at prayer, women by the arcade behind the rail
// (dress after the news photos of 2017-2024: NOTES.md#prayer-hall). Types only, no likenesses; how many come on a weekday is ours.
import { Group } from 'three';
import { mzWorld, MZ } from './frame.js';
import { rng } from '../../../tex.js';
export const meta = { id: 'kazerun-bazaar/mosalla-folk', name: { fa: 'مردم درون مصلا', en: 'People in the prayer hall' }, kind: 'person', place: 'kazerun-bazaar', made: 'code', sources: ['places/kazerun-bazaar/NOTES.md#prayer-hall'] };
const FLOOR = 0.1;
export function worshippers() {
  const r = rng(77), out = [], a = mzWorld(0, 0), b = mzWorld(-1, 0), Q = Math.atan2(b[0] - a[0], b[1] - a[1]);
  const add = (x, z, turn, o) => { const p = mzWorld(x, z); out.push({ x: p[0], y: FLOOR, z: p[1], rot: Q + turn + (r() - 0.5) * 0.25, ...o }); };
  for (let i = 0; i < 17; i++) { const row = i % 3, x = -19 + row * 1.6 + (r() - 0.5) * 0.3, z = -10 + i * 1.15 + (r() - 0.5) * 0.5; add(x, z, 0, { pose: r() < 0.12 ? 'prayStand' : 'sitCross', outfit: r() < 0.7 ? 'shirt' : 'jacket', ...(r() < 0.45 ? { body: 'oldman' } : {}) }); }
  for (const [x, z, t] of [[-9, 5, 0.9], [-8.3, 5.7, -2.3], [-9.2, 6.4, 1.6], [-3, -9, 0.4], [-2.2, -8.4, -2.4]]) add(x, z, t, { pose: 'sitCross', outfit: 'shirt' });   // two small rings, talking
  for (let i = 0; i < 13; i++) { const x = MZ.women - 1 - (i % 3) * 1.1 + (r() - 0.5) * 0.4, z = (i < 7 ? -17 + i * 1.3 : 5.5 + (i - 7) * 1.3); add(x, z, (r() - 0.5) * 0.7, { pose: r() < 0.15 ? 'stand' : 'sitCross', outfit: 'chador' }); }
  add(4, 3.5, Math.PI - 0.4, { pose: 'walk', outfit: 'shirt' }); return out;
}
export function build() { return new Group(); }
