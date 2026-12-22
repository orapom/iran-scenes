// Gates, facades, minarets' bases and plazas: the outer facades, the main gates (King Abdulaziz, King Fahd, Umrah, Al-Fath, the new north gates), the plazas round the mosque and their umbrellas and lamps.
// A section of the Masjid al-Haram scene. Contract (sections.js): build(env) returns
//   { group, ground, solids, levels, update(t, dt, eyeLocal), applyColors(col, night, lamp) }
// in the site's local frame (plan.js). This is the empty placeholder: the section is not built yet.
import { Group } from 'three';

export const meta = {
  id: 'masjid-al-haram/gates', name: { fa: 'درها، نماها و میدان‌ها', en: "Gates, facades, minarets' bases and plazas" }, kind: 'building', place: 'masjid-al-haram', made: 'code',
  size: { w: 0, d: 0, h: 0 }, sources: ['places/masjid-al-haram/NOTES.md'], budget: { tris: 0 },
};

export function build(env = {}) {
  const group = new Group(); group.name = 'gates';
  return { group, ground: [], solids: [], levels: [] };
}
