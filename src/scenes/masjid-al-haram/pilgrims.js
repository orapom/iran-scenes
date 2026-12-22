// The pilgrims, all of them: some twenty thousand people going round the Kaaba anticlockwise, thickest near it and loosening
// outward, the press at the Black Stone's corner, the door and the walls, a few people at prayer in the Hijr, people sitting,
// standing and praying in the outer court, others walking in from the gates (crowd/places.js). Every one is a person
// with a body, dress, colours, stride and way of their own (crowd/wardrobe.js, crowd/paths.js), the same person at
// every distance: the shared people library's figure near, our lower cuts of it far (crowd/figures.js, crowd/tiers.js).
// All movement is in the vertex shader (crowd/material.js). Near a visitor on foot tawaf-near.js draws them in detail.
// Also used for the still people of the upper floors and the plazas: build(M, { count: 0, still: [[x, z, heading, 0]] }).
import { rng } from '../../tex.js';
import { HULL } from './crowd/paths.js';
import { KAABA } from './plan.js';
import { crowdSet } from './crowd/tiers.js';
import { tawaf, walls, hijr, court, given, inHijr } from './crowd/places.js';

export { HULL };
export const meta = {
  id: 'masjid-al-haram/pilgrims', name: { fa: 'طواف‌کنندگان', en: 'Pilgrims in tawaf' }, kind: 'person', place: 'masjid-al-haram', made: 'code',
  size: { w: 140, d: 142, h: 1.8 }, sources: ['places/masjid-al-haram/notes/crowd.md', 'places/masjid-al-haram/NOTES.md#pilgrims'], budget: { tris: 800000 },
};
// the mataf's crowd, for tawaf-near.js
export const live = { set: null };

export function build(M, { count = 20000, still = [], levels, close } = {}) {
  const r = rng(1404 + still.length); let people;
  if (count > 0) people = [...tawaf(r, count / 20000), ...walls(r), ...hijr(r), ...court(r), ...given(r, still.filter(([x, z]) => !inHijr(x, z, -2)), 0.35)];
  else people = given(r, still);
  const S = crowdSet(M, people, { levels, close, wall: count > 0 ? [KAABA.dx / 2 - 0.15, KAABA.dz / 2 - 0.15, KAABA.h - 0.4] : null });
  if (count > 0) live.set = S;
  return { group: S.group, U: S.U, update: S.update, set: S };
}
