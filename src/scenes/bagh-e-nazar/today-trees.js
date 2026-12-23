// Changes to the list of today's trees (plan-trees.js) that came with the building, the openings and the true line of the north-west wall:
// none stands on paving or in a house any more; those seen in commons-04 and -05 before the building; the strip along the north-west wall; the
// setting of the statue's pool (shapur-1, -3, -4); the neighbours' and the street's trees within some 40 m (aerial view). Species outside the wall: D.
import { BLOCKS, EARTH, OUTLINE, PATHS, YARDS, avenueX, corner, crossZ, distToLine, inPool, inside, toCorner } from './layout.js';

const path = PATHS.find((p) => p.id === 'building-path'), court = PATHS.find((p) => p.id === 'corner-path');
// species, x, z, size, form (its place in the species' kinds), width, late (context.js), 1: against the wall, not turned
const ADD = [
  // before the building: the leaning stem and the big one by the red step, the cypress at its end, the two in the yard (positions from the photos, C)
  ['b', 31.1, -74.1, 0.74, 3, 1, false, 1], ['b', 32.7, -74.3, 0.84, 3, 1, false, 1], ['c', 36.75, -73.55, 0.8, 0], ['b', 48.6, -77.4, 0.95, 0], ['b', 51, -74.6, 0.84, 0, 1.12], ['c', 57.2, -86.6, 0.95, 2], ['k', 45.6, -78.3, 0.85, 1],
  // over the path before the building the crowns meet, 7 to 9 m up (commons-04, -05): the big stem by the lamp and the small orange in the sunken bed (C),
  // the others where their crowns are needed (D)
  ['b', 33.8, -67.9, 0.88, 0, 1.2], ['o', 31.2, -67.3, 0.9, 0], ['b', 26.6, -67.2, 0.86, 2, 1.1], ['b', 44.6, -67.4, 0.86, 1, 1.2], ['p', 50.6, -66.6, 0.85, 1], ['b', 56.8, -67.4, 0.88, 0, 1.2], ['b', 41.4, -74.2, 0.72, 3, 1, false, 1], ['b', 62.4, -74.6, 0.84, 1, 1.15],
  // the strip between the wall as first drawn and the wall as it is
  ['e', -82.5, -86, 1, 0], ['b', -80, -78.5, 1.2, 1], ['p', -83, -71, 1.05, 1], ['k', -79.5, -65, 1.3, 0], ['b', -80.2, -51, 1.05, 2], ['k', -81.5, -46.5, 1.15, 1], ['p', -79, -40, 1, 0], ['k', -79.6, -33.5, 1.3, 0], ['b', -78, -26, 0.95, 1], ['k', -79.3, -18.5, 1.35, 1], ['k', -77.3, -10.5, 1.2, 0], ['b', -78.6, -1.5, 1.1, 2], ['k', -76.4, 6.5, 1.25, 0], ['k', -76.5, -57.5, 1.2, 1], ['k', -84, -79, 1.2, 0],
  // the statue's pool: a hanging tree at its left, a big feathered one at its right, a dark grove behind that; slim cypresses and a palm beyond the wall
  ...[['e', -4.6, -13.9, 1.16, 1], ['b', 1.3, 12.6, 1.0, 1], ['k', -0.7, 16.2, 1.25, 0], ['k', 0, 18.9, 1.2, 0], ['k', -5, 20.5, 1.3, 1],
    // beyond the wall, their bearings and heights from shapur-4: five cypresses, a low palm, the tall one, two olive-like crowns before the buff block
    ['c', 13.6, 7.75, 0.66, 2], ['c', 13.6, 11, 0.83, 2], ['c', 14.2, 13.6, 0.93, 2], ['c', 13, 15.6, 1.1, 2], ['c', 14.6, 16.6, 1.06, 2], ['d', 9, 8.9, 0.5], ['d', 6.5, -7.5, 0.86], ['b', 5, 11, 0.62, 1], ['k', 5.5, -10.4, 1.25, 0], ['k', 5.2, -14.2, 1.3, 1]].map(([k, a, b, s, f]) => { const [x, z] = corner(a, b); return [k, x, z, s, f]; }),
  // the hanging eucalyptus behind the left row of the cross avenue, as one walks to the north-west (commons-02, -40, -41: 14:46, the sun on the left)
  ['e', -24.5, 53.8, 0.98, 1], ['c', -54, 57.2, 0.95, 2],
  // two places left open in the rows by the list, green in the aerial (NOTES.md, "The rows checked again")
  ['o', 3.9, -53.3, 0.95, 1, 1, true], ['o', -52.8, 49.3, 0.95, 0, 1, true],
  // either side of the way on to the street, their crowns reaching over it (commons-04; places D)
  ['b', 63.6, -66.6, 0.95, 1], ['b', 70.2, -66.4, 0.9, 0], ['b', 65.8, -81.6, 0.9, 2], ['b', 73.5, -82.4, 0.95, 1], ['b', 82.5, -82.8, 0.9, 0],
  // the north-western path, seen from (-58.5, 25) to the street (NOTES.md, "Where the closed crowns are"): a slim tree at its left edge, the leaning old one and a broad
  // dark one on the right, a low palm on the lawn, a row of old pines on the left beyond the crossing path, a great locust opposite them; farther on D
  ['p', -61.0, 17.8, 0.86, 1, 0.8, true], ['b', -54.6, 14, 1, 4, 1, true, 1], ['b', -52.2, 18.6, 0.98, 0, 1.12, true], ['d', -66.7, 13.6, 0.42, undefined, 1, true],
  ['p', -61.7, -5.6, 1.05, 0, 1.1, true], ['p', -61.9, -8.6, 1.12, 2, 1.15, true], ['p', -61.8, -11.6, 1.0, 1, 1.1, true], ['p', -62.4, -15.2, 1.08, 0, 1.1, true], ['b', -55.4, -7.6, 1.2, 1, 1.15, true], ['p', -56.6, -15.6, 1.05, 2, 1.1, true],
  ['b', -56.4, -22.8, 1.08, 2, 1.12, true], ['p', -62.8, -22.4, 1.0, 1, 1.15, true], ['b', -63.2, -36, 1.02, 0, 1.12, true], ['b', -57.0, -41.5, 1.0, 1, 1.12, true], ['p', -63.0, -47, 1.0, 2, 1.1, true], ['b', -57.2, -56, 1.02, 2, 1.12, true],
  // the south corner: one big round dark crown on bare earth, two small ones (aerial)
  ['b', 66.3, 123.3, 1.3, 0, 1.15, true], ['k', 55, 123.7, 0.95, 1, 1, true], ['k', 71.3, 115.5, 1.05, 0, 1, true],
  // the neighbours' yards: north-west
  ['b', -80, 34.2, 1.45, 1], ['b', -74.5, 25.2, 0.7, 2], ['k', -72.8, 58, 1.3, 0], ['k', -71.6, 65, 1.4, 1], ['b', -72.5, 106.5, 1, 1], ['b', -75.5, 117, 1.15, 2], ['b', -78, 127, 0.95, 1], ['k', -69.4, 113.5, 1.3, 0], ['b', -69.5, 123.5, 1.1, 2],
  // south-east
  ['b', 97, -48, 0.7, 2], ['k', 79, -31, 1.25, 0], ['k', 81, 26.6, 1.3, 1], ['k', 85.5, 27.6, 1.4, 0], ['k', 90.4, 26.8, 1.3, 1], ['b', 97.4, 47, 0.9, 1], ['k', 95, 82.5, 1.2, 0],
  // the far pavement of the street in front
  ['k', -39, -104.6, 1.6, 0], ['k', -27.4, -106, 1.1, 1], ['b', -18, -104.7, 0.8, 2], ['b', 4, -104.2, 0.85, 1], ['k', 14.3, -104.4, 1.05, 0], ['b', 39, -104.3, 0.75, 2], ['k', 50.4, -106.8, 1.45, 1],
];
const within = (t, b, m) => t.x > b.x0 - m && t.x < b.x1 + m && t.z > b.z0 - m && t.z < b.z1 + m;
// the paved walk north-west of the star pool lies open to the sky in the aerial: a crown that would reach over it stands back
const OPEN = { x0: -14.4, x1: -7.6, z0: -10.5, z1: 9 }, REACH = { o: 2.6, k: 2.7, c: 1.8, p: 3.8, e: 4.3, b: 5, d: 2.5 };
const back = (k, q) => { const R = REACH[k] * q.s, dx = Math.max(OPEN.x0 - q.x, 0, q.x - OPEN.x1), dz = Math.max(OPEN.z0 - q.z, 0, q.z - OPEN.z1), d = Math.hypot(dx, dz); if (d >= R || Math.abs(q.x) < 5) return q; if (d < 0.5) return null; const f = Math.min(1.8, R - d); q.x += (q.x < OPEN.x0 ? -1 : q.x > OPEN.x1 ? 1 : 0) * f; q.z += (q.z < OPEN.z0 ? -1 : q.z > OPEN.z1 ? 1 : 0) * f; if (d + f < R) q.s *= Math.max(0.6, (d + f) / R); return q; };
// the list was read when the cross avenue was drawn straighter: its rows go with it, and what would now stand on it steps to its side
const drawn = (x) => 48 - (x + 72) / 137 * 8;
const beside = (t) => { const d = t.z - drawn(t.x), n = t.z - crossZ(t.x); if (t.x < -63 || t.x > 75 || Math.abs(t.x - avenueX(t.z)) < 4.4) return t; if (Math.abs(d) < 4.4) return { ...t, z: crossZ(t.x) + Math.sign(d) * Math.max(3.1, Math.abs(d)) }; return Math.abs(n) < 4.6 ? { ...t, z: crossZ(t.x) + (n < 0 ? -1 : 1) * 5.6 } : t; };
export function todays(TREES) {
  const T = {};
  const crowd = ADD.filter((a) => a[1] < -50 && a[1] > -68 && a[2] > -60 && a[2] < 20 && a[6]), taken = (t) => crowd.some(([, x, z]) => Math.hypot(x - t.x, z - t.z) < 2.9) || t.z < -62 && t.z > -71 && ADD.some(([, x, z]) => Math.hypot(x - t.x, z - t.z) < 2.6);
  for (const [k, L] of Object.entries(TREES)) {
    T[k] = [];
    L.forEach((o, j) => {
      const t = beside(o); if (taken(t)) return;
      // what stood where the houses jut in, on the bare yard or on the corner's earth is gone or steps aside
      if (t.x > 52 && (inside(t.x, t.z, EARTH.yard) || (t.z > 116.5 && inside(t.x, t.z, EARTH.corner)))) return; if (t.x > 66.6 && t.z > -26 && t.z < 0) { if (!inside(t.x, t.z, OUTLINE)) return; t.x = 66.6 - (t.x - 66.6) * 0.3; }
      if (Object.values(BLOCKS).some((b) => within(t, b, 1.1)) || YARDS.some((b) => within(t, b, 0.7)) || inPool(t.x, t.z, 2) || distToLine(t.x, t.z < -71 && distToLine(t.x, t.z, path.line) < 2.75 ? -73.8 : t.z, court.line) < 3.5 || (t.x > 72 && t.z > -81.5 && t.z < -56) || toCorner(t.x, t.z)[0] > -3 && t.x > 71 && t.z < -57 || (t.x > 26 && t.x < 60 && t.z < -71.5 && t.z > -80)) return;
      const q = { ...t, kind: k === 'c' || k === 'd' ? undefined : j }; if (distToLine(t.x, t.z, path.line) < 2.75) q.z = -71 + (t.z < -71 ? -2.8 : 2.8); if (k === 'c') q.j = j; if (Math.hypot(q.x + 24.5, q.z - 53.8) < 3.4 || !back(k, q)) return; T[k].push(q);
    });
  }
  for (const [k, x, z, s, kind, w, late, wall] of ADD) T[k].push({ x, z, s, kind, w, late, own: true, ...(wall ? { rot: 0, straight: true } : {}) }); return T;
}
