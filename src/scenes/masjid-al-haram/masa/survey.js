// The Mas'a's plan, in its own frame, numbers only. Everything in this folder is laid out in (s, y, t): s metres along
// the gallery from Safa's end towards Marwa, t metres across it from the mosque's side (0) to the east wall (44), y up.
// The group is moved and turned once (ORIGIN, ANGLE) into the site's local frame (plan.js).
// Outline, escalators, domes, doors and the green stretch: OpenStreetMap contributors, ODbL 1.0 (relation 12790673, ways
// 136524020, 136524024, 742725721, 9496463xx, 9675455xx); the section from photos: places/masjid-al-haram/notes/masa.md.
export const ORIGIN = [63.4, 106.7];                      // s = 0, t = 0 in the site's local frame [x, z]
export const DIR = [0.46333, -0.88618], NOR = [0.88618, 0.46333];
export const ANGLE = Math.atan2(0.88618, 0.46333);        // rotation about y
export const toST = (x, z) => [(x - ORIGIN[0]) * DIR[0] + (z - ORIGIN[1]) * DIR[1], (x - ORIGIN[0]) * NOR[0] + (z - ORIGIN[1]) * NOR[1]];
export const toSite = (s, t) => [ORIGIN[0] + s * DIR[0] + t * NOR[0], ORIGIN[1] + s * DIR[1] + t * NOR[1]];

// the outer line [s, t] (small jogs under 1 m straightened)
export const RING = [[-46.9, -1.9], [-33.1, -11.3], [-22.6, -13.9], [-15.2, -12.1], [0, 0], [205, 0], [214.6, 0], [214.9, -16.4], [249.9, -16.6], [250, -1.7], [304.1, -1.7], [304, -12.3], [303.1, -14], [303.3, -18], [339.4, -18], [339.4, -14.9], [373.7, -15], [373.7, -6], [378.7, -6],
  [378.7, 44.7], [374.1, 44.7], [373.8, 53.1], [341.1, 53.2], [340.9, 58.2], [303.6, 58.4], [304.2, 42.4], [250.2, 42.6], [250.2, 48.2], [160.2, 48.7], [160.2, 44], [81.6, 44], [81.7, 60], [45, 60], [45.3, 44.4], [1.3, 44.9], [-12, 44.8], [-15.9, 39.3], [-26.7, 39.4], [-36.3, 37.2], [-45.3, 29.7], [-49, 20.7], [-50.5, 9.2]];
// the same line inside: the narrow service strip behind the east wall (s 160 to 250) is closed off
export const RING_IN = RING.filter(([s, t]) => !(t > 48 && t < 49 && s > 159 && s < 251));
export const OPEN = { t: 0, s0: 0, s1: 205 };             // the side shared with the halls: piers, no wall
export const WIDTH = 44, BAY = 9, BAYS = 34;              // bays of 9 m from s = 0 to 306
export const ROWS = [18.1, 25.9], PIER = { s: 2.2, t: 1.8 };   // the two rows of piers beside the central lanes
export const HALLS = [[1.8, 17.2], [26.8, 42.9]];         // clear width of the two halls
export const WALL_IN = 1.0;                               // thickness of the outer wall

// floors: y of the paving, the halls' ceiling, the central lanes' lower one, the underside of the rings at the wells
export const FLOORS = [
  { id: 'g', y: 0, ceil: 9.8, strip: 8.4, ring: 7.2, dado: 2.6 },
  { id: '1', y: 13.2, ceil: 21.6, strip: 20.9, ring: 20.4, dado: 0.55 },
  { id: 'roof', y: 23.4, ceil: 28.4, strip: 28.0, ring: 27.7, dado: 0.55 },
];
export const SLAB = 0.9, ROOF_Y = 30, BLOCK_Y = 34;
export const GREEN = [54.5, 97];                          // the stretch where men run
export const SAFA = { s: -24.9, t: 21.6, r: 8, cols: 11.6, dome: 14.4, rock: { s: -34.5, t: 13.5, a: 9.5, b: 9, h: 6.9 } };
export const MARWA = { s: 355.3, t: 20.2, r: 8, cols: 11.6, dome: 17.7, rock: { s: 364.5, t: 25, a: 8, b: 10.5, h: 6.6 } };
export const BRIDGES = [29.3, 265.2];                     // footbridges across the ground floor

// escalators: a flight up from the ground (a) and one back up to the top floor (b): [s foot, s head, t0, t1]
export const LIFTS = [
  { block: [45.3, 81.6, 44.4, 60], a: [50, 74, 48, 52], b: [77, 58.5, 54, 58] },
  { block: [214.9, 249.9, -16.4, 0], a: [219, 243, -9, -5], b: [245.5, 227, -15, -11] },
  { block: [303.3, 339.4, -18, -1.7], a: [308, 332, -10.5, -6.5], b: [335, 316.5, -16.5, -12.5] },
  { block: [303.6, 340.9, 42.4, 58.3], a: [308, 332, 46.5, 50.5], b: [335, 316.5, 52.5, 56.5] },
];
export const hole = ([f, h, t0, t1]) => { const m = f + (h - f) * 0.5; return { s0: Math.min(m, h), s1: Math.max(m, h), t0, t1 }; };
export const DOORS = [[265.2, -1.7], [378.7, 32.5], [378.7, 6], [45.1, 54.7], [303.8, 49], [304, -8.3], [345, -15], [357, -15], [81.7, 52]];

// where one may walk (site frame), a little outside the walls
export const MASA_BOUNDS = [[-53, -4], [-24, -17], [0, -4], [205, -4], [212, -19], [252, -19], [300, -4], [300, -21], [342, -21], [376, -18], [382, -9], [382, 48], [376, 56], [343, 61], [300, 61], [300, 46], [253, 51], [158, 52], [158, 47], [84, 47], [84, 63], [42, 63], [42, 48], [-14, 48], [-38, 41], [-52, 24]].map(([s, t]) => toSite(s, t));

// the outer line as straight runs, cut at the doors: { a, b, n (inward), len, door, open }
export function runs(inset = 0, L = RING) {
  const out = [];
  for (let i = 0; i < L.length; i++) {
    const A = L[i], B = L[(i + 1) % L.length], len = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / len, ut = (B[1] - A[1]) / len;
    const n = [-ut, ux];                                    // the ring runs with its inside on this side
    const open = Math.abs(A[1]) < 0.1 && Math.abs(B[1]) < 0.1 && B[0] <= OPEN.s1 + 0.1 && A[0] >= -0.1;
    const cuts = [0, len];
    const doors = DOORS.map(([s, t]) => ({ d: (s - A[0]) * ux + (t - A[1]) * ut, off: Math.abs((s - A[0]) * n[0] + (t - A[1]) * n[1]) })).filter((q) => q.off < 1.2 && q.d > 2.4 && q.d < len - 2.4);
    for (const q of doors) cuts.push(q.d - 2.2, q.d + 2.2);
    cuts.sort((p, q) => p - q);
    for (let k = 0; k < cuts.length - 1; k++) {
      const c0 = cuts[k], c1 = cuts[k + 1]; if (c1 - c0 < 0.05) continue;
      const P = (d) => [A[0] + ux * d + n[0] * inset, A[1] + ut * d + n[1] * inset];
      out.push({ a: P(c0), b: P(c1), n, len: c1 - c0, u0: c0, open, door: doors.some((q) => Math.abs((c0 + c1) / 2 - q.d) < 0.1) });
    }
  }
  return out;
}
