// Writes column.sculta: one of the twelve monolithic spiral-fluted stone columns of the west prayer hall (shabestan),
// with its base, necking, palmette capital and impost block. sculta's language has no list indexing, no powers and a
// cap of 2048 macro calls, so every profile and placement is computed here and written out as literal numbers.
//   node src/scenes/nasir-al-mulk/sculta/gen-column.mjs
//   sculta eval --scene -o /tmp/nasir-column.glb src/scenes/nasir-al-mulk/sculta/column.sculta
//   node src/scenes/nasir-al-mulk/sculta/convert.mjs /tmp/nasir-column.glb column
//
// From the reference photos (refs r01-r03, r06, r08 in the work folder; sizes scaled from visitors standing by the
// columns, ±10%):
// - shaft about 0.50 m across the ridges, 12 rounded convex flutes with sharp grooves between, twisting steeply
//   (the ridges lean ~40° off the horizontal: 1.5 turns over the 2.1 m shaft), right-handed;
// - foot: a plain round plinth and a torus, then the flutes end in a ring of round-topped tongues;
// - necking: a row of hanging pointed teeth, a plain band and a torus, then the capital;
// - capital: a flaring bell covered with eight tall palmettes (five pointed fingers each, curling out at the tips)
//   with a narrow leaf between each pair, under a square abacus with cut corners;
// - over it a square impost block carved with a relief frieze (sunk panels here; the floral relief comes from the
//   texture) and a thin cornice, from which the arches spring at ~3.64 m.
import { writeFileSync } from 'node:fs';

const f = (v) => (Math.abs(v) < 5e-5 ? 0 : +v.toFixed(4));
const P2 = (a) => '[' + a.map(([x, y]) => `(${f(x)}, ${f(y)})`).join(', ') + ']';
const D = Math.PI / 180;

// ---- heights (m above the floor)
const Z = { base0: 0, plinth: 0.07, torus: 0.13, foot: 0.2, shaft0: 0.17, shaft1: 2.36, teeth0: 2.27, band0: 2.36, band1: 2.44,
  torus2: 2.47, bell0: 2.47, bell1: 3.17, abacus1: 3.22, imp0: 3.22, imp1: 3.56, top: 3.64 };
export const COLUMN = { R: 0.25, spring: Z.top, abacus: 0.66, impost: 0.66 };

// ---- the shaft: lofted sections of the fluted profile, each turned by the twist
const NF = 12, TURNS = 1.5, RC = 0.212, RA = 0.038, SUBDIV = Number(process.env.SUBDIV || 60);
const prof = (rot) => {
  const pts = [];
  for (let i = 0; i < NF * 12; i++) {
    const t = i / (NF * 12) * 2 * Math.PI, c = Math.abs(Math.cos(NF / 2 * t));
    const r = RC + RA * Math.pow(c, 0.45);           // round-topped ridges, narrow sharp grooves
    pts.push([r * Math.cos(t + rot), r * Math.sin(t + rot)]);
  }
  return pts;
};
// (a loft of turned sections does not work: sculta re-pairs the points of each section, so the ridges step; the
// straight fluted prism is twisted with sculta's own deform instead, which subdivides it along the axis)
const NS = 0;
const shaft = `extrude2d(${P2(prof(0))}, ${f(Z.shaft0)}, ${f(Z.shaft1)}) | deform("twist", axis=z, angle=${f(-TURNS * 360)}, subdivs=${SUBDIV})`;

// ---- the foot: plinth, torus, a cavetto up into the shaft, and 12 round-topped tongues where the flutes end
const footProf = [[0, 0], [0.305, 0], [0.305, 0.065], [0.29, Z.plinth], [0.272, 0.085], [0.282, 0.1], [0.284, 0.115], [0.276, 0.135],
  [0.26, 0.15], [0.245, 0.17], [0.24, 0.2], [0.232, 0.22], [0, 0.22]];
const tongues = [];
for (let i = 0; i < NF; i++) {
  // a tongue sits on each ridge where the twisted ridge leaves the foot (the ridge's angle at the shaft's bottom)
  const a = (i / NF) * 360 * D, u = [];
  for (let k = 0; k <= 10; k++) { const t = Math.PI * k / 10; u.push([0.05 * Math.cos(t), 0.27 + 0.05 * Math.sin(t)]); }
  const poly = [[0.045, 0.15], ...u.map(([x, y]) => [x * 0.9, y - 0.01]), [-0.045, 0.15]];
  tongues.push(`extrude2d(${P2(poly)}, 0, 0.03) | rot(90, 0, 0) | move(0, ${f(0.262 - 0.012)}, 0) | rot(0, 0, ${f(a / D - 90)})`);
}

// ---- the necking: hanging pointed teeth under a band, a torus over it
const teeth = [];
const NT = 18;
for (let i = 0; i < NT; i++) {
  const a = (i + 0.5) / NT * 360;
  const poly = [[-0.034, Z.band0 + 0.02], [0.034, Z.band0 + 0.02], [0.034, Z.teeth0 + 0.04], [0, Z.teeth0], [-0.034, Z.teeth0 + 0.04]];
  teeth.push(`extrude2d(${P2(poly)}, 0, 0.045) | rot(90, 0, 0) | move(0, ${f(0.268)}, 0) | rot(0, 0, ${f(a)})`);
}
const neckProf = [[0, Z.teeth0 + 0.04], [0.232, Z.teeth0 + 0.04], [0.248, Z.band0], [0.262, Z.band0 + 0.005], [0.262, Z.band1], [0.25, Z.band1 + 0.008],
  [0.262, Z.torus2 - 0.012], [0.268, Z.torus2], [0.262, Z.torus2 + 0.016], [0.246, Z.torus2 + 0.03], [0, Z.torus2 + 0.03]];

// ---- the capital (refs r01, r03, r08): a concave bell from r 0.235 to 0.33, carved with eight tall lanceolate leaves
// (each a raised rim round a pointed outline, a palmette of five ribs fanning up inside it, the tip standing out and
// curling a little under the abacus) and, between them, the pointed tips of a second row of leaves behind
const BELL = (t) => 0.235 + 0.1 * Math.pow(t, 2.0);
const bellR = (z) => BELL(Math.min(1, Math.max(0, (z - Z.bell0) / (Z.bell1 - Z.bell0))));
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function leaf(dth, t, W, T, A, curl = 0.028) {        // relief of one leaf: angular offset dth, height t (0-1 of the bell), width W, tip T
  if (t <= 0.02 || t >= T) return 0;
  const u = t / T, hw = W * (u < 0.45 ? 0.72 + 0.28 * u / 0.45 : Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.45) / 0.55, 2))) * (1 - 0.15 * (u - 0.45)));
  const d = Math.abs(dth) / Math.max(1e-4, hw); if (d >= 1) return 0;
  const body = A * (0.35 + 0.65 * u) + (u > 0.8 ? curl * Math.pow((u - 0.8) / 0.2, 2) : 0);
  const rim = ss(0.7, 0.84, d) * (1 - ss(0.9, 1, d)) * 0.011;
  let ribs = 0;
  for (const r of [0, -0.3, 0.3, -0.56, 0.56]) { const rr = r * Math.min(1, 0.4 + u); ribs = Math.max(ribs, Math.exp(-Math.pow((d * Math.sign(dth) - rr) / 0.07, 2)) * 0.008 * (Math.abs(r) > 0.4 ? u > 0.15 && u < 0.75 : u < 0.85)); }
  const edge = 1 - ss(0.94, 1, d);
  return (body * 0.55 + rim + ribs) * edge + body * 0.45 * Math.sqrt(1 - d * d);
}
function relief(th, z) {
  const t = (z - Z.bell0) / (Z.bell1 - Z.bell0);
  let best = 0;
  for (let i = 0; i < 8; i++) {
    const c = i * Math.PI / 4;
    let d1 = Math.atan2(Math.sin(th - c), Math.cos(th - c)), d2 = Math.atan2(Math.sin(th - c - Math.PI / 8), Math.cos(th - c - Math.PI / 8));
    best = Math.max(best, leaf(d1, t, Math.PI / 8 * 0.96, 0.9, 0.016), leaf(d2, t, Math.PI / 8 * 0.62, 0.62, 0.008, 0.004) * 0.8);
  }
  return best;
}
const CS = [];
const NC = 50, NP = 320;   // sections crowd toward the top, where the leaves' pointed tips are
for (let j = 0; j <= NC; j++) {
  const z = Z.bell0 + (Z.bell1 - Z.bell0) * (1 - Math.pow(1 - j / NC, 1.6)), pts = [];
  for (let i = 0; i < NP; i++) { const th = i / NP * 2 * Math.PI, r = bellR(z) - 0.012 + relief(th, z); pts.push([r * Math.cos(th), r * Math.sin(th)]); }
  CS.push(`(${f(z)}, ${P2(pts)})`);
}
const capital = `loft([${CS.join(',\n  ')}])`;

// ---- abacus: a thin square slab with cut corners; impost: a square block carved in two registers (refs r01, r03):
// below a row of small upright palmettes, six to a face, above a scrolling stem with round flowers, between plain
// fillets; a thin projecting cornice from which the arches spring. Lofted from square sections offset by the relief.
const sq = (h, c) => [[h - c, -h], [h, -h + c], [h, h - c], [h - c, h], [-h + c, h], [-h, h - c], [-h, -h + c], [-h + c, -h]];
const abacus = `extrude2d(${P2(sq(0.345, 0.06))}, ${f(Z.bell1 - 0.03)}, ${f(Z.abacus1)}) | add(extrude2d(${P2(sq(0.3, 0.05))}, ${f(Z.bell1 - 0.07)}, ${f(Z.bell1 + 0.01)}))`;
const HI = 0.31, NI = 64;                          // the impost's half-side; points per face
function impRelief(s, z) {                         // s across the face (-HI..HI), z up the block
  const m = ss(HI - 0.03, HI - 0.015, Math.abs(s));
  if (m >= 1) return 0.012;                        // the corners: a plain arris
  const zz = z - Z.imp0;
  let r = 0;
  if (zz > 0.012 && zz < 0.13) {                   // lower register: palmettes
    const k = (s + HI) / (2 * HI) * 6, ds = (k - Math.floor(k) - 0.5) * (2 * HI / 6), u = (zz - 0.012) / 0.118;
    const hw = 0.045 * (u < 0.5 ? 0.6 + 0.8 * u : Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.5) / 0.5, 2))));
    const d = Math.abs(ds) / Math.max(1e-4, hw);
    if (d < 1) r = 0.014 * Math.sqrt(1 - d * d) * (0.5 + 0.5 * u) - (d < 0.12 ? 0.003 : 0);
  } else if (zz > 0.15 && zz < 0.3) {              // upper register: a scrolling stem and flowers
    const v = (zz - 0.225) / 0.075, ph = (s + HI) / (2 * HI) * Math.PI * 4;
    const stem = Math.abs(v - 0.55 * Math.sin(ph)); r = stem < 0.16 ? 0.01 * (1 - stem / 0.16) : 0;
    for (let k = 0; k < 4; k++) {
      const fs = -HI + (k + 0.5 + (k % 2 ? 0.08 : -0.08)) * HI / 2, fv = k % 2 ? -0.5 : 0.5, dd = Math.hypot((s - fs) / 0.045, v - fv);
      if (dd < 1) { const petal = 0.5 + 0.5 * Math.cos(Math.atan2(v - fv, (s - fs) / 0.045) * 6); r = Math.max(r, 0.016 * Math.sqrt(1 - dd * dd) * (0.7 + 0.3 * petal) - (dd < 0.25 ? 0.006 : 0)); }
    }
  } else r = (zz <= 0.012 || (zz >= 0.13 && zz <= 0.15) || zz >= 0.3) ? 0.016 : 0;   // fillets stand proud
  return r * (1 - m) + 0.012 * m;
}
const IS = [];
const NZ = 28;
for (let j = 0; j <= NZ; j++) {
  const z = Z.imp0 - 0.02 + (Z.imp1 - Z.imp0 + 0.02) * j / NZ, pts = [];
  // four faces anticlockwise from -y: (s along the face, outward normal)
  for (const [nx, ny] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) for (let i = 0; i < NI; i++) {
    const s = -HI + 2 * HI * i / NI, r = HI - 0.012 + impRelief(s, z);
    pts.push([nx * r - ny * s, ny * r + nx * s]);
  }
  IS.push(`(${f(z)}, ${P2(pts)})`);
}
const impost = `loft([${IS.join(',\n  ')}]) | add(extrude2d(${P2(sq(0.355, 0.015))}, ${f(Z.imp1 - 0.01)}, ${f(Z.top)}))`;

const src = `# GENERATED by gen-column.mjs: edit that, not this. One spiral-fluted stone column of the Nasir al-Mulk Mosque's
# west prayer hall (shabestan), floor to the arches' springing (${Z.top} m). Z up, metres, centred on its axis.
# Parts: shaft (12 flutes, ${TURNS} turns), foot (plinth, torus, tongues), neck (teeth, band, torus), capital (bell and
# palmettes), top (abacus), impost (carved block and cornice). Each part overlaps the next by 2-3 cm so they read as one stone.
shaft = ${shaft} | smooth(50)
foot = revolve(${P2(footProf)}, segs=48) | add(union([
  ${tongues.join(',\n  ')}
])) | smooth(40)
neck = revolve(${P2(neckProf)}, segs=48) | add(union([
  ${teeth.join(',\n  ')}
])) | smooth(35)
capital = ${capital} | smooth(35)
top = ${abacus} | flat()
impost = ${impost} | smooth(30)
`;
writeFileSync(new URL('./column.sculta', import.meta.url), src);
console.log(`column.sculta: shaft subdivs ${SUBDIV}, ${tongues.length} tongues, ${teeth.length} teeth, ${NC + 1} capital sections, ${src.length} bytes`);
