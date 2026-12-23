// Changes to the list of today's trees (plan-trees.js) that came with the building, the openings and the true line of the north-west wall:
// none stands on paving or in a house any more; those seen in commons-04 and -05 before the building; the strip along the north-west wall; the
// setting of the statue's pool (shapur-1, -3, -4); the neighbours' and the street's trees within some 40 m (aerial view). Species outside the wall: D.
import { BLOCKS, PATHS, YARDS, distToLine } from './layout.js';

const path = PATHS.find((p) => p.id === 'building-path');
// species, x, z, size, form (its place in the species' kinds)
const ADD = [
  // before the building: the leaning stem and the big one by the red step, the cypress at its end, the two in the yard (positions from the photos, C)
  ['b', 31.1, -74.1, 0.62, 0], ['b', 32.7, -74.3, 0.72, 0], ['c', 36.75, -73.55, 0.8, 0], ['b', 48.6, -77.4, 0.95, 0], ['b', 51, -74.6, 0.72, 0], ['c', 57.2, -86.6, 0.95, 2], ['k', 45.6, -78.3, 0.85, 1],
  // the strip between the wall as first drawn and the wall as it is
  ['e', -82.5, -86, 1, 0], ['b', -80, -78.5, 1.2, 1], ['p', -83, -71, 1.05, 1], ['k', -79.5, -65, 1.3, 0], ['b', -80.2, -51, 1.05, 2], ['k', -81.5, -46.5, 1.15, 1], ['p', -79, -40, 1, 0], ['k', -79.6, -33.5, 1.3, 0], ['b', -78, -26, 0.95, 1], ['k', -79.3, -18.5, 1.35, 1], ['k', -77.3, -10.5, 1.2, 0], ['b', -78.6, -1.5, 1.1, 2], ['k', -76.4, 6.5, 1.25, 0], ['k', -76.5, -57.5, 1.2, 1], ['k', -84, -79, 1.2, 0],
  // the statue's pool: a hanging tree at its left, a big feathered one at its right, a dark grove behind that; slim cypresses and a palm beyond the wall
  ['e', 88.6, -88.6, 0.76, 1], ['b', 89.5, -61.3, 1.02, 1], ['k', 82.4, -60.6, 1.15, 0], ['k', 77.5, -60, 1.3, 1], ['k', 94, -61.4, 1.05, 0],
  ['c', 104, -66.5, 0.92, 2], ['c', 106.5, -63.6, 1.02, 2], ['c', 109, -61.5, 0.95, 2], ['c', 112.5, -65.2, 0.85, 2], ['c', 105.5, -59.5, 0.9, 2], ['d', 103.6, -71.4, 0.62], ['b', 104.5, -57, 0.75, 1],
  // the neighbours' yards: north-west
  ['b', -80, 34.2, 1.45, 1], ['b', -74.5, 25.2, 0.7, 2], ['k', -72.8, 58, 1.3, 0], ['k', -71.6, 65, 1.4, 1], ['b', -72.5, 106.5, 1, 1], ['b', -75.5, 117, 1.15, 2], ['b', -78, 127, 0.95, 1], ['k', -69.4, 113.5, 1.3, 0], ['b', -69.5, 123.5, 1.1, 2],
  // south-east
  ['b', 88.4, -50, 0.95, 2], ['k', 95, -46.6, 1.3, 1], ['k', 79, -31, 1.25, 0], ['k', 81, 26.6, 1.3, 1], ['k', 85.5, 27.6, 1.4, 0], ['k', 90.4, 26.8, 1.3, 1], ['b', 97.4, 47, 0.9, 1], ['k', 95, 82.5, 1.2, 0],
  // the far pavement of the street in front
  ['k', -39, -104.6, 1.6, 0], ['k', -27.4, -106, 1.1, 1], ['b', -18, -104.7, 0.8, 2], ['b', 4, -104.2, 0.85, 1], ['k', 14.3, -104.4, 1.05, 0], ['b', 39, -104.3, 0.75, 2], ['k', 50.4, -106.8, 1.45, 1],
];
const within = (t, b, m) => t.x > b.x0 - m && t.x < b.x1 + m && t.z > b.z0 - m && t.z < b.z1 + m;
export function todays(TREES) {
  const T = {};
  for (const [k, L] of Object.entries(TREES)) {
    T[k] = [];
    L.forEach((t, j) => {
      if (Object.values(BLOCKS).some((b) => within(t, b, 1.1)) || YARDS.some((b) => within(t, b, 0.7)) || (t.x > 26 && t.x < 60 && t.z < -71.5 && t.z > -80)) return;
      const q = { ...t, kind: k === 'c' || k === 'd' ? undefined : j }; if (distToLine(t.x, t.z, path.line) < 2.75) q.z = -71 + (t.z < -71 ? -2.8 : 2.8); if (k === 'c') q.j = j; T[k].push(q);
    });
  }
  for (const [k, x, z, s, kind] of ADD) T[k].push({ x, z, s, kind, own: true }); return T;
}
