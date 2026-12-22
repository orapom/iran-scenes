// Talar-e Ayineh, the Mirror Hall, over the portico: walls and ceiling of mirror work in gilt frames, three tall
// windows behind draped golden curtains, crystal chandeliers, a dark carpet and gilt chairs (refs/x/f31; Map 2-5).
import { archPts } from '../paint.js';
import { alone } from '../alone.js';
import { room, F1, chandeliers } from './rooms.js';
import { MAIN } from './plan.js';
import { pierce } from '../geo.js';

export const meta = {
  id: 'golestan-palace/mirror-hall', name: { fa: 'تالار آینه', en: 'Mirror Hall' }, kind: 'building-part', place: 'golestan-palace', made: 'code',
  size: { w: 13, d: 4.6, h: 5.7 }, sources: ['places/golestan-palace/NOTES.md#measured-from-the-nomination-file-maps-at-their-printed-scale-bars', 'refs/x/f31.jpg'], budget: { tris: 16000 },
};
const A = 46.93, B = 59.87, Z0 = 0, Z1 = 3.86, H = 5.3, C = 53.4, W = B - A;
export function mirrorHall(U) {
  const R = room(), op = archPts(W / 2 - 1.8, W / 2 + 1.8, 0.001, 2.6, 14, 0);
  R.floor('floor', [4, 4], A, B, F1 - 0.28, F1, Z0, Z1).floor('carpet', [5.6, 3.6], C - 5.6, C + 5.6, F1, F1 + 0.015, 0.2, 3.8);
  for (const q of pierce(0, W, 0, H, op)) R.arch('mirror', q, [], 0.52, W, H, 0, A, F1, 0.0);
  R.panel('mirror', A, F1, Z1, Z1 - Z0, H, Math.PI / 2, null, [0, 0.667, 0, 1]).panel('mirror', B, F1, Z0, Z1 - Z0, H, -Math.PI / 2, null, [0, 0.667, 0, 1]).panel('mirror', B, F1, Z1, W, H, Math.PI);
  for (const [c, w] of [[48.8, 2.7], [C, 4.4], [58, 2.7]]) { R.panel('south', c + w / 2, F1, Z1 - 0.03, w, 4.6, Math.PI, null, [0.056, 0.308, 0.005, 0.585]); for (const s of [-1, 1]) R.panel('drape', c + s * (w / 2 - 0.12) + 0.3, F1, Z1 - 0.12, 0.6, 4.3, Math.PI, null, [0, 0.4, 0, 1]); R.panel('drape', c + w / 2, F1 + 3.9, Z1 - 0.14, w, 0.75, Math.PI, null, [0, 1, 0.8, 1]); R.box('gold', c - w / 2 - 0.1, c + w / 2 + 0.1, F1 + 4.6, F1 + 4.72, Z1 - 0.2, Z1); }
  for (let i = 0; i < 3; i++) R.ceiling('ceil', A + i * W / 3, A + (i + 1) * W / 3, F1 + H, Z0, Z1);
  for (const x of [48.2, 50.2, 56.6, 58.6]) R.chair(x, F1, 3.4, Math.PI); R.chair(47.5, F1, 1.6, Math.PI / 2).chair(59.3, F1, 1.6, -Math.PI / 2);
  R.box('wood', C - 0.7, C + 0.7, F1 + 0.7, F1 + 0.78, 1.5, 2.3); for (const x of [-0.55, 0.55]) for (const z of [1.6, 2.2]) R.box('gold', C + x - 0.04, C + x + 0.04, F1, F1 + 0.7, z - 0.04, z + 0.04); R.vase(C, F1 + 0.78, 1.9, 0.5, 'green');
  const G = R.build(U); G.add(chandeliers([[C, F1 + 3.4, 1.7, 0.75, F1 + H], [49.2, F1 + 3.4, 1.7, 0.6, F1 + H], [57.6, F1 + 3.4, 1.7, 0.6, F1 + H]])); G.position.set(MAIN.x, 0, MAIN.z); G.rotation.y = MAIN.rot; G.name = meta.id; return G;
}
export function build() { return alone((U) => { const g = mirrorHall(U); g.position.set(-C, -F1, 0); g.rotation.y = 0; return g; }); }
