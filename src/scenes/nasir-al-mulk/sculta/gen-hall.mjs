// Writes hall.sculta: the block-out of the west prayer hall (shabestan) of the Nasir al-Mulk Mosque: its walls with
// the seven window bays on the courtyard (east) side and the shallow niches on the west, and the vaulting: pointed
// arches on the two rows of six columns and a domical vault over each of the 7 x 3 bays. The layout maths is done
// here (sculta has no indexing, powers or nested loops) and written out as literal numbers.
//   node src/scenes/nasir-al-mulk/sculta/gen-hall.mjs
//   sculta eval --scene -o /tmp/nasir-hall.glb src/scenes/nasir-al-mulk/sculta/hall.sculta
//   node src/scenes/nasir-al-mulk/sculta/convert.mjs /tmp/nasir-hall.glb hall 2.5
// Frame: Z up, metres; x along the hall (the qibla +), y across it (east +, the courtyard side), z up from the floor.
// (three.js after the glTF export: x, z up, -y; so east is -z.) Sizes: ../layout.js (the measured plan).
import { writeFileSync } from 'node:fs';
import { HALL, WIN, bayX } from '../layout.js';
import { headPts } from '../arch-profile.js';

const { BAYS, PITCH, ROWS, WALL_Y, END_X, SPR, IMP, T_WALL, T_BACK, T_S, T_N, RISE, CROWN_M, CROWN_S, TOP } = HALL;
const f = (v) => (Math.abs(v) < 5e-5 ? 0 : +v.toFixed(4));
const P2 = (a) => '[' + a.map(([x, y]) => `(${f(x)}, ${f(y)})`).join(', ') + ']';

// a four-centred pointed arch (../arch-profile.js, r08, r14, r27) from a to b, springing at s, rise h, closed below
function head4(a, b, s, h, below = 0.6) {
  const c = (a + b) / 2;
  return [[a, s - below], ...headPts(b - a, s, s + h, 12).map(([u, z]) => [c + u, z]), [b, s - below]];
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
for (const [a, b] of aisles) tunnels.push(alongX(head4(a, b, SPR, RISE), -END_X - 0.05, END_X + 0.05));
for (const xc of bayX) tunnels.push(alongY(head4(xc - PITCH / 2 + H, xc + PITCH / 2 - H, SPR, RISE), -WALL_Y - 0.05, WALL_Y + 0.05));
// ---- the vault over each bay: a sail dome (pendentive dome, r13, r16): an ellipsoid whose base circle passes through
// the bay's four corners just above the springing, cut to the bay (between the imposts' faces), so it rises straight
// from the arches as pendentives and closes in a shallow crown; between the bays the 0.66 m arch ribs are left.
// (Run 0 used two crossing pointed barrels here; their groins left thin fins where they met the arch tunnels.)
const domes = [];
for (const xc of bayX) aisles.forEach(([a, b], j) => {
  const crown = j === 1 ? CROWN_M : CROWN_S, sx = PITCH - IMP, sy = b - a, yc = (a + b) / 2, z0 = SPR - 0.1;
  const r = Math.hypot(sx, sy) / 2 + 0.01, k = (crown - z0) / r;
  // (against the outer walls the cut goes 6 cm past the wall's face, so the wall itself is seen there, not a skin of vault)
  const x0 = xc - sx / 2 - (xc === bayX[0] ? H + 0.06 : 0), x1 = xc + sx / 2 + (xc === bayX[BAYS - 1] ? H + 0.06 : 0), y0 = a - (j === 0 ? 0.06 : 0), y1 = b + (j === 2 ? 0.06 : 0);
  domes.push(`sphere(${f(r)}, segs=48, rings=24) | scale(1, 1, ${f(k)}) | move(${f(xc)}, ${f(yc)}, ${f(z0)}) | intersect(box(${f(x1 - x0)}, ${f(y1 - y0)}, 6, at=(${f((x0 + x1) / 2)}, ${f((y0 + y1) / 2)}, ${f(SPR + 3)})))`);
});

// ---- the walls: a ring round the hall, full height; on the east (courtyard) side each bay has a deep pointed recess
// and in it the window opening (the orosi: doors below, a fanlight in the pointed head; its glass is a separate mesh
// at y = WIN_Y); on the west a shallow pointed niche per bay; on each end wall a tall niche in the middle aisle
const cuts = [];
for (const xc of bayX) {
  // the window's pointed recess through the 1.6 m piers, the orosi 1.12 m in; outside it a hair wider (r14)
  cuts.push(alongY(head4(xc - WIN.recessW / 2, xc + WIN.recessW / 2, WIN.recessSpring, WIN.recessCrown - WIN.recessSpring, WIN.recessSpring + 0.1), WALL_Y - 0.05, WALL_Y + T_WALL + 0.1));
  // the west wall: a shallow blind arch per bay between broad piers (r01, r08; pilasters on the plan)
  cuts.push(alongY(head4(xc - 1.5, xc + 1.5, 2.72, 1.5, 2.8), -WALL_Y - 0.28, -WALL_Y + 0.05));
}
// the south (qibla) wall: a pointed blind arch per aisle, the middle one with the mihrab's niche in it (r11, r13, plan)
for (const yc of [-(WALL_Y + ROWS + IMP / 2) / 2, 0, (WALL_Y + ROWS + IMP / 2) / 2]) cuts.push(alongX(head4(-yc - 1.42, -yc + 1.42, 2.72, 1.42, 1.82), END_X - 0.05, END_X + 0.12));
cuts.push(alongX(head4(-0.62, 0.62, 1.95, 0.75, 1.88), END_X, END_X + 0.62));
// the north wall: a framed panel in the middle aisle (r08), a doorway to the entrance bay in the east aisle
cuts.push(alongX(head4(-1.3, 1.3, 2.6, 1.3, 1.62), -END_X - 0.07, -END_X + 0.05));

const src = `# GENERATED by gen-hall.mjs: edit that, not this. Block-out of the west prayer hall (shabestan) of the Nasir al-Mulk
# Mosque, Shiraz: ${BAYS} bays of ${PITCH} m along the hall, 3 aisles across it on two rows of ${BAYS - 1} columns (y = ±${ROWS}),
# walls at y = ±${WALL_Y} and x = ±${END_X}; the arches spring at ${SPR} m from the columns' imposts (${IMP} m square).
# Z up, metres, x north, y east (the courtyard side, with the seven windows).
walls = box(${f(2 * END_X + T_S + T_N)}, ${f(2 * WALL_Y + T_WALL + T_BACK)}, ${f(TOP)}, at=(${f((T_S - T_N) / 2)}, ${f((T_WALL - T_BACK) / 2)}, ${f(TOP / 2)})) | cut(box(${f(2 * END_X)}, ${f(2 * WALL_Y)}, 9, at=(0, 0, 4.2))) | cut(union([
  ${cuts.join(',\n  ')}
])) | flat()
vault = box(${f(2 * END_X + 0.04)}, ${f(2 * WALL_Y + 0.04)}, ${f(TOP - SPR + 0.02)}, at=(0, 0, ${f((TOP + SPR - 0.02) / 2)})) | cut(union([
  ${tunnels.join(',\n  ')},
  ${domes.join(',\n  ')}
])) | smooth(40)
`;
writeFileSync(new URL('./hall.sculta', import.meta.url), src);
console.log(`hall.sculta: ${tunnels.length} tunnels, ${domes.length} domes, ${cuts.length} wall cuts, ${src.length} bytes`);
