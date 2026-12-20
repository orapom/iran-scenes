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
  | cut([${[...pits(70, 0.05, 0.74, 0.02, 0.06, env), ...cornerChips([[45, 0.2, 0.03], [135, 0.15, 0.05], [-45, 0.24, 0.0], [225, 0.17, 0.04], [100, 0.09, 0.09], [-10, 0.1, 0.1]]),
    ...Array.from({ length: 6 }, (_, i) => { const a = (i * 67 + 20) * D; return `sphere(${f(0.06 + rnd() * 0.05)}, segs=10, rings=6, at=(${f(Math.cos(a) * 0.48)}, ${f(Math.sin(a) * 0.48)}, ${f(0.5 + rnd() * 0.1)}))`; })].join(',\n  ')}])
  | remesh(voxel_size=0.016)
  | decimate(ratio=0.22)
  | smooth(40)`;

// the broken capital: the same core, its leaves mostly gone, the abacus kept on one side only and overhanging
function lump() {
  s = 99;
  const parts = [bell, ...leaves([lowRow])];
  // the broken mass: the abacus' remnant and the upper leaves fused into rough lobes, overhanging to the S-W side
  // broken blocks of the capital's upper part, fused and overhanging to one side
  const lobes = [[0.08, 0.0, 0.62, 0.78, 0.72, 0.3], [0.24, -0.18, 0.66, 0.5, 0.46, 0.34], [-0.12, 0.1, 0.7, 0.5, 0.5, 0.26], [0.1, 0.02, 0.8, 0.46, 0.42, 0.2]];
  for (const [x, y, z, a, b, c] of lobes) parts.push(`box(${f(a)}, ${f(b)}, ${f(c)}) | rot(${f(rnd() * 16 - 8)}, ${f(rnd() * 16 - 8)}, ${f(rnd() * 90)}) | move(${f(x)}, ${f(y)}, ${f(z)})`);
  const cuts = [];
  // planar fractures: big boxes cutting the lumps at random tilts round the edge and over the top
  for (let i = 0; i < 9; i++) { const a = rnd() * 2 * Math.PI, d = 0.42 + rnd() * 0.14; cuts.push(`box(1, 1, 1) | rot(${f(rnd() * 50 - 25)}, ${f(rnd() * 50 - 25)}, ${f(a / D)}) | move(${f(Math.cos(a) * (d + 0.5) + 0.06)}, ${f(Math.sin(a) * (d + 0.5))}, ${f(0.55 + rnd() * 0.35)})`); }
  for (let i = 0; i < 3; i++) cuts.push(`box(1.4, 1.4, 1) | rot(${f(rnd() * 30 - 15)}, ${f(rnd() * 30 - 15)}, 0) | move(${f(rnd() * 0.4 - 0.2)}, ${f(rnd() * 0.4 - 0.2)}, ${f(1.32 + rnd() * 0.1)})`);
  for (let i = 0; i < 6; i++) { const a = rnd() * 2 * Math.PI, r = 0.1 + rnd() * 0.12; cuts.push(`sphere(${f(r)}, segs=12, rings=8, at=(${f(Math.cos(a) * 0.62 + 0.08)}, ${f(Math.sin(a) * 0.55)}, ${f(0.55 + rnd() * 0.3)}))`); }
  for (let i = 0; i < 7; i++) { const a = rnd() * 2 * Math.PI, R = rnd() * 0.35, r = 0.12 + rnd() * 0.12; cuts.push(`sphere(${f(r)}, segs=12, rings=8, at=(${f(Math.cos(a) * R + 0.08)}, ${f(Math.sin(a) * R)}, ${f(0.86 + r * 0.5 + rnd() * 0.04)}))`); }
  cuts.push(...pits(50, 0.05, 0.8, 0.025, 0.07, (z) => (z > 0.45 ? 0.5 : bellR(z) + 0.06)));
  return `capS = union([${parts.join(',\n  ')}])
  | cut([${cuts.join(',\n  ')}])
  | intersect(cyl(0.4, 3, segs=11, at=(0.03, 0, 0.5)))
  | intersect(sphere(0.62, segs=24, rings=16, at=(0.03, 0, 0.3)))
  | cut(pipe(1.2, 0.3, 0.4) | move(0.02, 0.02, 0.78))
  | remesh(voxel_size=0.03)
  | decimate(ratio=0.6)
  | smooth(35)`;
}
const capS = lump();

// attic base: plinth, torus, scotia, torus, up to the shaft's 0.35 m foot radius
const prof = [[0, 0.135], [0.47, 0.135], [0.5, 0.15], [0.515, 0.18], [0.515, 0.21], [0.5, 0.24], [0.47, 0.255], [0.44, 0.262], [0.415, 0.28],
  [0.405, 0.3], [0.415, 0.315], [0.43, 0.33], [0.435, 0.35], [0.425, 0.375], [0.4, 0.39], [0.37, 0.405], [0.36, 0.43], [0.355, 0.47], [0, 0.47]];
function base(name, seed, nChip, corners) {
  s = seed;
  const ch = [];
  for (let i = 0; i < nChip; i++) { const a = rnd() * 2 * Math.PI, z = 0.17 + rnd() * 0.2, r = 0.035 + Math.pow(rnd(), 2) * 0.07, R = (z < 0.27 ? 0.52 : 0.44) + r * 0.3; ch.push(`sphere(${f(r)}, segs=10, rings=6, at=(${f(Math.cos(a) * R)}, ${f(Math.sin(a) * R)}, ${f(z)}))`); }
  for (const [cx, cy, r] of corners) ch.push(`sphere(${f(r)}, segs=12, rings=8, at=(${f(cx * 0.53)}, ${f(cy * 0.53)}, 0.14))`);
  for (let i = 0; i < 14; i++) { const e = Math.floor(rnd() * 4), t = rnd() * 2 - 1, r = 0.02 + rnd() * 0.035; const x = e < 2 ? t * 0.52 : (e === 2 ? 0.53 : -0.53), y = e < 2 ? (e === 0 ? 0.53 : -0.53) : t * 0.52; ch.push(`sphere(${f(r)}, segs=8, rings=6, at=(${f(x)}, ${f(y)}, ${f(rnd() < 0.6 ? 0.135 : 0.0)}))`); }
  return `${name} = union([box(1.06, 1.06, 0.15, at=(0, 0, 0.065)), revolve(${P(prof)}, segs=48)])
  | cut([${ch.join(',\n  ')}])
  | smooth(35)`;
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
