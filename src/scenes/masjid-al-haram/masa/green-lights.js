// The green lamps over the stretch where men run (the valley floor between the hills): four lines of green tubes in dark
// housings along the hall, hung from gilt rods, a dark carved beam at each end with green lamps (masa-02, 04, 30).
import { Group } from 'three';
import { GREEN } from './survey.js';
import { merge, box, mesh } from './geo.js';

export const meta = {
  id: 'masjid-al-haram/masa-green-lights', name: { fa: 'چراغ‌های سبز هَروَله', en: 'The green lights of the running stretch' }, kind: 'prop', place: 'masjid-al-haram', made: 'code',
  size: { w: 42.5, d: 41, h: 2 }, sources: ['places/masjid-al-haram/notes/masa.md#green'], budget: { tris: 9000 },
};
export function build({ I }, F) {
  const G = new Group(); G.name = `masa-green-${F.id}`;
  const y = F.y + (F.id === 'roof' ? 4.3 : 6.2), top = F.ceil + 0.5, [s0, s1] = GREEN, dark = [], tube = [], rod = [], gold = [];
  for (const c of [9.5, 34.85]) {
    for (const d of [-5.6, -1.9, 1.9, 5.6]) {
      const t = c + d; dark.push(box(s0, s1, y, y + 0.16, t - 0.13, t + 0.13));
      for (const k of [-1, 1]) for (let s = s0 + 0.2; s < s1 - 1; s += 1.55) tube.push(box(s, s + 1.45, y - 0.05, y + 0.02, t + k * 0.075 - 0.028, t + k * 0.075 + 0.028));
      for (let s = s0; s <= s1 + 0.1; s += (s1 - s0) / 9) rod.push(box(s - 0.02, s + 0.02, y + 0.1, top, t - 0.02, t + 0.02));
    }
    for (const s of [s0, s1]) {
      dark.push(box(s - 0.14, s + 0.14, y + 0.12, y + 0.5, c - 7.1, c + 7.1));
      for (let k = -3; k <= 3; k++) { const t = c + k * 2.2; dark.push(box(s - 0.3, s + 0.3, y - 0.12, y + 0.62, t - 0.24, t + 0.24)); gold.push(box(s - 0.32, s + 0.32, y + 0.12, y + 0.3, t - 0.09, t + 0.09)); tube.push(box(s - 0.1, s + 0.1, y - 0.24, y - 0.12, t - 0.1, t + 0.1)); }
    }
  }
  // upright green tubes on the piers where the stretch begins and ends (masa-10)
  for (const s of [s0 - 0.5, s1 + 2]) for (const t of [16.9, 27.1]) tube.push(box(s - 0.12, s + 0.12, F.y + 3.2, F.y + 5.0, t - 0.06, t + 0.06));
  G.add(mesh(merge(dark), I.wood, 'housings'), mesh(merge(tube), I.glowGreen, 'tubes'), mesh(merge([...rod, ...gold]), I.gold, 'rods'));
  return G;
}
