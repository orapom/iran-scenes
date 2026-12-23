// The service building along the street, put together from its parts in service/: three long blocks in buff render (blocks.js), the wash house of
// yellow brick at the end (wash.js), the way in (entry.js), a room (room.js: a guess) and what hangs on it (fittings.js). Plan: BLOCKS in layout.js.
import { Group } from 'three';
import { build as blocks } from './service/blocks.js';
import { build as wash } from './service/wash.js';
import { build as entry } from './service/entry.js';
import { build as room } from './service/room.js';
import { build as fittings } from './service/fittings.js';

export const meta = {
  id: 'bagh-e-nazar/service-building', name: { fa: 'ساختمان خدماتی باغ', en: 'Service building' }, kind: 'building', place: 'bagh-e-nazar', made: 'code',
  size: { w: 51, d: 11.4, h: 5.4 }, sources: ['places/bagh-e-nazar/NOTES.md#service-building'], budget: { tris: 48000 },
};
export function build(ctx) {
  const G = new Group(), parts = [blocks, wash, entry, room, fittings].map((b) => b(ctx)); G.add(...parts);
  G.userData.floors = parts.flatMap((p) => p.userData.floors || []); G.userData.solids = parts.flatMap((p) => p.userData.solids || []); return G;
}
