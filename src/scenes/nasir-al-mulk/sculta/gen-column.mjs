// Writes column.sculta: one of the twelve monolithic spiral-fluted stone columns of the west prayer hall (shabestan).
// sculta's language has no list indexing, no powers and a cap of 2048 macro calls, so every profile and placement is
// computed here and written out as literal numbers.
//   node src/scenes/nasir-al-mulk/sculta/gen-column.mjs
//   sculta eval --scene -o /tmp/nasir-column.glb src/scenes/nasir-al-mulk/sculta/column.sculta
//   node src/scenes/nasir-al-mulk/sculta/convert.mjs /tmp/nasir-column.glb column 0.5
//
// From the photos (r01, r03, r04, r06, r08, r11): 2.9 m to the springing, 0.54 m across (5.4 diameters tall);
// - foot: no plate: the flutes end just over the floor in a ring of round-topped lobes, one to a flute;
// - shaft: 18 rounded flutes with sharp grooves, a spiral about 42 degrees off the horizontal (0.89 of a turn), then the
//   flutes turn upright with a clear bend and run straight for the last 0.2 m (alternate columns are the mirror image);
// - necking: a ring of 26 hanging pointed teeth, a plain torus;
// - capital: a bell going over from round to square, eight palmettes (a pointed middle leaf with a rib, two
//   round-tipped fingers curling out on each side) at the corners and the middles of the faces;
// - impost: 0.74 m square, a row of small five-fingered palmettes, a scrolling stem with flowers over it, a thin cornice.
import { writeFileSync } from 'node:fs';

const f = (v) => (Math.abs(v) < 5e-5 ? 0 : +v.toFixed(4));
const P2 = (a) => '[' + a.map(([x, y]) => `(${f(x)}, ${f(y)})`).join(', ') + ']';
const TAU = Math.PI * 2;
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const loft = (S) => `loft([${S.map(([z, p]) => `(${f(z)}, ${P2(p)})`).join(',\n  ')}])`;

const Z = { foot1: 0.18, sp0: 0.165, sp1: 1.6, up1: 1.84, teeth0: 1.77, band0: 1.845, bell0: 1.955, bell1: 2.5, imp1: 2.835, top: 2.9 };

const sq = (h, c) => [[h - c, -h], [h, -h + c], [h, h - c], [h - c, h], [-h + c, h], [-h, h - c], [-h, -h + c], [-h + c, -h]];

// ---- the shaft
const NF = 18, PP = 9, RC = 0.232, RA = 0.036, TWIST = 320, SUBDIV = 40;   // the twist is a whole number of flutes, so both ends meet the straight parts
const flute = (k = 1, ra = RA) => Array.from({ length: NF * PP }, (_, i) => { const t = i / (NF * PP) * TAU, c = Math.abs(Math.cos(NF / 2 * t)), r = (RC + ra * Math.pow(c, 0.5)) * k; return [r * Math.cos(t), r * Math.sin(t)]; });
const spiral = `extrude2d(${P2(flute())}, ${f(Z.sp0)}, ${f(Z.sp1)}) | deform("twist", axis=z, angle=${-TWIST}, subdivs=${SUBDIV})`;
// above it the twist dies away in short steps, each turning less than the last, so that the flutes bend into the upright (r01)
const RATE = TWIST / (Z.sp1 - Z.sp0), BEND = 8, bh = 0.02, bends = []; let turn = 0;
const rotP = (p, a) => { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); return p.map(([x, y]) => [x * c - y * s, x * s + y * c]); };
for (let i = 0; i < BEND; i++) { const a = -RATE * bh * (1 - (i + 0.5) / BEND), z = Z.sp1 + i * bh; bends.push(`extrude2d(${P2(rotP(flute(), turn))}, ${f(z)}, ${f(z + bh)}) | deform("twist", axis=z, angle=${f(a)}, subdivs=2)`); turn += a; }
const zb = Z.sp1 + BEND * bh, upright = loft([[zb, rotP(flute(), turn)], [Z.up1 - 0.04, rotP(flute(), turn)], [Z.up1, rotP(flute(0.97), turn)]]);
const foot = loft([[0, flute(0.99)], [0.025, flute(1.03, 0.042)], [0.1, flute(1.035, 0.045)], [0.145, flute(1.0, 0.04)], [0.168, flute(0.93, 0.03)], [Z.foot1, flute(0.9, 0.02)]]);

// ---- the necking
const NT = 26, teeth = [];
for (let i = 0; i < NT; i++) teeth.push(`extrude2d(${P2([[-0.027, Z.band0 + 0.02], [-0.03, Z.teeth0 + 0.045], [0, Z.teeth0], [0.03, Z.teeth0 + 0.045], [0.027, Z.band0 + 0.02]].reverse())}, 0, 0.05) | rot(90, 0, 0) | move(0, 0.287, 0) | rot(0, 0, ${f((i + 0.5) / NT * 360)})`);
const neck = `revolve(${P2([[0, 1.79], [0.25, 1.79], [0.268, 1.82], [0.284, Z.band0], [0.284, 1.862], [0.27, 1.868], [0.268, 1.876], [0.281, 1.886], [0.289, 1.905], [0.286, 1.928], [0.272, 1.945], [0.262, 1.96], [0.262, 1.98], [0, 1.98]])}, segs=56)`;

// ---- the capital: a plain bell, and on it the fingers of the palmettes, each a slender loft laid on the bell's surface
const superR = (th, h, n) => h / Math.pow(Math.pow(Math.abs(Math.cos(th)), n) + Math.pow(Math.abs(Math.sin(th)), n), 1 / n);
const bellZ = (t) => Z.bell0 + (Z.bell1 - Z.bell0) * t;
const bellR = (th, t) => superR(th, 0.247 + 0.095 * Math.pow(t, 1.7), 2 + 9 * Math.pow(t, 1.6));
const NC = 18, NP = 96, CS = [];
for (let j = 0; j <= NC; j++) CS.push([bellZ(j / NC), Array.from({ length: NP }, (_, i) => { const th = i / NP * TAU, r = bellR(th, j / NC); return [r * Math.cos(th), r * Math.sin(th)]; })]);
// profiles across a finger: [across -1..1, height 0..1], the last points inside the stone
const ROUND = [[-1, 0], [-0.8, 0.62], [-0.4, 0.94], [0, 1], [0.4, 0.94], [0.8, 0.62], [1, 0], [0.6, -0.7], [-0.6, -0.7]];
const LEAF = [[-1, 0], [-0.84, 1], [-0.62, 0.5], [-0.2, 0.42], [0, 0.95], [0.2, 0.42], [0.62, 0.5], [0.84, 1], [1, 0], [0.6, -0.7], [-0.6, -0.7]];
const fingerOn = (dir, U, prof, ac, hw, t0, t1, n, up) => {
  const S = [];
  for (let j = 0; j <= n; j++) {
    const q = j / n, t = t0 + (t1 - t0) * (1 - Math.pow(1 - q, 1.5)), w = Math.max(hw(t), 0.004), c = ac(t), h = up * Math.min(1, 0.35 + w * 9) * (0.6 + 0.4 * t);
    S.push([bellZ(t), prof.map(([a, d]) => { const th = dir + (c + a * w) * U, r = bellR(th, t) + d * h; return [r * Math.cos(th), r * Math.sin(th)]; })]);
  }
  return loft(S);
};
const cap = (t, tip, w) => (t > tip - 0.11 ? w * Math.sqrt(Math.max(0, 1 - Math.pow((t - tip + 0.11) / 0.11, 2))) : w);
const leaves = [];
for (let k = 0; k < 8; k++) {
  const d = k * Math.PI / 4, U = k % 2 ? 0.345 : 0.44;   // the faces' palmettes span a wider angle than the corners'
  leaves.push(fingerOn(d, U, LEAF, () => 0, (t) => (t < 0.45 ? 0.12 : 0.12 + 0.23 * Math.sin(Math.PI * Math.min(1, (t - 0.45) / 0.55) * 0.92)) * (t > 0.86 ? Math.max(0, (0.985 - t) / 0.125) : 1), 0.012, 0.98, 16, 0.015));
  for (const s of [-1, 1]) {
    leaves.push(fingerOn(d, U, ROUND, (t) => s * (0.225 + 0.33 * Math.pow(t / 0.84, 2.4)), (t) => cap(t, 0.85, 0.1 + 0.135 * t), 0.012, 0.85, 13, 0.013));
    leaves.push(fingerOn(d, U, ROUND, (t) => s * (0.42 + 0.42 * Math.pow(t / 0.7, 2.2)), (t) => cap(t, 0.7, 0.095 + 0.15 * t), 0.012, 0.7, 12, 0.012));
  }
}

// ---- the impost: a plain block; on each face the relief as thin extruded shapes
const HI = 0.345, relief = [];
const lens = (cx, y0, y1, w, lean) => { const L = [], R = []; for (let i = 0; i <= 7; i++) { const u = i / 7, c = cx + lean * u * u, h = w * (u < 0.7 ? 0.45 + 0.55 * u / 0.7 : Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.7) / 0.3, 2)))); L.push([c - h, y0 + (y1 - y0) * u]); if (i < 7) R.push([c + h, y0 + (y1 - y0) * u]); } return [...R, ...L.reverse()]; };
const rosette = (cx, cy, r) => Array.from({ length: 30 }, (_, i) => { const a = i / 30 * TAU, q = r * (0.78 + 0.22 * Math.cos(5 * a)); return [cx + q * Math.cos(a), cy + q * Math.sin(a)]; });
const stemBand = (x0, x1, yc, amp, waves, w) => { const T = [], B = []; for (let i = 0; i <= 48; i++) { const x = x0 + (x1 - x0) * i / 48, y = yc + amp * Math.sin((x - x0) / (x1 - x0) * TAU * waves); T.push([x, y + w]); B.push([x, y - w]); } return [...B, ...T.reverse()]; };
const curl = (cx, cy, r, s) => { const O = [], I = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * 4.4, q = r * (1 - i / 12 * 0.55), w = 0.0055 * (1 - i / 16); O.push([cx + s * (q + w) * Math.cos(a), cy + (q + w) * Math.sin(a)]); I.push([cx + s * (q - w) * Math.cos(a), cy + (q - w) * Math.sin(a)]); } const p = [...O, ...I.reverse()]; return s > 0 ? p : p.reverse(); };
const shapes = [];
for (let k = 0; k < 7; k++) {
  const c = -HI + (k + 0.5) * 2 * HI / 7;
  shapes.push([lens(c, 2.522, 2.628, 0.0085, 0), 0.02]);
  for (const s of [-1, 1]) shapes.push([lens(c + s * 0.011, 2.522, 2.618, 0.0075, s * 0.016), 0.018], [lens(c + s * 0.02, 2.522, 2.6, 0.007, s * 0.021), 0.016]);
}
shapes.push([stemBand(-HI + 0.012, HI - 0.012, 2.74, 0.034, 2.5, 0.006), 0.016]);
for (let k = 0; k < 5; k++) {
  const x = -HI + 0.012 + (k + 0.5) * (2 * HI - 0.024) / 5, up = k % 2 ? 1 : -1;
  shapes.push([rosette(x, 2.74 + up * 0.012, 0.027), 0.026], [curl(x + 0.05, 2.74 + up * 0.038, 0.02, 1), 0.018], [curl(x - 0.05, 2.74 + up * 0.038, 0.02, -1), 0.018]);
}
const FACE = HI - 0.012;
for (let q = 0; q < 4; q++) for (const [p, h] of shapes) relief.push(`extrude2d(${P2(p)}, ${f(-0.01)}, ${f(h)}) | rot(90, 0, 0) | move(0, ${f(-FACE)}, 0) | rot(0, 0, ${q * 90})`);
const box = (h, z0, z1) => `extrude2d(${P2(sq(h, 0.006))}, ${f(z0)}, ${f(z1)})`;


const src = `# GENERATED by gen-column.mjs: edit that, not this. One spiral-fluted stone column of the Nasir al-Mulk Mosque's
# west prayer hall (shabestan), floor to the arches' springing (${Z.top} m). Z up, metres, centred on its axis.
shaft = ${spiral} | smooth(48)
upright = ${upright} | smooth(48)
${bends.map((b, i) => `bend${i} = ${b} | smooth(48)`).join('\n')}
foot = ${foot} | smooth(48)
neck = ${neck} | add(union([
  ${teeth.join(',\n  ')}
])) | smooth(35)
bell = ${loft(CS)} | smooth(38)
leaves = union([
  ${leaves.join(',\n  ')}
]) | smooth(42)
impost = union([${box(FACE, Z.bell1 - 0.015, Z.imp1)}, ${box(HI + 0.004, Z.bell1 - 0.012, Z.bell1 + 0.014)}, ${box(HI + 0.003, 2.636, 2.65)}, ${box(HI + 0.003, 2.655, 2.672)}, ${box(HI + 0.004, 2.812, Z.imp1)}, ${box(0.37, Z.imp1 - 0.01, Z.top)}]) | flat()
relief = union([
  ${relief.join(',\n  ')}
]) | smooth(30)
`;
writeFileSync(new URL('./column.sculta', import.meta.url), src);
console.log(`column.sculta: ${NF} flutes, ${NT} teeth, ${src.length} bytes`);
