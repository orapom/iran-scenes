// The inside of the hashti put together: the hall, its three shahneshins, the corridors on both floors, the corner rooms
// with their stairs, the windcatcher's chamber. For explore mode: `floors` (ground) and `upper` (the second level).
import { Group } from 'three';
import { kit } from './kit.js';
import { ZF, SOUTH, HX } from '../layout.js';
import * as hall from './hall.js';
import { arm } from './shahneshin.js';
import * as corridors from './corridors.js';
import * as corners from './corner-rooms.js';
import * as chamber from './chamber.js';

export function interior(ctx, glass) {
  const G = new Group(), h = hall.build(ctx), arms = [0, 2, 6].map((k) => arm(ctx, k, glass)), c = corridors.build(ctx), r = corners.build(ctx), w = chamber.build(ctx);
  G.add(h, ...arms, c, r, w);
  Object.assign(G.userData, { deep: [h, ...arms, w], floors: [h.userData.floor, ...arms.map((a) => a.userData.floor), c.userData.floors[0], r.userData.floor, w.userData.floor], stairs: r.userData.stairs, upper: [c.userData.floors[1], r.userData.upper, r.userData.stairs], low: [h, ...arms, c.children[0], r.userData.low, r.userData.shaft, r.userData.well, w], high: [c.children[1], r.userData.high, r.userData.shaft] });
  const { uIn, S: { eye: p } } = kit(ctx); G.userData.update = (t, dt) => { const inside = Math.abs(p.x) < HX - 0.3 && p.z < ZF - 0.4 && p.z > SOUTH && p.y < 8.4; uIn.value += ((inside ? 4.5 : 0.4) - uIn.value) * Math.min(1, (dt || 0.016) * 3); };
  return G;
}
