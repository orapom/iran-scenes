// Writes cols.sculta: the carved and broken stone of Bishapur's two votive columns for sculta (headless CSG): the
// N column's worn Corinthian capital, the S column's broken capital (a lump), and the two attic bases with their
// plinths. sculta's language has no indexing or seeded randomness, so the layout and the weathering (pits, chips,
// broken corners) are computed here and written out as literal numbers; the modelling and booleans stay in sculta.
//   node src/scenes/bishapur/sculta/gen-cols.mjs
//   sculta eval --scene --no-strict -o /tmp/cols.glb src/scenes/bishapur/sculta/cols.sculta
//   node src/scenes/bishapur/sculta/convert.mjs /tmp/cols.glb
// Frame: Z up, metres, each part on the column's axis, its foot at z = 0.
// Measured on the photos against the shaft's 0.70 m foot (b106, b041, b023, b132, f020):
// - capital 0.74 m high on a 0.60 m shaft top: a bell, two rows of 8 acanthus leaves (the lower ~0.3 m, the upper
//   reaching ~0.56 m), corner volutes under the abacus, an abacus ~1.03 m across with concave sides and clipped
//   corners, a small flower in the middle of each side; all worn soft, leaf tips and abacus corners broken (b132);
// - the S column's capital is a broken lump ~0.55 m high, wider than the shaft and overhanging to one side (b041,
//   b023): the same capital with most of its leaves and two abacus corners gone;
// - attic base: a square plinth ~1.05 m, 0.14 m high, then torus, scotia and a smaller torus, 0.30 m, up to the
//   shaft's foot (b041, b106); chipped round the lower torus and at the plinth's corners.
import { writeFileSync } from 'node:fs';

let s = 7;
const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const f = (v) => (Math.abs(v) < 5e-4 ? 0 : +v.toFixed(4));
const P = (a) => '[' + a.map((p) => '(' + p.map(f).join(', ') + ')').join(', ') + ']';
const D = Math.PI / 180;

// ---- the bell's radius at height z (0.30 at the astragal, flaring to 0.40 under the abacus)
const bellR = (z) => 0.30 + 0.045 * Math.pow(Math.min(1, z / 0.62), 1.6);
const bell = `revolve(${P([[0, -0.02], [0.30, -0.02], [0.305, 0.1], [0.315, 0.25], [0.322, 0.4], [0.335, 0.52], [0.348, 0.6], [0.36, 0.645], [0, 0.645]])}, segs=40)`;

// an acanthus leaf in its own frame (x out from the bell, y along the bell, z up), lofted from crescent sections:
// [z, width, out-lean]; the tip leans out and over
function leaf(z0, H, W, ang) {
  const secs = [[0, 0.8, 0], [0.25, 1, 0.05], [0.5, 1, 0.16], [0.72, 0.92, 0.36], [0.88, 0.72, 0.62], [1, 0.42, 0.85]];
  const out = secs.map(([t, w, o]) => {
    const z = z0 + t * H, r0 = bellR(z) - 0.03, ww = W * w, lean = o * 0.11 * (H / 0.32), th = 0.1 - 0.02 * t, pts = [];
    for (let i = 0; i <= 6; i++) { const u = -1 + 2 * i / 6; pts.push([r0 + lean + th - 0.03 * u * u, ww / 2 * u]); }
    for (let i = 6; i >= 0; i--) { const u = -1 + 2 * i / 6; pts.push([r0 + lean - 0.03 * u * u - 0.012, ww / 2 * u * 0.96]); }
    return `(${f(z)}, ${P(pts)})`;
  });
  const zt = z0 + 0.86 * H, rt = bellR(zt) + 0.62 * 0.11 * (H / 0.32) + 0.04;   // the leaf's curled tip: a bulging lobe
  return `union([loft([${out.join(', ')}]), sphere(${f(W * 0.27)}, segs=12, rings=8, at=(${f(rt - 0.01)}, 0, ${f(zt)})), sphere(${f(W * 0.2)}, segs=10, rings=6, at=(${f(rt - 0.03)}, ${f(W * 0.26)}, ${f(zt - 0.05)})), sphere(${f(W * 0.2)}, segs=10, rings=6, at=(${f(rt - 0.03)}, ${f(-W * 0.26)}, ${f(zt - 0.05)}))]) | rot(0, 0, ${f(ang)})`;
}
const leaves = (rows) => rows.flatMap(([z0, H, W, a0]) => Array.from({ length: 8 }, (_, i) => leaf(z0, H, W, a0 + i * 45)));
const lowRow = [0.0, 0.3, 0.25, 0], highRow = [0.14, 0.42, 0.25, 22.5];

// corner volutes (a torus coiled under each abacus corner, seen from the side) with their stalks, and smaller
// helices on each face
function volutes(scale = 1) {
  const o = [];
  for (let i = 0; i < 4; i++) {
    const a = (45 + i * 90) * D, c = Math.cos(a), sn = Math.sin(a), r = 0.43;
    o.push(`cyl(${f(0.075 * scale)}, 0.07, segs=16, axis=x) | rot(0, 0, ${f(a / D)}) | move(${f(c * r)}, ${f(sn * r)}, 0.575)`);
    o.push(`torus(${f(0.05 * scale)}, ${f(0.025 * scale)}, segs=14, rings=8) | rot(0, 90, ${f(a / D)}) | move(${f(c * (r + 0.035))}, ${f(sn * (r + 0.035))}, 0.575)`);
    o.push(`tube(${P([[c * 0.3, sn * 0.3, 0.42], [c * 0.34, sn * 0.34, 0.5], [c * 0.37, sn * 0.37, 0.56]])}, r=0.028)`);
    const b = (i * 90) * D, cb = Math.cos(b), sb = Math.sin(b);
    o.push(`torus(0.032, 0.018, segs=12, rings=6) | rot(90, 0, ${f(b / D + 90)}) | move(${f(cb * 0.345)}, ${f(sb * 0.345)}, 0.585)`);
  }
  return o;
}
// the abacus: concave sides, clipped corners, a flower on each side
const abacus = [
  `box(0.86, 0.86, 0.135, at=(0, 0, 0.675)) | cut([${[0, 90, 180, 270].map((d) => `cyl(0.86, 0.25, segs=64, at=(${f(Math.cos(d * D) * 1.25)}, ${f(Math.sin(d * D) * 1.25)}, 0.675))`).join(', ')}]) | intersect(box(1.17, 1.17, 0.25, at=(0, 0, 0.675), rot=(0, 0, 45)))`,
  ...[0, 90, 180, 270].map((d) => `sphere(0.045, segs=12, rings=8, at=(${f(Math.cos(d * D) * 0.37)}, ${f(Math.sin(d * D) * 0.37)}, 0.7))`),
];

// weathering: pits over the outer envelope, chips off leaf tips and the abacus' corners
function pits(n, zLo, zHi, rLo, rHi, envR) {
  const o = [];
  for (let i = 0; i < n; i++) {
    const a = rnd() * 2 * Math.PI, z = zLo + rnd() * (zHi - zLo), r = rLo + Math.pow(rnd(), 2) * (rHi - rLo), R = envR(z) + r * 0.35;
    o.push(`sphere(${f(r)}, segs=10, rings=6, at=(${f(Math.cos(a) * R)}, ${f(Math.sin(a) * R)}, ${f(z)}))`);
  }
  return o;
}
const env = (z) => (z > 0.62 ? 0.53 : bellR(z) + 0.06 + 0.06 * Math.min(1, z / 0.5));
const cornerChips = (list) => list.map(([d, r, dz]) => `sphere(${f(r)}, segs=12, rings=8, at=(${f(Math.cos(d * D) * 0.63)}, ${f(Math.sin(d * D) * 0.63)}, ${f(0.72 + dz)}))`);

const capN = `capN = union([${[bell, ...leaves([lowRow, highRow]), ...volutes(), ...abacus].join(',\n  ')}])
  | cut([${[...pits(70, 0.05, 0.74, 0.02, 0.06, env), ...cornerChips([[45, 0.2, 0.03], [135, 0.15, 0.05], [-45, 0.24, 0.0], [225, 0.17, 0.04], [100, 0.09, 0.09], [-10, 0.1, 0.1], [160, 0.13, 0.08], [290, 0.12, 0.07], [20, 0.11, 0.06]]),
    ...Array.from({ length: 7 }, (_, i) => { const a = (i * 51 + 12) * D, R = 0.36 + rnd() * 0.1; return `sphere(${f(0.05 + rnd() * 0.04)}, segs=10, rings=6, at=(${f(Math.cos(a) * R)}, ${f(Math.sin(a) * R)}, ${f(0.755 + rnd() * 0.02)}))`; }),
    ...Array.from({ length: 6 }, (_, i) => { const a = (i * 67 + 20) * D; return `sphere(${f(0.06 + rnd() * 0.05)}, segs=10, rings=6, at=(${f(Math.cos(a) * 0.48)}, ${f(Math.sin(a) * 0.48)}, ${f(0.5 + rnd() * 0.1)}))`; })].join(',\n  ')}])
  | remesh(voxel_size=0.016)
  | decimate(ratio=0.22)
  | smooth(40)`;

// the broken capital (b041, b070, b010; rewritten in columns pass 5: the round knob read as an egg): what stands is
// the lower bell with the worn stubs of its lower leaf row, barely wider than the shaft's top (~0.68 m across), and
// over it a broken block ~0.74 m across that overhangs the shaft a little on one side; its top is one slanting flat
// fracture (high on the overhanging side), one side is sheared off flat, one top edge broken away at ~45 degrees,
// the rims chipped and the whole pitted. About 0.6 m high. Facets kept sharp (light smoothing only).
function lump() {
  s = 99;
  const prof = [[0, -0.02], [0.3, -0.02], [0.305, 0.06], [0.318, 0.16], [0.335, 0.26], [0.352, 0.34], [0.362, 0.42], [0.365, 0.5], [0, 0.5]];
  const parts = [`revolve(${P(prof)}, segs=40)`];
  // the stubs of the lower leaves: worn swellings round the bell
  for (let i = 0; i < 8; i++) { const a = (i * 45 + 10) * D, z = 0.14 + rnd() * 0.06, r = 0.07 + rnd() * 0.03; parts.push(`sphere(${f(r)}, segs=12, rings=8, at=(${f(Math.cos(a) * 0.29)}, ${f(Math.sin(a) * 0.29)}, ${f(z)}))`); }
  // the upper block (the abacus zone with the volutes gone), offset to overhang on +x
  parts.push('box(0.64, 0.6, 0.3, at=(0.035, 0.01, 0.47), rot=(0, 0, 17))');
  parts.push('sphere(0.12, segs=14, rings=10, at=(0.24, 0.1, 0.44))', 'sphere(0.1, segs=12, rings=8, at=(0.19, -0.17, 0.42))');
  const cuts = [];
  cuts.push('box(1.6, 1.6, 1) | rot(-5, 21, 0) | move(0, 0, 1.08)');            // the slanting top fracture, high on +x
  cuts.push('box(1, 1.6, 1.6) | rot(0, -6, 8) | move(-0.82, 0, 0.5)');           // the side sheared off flat (-x)
  cuts.push('box(1, 1.6, 1) | rot(0, 45, 75) | move(0.05, -0.64, 0.92)');         // a top edge broken away
  cuts.push('box(0.5, 0.5, 0.5) | rot(30, 40, 10) | move(0.42, 0.38, 0.62)');    // a corner gone
  for (let i = 0; i < 12; i++) { const a = rnd() * 2 * Math.PI, r = 0.04 + rnd() * 0.07, z = 0.32 + rnd() * 0.26; cuts.push(`sphere(${f(r)}, segs=12, rings=8, at=(${f(0.04 + Math.cos(a) * (0.4 + r * 0.3))}, ${f(Math.sin(a) * (0.38 + r * 0.3))}, ${f(z)}))`); }
  cuts.push(...pits(90, 0.03, 0.6, 0.015, 0.05, (z) => (z > 0.33 ? 0.39 : 0.33)));
  return `capS = union([${parts.join(',\n  ')}])
  | cut([${cuts.join(',\n  ')}])
  | remesh(voxel_size=0.016)
  | decimate(ratio=0.35)
  | smooth(8)`;
}
const capS = lump();

// attic base: plinth, torus, scotia, torus, up to the shaft's 0.35 m foot radius
// (pass 5: b041 shows the moulded base on a separate square slab ~1.3 m across and ~0.28 m high, the mouldings above
// it only ~0.24 m: the plinth is now that slab, the torus bulkier)
const prof = [[0, 0.27], [0.45, 0.27], [0.49, 0.285], [0.505, 0.31], [0.505, 0.335], [0.49, 0.36], [0.46, 0.372], [0.43, 0.378], [0.405, 0.39],
  [0.398, 0.405], [0.408, 0.418], [0.425, 0.43], [0.43, 0.445], [0.42, 0.462], [0.395, 0.474], [0.37, 0.482], [0.36, 0.495], [0.355, 0.51], [0, 0.51]];
function base(name, seed, nChip, corners) {
  s = seed;
  const ch = [];
  for (let i = 0; i < nChip; i++) { const a = rnd() * 2 * Math.PI, z = 0.29 + rnd() * 0.17, r = 0.03 + Math.pow(rnd(), 2) * 0.06, R = (z < 0.37 ? 0.5 : 0.43) + r * 0.3; ch.push(`sphere(${f(r)}, segs=10, rings=6, at=(${f(Math.cos(a) * R)}, ${f(Math.sin(a) * R)}, ${f(z)}))`); }
  for (const [cx, cy, r] of corners) ch.push(`sphere(${f(r)}, segs=12, rings=8, at=(${f(cx * 0.65)}, ${f(cy * 0.65)}, 0.27))`);
  for (let i = 0; i < 14; i++) { const e = Math.floor(rnd() * 4), t = rnd() * 2 - 1, r = 0.02 + rnd() * 0.035; const x = e < 2 ? t * 0.64 : (e === 2 ? 0.65 : -0.65), y = e < 2 ? (e === 0 ? 0.65 : -0.65) : t * 0.64; ch.push(`sphere(${f(r + 0.01)}, segs=8, rings=6, at=(${f(x)}, ${f(y)}, ${f(rnd() < 0.6 ? 0.27 : 0.0)}))`); }
  return `${name} = union([box(1.3, 1.3, 0.29, at=(0, 0, 0.135)), revolve(${P(prof)}, segs=48)])
  | cut([${ch.join(',\n  ')}])
  | remesh(voxel_size=0.02)
  | decimate(ratio=0.2)
  | smooth(12)`;
}

const out = `# GENERATED by gen-cols.mjs: edit that, not this. Bishapur's votive columns: the N column's worn Corinthian
# capital (capN), the S column's broken capital (capS), the attic bases (baseN, baseS). Z up, metres, each part's
# foot at z = 0 on the column's axis.
${capN}

${capS}

${base('baseN', 31, 16, [[1, 1, 0.12], [-1, 1, 0.07]])}

${base('baseS', 57, 26, [[1, -1, 0.16], [-1, -1, 0.1], [1, 1, 0.08]])}
`;
writeFileSync(new URL('./cols.sculta', import.meta.url), out);
console.log(`cols.sculta: ${out.length} bytes`);
