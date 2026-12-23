// The block building outside the rampart (b087, b061, satellite picture): eight thick rubble piers in two rows of four with lanes between them,
// 1 to 3 m of them left. Sasanian by its masonry; what it was is not known. 270 AD: the same piers brought level at 3.6 m, a little over the
// highest remains, without a roof, since nothing of one is known.
import { Group } from 'three';
import { BLK, drawn } from './plan.js';
import { Stonework } from './stonework.js';
import { blocks } from './masses.js';

export const meta = {
  id: 'bishapur/block-building', name: { fa: 'ساختمان هشت‌پایه بیرون بارو', en: 'Block building outside the rampart' },
  kind: 'building', place: 'bishapur', made: 'code',
  size: { w: 24, d: 21, h: 3 },
  sources: ['b087', 'b061', 'satellite picture z18', 'places/bishapur/NOTES.md#round-the-palace'],
  budget: { tris: 600000 },
};
export function blockBuilding({ core, stone, whole }) { const S = new Stonework(37, whole ? 0.96 : 0); blocks(S, whole); return S.finish('block-building', core, stone); }
export function build(ctx = {}) { const G = blockBuilding({ core: ctx.mat, stone: ctx.mat, whole: ctx.era === 'complete' }), [x, z] = BLK.at(10, -4), y = drawn(x, z), R = new Group(); G.userData.near({ position: { x, y, z } }); G.position.set(-x, -y, -z); R.add(G); return R; }
