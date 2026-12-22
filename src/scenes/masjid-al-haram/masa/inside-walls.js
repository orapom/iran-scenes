// The Mas'a's inner walls, one floor at a time: high windows with star grilles that let the daylight in from the east,
// a dark marble dado on the ground floor, plaster diapers and a frieze above (masa-01, 02, 08, 13). The side shared with the
// mosque's halls has no wall. Drawn bays (ornament.js), 9 m each, that line up with the piers.
import { Group } from 'three';
import { FLOORS, RING_IN, SLAB, LIFTS, ROOF_Y, runs } from './survey.js';
import { walls, mesh } from './geo.js';

export const meta = {
  id: 'masjid-al-haram/masa-inside-walls', name: { fa: 'دیوارهای درونی مسعی', en: "The Mas'a's inner walls" }, kind: 'building-part', place: 'masjid-al-haram', made: 'code',
  size: { w: 429, d: 78, h: 30 }, sources: ['places/masjid-al-haram/notes/masa.md#section'], budget: { tris: 2000 },
};
export const IN = 0.6, DOOR_H = 3.8;
export const inLift = (s, t) => LIFTS.some(({ block: [a, b, c, d] }) => s > a - 0.5 && s < b + 0.5 && (c < 0 ? t < -1 : t > 44.6 - (c < 44 ? 1 : 0)));
export function build({ I }, F) {
  const G = new Group(); G.name = `masa-walls-${F.id}`;
  const k = FLOORS.indexOf(F), under = (FLOORS[k + 1]?.y ?? ROOF_Y) - SLAB, L = [], up = [];
  for (const r of runs(IN, RING_IN)) {
    if (r.open) continue;
    const ms = (r.a[0] + r.b[0]) / 2, mt = (r.a[1] + r.b[1]) / 2, top = F.ceil + 0.56, along = Math.abs(r.b[0] - r.a[0]) > Math.abs(r.b[1] - r.a[1]);
    const u = (p, d) => (along ? p[0] / 9 : (r.u0 + d) / 9), y0 = r.door && F.id === 'g' ? DOOR_H : 0, H = top - F.y;
    // facing in, u runs the other way when the run does: keep the drawn bay upright either way
    L.push([r.a, r.b, F.y + y0, top, u(r.a, 0), u(r.b, r.len), y0 / H, 1]);
    if (top < under && inLift(ms, mt)) up.push([r.a, r.b, top, under, 0, 1]);
  }
  // over the openings to the escalator halls: a plain face from the ceiling's edge to the slab above
  for (const { block: [a, b, c] } of LIFTS) { const t = c < 0 ? -0.2 : 43.7; up.push([[a, t], [b, t], F.ceil - 0.5, under, 0, 1]); for (const s of [a, b]) up.push([[s, t - 0.8], [s, t + 0.8], F.y, under, 0, 1]); }
  G.add(mesh(walls(L), F.id === '1' ? I.wall1 : I.wallG, 'walls'), mesh(walls(up), I.cream, 'upper-walls'));
  return G;
}
