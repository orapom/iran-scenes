// The palace quarter's plan and measurements, shared by its parts, for both states: «امروز» (the ruin as it stands) and
// «کامل» (as built under Shapur I, ~270 AD). One geometry: every wall is a rectangle of the published plan, whole in the
// complete state; today is the same wall with its top broken down to what the photos show.
// Frame: the cruciform hall's centre is the origin; x towards the NE, z towards the SE (the palace grid, like the
// temple's frame), y over the palace floor; metres. Sources (places/bishapur/NOTES.md#palace): f266 (published plan,
// 20 m scale bar, 8.05 px/m), b061 (site plan: the mosaic court's piers, the W room, the SE wing), the satellite
// picture under both, and the photos named at each height.
import { ANAHITA, GRID, PALACE, fbm } from '../site.js';
import { westToday, westWhole, WEST_FLOOR } from './west-plan.js';
export { WROOMS } from './west-plan.js';

export const PF = PALACE.y;
const cg = Math.cos(GRID), sg = Math.sin(GRID);
export const toPalace = (x, z) => [(x - PALACE.x) * cg - (z - PALACE.z) * sg, (x - PALACE.x) * sg + (z - PALACE.z) * cg];
export const toWorld = (x, z) => [PALACE.x + x * cg + z * sg, PALACE.z - x * sg + z * cg];
// the temple's stair in this frame (its axis and where its landing ends)
const tdx = ANAHITA.x - PALACE.x, tdz = ANAHITA.z - PALACE.z;
export const TEMPLE = { x: tdx * cg - tdz * sg, z: tdx * sg + tdz * cg };

export function mulberry(a) { return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ---- the hall (f266, B): a square with four arms; half sizes
export const SQ = { x: 11.45, z: 11.6 }, ARM = { w: 4.55, x: 18.45, z: 19.3, wz: 4.3 };   // w: half width of the NE/SW arms, wz: of the NW/SE arms
export const MASS = { x: 20.9, z: 21.6 };
export const DOOR = { w: 1.75, spring: 4.45, rise: 0.88 };          // f110: 1.65-1.8 m wide, crown 5.3 m
export const NICHE = { w: 0.82, sill: 1.05, spring: 3.05, rise: 0.42, d: 0.42 };   // f110: sill 1.05, crown 3.5 m
// complete state: the walls' level tops, the arms' vaults, the dome (published: the hall ~23 m high, a dome over the
// square; the span is the square's 22.9 m)
export const TOP = { hall: 12.6, ring: 6.4, court: 6.0, rooms: 6.0, crown: 23, armSpring: 5.4, armRise: 4.7 };

// an op of a part's plan: [x0, z0, x1, z1, solid?, {sill, arch}] ; later ops win. arch: {u: the axis across the
// opening, sp, rise, keep: it still stands today}
export const W = (x0, z0, x1, z1) => ({ r: [x0, z0, x1, z1], s: 1 });
export const V = (x0, z0, x1, z1, o = {}) => ({ r: [x0, z0, x1, z1], s: 0, ...o });
const arch = (u, sp, rise, keep) => ({ u, sp, rise, keep });

// the 64 niches: four in each arm's end wall beside the door, three in each arm's side, three in each flank of the
// square (f266's marks; f110: centres at 2.07 and 3.64 m from the door's axis)
export function hallNiches() {
  const N = [], n2 = NICHE.w / 2, d = NICHE.d;
  const put = (axis, c, u, dir) => N.push({ axis, c, u, dir });   // axis: the wall runs along x or z; c its line; dir: into the wall
  for (const u of [-3.64, -2.07, 2.07, 3.64]) {
    put('z', ARM.x, u, 1); put('z', -ARM.x, u, -1); put('x', ARM.z, u * 0.96, 1); put('x', -ARM.z, u * 0.96, -1);
  }
  for (const s of [-1, 1]) for (const k of [0, 1, 2]) {
    const ax = SQ.x + 1.35 + k * 2.1, az = SQ.z + 1.5 + k * 2.3, fx = ARM.wz + 1.35 + k * 2.2, fz = ARM.w + 1.35 + k * 2.15;
    for (const t of [-1, 1]) {
      put('x', t * ARM.w, s * ax, t); put('z', t * ARM.wz, s * az, t);          // the arms' sides
      put('z', t * SQ.x, s * fz, t); put('x', t * SQ.z, s * fx, t);             // the square's flanks
    }
  }
  return N.map((q) => {
    const a = q.c, b = q.c + q.dir * d, lo = Math.min(a, b), hi = Math.max(a, b);
    const r = q.axis === 'z' ? [lo, q.u - n2, hi, q.u + n2] : [q.u - n2, lo, q.u + n2, hi];
    return { ...q, op: V(...r, { sill: NICHE.sill, arch: arch(q.axis, NICHE.spring, NICHE.rise, true), niche: true, open: -q.dir, dark: 0.42 }) };
  });
}

export const HALL = () => {
  const A = ARM, D = DOOR, h = D.w / 2, dk = { dark: 0.62 };
  const dr = (u, keep) => ({ arch: arch(u, D.spring, D.rise, keep), dark: 0.4 }), rm = (u) => ({ arch: arch(u, 3.6, 1.6), dark: 0.4 });
  return [
    W(-MASS.x, -MASS.z, MASS.x, MASS.z),
    V(-SQ.x, -SQ.z, SQ.x, SQ.z, dk),
    V(SQ.x, -A.w, A.x, A.w, { arch: arch('z', TOP.armSpring, TOP.armRise), ...dk }), V(-A.x, -A.w, -SQ.x, A.w, { arch: arch('z', TOP.armSpring, TOP.armRise), ...dk }),
    V(-A.wz, SQ.z, A.wz, A.z, { arch: arch('x', TOP.armSpring, TOP.armRise), ...dk }), V(-A.wz, -A.z, A.wz, -SQ.z, { arch: arch('x', TOP.armSpring, TOP.armRise), ...dk }),
    // the doors to the ambulatory: only the NE one keeps its arch (f110, b008)
    V(A.x, -h, MASS.x, h, dr('z', true)), V(-MASS.x, -h, -A.x, h, dr('z')), V(-h, A.z, h, MASS.z, dr('x')), V(-h, -MASS.z, h, -A.z, dr('x')),
    // the recesses in the mass's outer faces, two to a side
    V(-17.3, -MASS.z, -11.5, -18.5, rm('x')), V(11.9, -MASS.z, 17.2, -18.3, rm('x')), V(-17.4, 18.5, -11.6, MASS.z, rm('x')), V(11.5, 18.6, 16.9, MASS.z, rm('x')),
    V(-MASS.x, -17.6, -17.7, -12.1, rm('z')), V(-MASS.x, 11, -17.7, 17.4, rm('z')), V(17.4, -17.4, MASS.x, -11.9, rm('z')), V(17.4, 11.2, MASS.x, 17.8, rm('z')),
    ...hallNiches().map((n) => n.op),
  ];
};

// ---- the ambulatory's outer walls and the rooms on its NW side (f266); the vaults over the passage only when complete
export const COURT_BAYS = [[-28.6, -27.4], [-25.2, -24.05], [-21.8, -20.55], [-18.35, -17.15], [-14.9, -13.75], [-11.5, -10.25], [-8.1, -6.9], [-4.6, -3.35], [7.1, 8.4], [12.4, 13.6]];
// the half-columns' middles along the court's two long sides (u-map-50, eight a side; seven were found in 1939, g2-plan5)
export const COURT_COLS = { ne: [-26.4, -22.9, -19.5, -16.0, -12.5, -9.1, -5.7, -2.2], sw: [-27.24, -23.8, -20.3, -16.7, -13.1, -9.64, -6.1, -2.5], xne: -24.9, xsw: -44.27 };
export const RING = () => {
  const c = (u) => ({ arch: arch(u, 3.7, 1.0), dark: 0.4, over: true }), g = { arch: arch('x', 3.2, 0.7), dark: 0.5 };
  return [
    V(-22.9, -23.6, -MASS.x, 24, c('x')), V(MASS.x, -23.6, 22.7, 24, c('x')), V(-MASS.x, -23.6, MASS.x, -MASS.z, c('z')), V(-MASS.x, MASS.z, MASS.x, 24, c('z')),
    W(-24.9, -25.5, -22.9, 26.2), { ...W(-24.9, -29.6, -23.9, 17.9), neat: true }, W(-26.1, 15, -24.9, 26.2),
    W(-22.9, 24, 24.6, 26.2), V(-0.85, 24, 0.75, 26.2, g),
    W(22.7, -4.1, 25.7, 8.3), W(22.7, 8.3, 24.6, 24),
    W(-20.9, -25.7, 0, -23.6), V(-18.4, -25.1, -10.5, -23.6), W(-9.9, -27.2, -8.1, -25.7),
    W(0, -25.4, 18.95, -23.6), W(1.1, -26.8, 2.1, -25.4), V(-0.7, -25.7, 0.95, -23.6, g),
    W(11.2, -26.1, 12.4, -25.3), W(15.5, -26.1, 16.5, -25.3),
    W(2, -30.3, 18.95, -29.9), W(2, -30.3, 2.4, -25.4),
    // the shallow bays of the mosaic court's NE side, between its half-columns (u-map-50; f190: from the ground up)
    ...COURT_BAYS.map(([a, b]) => V(-24.9, a, -24.5, b, { sill: 0.04, arch: arch('z', 2.6, 0.5, true), niche: true, open: -1, dark: 0.68 })),
  ];
};

// ---- the rooms at the N corner, the little cross-shaped chamber with its stair, the vestibule to the mosaic iwan
export const NROOMS = () => {
  const v = (u, sp = 3.6, rise = 1.0) => ({ arch: arch(u, sp, rise), dark: 0.4 }), d = (u) => ({ arch: arch(u, 2.3, 0.55), dark: 0.4 });
  return [
    W(18.95, -30.5, 31, -11.9), W(22.7, -12, 31.3, -4.1), W(28.8, -20.1, 34.1, -11.9), W(33, -20.1, 34.1, -15.6),
    V(18.95, -23.5, 20.9, -11.9), V(20.9, -23.6, 22.7, -4.1, v('x', 3.7, 1.0)),
    V(21.05, -29.1, 23.85, -26.2, v('x')), V(19.5, -27.95, 21.05, -26.8, v('z', 2.6, 0.5)), V(21.6, -26.2, 22.6, -23.5, d('x')),
    V(23.85, -28.6, 25.3, -26.8, d('z')), V(25.3, -29.4, 29, -12, v('x', 3.6, 1.7)), V(24, -25.8, 25.3, -23.9, v('z', 2.8, 0.8)),
    V(23.7, -22.6, 25.3, -19.7, v('z', 3.0, 1.1)), V(29, -22.3, 30.2, -19.5, v('z', 3.0, 1.1)), V(29, -25.8, 31, -25.1, { sill: 1.4, arch: arch('z', 2.4, 0.3, true), dark: 0.5 }),
    V(22.7, -13.6, 25.3, -12.4, d('z')),
    V(30.5, -19.3, 32.7, -16.2, v('x', 2.8, 1.0)), V(31.1, -16.2, 32.3, -8.9, d('x')),
    V(26.8, -11, 30, -9.4, v('x', 3.2, 1.0)), V(25.9, -9.4, 30.7, -6.75, v('x', 3.2, 1.2)), V(27, -6.75, 29.7, -4.1, d('x')), V(22.7, -8.5, 25.9, -7.6, d('z')),
  ];
};

// ---- the mosaic iwan. Today (f266, D; g2-plan3): four piers in front of a passage along the great NW wall, doors in both sides, all of it later than Shapur I (report II pp. 22-32)
// In 270 (IWAN_270): the hall whose floor the mosaics bordered: its walls followed their edge, drawn in the second report's plan IV: six niches in steps on each side between pilasters, no doors, a back
// wall without openings on the line of today's passage (18.1 m deep, 14.2 m between the pilasters, 14.8 to 15 in the niches), open to the SE between two stepped jambs 10.5 m apart. Assumed: the seventh niche, the
// vault (an iwan by its plan, "l'arc de la voûte"; its height is not known), the two halls beside it (the excavator thinks them likely)
export const HALL270 = { x0: 32.85, x1: 47.05, z0: -10.5, z1: 6.94, sp: 5.2, rise: 6.9, open: [34.45, 45.0], front: 8.93, step: 0.2,
  niches: [[-8.62, -7.92], [-6.26, -5.56], [-3.9, -3.2], [-1.55, -0.84], [0.42, 1.95], [3.15, 3.78], [5.24, 5.86]],
  back: [[34.05, 34.75], [36.45, 37.15], [39.2, 40.7], [42.75, 43.45], [45.15, 45.85]] };   // (the back wall's, assumed: in the measures and the rhythm of the sides)
export const IWAN_270 = () => {
  const h = HALL270, d = h.step, a = (sp, r) => arch('z', sp, r), ops = [W(30.8, -12.6, 48.95, h.front), V(h.x0, h.z0, h.x1, h.z1, { arch: arch('x', h.sp, h.rise), dark: 0.62 }),
    V(h.open[0] - d, h.z1, h.open[1] + d, h.z1 + 0.25, { arch: arch('x', h.sp, 5.6), dark: 0.7 }), V(h.open[0], h.z1 + 0.25, h.open[1], h.front, { arch: arch('x', h.sp, 5.3), dark: 0.8 })];
  for (const [z0, z1] of h.niches) for (const [x, s] of [[h.x0, -1], [h.x1, 1]]) { const r = (p, q, u, v) => [Math.min(x + s * p, x + s * q), u, Math.max(x + s * p, x + s * q), v], w = (z1 - z0) / 2; ops.push(V(...r(0, d, z0 - 0.23, z1 + 0.23), { arch: a(3.1, Math.min(0.62, w + 0.23)), dark: 0.55 }), V(...r(d, 2 * d, z0, z1), { arch: a(3.0, Math.min(0.5, w)), dark: 0.46 })); }
  for (const [x0, x1] of h.back) { const w = (x1 - x0) / 2; ops.push(V(x0 - 0.23, h.z0 - d, x1 + 0.23, h.z0, { arch: arch('x', 3.1, Math.min(0.62, w + 0.23)), dark: 0.55 }), V(x0, h.z0 - 2 * d, x1, h.z0 - d, { arch: arch('x', 3.0, Math.min(0.5, w)), dark: 0.46 })); }
  return ops;
};
// its roof: the vault's back, between a level front and the walls' tops (assumed with it)
const hall270Top = (x, z) => { const h = HALL270, m = (h.x0 + h.x1) / 2, w = (h.x1 - h.x0) / 2, t = Math.min(1, Math.abs(x - m) / (w + 0.9)); return z > h.z1 - 0.05 ? 13.1 : Math.max(7.4, h.sp + 0.9 + h.rise * Math.sqrt(1 - t * t)); };
export const IWAN = (complete) => {
  const d = (u) => ({ arch: arch(u, 2.5, 0.7), dark: 0.6 }), lintel = { arch: { ...arch('z', 2.45, 0.05, true), flat: true }, dark: 0.6 };   // b105: square heads, the wall standing over them
  if (complete) return [W(31, -15.5, 69, -12.6), W(48.95, -12.6, 69, -11.6), W(48.95, -11.7, 54, -10.5), W(49.6, -7.9, 53.9, -7.2), W(53.8, -11.7, 56, -5.5)];
  return [
    W(31, -15.5, 69, -11.6), W(33, -11.7, 54, -10.5), V(32.2, -12.2, 34.6, -10.5, { sill: 0.45 }), V(45.3, -11.8, 46.4, -10.4, { sill: 0.45 }),
    W(30.7, -8.9, 33.3, -6.95), W(34.6, -8.9, 36.2, -6.95), W(37.45, -8.9, 39.1, -6.95), W(40.3, -8.9, 41.8, -6.95), W(43, -8.9, 44.8, -6.95), W(46, -8.9, 49.6, -6.6),
    W(30.8, -7, 32.55, 7.2), V(30.8, -1.45, 32.55, 0, lintel), V(30.8, 2.7, 32.55, 4.1, lintel),
    // the pale strips up the wall beside the doors (b105)
    ...[[-2.15, -1.6], [1.1, 1.75], [4.3, 4.85]].map(([a, b]) => ({ ...W(32.55, a, 32.75, b), pale: true })), W(30.4, 7.1, 34.7, 8.7),
    { ...W(47, -7.2, 48.95, 2.8), neat: true }, V(47, 0, 48.95, 2, d('z')), { ...W(47, 2.8, 47.9, 7.3), neat: true }, W(46.9, 7.2, 49.2, 8.5), W(44.75, 8.3, 49.8, 8.95),
    W(49.6, -7.9, 53.9, -7.2), W(53.8, -11.7, 56, -5.5),
  ];
};

// ---- the mosaic court (f266, b061, C): its walls, the piers of its portico at the SE end, the passage behind it
export const PIERS = [[-42.4, 3.1, -39.9, 6.8], [-42.4, 8.3, -39.9, 12], [-28.8, 3.1, -26.3, 6.8], [-28.8, 8.3, -26.3, 12],
  [-41.4, 13.8, -39, 16.7], [-37.9, 13.8, -35.2, 16.7], [-33.9, 13.8, -31, 16.7], [-29.9, 13.8, -26.5, 16.7]];
export const COURT = () => {
  const d = (u) => ({ arch: arch(u, 2.4, 0.6), dark: 0.6 });
  return {
    // its SW wall is west-plan.js's; the NW wall with a wide bay, a door in the middle and one at the temple's stair
    walls: [W(-44.4, -31.64, -22.9, -29.63), V(-39.7, -31.4, -37.0, -29.63, { sill: 0.05 }), V(-43.7, -31.2, -41.2, -29.63, { sill: 0.05 }), V(-35.2, -31.64, -34.0, -29.63, d('x')), V(-26.3, -31.64, -24.9, -29.63, d('x')),
      W(-43.3, 17.9, -26.1, 20.9), ...[[-39.4, -38.2], [-35.1, -33.9], [-30.9, -29.8]].map(([a, b]) => V(a, 17.9, b, 18.3, { sill: 0.05, arch: arch('x', 2.6, 0.5), dark: 0.7 })), W(-42.7, 22.6, -26.1, 24.2)],
    // over the portico, complete only (nothing of it stands): arches from pier to pier, the aisles behind them vaulted
    piers: [...[[-39, 13.8, -37.9, 16.7, 'x', 3.6, 0.55], [-35.2, 13.8, -33.9, 16.7, 'x', 3.6, 0.65], [-31, 13.8, -29.9, 16.7, 'x', 3.6, 0.55],
      [-42.4, 6.8, -39.9, 8.3, 'z', 3.6, 0.75], [-28.8, 6.8, -26.3, 8.3, 'z', 3.6, 0.75], [-42.4, 12, -39.9, 13.8, 'z', 3.6, 0.9], [-28.8, 12, -26.3, 13.8, 'z', 3.6, 0.9],
      [-44.6, 3.1, -42.4, 16.7, 'x', 3.6, 1.1], [-26.3, 3.1, -24.9, 16.7, 'x', 3.6, 0.7], [-44.6, 16.7, -24.9, 17.9, 'z', 3.6, 0.6]].map(([a, b, c, e, u, sp, h]) => V(a, b, c, e, { arch: arch(u, sp, h), dark: 0.6 })),
      ...PIERS.map((p) => W(...p)),
      // (the corners towards the middle step back twice, 0.15 by 0.3 m: u-map-50)
      ...[[-40.35, 6.5, -39.9, 6.8], [-40.05, 6.2, -39.9, 6.8], [-40.35, 8.3, -39.9, 8.6], [-40.05, 8.3, -39.9, 8.9], [-28.8, 6.5, -28.35, 6.8], [-28.8, 6.2, -28.65, 6.8], [-28.8, 8.3, -28.35, 8.6], [-28.8, 8.3, -28.65, 8.9], [-39.5, 13.8, -39, 14.25], [-39.95, 13.8, -39, 14.0], [-31.0, 13.8, -30.6, 14.0]].map((q) => ({ ...V(...q), chip: true })), W(-29.9, 13.8, -26.5, 14.0), V(-29.9, 13.8, -29.4, 14.25), V(-29.9, 13.8, -28.95, 14.0)],
  };
};

// ---- the wing SW of the court: west-plan.js; the wing SE of the ambulatory (b061 and the satellite picture)
export const SEWING = () => [
  W(-12, 26.2, -8.7, 48.7), W(-16.8, 27, -14.2, 47.4), W(-16.8, 47.2, -8.7, 48.7), W(-22.7, 26.2, -17.5, 31.3), W(-28.7, 24.2, -27.2, 28.7), W(-29.8, 30.5, -23.5, 32),
  W(-25, 32, -23.9, 38.3), W(-24.6, 39.8, -16.8, 41.6),
];

// ---- how high each part stands: complete, level; today, what the photos show
const n2 = (x, z, k) => fbm(x * 0.33 + k * 7.1, z * 0.33 - k * 3.3, 3) - 0.5, ss = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const lerpAt = (pts, u) => { if (u <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (u <= pts[i][0]) { const [a, p] = pts[i - 1], [b, q] = pts[i]; return p + (q - p) * (u - a) / (b - a); } return pts[pts.length - 1][1]; };
const rag = (x, z, k, amp) => n2(x, z, k) * amp * 2 + (fbm(x * 1.9 + k, z * 1.9, 2) - 0.5) * 0.8;
// the NE arm's end wall (f110, f029: 7 m over the door, a lump of old masonry ~0.8 m high left on top (f003, b017), stepping down to the E corner; the rubble N of it 6 m)
const NEND = [[-4.6, 5.3], [-3.2, 6.1], [-1.4, 6.4], [-0.7, 6.6], [-0.35, 7.15], [1.5, 7.2], [1.95, 6.3], [2.3, 5.9], [3, 5.2], [4.6, 4.0]];
// the SE arm's end wall: peaked over the two whole niches NE of the door, one whole and one broken SW of it (f230, f219)
const SEND = [[-4.8, 3.6], [-3.9, 3.2], [-3.1, 3.7], [-2.2, 4.4], [-1.1, 4.2], [0.9, 4.3], [2.1, 4.9], [3.4, 5.2], [4.8, 4.5]];
function hallToday(x, z) {
  // the distance back from the cross's faces: the facing walls stand low, the core behind them higher (b014, b052)
  const X = Math.abs(x), Z = Math.abs(z);
  const dFace = Math.max(0, Math.min(Math.max(X - SQ.x, Z - SQ.z), Math.max(X - ARM.x, Z - ARM.w), Math.max(X - ARM.wz, Z - ARM.z)));
  let h;
  if (x > ARM.x - 0.05 && Math.abs(z) < ARM.w + 0.6) h = lerpAt(NEND, z);
  else if (x > 0 && z < 0) {   // N quadrant: whole niches on its NW flank and up the NW arm, only sills on the NE one, the highest rubble behind (b014, b043, f238)
    const f = 2.45 + 1.75 * ss(-SQ.z + 1.6, -SQ.z - 0.2, z) * ss(SQ.x + 1.5, SQ.x - 0.6, x);
    h = f + ss(0.6, 2.3, dFace) * (6.3 - f) * ss(2, 9, x) * (0.8 + 0.4 * fbm(x * 0.2, z * 0.2, 2)) + (z < -ARM.z && x > 6 ? 0.8 : 0) + ss(15.5, 18.4, x) * ss(-6.5, -4.6, z) * 1.6;   // (f110: loose rubble right up to the door wall's own height)
    h = Math.max(h, 5.9 * ss(14.4, 17.4, x) * ss(-9.6, -7.4, z));   // (no gap at the corner between them)
  } else if (x > 0) h = Math.max(3.9 * ss(16.8, 18.3, x) * ss(8.6, 6.4, z), 2.4 + 1.65 * ss(SQ.z - 0.8, SQ.z + 0.2, z) * ss(10.8, 5.6, x) + ss(0.4, 3, dFace) * 0.9 + ss(12.5, 18.4, x) * ss(10, 4.6, z) * ss(0.6, 2.0, dFace) * 1.9);   // E quadrant: low, rising to the SE arm (b022, f232)
  else if (z < 0) h = 3.0 + ss(0.4, 3, dFace) * 1.0;                                           // W quadrant
  else h = 2.9 + 1.0 * ss(-8.6, -5.2, x) + ss(0.4, 3, dFace) * 0.6;                                                      // S quadrant
  if (z > ARM.z && Math.abs(x) < ARM.wz + 0.5) h = lerpAt(SEND, x);       // the SE end (f219, f230, f237)
  if (z < -ARM.z && Math.abs(x) < ARM.wz + 0.5) h = 4.35 - Math.abs(x) * 0.08;
  if (x < -ARM.x && Math.abs(z) < ARM.w + 0.5) h = 3.3;
  // the low outer corner piers at the S and E (b061 leaves them out: hardly standing)
  if (z > 17 && Math.abs(x) > 16.9) h = 1.1;
  return Math.max(0.35, h + rag(x, z, 1, dFace > 0.6 ? 0.75 : 0.42));
}
const T = {
  hall: hallToday,
  ring: (x, z) => Math.max(0.3, (x < -21 ? 1.45 + ss(-20, -12, z) * 0.5 + ss(-6, 2, z) * 1.35 + ss(12, 20, z) * 0.2 - ss(20, 24, z) * 0.8 : z > 20 ? 1.9 : x > 21 ? 2.7 + 3.9 * ss(-5, -2.5, z) * ss(9, 6, z) : z < -29 ? 0.7 : 2.3) + rag(x, z, 2, 0.55)),   // f183, b008
  nrooms: (x, z) => Math.max(0.5, (x > 28.8 && z > -21 ? 3.6 : z < -20.6 ? 1.15 + 1.5 * ss(0.56, 0.72, fbm(x * 0.35 + 2, z * 0.35, 2)) : 3.4) + rag(x, z, 3, 0.95)),       // b105, b008
  iwan: (x, z) => Math.max(0.4, (x < 33 && z > -7 ? 4.75 - 1.1 * ss(4.8, 7.4, z) : z < -10.4 ? (x < 34 ? 3.6 : 2.9 - 0.4 * Math.floor(Math.max(0, x - 40) / 4.5) * ss(-13.9, -12.9, z) - 0.9 * ss(-12.9, -14.6, z) - 1.6 * ss(54, 57, x)) : x > 46 ? (z < 1 ? 3.3 : 2.6) : 3.3 - 0.32 * Math.floor((x - 33) / 3)) + rag(x, z, 4, 0.6)),   // b105
  court: (x, z) => Math.max(0.4, (z > 17 && z < 21 ? 3.3 : z < -31 ? 2.2 : x < -44 ? 1.9 : 2.1) + rag(x, z, 5, 0.5)),            // f190, f183
  piers: (x, z) => Math.max(0.5, (z > 13 ? 3.3 : 1.05) + rag(x, z, 6, z > 13 ? 0.3 : 0.12)),                                           // f190: the tall plastered piers under the shed
  wrooms: westToday,
  sewing: (x, z) => Math.max(0.3, 2.3 - ss(34, 46, z) * 0.9 + rag(x, z, 8, 0.8)),
};
const C = { hall: TOP.hall, ring: TOP.ring, nrooms: TOP.rooms, iwan: TOP.rooms, iwan270: hall270Top, court: TOP.court, piers: TOP.court, wrooms: westWhole, sewing: 5.2 };
export const topOf = (part, era) => (era !== 'complete' ? T[part] : typeof C[part] === 'function' ? C[part] : () => C[part]);

// ---- the floors: [x0, z0, x1, z1, kind]
export const FLOORS = [
  [-SQ.x, -SQ.z, SQ.x, SQ.z, 'plaster'], [SQ.x, -ARM.w, MASS.x, ARM.w, 'plaster'], [-MASS.x, -ARM.w, -SQ.x, ARM.w, 'plaster'], [-ARM.wz, SQ.z, ARM.wz, MASS.z, 'plaster'], [-ARM.wz, -MASS.z, ARM.wz, -SQ.z, 'plaster'],
  [-22.9, -27, -MASS.x + 3.3, 24, 'earth'], [17.4, -23.6, 22.9, 24, 'earth'], [-17.6, -25.7, 17.4, -18.3, 'earth'], [-17.6, 18.5, 17.4, 26.2, 'earth'],
  [-46.1, -29.7, -24.9, 17.9, 'court'], [-46.1, -31.8, -22.9, -29.6, 'earth'], [-46.6, 17.9, -22.9, 25, 'earth'], [...WEST_FLOOR, 'earth'], [25.7, -11, 49.4, 8.3, 'grass'], [18.95, -29.4, 30.9, -20, 'earth'], [18.95, -20, 33, -11, 'earth'], [-16.8, 26.2, -12, 47.2, 'earth'],
];
