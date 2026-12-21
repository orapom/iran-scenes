// Writes hall.sculta: the block-out of the west prayer hall (shabestan) of the Nasir al-Mulk Mosque: its walls with
// the seven window bays on the courtyard (east) side and the shallow niches on the west, and the vaulting: pointed
// arches on the two rows of six columns and a domical vault over each of the 7 x 3 bays. The layout maths is done
// here (sculta has no indexing, powers or nested loops) and written out as literal numbers.
//   node src/scenes/nasir-al-mulk/sculta/gen-hall.mjs
//   sculta eval --scene -o /tmp/nasir-hall.glb src/scenes/nasir-al-mulk/sculta/hall.sculta
//   node src/scenes/nasir-al-mulk/sculta/convert.mjs /tmp/nasir-hall.glb hall 2.5
// Frame: Z up, metres; x along the hall (north +), y across it (east +, the courtyard side), z up from the floor.
// (three.js after the glTF export: x, z up, -y; so east is -z.) Sizes: see ../PLAN.md (estimated from the photos).
import { writeFileSync } from 'node:fs';
import { HALL, WIN, bayX } from '../layout.js';

const { BAYS, PITCH, ROWS, WALL_Y, END_X, SPR, IMP, T_WALL } = HALL;
const f = (v) => (Math.abs(v) < 5e-5 ? 0 : +v.toFixed(4));
const P2 = (a) => '[' + a.map(([x, y]) => `(${f(x)}, ${f(y)})`).join(', ') + ']';

// a two-centred pointed arch from a to b (2D x), springing at z = s with rise h (h >= half the span), closed below
function arch(a, b, s, h, below = 0.6, n = 14) {
  const sp = b - a, R = (h * h + sp * sp / 4) / sp, pts = [[a, s - below], [a, s]];
  const top = Math.asin(h / R);                       // the angle at the apex seen from each centre
  for (let i = 1; i < n; i++) { const t = top * i / n; pts.push([a + R - R * Math.cos(t), s + R * Math.sin(t)]); }
  pts.push([(a + b) / 2, s + h]);
  for (let i = n - 1; i >= 1; i--) { const t = top * i / n; pts.push([b - R + R * Math.cos(t), s + R * Math.sin(t)]); }
  pts.push([b, s], [b, s - below]);
  return pts;
}
// a tunnel through the mass: a profile in (u, z) extruded along y (from y0 to y1) or along x (from x0 to x1)
const alongY = (prof, y0, y1) => `extrude2d(${P2(prof)}, ${f(-y1)}, ${f(-y0)}) | rot(90, 0, 0)`;
const alongX = (prof, x0, x1) => `extrude2d(${P2(prof.map(([u, z]) => [-u, z]).reverse())}, ${f(-x1)}, ${f(-x0)}) | rot(90, 0, 0) | rot(0, 0, -90)`;

// the aisles across the hall: west side aisle, the middle one, the east side aisle (column faces and wall faces)
const aisles = [[-WALL_Y, -ROWS - IMP / 2], [-ROWS + IMP / 2, ROWS - IMP / 2], [ROWS + IMP / 2, WALL_Y]];
const H = IMP / 2;

// ---- the arches: one tunnel per aisle along the hall (the undersides of the transverse arches) and one per bay
// across it (the longitudinal arches between the columns of a row); what is left over each column is its 0.66 m
// impost; the end bays spring from the end walls
const tunnels = [];
for (const [a, b] of aisles) tunnels.push(alongX(arch(a, b, SPR, (b - a) * 0.66), -END_X - 0.01, END_X + 0.01));
for (const xc of bayX) tunnels.push(alongY(arch(xc - PITCH / 2 + H, xc + PITCH / 2 - H, SPR, (PITCH - IMP) * 0.7), -WALL_Y - 0.01, WALL_Y + 0.01));
// ---- the vault over each bay: a sail dome (pendentive dome, r13, r16): an ellipsoid whose base circle passes through
// the bay's four corners just above the springing, cut to the bay (between the imposts' faces), so it rises straight
// from the arches as pendentives and closes in a shallow crown; between the bays the 0.66 m arch ribs are left.
// (Run 0 used two crossing pointed barrels here; their groins left thin fins where they met the arch tunnels.)
const domes = [];
for (const xc of bayX) aisles.forEach(([a, b], j) => {
  const crown = j === 1 ? 7.25 : 6.85, sx = PITCH - IMP, sy = b - a, yc = (a + b) / 2, z0 = SPR + 0.2;
  const r = Math.hypot(sx, sy) / 2 + 0.01, k = (crown - z0) / r;
  domes.push(`sphere(${f(r)}, segs=48, rings=24) | scale(1, 1, ${f(k)}) | move(${f(xc)}, ${f(yc)}, ${f(z0)}) | intersect(box(${f(sx)}, ${f(sy)}, 6, at=(${f(xc)}, ${f(yc)}, ${f(SPR + 3)})))`);
});

// ---- the walls: a ring round the hall, full height; on the east (courtyard) side each bay has a deep pointed recess
// and in it the window opening (the orosi: doors below, a fanlight in the pointed head; its glass is a separate mesh
// at y = WIN_Y); on the west a shallow pointed niche per bay; on each end wall a tall niche in the middle aisle
const cuts = [];
for (const xc of bayX) {
  cuts.push(alongY(arch(xc - WIN.recessW / 2, xc + WIN.recessW / 2, WIN.recessSpring, WIN.recessCrown - WIN.recessSpring, WIN.recessSpring + 0.1), WALL_Y - 0.05, WIN.y));
  cuts.push(alongY(arch(xc - WIN.w / 2, xc + WIN.w / 2, WIN.spring, WIN.crown - WIN.spring, WIN.spring + 0.1), WALL_Y, WALL_Y + T_WALL + 0.1));
  cuts.push(alongY(arch(xc - 1.05, xc + 1.05, 2.55, 1.25, 2.2).map(([u, z]) => [u, Math.max(z, 0.35)]), -WALL_Y - 0.22, -WALL_Y + 0.05));
}
for (const s of [-1, 1]) cuts.push(`${alongX(arch(-1.25, 1.25, 3.0, 1.75, 2.6).map(([u, z]) => [u, Math.max(z, 0.4)]), s > 0 ? END_X - 0.05 : -END_X - 0.25, s > 0 ? END_X + 0.25 : -END_X + 0.05)}`);

const src = `# GENERATED by gen-hall.mjs: edit that, not this. Block-out of the west prayer hall (shabestan) of the Nasir al-Mulk
# Mosque, Shiraz: ${BAYS} bays of ${PITCH} m along the hall, 3 aisles across it on two rows of ${BAYS - 1} columns (y = ±${ROWS}),
# walls at y = ±${WALL_Y} and x = ±${END_X}; the arches spring at ${SPR} m from the columns' imposts (${IMP} m square).
# Z up, metres, x north, y east (the courtyard side, with the seven windows).
walls = box(${f(2 * END_X + 2 * T_WALL)}, ${f(2 * WALL_Y + 2 * T_WALL)}, 8.4, at=(0, 0, 4.2)) | cut(box(${f(2 * END_X)}, ${f(2 * WALL_Y)}, 9, at=(0, 0, 4.2))) | cut(union([
  ${cuts.join(',\n  ')}
])) | flat()
vault = box(${f(2 * END_X + 0.04)}, ${f(2 * WALL_Y + 0.04)}, ${f(8.4 - SPR + 0.02)}, at=(0, 0, ${f((8.4 + SPR - 0.02) / 2)})) | cut(union([
  ${tunnels.join(',\n  ')},
  ${domes.join(',\n  ')}
])) | smooth(40)
`;
writeFileSync(new URL('./hall.sculta', import.meta.url), src);
console.log(`hall.sculta: ${tunnels.length} tunnels, ${domes.length} domes, ${cuts.length} wall cuts, ${src.length} bytes`);
