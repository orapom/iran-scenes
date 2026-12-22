// The little that a part needs to be built by itself, outside the scene (the part viewer, /parts/).
import { Vector3 } from 'three';
import { rng } from '../../tex.js';
import { makeLand } from './land.js';
import { Footing } from './footing.js';
import { masonry } from './masonry-material.js';
export function solo(era = 'complete') {
  const L = makeLand(era), feet = { g: new Footing(L.height) }; for (const k of ['t1', 't2', 't3', 't4', 'tomb']) feet[k] = new Footing();
  return { era, L, feet, brick: masonry({ age: era === 'today' ? 1 : 0 }), R: rng(1250), eye: new Vector3(157, 3, 160), ctx: { rng, STILL: false }, night: { value: 0 } };
}
