// Where everything of the old hall stands: its columns by kind, the bays with their vaults, arches and tie beams, the lamps, fans and furniture. The columns
// are the measured plan's (p2-pln01, ../plan.js); lamps and fans follow the bays in the density the photos show (p2-raw06, p2-raw07), not one by one.
import { COLUMNS, HALL, PX, MOVE, GATES, EAST } from '../plan.js';
import { BAYS } from '../roof.js';
export const meta = {
  id: 'prophets-mosque/old-layout', name: { fa: 'چیدمان تالار کهن', en: 'Layout of the old hall' }, kind: 'terrain', place: 'prophets-mosque', made: 'code', size: { w: 85, d: 50.6, h: 0 },
  sources: ['places/prophets-mosque/NOTES.md#interiors', 'places/prophets-mosque/NOTES.md#old-hall-inside'], budget: { tris: 400 },
};
export const at0 = (x, z) => [x + MOVE[0], z + MOVE[1]];
export const RAWDAH_MIHRAB = at0(14.5, -33.3), SULEYMANI = at0(-3.6, -34.2), MINBAR = at0(6.6, -35.9), QIBLA_MIHRAB = 14.3 + MOVE[0];
export const CH = { x0: 27.4 + MOVE[0], x1: 42.0 + MOVE[0], z0: -33.0 + MOVE[1], z1: -47.5 + MOVE[1], z2: -54.9 + MOVE[1] };
export const PLATFORMS = [at0(7.5, -44.2), at0(7.5, -69.6)];
export const SPR = 5.7, ZQ = HALL.z0 - 0.34, XW = HALL.x0, WCOL = HALL.x0 + 0.62;   // springing; the qibla wall's tiled face (the front's inner stone ends 0.2 m behind it), the west wall, the half columns on it
const { x1: XE, z1: ZN } = HALL;

// kinds: 'inlay' the panelled ones of the Rawdah, 'eye' those of the mihrab's line and before the chamber, 'reed' the plain ones, 'court' the red ones of the front, 'none' only the pier over a mihrab
const kind = (q) => (q.r === 9 ? 'court' : q.r >= 0 && q.r <= 2 && q.c >= 0 && q.c <= 3 ? 'inlay' : q.r === -1 && q.p[0] > -12 ? 'eye' : q.r === -2 && q.p[0] > 2 ? 'eye' : 'reed');
// north of the chamber the plan has three columns only (x 23.7 twice, 30.4); the others are inferred from the domes and vaults seen on the roof there (../roof.js: middles at x 28.1, 31.7, 37.1, 41)
const NX = [23.7, 27.05, 30.4, 34.6, 38.9], rowZ = (r) => COLUMNS.find((q) => q.r === r).p[1], NE = [6, 7, 8, 9].flatMap((r) => NX.map((x, i) => ({ p: [x, rowZ(r)], r, c: 20 + i }))).filter((q) => !COLUMNS.some((e) => Math.hypot(e.p[0] - q.p[0], e.p[1] - q.p[1]) < 1));
export const POSTS = [...COLUMNS, { p: PX(1054, 197), r: -2, c: 12 }, ...NE].map((q) => ({ x: q.p[0], z: q.p[1], r: q.r, c: q.c, kind: kind(q) }));
const PIERS = [RAWDAH_MIHRAB, SULEYMANI].map(([x], i) => ({ x, z: PX(0, 254)[1], r: -1, c: i ? 6 : 2, kind: 'none' }));
export const TOPS = [...POSTS, ...PIERS];
const row = (r) => TOPS.filter((q) => q.r === r).sort((a, b) => b.x - a.x), ROWS = Array.from({ length: 12 }, (_, i) => row(i - 2)), Z = ROWS.map((L) => L[0].z);
const gated = (z, side) => GATES.some((g) => g.side === side && Math.abs(g.z - z) < g.w / 2 + 0.55), W0 = ROWS.map((L, i) => ({ x: WCOL, z: Z[i], r: i - 2 }));
export const WEST = W0.filter((q) => !gated(q.z, 'w'));   // half columns along the west wall, on the rows (the plan has a line of columns there)

// arches [x, z, turn, span, thick]: along x (turn 0) and along z (turn 90 degrees); beams run under them, the strip lights hang under those along x
export const ARCHES = [], REDS = [], WALLARCH = [];
const link = (a, b, L, m = 8) => { const w = Math.hypot(b.x - a.x, b.z - a.z); if (w > 2.6 && w < m) L.push({ x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, a: Math.atan2(-(b.z - a.z), b.x - a.x), w, ew: Math.abs(b.x - a.x) > Math.abs(b.z - a.z) }); };
ROWS.forEach((L, i) => {
  for (let j = 0; j < L.length - 1; j++) link(L[j + 1], L[j], i === 11 ? REDS : ARCHES);
  link({ x: WCOL, z: Z[i] }, L[L.length - 1], i === 11 ? REDS : ARCHES);
  if (i < 11) { for (const q of L) { const n = ROWS[i + 1].filter((e) => Math.abs(e.x - q.x) < 1.4)[0]; if (n) link(n, q, ARCHES); } link({ x: XW + 0.12, z: Z[i + 1] }, { x: XW + 0.12, z: Z[i] }, WALLARCH); }
});
for (const q of ROWS[0]) link(q, { x: q.x, z: ZQ }, ARCHES);   // from the first row to the qibla wall
{ const L = [...ROWS[0].map((q) => q.x), WCOL].filter((x) => x < 39); for (let j = 0; j < L.length - 1; j++) if (L[j] - L[j + 1] < 8) link({ x: L[j + 1], z: ZQ - 0.1 }, { x: L[j], z: ZQ - 0.1 }, WALLARCH); }
for (const q of ROWS[0].filter((e) => e.x > 20)) link({ x: q.x, z: CH.z0 + 0.45 }, q, ARCHES);
const ez = [Z[0], CH.z0, -41.6, CH.z1, CH.z2]; ez.forEach((z, i) => { link({ x: CH.x1 + 0.3, z }, { x: EAST(z) - 2.1, z }, ARCHES); if (i) { link({ x: EAST(z) - 2.2, z }, { x: EAST(ez[i - 1]) - 2.2, z: ez[i - 1] }, WALLARCH); link({ x: CH.x1 + 0.45, z }, { x: CH.x1 + 0.45, z: ez[i - 1] }, WALLARCH); } });
// north of the chamber, and between the Rawdah's last columns and the chamber's west face
const nz = [5, 6, 7, 8, 9].map(rowZ), nx = [19.7, ...NX]; nz.forEach((z, i) => { if (i === 4) { link({ x: NX[4], z }, { x: EAST(z) - 2.1, z }, REDS); return; } if (i) link({ x: NX[4], z }, { x: EAST(z) - 2.1, z }, ARCHES); else for (let j = 1; j < 5; j++) link({ x: nx[j], z: z - 0.15 }, { x: nx[j + 1], z: z - 0.15 }, WALLARCH); if (i === 1) for (const x of NX) link({ x, z }, { x, z: nz[0] }, ARCHES); link({ x: EAST(nz[i + 1]) - 2.2, z: nz[i + 1] }, { x: EAST(z) - 2.2, z }, WALLARCH); });
for (let r = -1; r <= 5; r++) { const z = rowZ(r); if (r > -1) link({ x: 19.7, z }, { x: CH.x0 - 0.25, z }, ARCHES); if (r < 5) link({ x: CH.x0 - 0.45, z: rowZ(r + 1) }, { x: CH.x0 - 0.45, z }, WALLARCH); }
const E0 = [...ez, ...nz.slice(1, 4)].map((z) => [EAST(z) - 2.2, z]);
export const EASTPIERS = E0.filter(([, z]) => !gated(z, 'e'));
// where a gate opens below, the arches spring from a gilded capital on the wall instead of a half column
export const CONSOLES = [...W0.filter((q) => gated(q.z, 'w')).map((q) => [q.x - 0.2, q.z]), ...E0.filter(([, z]) => gated(z, 'e'))];

// vaults [x, z, width, depth, rise]; the great one behind the mihrab, under the White Dome, is as flat as the roof over it allows (it rises into the dome in truth)
const V = BAYS.map((b) => [b.x, b.z, b.w, b.d]);
const span = (x0, x1, z0, z1) => V.push([(x0 + x1) / 2, (z0 + z1) / 2, Math.abs(x1 - x0), Math.abs(z1 - z0)]);
ROWS.forEach((L, i) => { if (i < 11) { const x = (L[L.length - 1].x + ROWS[i + 1][ROWS[i + 1].length - 1].x) / 2; if (!BAYS.some((b) => Math.abs(b.x - (x + WCOL) / 2) < 1.5 && Math.abs(b.z - (Z[i] + Z[i + 1]) / 2) < 1)) span(WCOL, x, Z[i], Z[i + 1]); } });
{ const L = [...ROWS[0].map((q) => q.x), WCOL]; for (let j = 0; j < L.length - 1; j++) if (L[j] - L[j + 1] < 8) { span(L[j + 1], L[j], ZQ, Z[0]); if (L[j + 1] > 19) span(L[j + 1], L[j], Z[0], CH.z0 + 0.3); } }
nz.forEach((z, i) => { if (!i) return; for (let j = 0; j < 5; j++) span(nx[j], nx[j + 1], nz[i - 1], z); span(NX[4], EAST(z) - 1.9, nz[i - 1], z); }); for (let r = -1; r < 5; r++) span(19.7, CH.x0 - 0.1, rowZ(r), rowZ(r + 1));
ez.forEach((z, i) => { if (i) span(CH.x1 + 0.2, EAST(z) - 2.1, ez[i - 1], z); });
const w0 = ROWS[0].find((q) => Math.abs(q.x - 15.2) < 0.7).x, w1 = ROWS[0].find((q) => Math.abs(q.x - 6.1) < 0.7).x;
export const GREAT = { x0: w1, x1: w0, z0: ZQ, z1: Z[1], x: (w0 + w1) / 2, z: (ZQ + Z[1]) / 2, sub: Z[0] };
export const VAULTS = V.map(([x, z, w, d]) => ({ x, z, w, d, h: Math.min(w, d, 5) * 0.98 })).filter((v) => !(Math.abs(v.x - GREAT.x) < 3.5 && v.z > Z[1]));

// what hangs: chandeliers over every other bay, single lanterns in the others; fans and cooling boxes on the beams along z
const inside = VAULTS.filter((v) => v.w > 3.2);
export const CHANDELIERS = [...inside.filter((v, i) => (Math.round((v.x + 80) / 4.45) + Math.round((v.z + 90) / 4.2)) % 2 === 0).map((v) => [v.x, v.z]), [GREAT.x, GREAT.z + 1.2]];
export const LANTERNS = inside.filter((v) => (Math.round((v.x + 80) / 4.45) + Math.round((v.z + 90) / 4.2)) % 2).flatMap((v, i) => [[v.x - 0.75, v.z + 0.5, i % 3 * 0.12], [v.x + 0.75, v.z - 0.5, (i + 1) % 3 * 0.12]]);
const NS = ARCHES.filter((a) => !a.ew);
export const FANS = NS.filter((_, i) => i % 5 === 1).map((a) => [a.x, a.z]), COOLERS = NS.filter((_, i) => i % 6 === 3).map((a) => [a.x, a.z]);
// shelves of books at the feet of some columns (p2-ott02), water butts beside them
export const BOOKSTANDS = POSTS.filter((q) => q.kind === 'reed' && q.r > 2 && q.r < 9 && (q.r * 3 + q.c * 5) % 7 === 0).map((q) => [q.x, q.z + 0.95]);
// the line of the mihrab in the Rawdah: gates beside it, brass rails in the other bays [x, z, width between the columns' casings] (p2-raw03, p2-raw05, p2-raw07)
const LINE = TOPS.filter((q) => q.r === -1 && q.x > 0 && q.x < 24).sort((a, b) => a.x - b.x), gap = (a, b) => { const e = (q) => (q.kind === 'none' ? 1.72 : 0.72), x0 = a.x + e(a), x1 = b.x - e(b); return [(x0 + x1) / 2, (a.z + b.z) / 2, x1 - x0]; };
const LG = LINE.slice(1).map((b, i) => [gap(LINE[i], b), LINE[i].kind === 'none' || b.kind === 'none']); export const RGATES = LG.filter((q) => q[1]).map((q) => q[0]), RAILS = LG.filter((q) => !q[1]).map((q) => q[0]);
export const NORTH_ROOM = { x0: 20.4, x1: XE, z0: CH.z2 - 0.3, z1: ZN };
export const EGATES = GATES.filter((g) => g.side === 'e');
export { HALL, EAST };

// alone: the plan as posts and rings
import { Group, Mesh, CylinderGeometry, MeshStandardMaterial } from 'three';
export function build() { const g = new Group(), m = new MeshStandardMaterial({ color: 0xc9a78f }), c = new CylinderGeometry(0.4, 0.4, 5.5, 10); for (const q of POSTS) { const o = new Mesh(c, m); o.position.set(q.x, 2.75, q.z + 50); g.add(o); } return g; }
