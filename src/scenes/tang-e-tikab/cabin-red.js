// The smaller cabin against the cliff west of the twin cave: logs on a pebbled base, a red-brown board roof of one slope, falling to the front
// (mount-tange-tikab-of-kazerun-6.jpg).
import { cabin } from './cabin.js';
import { CABIN_RED as C } from './site.js';

export const meta = {
  id: 'tang-e-tikab/cabin-red', name: { fa: 'کلبهٔ چوبی با بام سرخ', en: 'Log cabin with the red roof' }, kind: 'building', place: 'tang-e-tikab', made: 'code',
  size: { w: 7.5, d: 7, h: 4.2 }, sources: ['places/tang-e-tikab/NOTES.md#built-things'], budget: { tris: 12000 },
};
export const build = (ctx) => cabin(ctx, {
  ...C, y: C.y + 0.35, h: 2.3, over: 0.35, log: ['#725343', '#7d5e4d', '#684a3b', '#846553'], roof: { rise: 1.25, off: 1, board: 0.2, colors: ['#8a6152', '#9a7061', '#7e5648', '#a67d6d', '#906656'] },
  openings: [[0, 1.2, 0.9, 0.8, 0.8, 'hole'], [0, -1.0, 0.9, 0.8, 0.8, 'hole'], [2, 0.3, 0.9, 0.7, 0.8, 'hole'], [3, -0.3, 0.05, 0.9, 1.9, 'door']],
  more(k) { k.of(2).color('#77705f').box(0, -0.3, 0, C.w + 0.35, 0.7, C.d + 0.35); },
});
