// The Mas'a's floors: polished white marble slabs on the building's own outline, with the round wells over Safa and Marwa and
// the openings over the escalators. Made at the start (explore mode walks on them); the ground floor and the two above.
import { Group } from 'three';
import { FLOORS, RING, SAFA, MARWA, LIFTS, SLAB, hole } from './survey.js';
import { slab, circle, rect, mesh, flat } from './geo.js';

export const meta = {
  id: 'masjid-al-haram/masa-floors', name: { fa: 'کف‌های مرمر مسعی', en: "The Mas'a's marble floors" }, kind: 'building-part', place: 'masjid-al-haram', made: 'code',
  size: { w: 429, d: 78, h: 24 }, sources: ['places/masjid-al-haram/notes/masa.md#plan'], budget: { tris: 2000 },
};
// the outline, let out to meet the halls' floors on the shared side
export const OUT = RING.flatMap(([s, t]) => (s === 0 && t === 0 ? [[0, 0], [0.3, -1.25]] : s === 205 ? [[204.7, -1.25], [205, 0]] : [[s, t]]));
export const wells = () => [SAFA, MARWA].map((W) => circle(W.s, W.t, W.r));
export const liftHoles = (k) => LIFTS.map((L) => { const h = hole(k === 1 ? L.a : L.b); return rect(h.s0, h.s1, h.t0, h.t1); });
export function build({ I }) {
  const G = new Group(); G.name = 'masa-floors';
  const by = {};
  FLOORS.forEach((F, k) => { const m = mesh(k ? slab(OUT, [...wells(), ...liftHoles(k)], F.y - SLAB, F.y) : flat(OUT, [], 0.03), I.floor, `floor-${F.id}`); by[F.id] = m; G.add(m); });
  G.userData.by = by;
  return G;
}
