// The streets round the precinct: Sheikh Ruzbehan street along the east court, curving with it; Astaneh street with its small roundabout before the
// square; Hosseini street on the west; asphalt, kerbs, pavements under fallen leaves, zebra crossings, lamps, the bus shelter, flag poles and
// the lattice mast (kerbs by the satellite picture and OpenStreetMap; v-209IE-87..114 from the ground, v-vwb408k-105.2 from the air).
import { BoxGeometry, CylinderGeometry, Group } from 'three';
import { shared } from './context.js';
import { Bag, box } from './kit.js';
import { along, field, ribbon, shift, streetLamp, bin, wall } from './yard-kit.js';
import { KERB_E, KERB_W, WALL, YARD } from './precinct-plan.js';
import { build as roadSigns } from './street-signs.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/streets', name: { fa: 'خیابان‌های شیخ روزبهان، آستانه و حسینی', en: 'Sheikh Ruzbehan, Astaneh and Hosseini streets' },
  kind: 'terrain', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 190, d: 270, h: 24 },
  sources: ['src/scenes/alaeddin-hossein-shrine/precinct-plan.js', 'OpenStreetMap (ODbL): ways 135418810, 241708555, 67600159, 1095804284', 'places/alaeddin-hossein-shrine/NOTES.md#the-streets'],
  budget: { tris: 60000 },
};
export const HOSSEINI = [[-20, 131], [-25.6, 104], [-29.2, 82], [-35.5, 68], [-43.2, 55.8], [-50.9, 45.5], [-67.2, 32.2], [-87.1, 22.3], [-127.4, 18.5]];
export const ASTANEH = [[-60, 128.6], [-22, 124], [0, 110.4], [25.1, 109.6], [55.7, 112.3], [72.6, 114.7], [105, 121.1], [152, 130.5]];
export const ROUND = [-18.9, 116, 7.6];
const Y = -0.06;
export function build(ctx) {
  const { M } = shared(ctx), F = new Bag('street-floor'), B = new Bag('streets'), G = new Group(); G.name = 'streets';
  const kerb = (L, side) => { for (let i = 0; i < L.length - 1; i++) { const [a, b] = [L[i], L[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = -Math.atan2(b[1] - a[1], b[0] - a[0]); F.add(M.kerbW, box(0, l + 0.05, -0.1, 0.07, side > 0 ? 0 : -0.16, side > 0 ? 0.16 : 0).rotateY(t).translate(a[0], 0, a[1])); } };
  // Sheikh Ruzbehan street: road, kerbs, the broad leaf-strewn pavement on the west side, a narrow one on the east, the broken middle line
  F.add(M.asph, ribbon(KERB_W, KERB_E, Y)); kerb(KERB_W, -1); kerb(KERB_E, 1);
  { const line = [[50.8, 100], [50.9, 70], [51.6, 46], [54.4, 36], ...WALL.map(([x, z]) => [x + 0.1, z]).slice(0, 7), [76, -48], [75.8, -72], [75, -95], [74.6, -135]], W2 = [[53.6, 100], [55.6, 70], [57.6, 46], [60.2, 36], [66.4, 19], [69, 10], [71, 0], [72.6, -10], [75.4, -22], [78, -34], [78.9, -41], [79.5, -48], [80, -72], [79.2, -95], [79, -135]]; F.add(M.leaves, ribbon(line, W2, 0.05)); F.add(M.pavers, ribbon(shift(KERB_E, 1.9), KERB_E, 0.05)); }
  const mid = KERB_W.map(([x, z], i) => [(x + KERB_E[i][0]) / 2, (z + KERB_E[i][1]) / 2]), dash = (L, s, w, len) => along(L, s, (x, z, a) => F.add(M.lineWhite, box(-w / 2, w / 2, Y, Y + 0.006, -len / 2, len / 2).rotateY(a).translate(x, 0, z)), 3); dash(mid, 6, 0.12, 2.4);
  // Astaneh and Hosseini streets with the roundabout, its kerb painted yellow and white (v-209IE-90)
  F.add(M.asph, ribbon(shift(ASTANEH, 7.6), shift(ASTANEH, -8.4), Y - 0.004)); F.add(M.asph, ribbon(shift(HOSSEINI, 4.4), shift(HOSSEINI, -4.6), Y - 0.002)); F.add(M.asph, field([[-33, 101], [-22, 99], [-8, 101.6], [62, 102.4], [62, 121], [-8, 122], [-28, 130]], Y - 0.007));
  F.add(M.asph, field([[-26, 131.5], [-60, 135.5], [-60, 111], [-56, 111.5], [-46, 109], [-36, 106], [-30, 104]], Y - 0.009));   // the mouth of the side street west of the square, asphalt from wall to wall (v-209IE-112.5)
  { const [x, z, r] = ROUND, n = 28; for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * Math.PI * 2, w = Math.PI * 2 * r / n; F.add(i % 2 ? M.kerbY : M.kerbW, new BoxGeometry(w * 1.02, 0.34, 0.3).translate(0, 0.1, r).rotateY(a).translate(x, 0, z)); } F.add(M.sand, new CylinderGeometry(r - 0.1, r - 0.1, 0.24, 40).translate(x, 0.02, z)); B.add(M.gateStone, new CylinderGeometry(1.5, 1.7, 0.5, 24).translate(x, 0.35, z)); }
  dash([[-6, 110.4], [25.1, 109.9], [55.7, 112.6], [72.6, 115], [150, 130.4]], 7, 0.12, 2.6); dash(HOSSEINI.slice(1), 7, 0.1, 2);
  for (const [x, z, w, d, a] of [[-1.6, 111, 3.2, 14, 0], [-25.4, 95.4, 9, 3.2, 0.12]]) for (let k = 0; k < 7; k++) { const g = w > d ? box(-w / 2 + k * w / 7 + 0.15, -w / 2 + k * w / 7 + 0.75, Y, Y + 0.008, -d / 2, d / 2) : box(-w / 2, w / 2, Y, Y + 0.008, -d / 2 + k * d / 7 + 0.3, -d / 2 + k * d / 7 + 1.1); F.add(M.lineWhite, g.rotateY(a).translate(x, 0, z)); }
  // the pavement before the square is in court.js; east of it the ground under the trees, a bus shelter of glass and sheet (from above, x 36-45, z 96-102)
  F.add(M.pavers, field([[33.6, 82], [50.8, 82], [50.6, 101], [44, 103], [33.6, 98]], 0)); F.add(M.kerbW, box(33.6, 47, -0.1, 0.05, 101.7, 101.9)); B.add(M.sheetPale, box(35.4, 44.6, 2.6, 2.7, 96.2, 101.4)); for (const x of [35.8, 40, 44.2]) for (const z of [96.8, 100.8]) B.add(M.iron, box(x - 0.05, x + 0.05, 0, 2.6, z - 0.05, z + 0.05)); B.add(M.plastic, box(35.8, 44.2, 0.4, 2.3, 96.75, 96.78)); for (const x of [36.6, 41]) B.add(M.gateStone, box(x, x + 2.6, 0.4, 0.5, 97.1, 97.6));
  // seven white flag poles and two tall ones, the lattice mast of the aerials (v-209IE-91.5, -94.5; places D along the square's east part)
  for (let i = 0; i < 7; i++) B.add(M.railWhite, new CylinderGeometry(0.035, 0.06, 7.4, 8).translate(9.5 + i * 2.1, 3.7, 95.4 - i * 0.16)); for (const [x, z, h] of [[-4.8, 89, 22], [27.6, 96.6, 20]]) { B.add(M.railWhite, new CylinderGeometry(0.09, 0.2, h, 10).translate(x, h / 2, z)); B.add(M.gateStone, new CylinderGeometry(0.9, 1, 0.5, 20).translate(x, 0.25, z)); }
  { const x = 34.6, z = 78, h = 21, w = (y) => 0.55 - 0.3 * y / h, P = (k, y) => [x + (k % 2 ? 1 : -1) * w(y), y, z + (k < 2 ? -1 : 1) * w(y)], bar = (a, b, r) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), g = new CylinderGeometry(r, r, l, 4), yaw = Math.atan2(b[0] - a[0], b[2] - a[2]), p = Math.acos((b[1] - a[1]) / l); B.add(M.hoarding, g.rotateX(p).rotateY(yaw).translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2)); }; for (const k of [0, 1, 2, 3]) bar(P(k, 0), P(k, h), 0.035); for (let y = 0; y < h - 0.5; y += 1.4) for (const [a, b] of [[0, 1], [1, 3], [3, 2], [2, 0]]) { bar(P(a, y), P(b, y + 1.4), 0.018); bar(P(a, y + 1.4), P(b, y + 1.4), 0.018); } }
  // lamps: on the east side of Sheikh Ruzbehan street, two-armed on Astaneh street; bins, no-parking signs, red bollards, a lit yellow sign
  along(shift(KERB_E, 0.6), 26, (x, z, a) => streetLamp(B, M, x, z, a - Math.PI / 2 + Math.PI, 8.4), 12); for (const [x, z, a] of [[-31.6, 104, 0.9], [4, 101.8, 0], [28, 101.8, 0], [56, 121.6, Math.PI], [12, 120.6, Math.PI], [-36.8, 76, 0.6], [-49.6, 53, 0.8]]) streetLamp(B, M, x, z, a, 9);
  for (const [x, z] of [[-27.4, 88], [-31.2, 99], [51.2, 104]]) { B.add(M.railWhite, new CylinderGeometry(0.03, 0.03, 2.6, 6).translate(x, 1.3, z)); B.add(M.bikeRed, new CylinderGeometry(0.3, 0.3, 0.02, 20).rotateX(Math.PI / 2).translate(x, 2.45, z)); B.add(M.blue, new CylinderGeometry(0.22, 0.22, 0.026, 20).rotateX(Math.PI / 2).translate(x, 2.45, z)); B.add(M.bikeRed, new BoxGeometry(0.42, 0.05, 0.03).rotateZ(0.78).translate(x, 2.45, z)); }
  for (let i = 0; i < 12; i++) { const x = -21 + i * 1.7, z = 98.4 + Math.sin(i / 11 * Math.PI) * 2.6; B.add(M.bikeRed, new CylinderGeometry(0.05, 0.06, 0.8, 8).translate(x, 0.35, z)); B.add(M.railWhite, new CylinderGeometry(0.056, 0.057, 0.12, 8).translate(x, 0.56, z)); }
  for (const [x, z] of [[53, 62], [52.4, 88], [70.4, -8], [77.6, -58], [31, 93]]) bin(B, M, x, z, 1.4);
  // the yard beside the east building under its blue sheet, the walls between the court's building and the street
  { const P = YARD, L = [P[0], P[1], P[2], P[3], P[4]]; F.add(M.asph, field(L, -0.02)); wall(B, M.plasterWall, [P[1], P[2], P[3]], 0, 2.9, 0.25, M.render); B.add(M.sheetBlue, field([[53.8, 12.8], [59.9, 13.2], [58.3, 22], [57.5, 33.7], [53.4, 33.9]], 3.3)); for (const [x, z] of [[54.2, 13.4], [54.2, 23], [54, 33]]) B.add(M.iron, box(x - 0.05, x + 0.05, 0, 3.3, z - 0.05, z + 0.05)); }
  const fl = F.group(false), so = B.group((m) => m !== M.warmLamp && m !== M.plastic); fl.name = 'street-floor'; so.name = 'street-things'; G.add(fl, so, roadSigns(ctx)); G.userData.floors = [fl]; G.userData.walls = [so]; return G;
}
