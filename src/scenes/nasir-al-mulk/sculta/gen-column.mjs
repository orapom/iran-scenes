// Writes column.sculta: one of the twelve monolithic spiral-fluted stone columns of the west prayer hall (shabestan).
// sculta's language has no list indexing, no powers and a cap of 2048 macro calls, so every profile and placement is
// computed here and written out as literal numbers.
//   node src/scenes/nasir-al-mulk/sculta/gen-column.mjs
//   sculta eval --scene -o /tmp/nasir-column.glb src/scenes/nasir-al-mulk/sculta/column.sculta
//   node src/scenes/nasir-al-mulk/sculta/convert.mjs /tmp/nasir-column.glb column 0.3 14
//
// From the photos (r01, r03, r04, r06, r08, r11): 2.9 m to the springing, 0.54 m across (5.4 diameters tall);
// - foot: no plate: under each flute a small vase in relief, a round bead over a narrow waist over a pear that stands on the
//   floor, deep hollows between them (r10, r15);
// - shaft: 20 broad, softly rounded flutes (their spacing over the shaft's radius: 20.5 to 21 in r01 and r02; nine or ten are seen at once),
//   shallow (about 23 mm), a sharp groove between them, a spiral 41 degrees off the horizontal; then all turn upright at one height in
//   a crisp knee and run straight for 0.165 m to the teeth (r01, r02, r03; every other column mirrored);
// - necking: a ring of 40 hanging pointed teeth, two to a flute, bevelled, a plain torus (r02, r03);
// - capital: a bell going over from round to square, eight palmettes, one on each face and each corner, all but touching: four hollow
//   round-tipped fingers side by side between thin ridges, a pointed ribbed leaf opening between them, bare stone round it (r01, r02, r03);
// - impost: 0.74 m square, a row of six ribbed palmettes, a scrolling stem with lotus flowers over it, a thin cornice (r02).
import { writeFileSync } from 'node:fs';

const f = (v) => (Math.abs(v) < 5e-5 ? 0 : +v.toFixed(4));
const P2 = (a) => '[' + a.map(([x, y]) => `(${f(x)}, ${f(y)})`).join(', ') + ']';
const TAU = Math.PI * 2;
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const loft = (S) => `loft([${S.map(([z, p]) => `(${f(z)}, ${P2(p)})`).join(',\n  ')}])`;

const Z = { foot1: 0.2, sp0: 0.195, sp1: 1.5, up1: 1.84, teeth0: 1.77, band0: 1.845, bell0: 1.955, bell1: 2.5, imp1: 2.835, top: 2.9 };

const sq = (h, c) => [[h - c, -h], [h, -h + c], [h, h - c], [h - c, h], [-h + c, h], [-h, h - c], [-h, -h + c], [-h + c, -h]];

// ---- the shaft: one skin from the foot to the teeth, every point keeping to its own line of a flute, so the grooves are true edges
const NF = 20, RC = 0.247, RA = 0.023, KNEE = 1.605, TWIST = 19 * 18;   // the twist is a whole number of flutes, so vases, flutes and teeth stand over one another
const ACROSS = [0, 0.06, 0.17, 0.33, 0.5, 0.67, 0.83, 0.94];              // the points across a flute, 0 its groove
// cut by hand: each flute a little fuller or flatter, its groove a little to one side (a millimetre or two)
const hand = (n, s) => { const v = Math.sin((n % NF) * 12.9898 + s) * 43758.5453; return v - Math.floor(v) - 0.5; };
const flute = (k = 1, ra = RA, across = ACROSS) => Array.from({ length: NF }, (_, n) => across.map((x) => {
  const h = 1 - Math.pow(Math.abs(2 * x - 1), 2.5), t = (n - 0.5 + x) / NF * TAU + 0.02 * (hand(n, 9) * (1 - x) + hand(n + 1, 9) * x) * (1 - h);
  const r = (RC + ra * h * (1 + 0.16 * hand(n, 1)) + 0.003 * hand(n, 5) * h) * k; return [r * Math.cos(t), r * Math.sin(t)]; })).flat();
// sculta lofts the flutes straight, so that its faces run along them; convert.mjs then turns every point by turnAt(its height), which gives
// the spiral and the knee (lofting turned outlines joins them across the flutes and leaves scales)
export const turnAt = (z) => -TWIST * Math.min(1, Math.max(0, (z - Z.sp0) / (KNEE - Z.sp0))) - 1.4 * Math.min(1, Math.max(0, (z - KNEE) / 0.03));
const shaftLoft = (ns, across) => { const F = (k, ra) => flute(k, ra, across), R = [[0.168, F(0.915, 0.014)], [0.18, F(0.97, 0.019)]];
  for (let i = 0; i <= ns; i++) R.push([Z.sp0 + (KNEE - Z.sp0) * i / ns, F()]);
  R.push([KNEE + 0.012, F()], [KNEE + 0.03, F()], [Z.up1 - 0.04, F()], [Z.up1, F(0.97)]); return loft(R); };
const shaft = shaftLoft(48, ACROSS);
export const farShaft = shaftLoft(26, [0, 0.12, 0.35, 0.65, 0.88]);          // for the columns far from the eye (gen-column-far.mjs)
// the foot: a plain drum, over it the shaft's lower end drawn in, and a vase under each flute
const drum = `extrude2d(${P2(Array.from({ length: 60 }, (_, i) => [0.238 * Math.cos(i / 60 * TAU), 0.238 * Math.sin(i / 60 * TAU)]))}, 0, 0.21)`;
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
// The bell and its eight palmettes are one lofted skin. A palmette (r01 close to) is one raised shape: four hollow fingers side by side,
// parted by thin ridges that run down to the bell's foot, the outer pair shorter, all with round tips curling outward; between the
// inner two, from half way up, a pointed leaf opens, broad, then drawn in to its tip, a fine rib down its middle; bare stone round it.
// Every ring has the same points and each point keeps to one line of the carving: the rib, the leaf's edge L, the ridge B between two
// fingers, the outline S (across, 0 at the rib, 1 the outer finger's reach; heights as shares of the palmette, read off r01).
const mix = (a, b, k) => a + (b - a) * k;
const line = (K) => (t) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const [t0, v0] = K[i - 1], [t1, v1] = K[i], u = (t - t0) / (t1 - t0); return v0 + (v1 - v0) * u; } return K[K.length - 1][1]; };
const smoothLine = (K) => { const f0 = line(K); return (t) => { let s = 0; for (let i = -2; i <= 2; i++) s += f0(t + i * 0.012); return s / 5; }; };
const outer0 = smoothLine([[0, 0.38], [0.2, 0.41], [0.36, 0.47], [0.46, 0.555], [0.53, 0.66], [0.59, 0.81], [0.64, 0.95], [0.68, 1.03], [0.8, 1.2]]), ridge0 = smoothLine([[0, 0.2], [0.2, 0.225], [0.36, 0.285], [0.46, 0.35], [0.53, 0.43], [0.6, 0.55], [0.66, 0.68], [0.7, 0.775], [0.9, 1.0]]);
const leaf0 = line([[0, 0], [0.5, 0], [0.56, 0.06], [0.62, 0.17], [0.68, 0.29], [0.74, 0.395], [0.78, 0.44], [0.81, 0.452], [0.84, 0.435], [0.88, 0.355], [0.91, 0.25], [0.94, 0.14], [0.97, 0.06], [1, 0]]);
const roundTip = (t, top, len) => (t <= top - len ? 1 : t >= top ? 0 : Math.sqrt(1 - Math.pow((t - top + len) / len, 2)));
const T2 = 0.715, T1 = 0.8;                                                 // the tips of the outer and the inner fingers
const LINES = (t) => { const L = leaf0(t); let B = ridge0(Math.min(t, T1)), S = outer0(Math.min(t, T2));
  B = t > T2 - 0.012 ? L + (B * (t > T2 ? 0.985 : 1) - L) * roundTip(t, T1, 0.075) : B; B = Math.max(B, L);
  S = t >= T2 ? B : B + (S - B) * roundTip(t, T2, 0.07); return [L, B, Math.max(S, B)]; };
const RIDGE = 0.03, HTOP = 0.02;                                          // a ridge's half width (across), the carving's height in metres
const halfPalmette = (t) => {   // [across, height in metres] from the rib outward
  const H = HTOP * (0.72 + 0.28 * ss(0, 0.6, t)) * ss(-0.02, 0.012, t) * ss(1.0, 0.955, t), [L, B, S] = LINES(t), P = [[0, H * (L > 0.02 ? 0.86 : 1)]];
  const hollow = (a, b, deep) => { const w = b - a, r = Math.min(RIDGE, w * 0.24), d = deep * Math.min(1, w / 0.13); P.push([a + r, H * (1 - 0.72 * d)], [(a + b) / 2, H * (1 - d)], [b - r, H * (1 - 0.72 * d)]); };
  hollow(0, L, 0.62); P.push([L, H]); hollow(L, B, 0.8); P.push([B, H]); hollow(B, S, 0.8); P.push([S, H]); P.push([S + 0.02, 0]); return P;
};
const TIP = 0.965, TS = [0, 0.01, 0.03, 0.1, 0.18, 0.26, 0.33, 0.39, 0.44, 0.48, 0.51, 0.54, 0.565, 0.59, 0.61, 0.63, 0.645, 0.66, 0.672, 0.684, 0.694, 0.702, 0.708, 0.712, 0.7149, 0.7151, 0.725, 0.738, 0.75, 0.762, 0.772, 0.781, 0.788, 0.794, 0.7985, 0.8001, 0.81, 0.825, 0.84, 0.86, 0.88, 0.9, 0.92, 0.94, 0.955, 0.97, 0.985, 1].map((t) => t * TIP).concat(1), CS = [];
const HALF = Math.PI / 8, REACH = 0.352;                                  // radians from the rib to the outer finger's reach: neighbours all but touch
for (const T of TS) {
  const ring = [], t = T / TIP, H = halfPalmette(t);
  for (let k = 0; k < 8; k++) {
    const d = k * Math.PI / 4, side = []; let last = -1;
    for (const [a, h] of H) { last = Math.max(a * REACH, last + 0.0009); side.push([last, h]); }
    side.push([Math.max(last + 0.0009, mix(last, HALF, 0.6)), 0]);
    const pt = (s, [a, h]) => { const th = d + s * a, r = bellR(th, T) + h; return [r * Math.cos(th), r * Math.sin(th)]; };
    for (let i = side.length - 1; i > 0; i--) ring.push(pt(-1, side[i])); for (const q of side) ring.push(pt(1, q));
  }
  CS.push([bellZ(T), ring]);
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
shaft = ${shaft} | smooth(48)
foot = union([${drum},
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
