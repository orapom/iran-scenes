// Inside the Kaaba: the Kaaba's interior: marble floor and walls, the three wooden columns, the hanging lamps, the stair (Bab al-Tawba) as published photos and descriptions show.
// A section of the Masjid al-Haram scene. Contract (sections.js): build(env) returns
//   { group, ground, solids, levels, update(t, dt, eyeLocal), applyColors(col, night, lamp) }
// in the site's local frame (plan.js). This is the empty placeholder: the section is not built yet.
import { Group } from 'three';

export const meta = {
  id: 'masjid-al-haram/kaaba-inside', name: { fa: 'درون کعبه', en: "Inside the Kaaba" }, kind: 'building', place: 'masjid-al-haram', made: 'code',
  size: { w: 0, d: 0, h: 0 }, sources: ['places/masjid-al-haram/NOTES.md'], budget: { tris: 0 },
};

export function build(env = {}) {
  const group = new Group(); group.name = 'kaaba-inside';
  return { group, ground: [], solids: [], levels: [] };
}
