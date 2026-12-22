// Writes column.sculta: one of the twelve monolithic spiral-fluted stone columns of the west prayer hall (shabestan).
// sculta's language has no list indexing, no powers and a cap of 2048 macro calls, so every profile and placement is
// computed here and written out as literal numbers.
//   node src/scenes/nasir-al-mulk/sculta/gen-column.mjs
//   sculta eval --scene -o /tmp/nasir-column.glb src/scenes/nasir-al-mulk/sculta/column.sculta
//   node src/scenes/nasir-al-mulk/sculta/convert.mjs /tmp/nasir-column.glb column 0.5
//
// From the photos (r01, r03, r04, r06, r08, r11): 2.9 m to the springing, 0.54 m across (5.4 diameters tall);
// - foot: no plate: under each flute a small vase in relief, a round bead over a narrow waist over a pear that stands on the
//   floor, deep hollows between them (r10, r15);
// - shaft: 20 rounded flutes with sharp grooves, none quite like the next, a spiral about 42 degrees off the horizontal, then the
//   flutes turn upright with a clear bend and run straight for 0.14 m under the teeth (r02, r03; every other column mirrored);
// - necking: a ring of 40 hanging pointed teeth, two to a flute, bevelled, a plain torus (r02, r03);
// - capital: a bell going over from round to square, eight palmettes (a pointed middle leaf with a rib, two round-tipped fingers
//   curling out on each side), every leaf scooped hollow between raised rims, bare stone between (r02, r03);
// - impost: 0.74 m square, a row of six ribbed palmettes, a scrolling stem with lotus flowers over it, a thin cornice (r02).
import { writeFileSync } from 'node:fs';

const f = (v) => (Math.abs(v) < 5e-5 ? 0 : +v.toFixed(4));
const P2 = (a) => '[' + a.map(([x, y]) => `(${f(x)}, ${f(y)})`).join(', ') + ']';
const TAU = Math.PI * 2;
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const loft = (S) => `loft([${S.map(([z, p]) => `(${f(z)}, ${P2(p)})`).join(',\n  ')}])`;

const Z = { foot1: 0.2, sp0: 0.195, sp1: 1.5, up1: 1.84, teeth0: 1.77, band0: 1.845, bell0: 1.955, bell1: 2.5, imp1: 2.835, top: 2.9 };

const sq = (h, c) => [[h - c, -h], [h, -h + c], [h, h - c], [h - c, h], [-h + c, h], [-h, h - c], [-h, -h + c], [-h + c, -h]];

// ---- the shaft
const NF = 20, PP = 8, RC = 0.231, RA = 0.037, TWIST = 324, SUBDIV = 40;   // the twist is a whole number of flutes, so both ends meet the straight parts
// cut by hand: each flute a little fuller or flatter, its groove a little to one side (a millimetre or three)
const hand = (n, s) => { const v = Math.sin((n % NF) * 12.9898 + s) * 43758.5453; return v - Math.floor(v) - 0.5; };
const flute = (k = 1, ra = RA) => Array.from({ length: NF * PP }, (_, i) => { const n = Math.floor((i + PP / 2) / PP), t = i / (NF * PP) * TAU, c = Math.abs(Math.cos(NF / 2 * t)), r = (RC + ra * Math.pow(c, 0.5) * (1 + 0.13 * hand(n, 1)) + 0.003 * hand(n, 5)) * k, a = t + 0.022 * hand(Math.floor(i / PP), 9) * (1 - c); return [r * Math.cos(a), r * Math.sin(a)]; });
const spiral = `extrude2d(${P2(flute())}, ${f(Z.sp0)}, ${f(Z.sp1)}) | deform("twist", axis=z, angle=${-TWIST}, subdivs=${SUBDIV})`;
// above it the twist dies away in short steps, each turning less than the last, so that the flutes bend into the upright (r01)
const RATE = TWIST / (Z.sp1 - Z.sp0), BEND = 8, bh = 0.02, bends = []; let turn = 0;
const rotP = (p, a) => { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); return p.map(([x, y]) => [x * c - y * s, x * s + y * c]); };
for (let i = 0; i < BEND; i++) { const a = -RATE * bh * (1 - (i + 0.5) / BEND), z = Z.sp1 + i * bh; bends.push(`extrude2d(${P2(rotP(flute(), turn))}, ${f(z)}, ${f(z + bh)}) | deform("twist", axis=z, angle=${f(a)}, subdivs=2)`); turn += a; }
const zb = Z.sp1 + BEND * bh, upright = loft([[zb, rotP(flute(), turn)], [Z.up1 - 0.04, rotP(flute(), turn)], [Z.up1, rotP(flute(0.97), turn)]]);
// the foot: a plain drum, over it the flutes' lower ends drawn in, and a vase under each flute
const drum = `extrude2d(${P2(Array.from({ length: 60 }, (_, i) => [0.238 * Math.cos(i / 60 * TAU), 0.238 * Math.sin(i / 60 * TAU)]))}, 0, 0.21)`;
const ends = loft([[0.168, flute(0.915, 0.02)], [0.18, flute(0.97, 0.033)], [Z.foot1, flute()]]);
const VASE = [[0, 0.037, 0.026], [0.02, 0.0385, 0.031], [0.05, 0.034, 0.03], [0.075, 0.021, 0.022], [0.09, 0.013, 0.016], [0.102, 0.017, 0.019], [0.118, 0.028, 0.026], [0.137, 0.032, 0.029], [0.155, 0.027, 0.026], [0.172, 0.014, 0.018]];
const HUMP = [[-1, 0], [-0.86, 0.5], [-0.5, 0.88], [0, 1], [0.5, 0.88], [0.86, 0.5], [1, 0], [0.7, -0.5], [-0.7, -0.5]];
const vases = Array.from({ length: NF }, (_, k) => loft(VASE.map(([z, w, h]) => [z, HUMP.map(([a, d]) => { const th = k / NF * TAU + a * w * (1 + 0.1 * hand(k, 3)) / 0.25, r = 0.236 + d * h * (1 + 0.16 * hand(k, 7)); return [r * Math.cos(th), r * Math.sin(th)]; })])));

// ---- the necking
const NT = 40, teeth = [];
const tooth = (k) => [[-0.0215 * k, Z.band0 + 0.02], [-0.0215 * k, Z.teeth0 + 0.034], [0, Z.teeth0 + 0.022 * (1 - k)], [0.0215 * k, Z.teeth0 + 0.034], [0.0215 * k, Z.band0 + 0.02]].reverse();
for (let i = 0; i < NT; i++) teeth.push(`${loft([[0, tooth(0.45)], [0.013, tooth(1)], [0.05, tooth(1)]])} | rot(90, 0, 0) | move(0, 0.29, 0) | rot(0, 0, ${f((i + 0.5) / NT * 360)})`);
const neck = `revolve(${P2([[0, 1.79], [0.25, 1.79], [0.268, 1.82], [0.284, Z.band0], [0.284, 1.862], [0.27, 1.868], [0.268, 1.876], [0.281, 1.886], [0.289, 1.905], [0.286, 1.928], [0.272, 1.945], [0.262, 1.96], [0.262, 1.98], [0, 1.98]])}, segs=56)`;

// ---- the capital: a plain bell, and on it the fingers of the palmettes, each a slender loft laid on the bell's surface
const superR = (th, h, n) => h / Math.pow(Math.pow(Math.abs(Math.cos(th)), n) + Math.pow(Math.abs(Math.sin(th)), n), 1 / n);
const bellZ = (t) => Z.bell0 + (Z.bell1 - Z.bell0) * t;
const bellR = (th, t) => superR(th, 0.247 + 0.095 * Math.pow(t, 1.7), 2 + 9 * Math.pow(t, 1.6));
// The bell and its eight palmettes are one lofted skin. Every ring has the same points, and each point keeps to one line of the
// carving all the way up (the rib, a leaf's rim, the edge of a finger), so the edges stay crisp; past its tip a finger's points
// close to a hair's breadth and lie flat on the bell. Across half a palmette (0 at the rib, 1 at the outermost finger's reach):
const mix = (a, b, k) => a + (b - a) * k, tipOf = (t, top, len) => (t < top - len ? 1 : t >= top ? 0 : Math.sqrt(1 - Math.pow((t - top + len) / len, 2)));
const leafW = (t) => (t < 0.42 ? 0.13 : 0.13 + 0.2 * ss(0.42, 0.72, t)) * (t < 0.74 ? 1 : Math.pow(Math.max(0, (0.975 - t) / 0.235), 0.8));
const F1 = { top: 0.87, c: (t) => 0.225 + 0.37 * Math.pow(Math.min(t, 0.87) / 0.87, 2.9), w: (t) => (0.095 + 0.075 * ss(0.4, 0.85, t)) * tipOf(t, 0.87, 0.085) };
const F2 = { top: 0.74, c: (t) => 0.415 + 0.43 * Math.pow(Math.min(t, 0.74) / 0.74, 2.6), w: (t) => (0.095 + 0.07 * ss(0.35, 0.72, t)) * tipOf(t, 0.74, 0.085) };
const halfPalmette = (t) => {   // [across, height in metres] from the rib outward, strictly outward
  const foot = ss(0, 0.03, t), H = 0.017 + 0.012 * t, lw = leafW(t), P = [], live = (w) => Math.min(1, w / 0.05);
  const L = live(lw) * foot * H, lt = ss(0.42, 0.62, t);
  P.push([0, L * 0.95], [lw * 0.13, L * mix(0.4, 0.22, lt)], [lw * 0.5, L * 0.12], [lw * 0.8, L * 0.4], [lw * 0.92, L], [lw, L * 0.96]);
  let edge = lw;
  for (const F of [F1, F2]) {
    const c = F.c(t), w = F.w(t), h = live(w) * foot * H * 0.92, a = Math.max(edge, c - w), b = Math.max(a, c + w), free = Math.min(1, Math.max(0, (c - w - edge) / 0.03));   // free: how far it stands off its neighbour
    P.push([a, h * mix(0.3, 0.0, free)], [mix(a, b, 0.09), h * mix(0.26, 0.95, free)], [mix(a, b, 0.32), h * 0.12], [mix(a, b, 0.6), h * 0.14], [mix(a, b, 0.86), h * 0.9], [mix(a, b, 0.96), h], [b, h * 0.9]);
    edge = b;
  }
  P.push([edge + 0.006, 0]); return P;
};
const TS = [0, 0.012, 0.03, 0.1, 0.2, 0.3, 0.38, 0.44, 0.5, 0.55, 0.6, 0.64, 0.665, 0.69, 0.71, 0.725, 0.735, 0.7399, 0.75, 0.765, 0.78, 0.795, 0.81, 0.825, 0.84, 0.853, 0.863, 0.8699, 0.88, 0.9, 0.92, 0.94, 0.955, 0.968, 0.975, 0.985, 1], CS = [];
const SPAN = (k) => (k % 2 ? 0.36 : 0.44), HALF = Math.PI / 8;   // the faces' palmettes span a wider angle than the corners'
for (const t of TS) {
  const ring = [], H = halfPalmette(t);
  for (let k = 0; k < 8; k++) {
    const d = k * Math.PI / 4, U = SPAN(k) * 0.92; let side = [], last = -1;
    for (const [a, h] of H) { last = Math.max(a * U, last + 0.0011); side.push([last, h]); }
    side.push([Math.max(last + 0.0011, mix(last, mix(HALF, U, 0), 0.5)), 0]);
    const pt = (s, [a, h]) => { const th = d + s * a, r = bellR(th, t) + h; return [r * Math.cos(th), r * Math.sin(th)]; };
    for (let i = side.length - 1; i > 0; i--) ring.push(pt(-1, side[i])); for (const q of side) ring.push(pt(1, q));
  }
  CS.push([bellZ(t), ring]);
}

// ---- the impost: a plain block; on each face the relief as low bevelled shapes (each a loft of the outline and, on top, a slimmer one)
const HI = 0.345, relief = [], shapes = [];   // shapes: [outline(k), height]; k 1 at the ground, less on top
const lens = (cx, y0, y1, w, lean) => (k) => { const L = [], R = []; for (let i = 0; i <= 8; i++) { const u = i / 8, c = cx + lean * u * u, h = w * k * (u < 0.62 ? 0.5 + 0.5 * Math.sin(u / 0.62 * Math.PI / 2) : Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.62) / 0.38, 2)))), y = y0 + (y1 - w * (1 - k) * 0.7 - y0) * u; L.push([c - Math.max(h, 0.0004), y]); if (i < 8) R.push([c + h, y]); } return [...R, ...L.reverse()]; };
// a leaf from (x, y) along angle a, length l, curling by b, pointed at both ends
const leaf = (x, y, a, l, w, b) => (k) => { const L = [], R = []; let px = x, py = y; for (let i = 0; i <= 10; i++) { const u = i / 10, d = a + b * u, h = Math.max(0.0005, w * k * Math.sin(Math.PI * Math.pow(u, 0.75))); L.push([px - Math.sin(d) * h, py + Math.cos(d) * h]); R.push([px + Math.sin(d) * h, py - Math.cos(d) * h]); px += Math.cos(d) * l / 10; py += Math.sin(d) * l / 10; } return [...R, ...L.reverse()]; };
const stem = (x0, x1, yc, amp, waves, w) => (k) => { const T = [], B = []; for (let i = 0; i <= 56; i++) { const x = x0 + (x1 - x0) * i / 56, q = (x - x0) / (x1 - x0) * TAU * waves, y = yc + amp * Math.sin(q), sl = amp * Math.cos(q) * TAU * waves / (x1 - x0), n = 1 / Math.hypot(1, sl), h = w * k; T.push([x - sl * n * h, y + n * h]); B.push([x + sl * n * h, y - n * h]); } return [...B, ...T.reverse()]; };
const bloom = (cx, cy, r, n) => (k) => Array.from({ length: n * 6 }, (_, i) => { const a = i / (n * 6) * TAU, q = r * (0.8 + 0.2 * k) * (0.8 + 0.2 * Math.abs(Math.cos(n / 2 * a))); return [cx + q * Math.cos(a), cy + q * Math.sin(a)]; });
// the row of six fans: a pointed rib and three a side, spreading from a narrow foot (r01)
for (let i = 0; i < 6; i++) {
  const c = -HI + (i + 0.5) * 2 * HI / 6;
  shapes.push([lens(c, 2.522, 2.633, 0.0082, 0), 0.0135]);
  for (const s of [-1, 1]) for (const [q, y, h] of [[1, 2.619, 0.012], [2, 2.602, 0.0105], [3, 2.582, 0.009]]) shapes.push([lens(c + s * 0.0088 * q, 2.522, y, 0.0074, s * 0.0062 * q), h]);
}
// the scroll: one stem waving from corner to corner, a round flower in each bend, broad split leaves curling off it
const WV = 1.5, X0 = -HI + 0.02, X1 = HI - 0.02, YC = 2.742, waveY = (x) => YC + 0.026 * Math.sin((x - X0) / (X1 - X0) * TAU * WV);
shapes.push([stem(X0, X1, YC, 0.026, WV, 0.0062), 0.0105]);
for (let i = 0; i < 3; i++) {
  const x = X0 + (i + 0.5) * (X1 - X0) / 3, dn = i % 2 ? 1 : -1, y = YC + dn * 0.017;   // the flower lies in the hollow of the bend
  shapes.push([bloom(x, y, 0.027, 5), 0.0125], [bloom(x, y, 0.0105, 8), 0.018]);
  for (const s of [-1, 1]) {
    const xs = x + s * 0.052, a = dn > 0 ? 1 : -1, ys = waveY(xs);
    shapes.push([leaf(xs, ys, s > 0 ? a * 0.5 : Math.PI - a * 0.5, 0.062, 0.0125, s * a * 1.3), 0.0125]);
    shapes.push([leaf(xs + s * 0.008, ys, s > 0 ? -a * 0.7 : Math.PI + a * 0.7, 0.04, 0.0095, -s * a * 1.0), 0.0115]);
    shapes.push([leaf(x + s * 0.02, y + dn * 0.012, s > 0 ? a * 0.9 : Math.PI - a * 0.9, 0.036, 0.009, -s * a * 0.9), 0.011]);
  }
}
const FACE = HI - 0.012;
for (let q = 0; q < 4; q++) for (const [p, h] of shapes) relief.push(`${loft([[-0.01, p(1)], [h * 0.45, p(1)], [h, p(0.55)]])} | rot(90, 0, 0) | move(0, ${f(-FACE)}, 0) | rot(0, 0, ${q * 90})`);
const box = (h, z0, z1) => `extrude2d(${P2(sq(h, 0.006))}, ${f(z0)}, ${f(z1)})`;


const src = `# GENERATED by gen-column.mjs: edit that, not this. One spiral-fluted stone column of the Nasir al-Mulk Mosque's
# west prayer hall (shabestan), floor to the arches' springing (${Z.top} m). Z up, metres, centred on its axis.
shaft = ${spiral} | smooth(48)
upright = ${upright} | smooth(48)
${bends.map((b, i) => `bend${i} = ${b} | smooth(48)`).join('\n')}
foot = union([${drum}, ${ends},
  ${vases.join(',\n  ')}
]) | smooth(44)
neck = ${neck} | add(union([
  ${teeth.join(',\n  ')}
])) | smooth(35)
bell = ${loft(CS)} | smooth(34)
impost = union([${box(FACE, Z.bell1 - 0.015, Z.imp1)}, ${box(HI + 0.004, Z.bell1 - 0.012, Z.bell1 + 0.014)}, ${box(HI + 0.003, 2.636, 2.65)}, ${box(HI + 0.003, 2.655, 2.672)}, ${box(HI + 0.004, 2.812, Z.imp1)}, ${box(0.37, Z.imp1 - 0.01, Z.top)}]) | flat()
relief = union([
  ${relief.join(',\n  ')}
]) | smooth(30)
`;
writeFileSync(new URL('./column.sculta', import.meta.url), src);
console.log(`column.sculta: ${NF} flutes, ${NT} teeth, ${src.length} bytes`);
