// The Mas'a: Safa and Marwa: the Mas'a gallery from Safa to Marwa on its floors, the rock of Safa and Marwa under their domes, the green-lit running stretch.
// A section of the Masjid al-Haram scene. Contract (sections.js): build(env) returns
//   { group, ground, solids, levels, update(t, dt, eyeLocal), applyColors(col, night, lamp) }
// in the site's local frame (plan.js). This is the empty placeholder: the section is not built yet.
import { Group } from 'three';

export const meta = {
  id: 'masjid-al-haram/masa', name: { fa: 'مسعی: صفا و مروه', en: "The Mas'a: Safa and Marwa" }, kind: 'building', place: 'masjid-al-haram', made: 'code',
  size: { w: 0, d: 0, h: 0 }, sources: ['places/masjid-al-haram/NOTES.md'], budget: { tris: 0 },
};

export function build(env = {}) {
  const group = new Group(); group.name = 'masa';
  return { group, ground: [], solids: [], levels: [] };
}
