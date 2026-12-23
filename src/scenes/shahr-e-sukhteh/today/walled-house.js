// The building in the walled plot by the visitor road, south of the mound. What it is for is not known to us: plain blocks on
// the outlines of the satellite image (B); heights are ours (D).
import { Group } from 'three';
import { Kit } from './kit.js';
export const meta = { id: 'shahr-e-sukhteh/walled-house', name: { fa: 'ساختمان محصور کنار راه', en: 'Building in a walled plot' }, kind: 'building', place: 'shahr-e-sukhteh', made: 'code', size: { w: 32, d: 44, h: 4 }, sources: ['src/scenes/shahr-e-sukhteh/PLAN.md#today'], budget: { tris: 1500 } };
export const PLOT = [[518, 634.6], [535.8, 641], [523.4, 676.4], [505.2, 670.6], [508.4, 660.6], [506, 659], [506.2, 647.4], [513.6, 645.6]];
export function walledHouse(height) {
  const k = new Kit(height), M = [[518.2, 635.4], [535, 641.4], [530.6, 652.6], [512.6, 647.4], [514, 642], [516.6, 642.6]], y = k.block(M, 3.4, { wall: '#d3c2a0', roof: '#d8cfbd' });
  k.windows(M[3], M[2], y, { door: 2 }); k.windows(M[1], M[2], y); k.windows(M[0], M[1], y);
  const S = [[507.6, 661], [525.2, 667], [522.6, 676], [505.4, 670.4]], s = k.block(S, 2.8, { wall: '#c8b897', roof: '#c4beae', rim: 0.15 }); k.windows(S[0], S[1], s, { gap: 3.6, door: 1, h: 0.9, sill: 1.3 });
  k.block([[506.4, 647.8], [513, 649.4], [512.6, 657.8], [505.8, 655.4]], 2.6, { wall: '#c7ab80', roof: '#c9a873', rim: 0 }); k.fence([[530.6, 652.6], [525.2, 667], [530.6, 652.6]], 2.1, 0.22, '#c9b793').fence([[512.6, 657.8], [507.6, 661], [512.6, 657.8]], 2.1, 0.22, '#c9b793');
  return k.done('walled-house');
}
export function build() { const g = walledHouse(() => 0), G = new Group(); g.position.set(-520, 0, -655); G.add(g); return G; }
