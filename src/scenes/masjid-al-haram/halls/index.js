// Prayer halls of the Saudi expansions: the prayer halls of the first Saudi expansion, the King Fahd expansion (west) and the third expansion (north): their ground floors, upper floors and roofs, inside and out.
// A section of the Masjid al-Haram scene. Contract (sections.js): build(env) returns
//   { group, ground, solids, levels, update(t, dt, eyeLocal), applyColors(col, night, lamp) }
// in the site's local frame (plan.js). This is the empty placeholder: the section is not built yet.
import { Group } from 'three';

export const meta = {
  id: 'masjid-al-haram/halls', name: { fa: 'شبستان‌های توسعه‌های سعودی', en: "Prayer halls of the Saudi expansions" }, kind: 'building', place: 'masjid-al-haram', made: 'code',
  size: { w: 0, d: 0, h: 0 }, sources: ['places/masjid-al-haram/NOTES.md'], budget: { tris: 0 },
};

export function build(env = {}) {
  const group = new Group(); group.name = 'halls';
  return { group, ground: [], solids: [], levels: [] };
}
