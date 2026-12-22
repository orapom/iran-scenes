// The larger log cabin at the foot of the south wall: brown logs, four arched windows with yellow bars, a low gable roof of pale
// boards under moss and dry grass, a small wooden chimney (mount-tange-tikab-of-kazerun-6.jpg).
import { cabin } from './cabin.js';
import { CABIN_GREEN as C } from './site.js';

export const meta = {
  id: 'tang-e-tikab/cabin-green', name: { fa: 'کلبهٔ چوبی با بام سبز', en: 'Log cabin with the green roof' }, kind: 'building', place: 'tang-e-tikab', made: 'code',
  size: { w: 9.6, d: 7.6, h: 4 }, sources: ['places/tang-e-tikab/NOTES.md#built-things'], budget: { tris: 14000 },
};
export const build = (ctx) => cabin(ctx, {
  ...C, h: 2.55, over: 0.35, log: ['#7a5a48', '#866654', '#6f5142', '#8d6e5a', '#7d5e4c'],
  roof: { rise: 0.85, off: 0.0, board: 0.21, moss: true, colors: ['#b3ae8c', '#a7a57f', '#bdb797', '#a09f77', '#b7b48e'] },
  openings: [[0, 1.9, 0.95, 1.15, 1.05, 'window'], [0, -1.9, 0.95, 1.15, 1.05, 'window'], [3, 0, 0.95, 0.9, 1.05, 'window'], [1, -1.2, 0.05, 0.95, 2.0, 'door'], [1, 2, 0.95, 1.1, 1.0, 'window']],
  more(k, slope) { k.of(1).color('#8a5433').box(2.6, slope(-0.5) + 0.3, -0.5, 0.42, 0.55, 0.42); k.color('#6d4128').box(2.6, slope(-0.5) + 0.62, -0.5, 0.6, 0.06, 0.6); k.color('#8a5433').box(2.6, slope(-0.5) + 0.7, -0.5, 0.36, 0.1, 0.36); },
});
