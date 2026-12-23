// Small things of the front court and the square, each where a picture shows it: two glazed offering boxes beside the east minaret, steel ladder
// rails, boards on stands, a wheelchair by the porch (bl18, mhr-39), the pale stone face of the court wall (mhr-37, v-f808m1q-184), the manhole
// covers; on the square the six-sided kiosk, the great bed in its stepped stone edge, the round step, white parasols (satellite; v-jKi5c-285).
import { BoxGeometry, ConeGeometry, CylinderGeometry, Group, TorusGeometry } from 'three';
import { shared } from './context.js';
import { Bag, box } from './kit.js';
import { field, wall } from './yard-kit.js';
import { COOLERS, cooler } from './water-coolers.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/court-things', name: { fa: 'اسباب صحن و میدان: صندوق نذر، تابلوها، کیوسک، باغچه', en: 'Things of the court and square: offering boxes, boards, kiosk, bed' },
  kind: 'prop', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 50, d: 70, h: 4 },
  sources: ['reference photos bl18, mhr-37, mhr-39, v-f808m1q-184, v-jKi5c-285 (SOURCES.md)', 'src/scenes/alaeddin-hossein-shrine/precinct-plan.js'],
  budget: { tris: 12000 },
};
export const GREAT_BED = [[6.6, 59.6], [6.8, 57.8], [9.4, 57.6], [9.6, 56.8], [16.8, 56.6], [17, 57.3], [20.2, 57.4], [20.4, 58.4], [23.4, 58.6], [23.2, 62.2], [22, 62.4], [21.6, 67.4], [19, 67.6], [13, 65.6], [8.4, 62.2]];
export function build(ctx) {
  const { M } = shared(ctx), B = new Bag('court-things'), F = new Bag('things-floor'), G = new Group(); G.name = 'court-things';
  // offering boxes: silver frame, glass on all sides, notes on the bottom, a slot in the lid
  for (const [x, z, a] of [[12.1, 13.35, 0.12], [7.75, 13.3, -0.05]]) { const P = (m, g) => B.add(m, g.rotateY(a).translate(x, 0, z)), w = 0.3, h = 1.66; for (const s of [-1, 1]) for (const t of [-1, 1]) P(M.iron, box(s * w - 0.022, s * w + 0.022, 0, h, t * w - 0.022, t * w + 0.022)); for (const y of [0.04, 0.34, h - 0.02]) for (const s of [-1, 1]) { P(M.iron, box(-w, w, y - 0.03, y + 0.03, s * w - 0.024, s * w + 0.024)); P(M.iron, box(s * w - 0.024, s * w + 0.024, y - 0.03, y + 0.03, -w, w)); } P(M.steel, box(-w, w, 0.06, 0.34, -w + 0.01, w - 0.01)); P(M.steel, box(-w - 0.03, w + 0.03, h, h + 0.05, -w - 0.03, w + 0.03)); P(M.dark, box(-0.1, 0.1, h + 0.05, h + 0.055, -0.012, 0.012));
    for (const s of [-1, 1]) { P(M.plastic, box(-w, w, 0.36, h - 0.04, s * w - 0.004, s * w + 0.004)); P(M.plastic, box(s * w - 0.004, s * w + 0.004, 0.36, h - 0.04, -w, w)); } for (let i = 0; i < 34; i++) { const u = Math.sin(i * 12.9) * 0.22, v = Math.cos(i * 7.7) * 0.22; P([M.green2, M.sign2, M.rose, M.poolFloor][i % 4], new BoxGeometry(0.14, 0.004, 0.066).rotateZ(Math.sin(i) * 0.3).rotateY(i * 1.7).translate(u, 0.37 + i * 0.006, v)); } }
  for (const [x, z, r] of COOLERS) for (const [m, L] of cooler(M).m) for (const g of L) B.add(m, g.rotateY(r).translate(x, 0, z));
  // three ladder rails that keep motorcycles out
  for (const [x, z] of [[17.6, 15.6], [20.2, 16.6], [22.8, 17.6]]) { for (const s of [-0.34, 0.34]) B.add(M.iron, new CylinderGeometry(0.024, 0.024, 1.02, 8).translate(x + s, 0.51, z)); for (const y of [0.32, 0.66, 1.02]) B.add(M.iron, new CylinderGeometry(0.02, 0.02, 0.68, 8).rotateZ(Math.PI / 2).translate(x, y, z)); }
  // boards: a tall white one leaning at the halls' corner, two on stands before the front, their words not legible: plain bands
  { const t = -0.1, g = (m, q) => B.add(m, q.rotateX(t).translate(24.2, 0.06, -7.55)); g(M.iron, box(-0.52, 0.52, 0, 2.06, -0.03, 0)); g(M.sign2, box(-0.48, 0.48, 0.04, 2.02, 0, 0.012)); g(M.green2, box(-0.4, 0.4, 1.76, 1.94, 0.012, 0.016)); for (let i = 0; i < 9; i++) g(i % 3 ? M.bikeBlue : M.bikeRed, box(-0.38 + (i % 2) * 0.05, 0.38 - (i % 3) * 0.06, 1.62 - i * 0.15, 1.655 - i * 0.15, 0.012, 0.014)); }
  for (const [x, z, a] of [[-6.75, 14.35, 0.1], [6.75, 14.4, -0.12]]) { const P = (m, g) => B.add(m, g.rotateY(a).translate(x, 0, z)); P(M.side2, box(-0.42, 0.42, 0.14, 1.94, -0.012, 0.012)); for (const s of [-0.44, 0.44]) P(M.iron, box(s - 0.015, s + 0.015, 0, 1.98, -0.018, 0.018)); for (const y of [0.13, 1.95]) P(M.iron, box(-0.45, 0.45, y - 0.015, y + 0.015, -0.018, 0.018)); for (const s of [-0.4, 0.4]) P(M.iron, box(s - 0.02, s + 0.02, 0, 0.03, -0.28, 0.28)); }
  // a wheelchair for visitors by the porch
  { const P = (m, g) => B.add(m, g.rotateY(-0.7).translate(-11.6, 0, 14.2)); for (const s of [-0.29, 0.29]) { P(M.tyre, new TorusGeometry(0.29, 0.016, 6, 28).rotateY(Math.PI / 2).translate(s, 0.3, 0)); P(M.iron, new TorusGeometry(0.24, 0.008, 5, 24).rotateY(Math.PI / 2).translate(s * 1.12, 0.3, 0)); for (let i = 0; i < 8; i++) P(M.iron, box(-0.003, 0.003, 0, 0.28, -0.003, 0.003).rotateX(i * 0.785).translate(s, 0.3, 0)); P(M.tyre, new TorusGeometry(0.085, 0.016, 5, 14).rotateY(Math.PI / 2).translate(s * 0.86, 0.1, 0.44)); P(M.iron, box(s * 0.86 - 0.012, s * 0.86 + 0.012, 0.46, 0.92, -0.2, -0.17)); P(M.iron, box(s * 0.86 - 0.012, s * 0.86 + 0.012, 0.68, 0.71, -0.2, 0.28)); P(M.iron, box(s * 0.86 - 0.012, s * 0.86 + 0.012, 0.18, 0.68, 0.26, 0.29)); P(M.tyre, new CylinderGeometry(0.018, 0.018, 0.13, 6).rotateX(Math.PI / 2).translate(s * 0.86, 0.91, -0.25)); P(M.dark, box(s * 0.5 - 0.08, s * 0.5 + 0.08, 0.1, 0.12, 0.42, 0.58)); } P(M.curtainBlue, box(-0.24, 0.24, 0.45, 0.49, -0.18, 0.26)); P(M.curtainBlue, box(-0.24, 0.24, 0.5, 0.88, -0.2, -0.17)); }
  // the court's side of the wall by the mosque: coursed pale stone to 1.2 m under the pierced panels
  { B.add(M.gateStone, box(2.6, 10.5, 0, 1.16, 34.3, 34.4)); B.add(M.render, box(2.6, 10.5, 1.16, 1.24, 34.24, 34.42)); }
  for (const [x, z] of [[-6, 19.5], [8.4, 26], [-19, 21]]) { F.add(M.iron, box(x - 0.42, x + 0.42, 0.001, 0.008, z - 0.42, z + 0.42)); for (let i = 0; i < 6; i++) F.add(M.dark, box(x - 0.34, x + 0.34, 0.008, 0.011, z - 0.34 + i * 0.13, z - 0.3 + i * 0.13)); }
  // the square's six-sided kiosk with its white tent roof, open to the south, a counter all round
  { const x = 18.4, z = 50.4, r = 2.15, h = 2.5, P = (i) => [x + Math.cos(i * Math.PI / 3 + 0.5) * r, z + Math.sin(i * Math.PI / 3 + 0.5) * r]; for (let i = 0; i < 6; i++) { const a = P(i), b = P(i + 1); B.add(M.iron, new CylinderGeometry(0.05, 0.05, h, 8).translate(a[0], h / 2, a[1])); if (i !== 1) { wall(B, M.cabin, [a, b], 0, 1.0, 0.06, M.oak); if (i > 2) wall(B, M.sail, [a, b], 1.05, h, 0.03); } } B.add(M.sail, new ConeGeometry(r + 0.35, 1.0, 6, 1, true).rotateY(-0.5 + Math.PI / 6 + Math.PI / 3).translate(x, h + 0.5, z)); B.add(M.iron, new CylinderGeometry(0.03, 0.03, 0.4, 6).translate(x, h + 1.1, z)); F.add(M.render, new CylinderGeometry(r + 0.2, r + 0.3, 0.08, 6).rotateY(-0.5 + Math.PI / 6).translate(x, 0.02, z)); }
  // the great bed east of the axis: a stone edge that goes round in steps, dry soil under its trees
  wall(B, M.render, [...GREAT_BED, GREAT_BED[0]], 0, 0.42, 0.34, M.strip); F.add(M.sand, field(GREAT_BED, 0.3));
  // the round step round the west lamp mast, two white parasols beside the portals
  for (const [r, y] of [[2.2, 0.16], [1.75, 0.32]]) F.add(M.render, new CylinderGeometry(r, r + 0.03, 0.16, 36).translate(-26.4, y - 0.08, 57.2)); B.add(M.gateStone, new CylinderGeometry(0.5, 0.6, 0.7, 20).translate(-26.4, 0.65, 57.2));
  for (const x of [-12.5, -8.6]) { B.add(M.railWhite, new CylinderGeometry(0.03, 0.03, 2.5, 8).translate(x, 1.25, 77)); B.add(M.sail, new ConeGeometry(1.45, 0.5, 12, 1, true).translate(x, 2.5, 77)); B.add(M.gateStone, new CylinderGeometry(0.3, 0.34, 0.16, 16).translate(x, 0.08, 77)); }
  // the long awning beside the portals (satellite) is left out: it stood right under the eye of the set view (VIEW, plan.js) and hid the square
  const fl = F.group(false), so = B.group(); fl.name = 'things-floor'; so.name = 'things'; G.add(fl, so); G.userData.floors = [fl]; G.userData.walls = [so]; return G;
}
