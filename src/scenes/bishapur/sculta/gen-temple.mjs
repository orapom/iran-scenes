// Writes temple.sculta: the carved stone of the Temple of Anahita for sculta (headless CSG): the bull brackets of the NW and SE walls
// whole (bullWhole: the measured sketch of 1936, s36-fig1-bull: 2.00 m long, 1.20 high in two courses of 0.65 and 0.55, standing out 1.20;
// its look after the restored profile of 1841, u-map-72: head bent to the chest, collar of curls, forelegs folded under), what is
// left of two of them today (stumpA, stumpB: u-map-57, 59) and the door frame (u-map-56, 57: opening 1.58 x 3.23, jambs 0.44 wide with a mitred
// head, a cavetto slab 3.2 long over it, worn round: b042, b088, f104). Layout and weathering are computed here and
// written as literal numbers (sculta has no seeded randomness); the modelling and booleans stay in sculta.
//   node src/scenes/bishapur/sculta/gen-temple.mjs
//   sculta eval --scene --no-strict -o /tmp/temple.glb src/scenes/bishapur/sculta/temple.sculta
//   node src/scenes/bishapur/sculta/convert.mjs /tmp/temple.glb temple-mesh.js
// Frame: Z up, metres; the wall's face at y = 0, the court on the side of -y; foot at z = 0, centred on x = 0.
import { writeFileSync } from 'node:fs';

let s = 11;
const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const f = (v) => (Math.abs(v) < 5e-4 ? 0 : +v.toFixed(4));
const sph = (r, x, y, z, q = 10) => `sphere(${f(r)}, segs=${q}, rings=${Math.max(6, q - 4)}, at=(${f(x)}, ${f(y)}, ${f(z)}))`;
// pits scattered over a box's faces (centre c, half sizes h), sunk a little into the surface
function pits(n, c, h, rLo, rHi, skipBottom = true) {
  const o = [];
  for (let i = 0; i < n; i++) {
    const face = Math.floor(rnd() * (skipBottom ? 5 : 6)), r = rLo + Math.pow(rnd(), 2) * (rHi - rLo);
    const p = [c[0] + (rnd() * 2 - 1) * h[0], c[1] + (rnd() * 2 - 1) * h[1], c[2] + (rnd() * 2 - 1) * h[2]];
    const ax = [0, 0, 1, 1, 2, 2][face], sg = face % 2 ? -1 : 1;
    if (ax === 2 && sg < 0 && skipBottom) continue;
    p[ax] = c[ax] + sg * (h[ax] + r * 0.4);
    o.push(sph(r, p[0], p[1], p[2], 8));
  }
  return o;
}

// ---- a bull bracket, whole: its block runs back into the wall, the forepart kneels over the court
function bullWhole() {
  s = 29;
  const el = (x, y, z, a, b, c, rx = 0) => `sphere(1, segs=22, rings=14) | scale(${f(a)}, ${f(b)}, ${f(c)}) | rot(${rx}, 0, 0) | move(${f(x)}, ${f(y)}, ${f(z)})`;
  const parts = [
    'box(0.86, 0.9, 1.2, at=(0, 0.42, 0.6))',                                   // the block in the wall
    'box(0.8, 0.62, 0.2, at=(0, -0.28, 1.1))',                                   // the flat bed for the beam
    el(0, -0.2, 0.62, 0.42, 0.52, 0.5), el(0, -0.5, 0.46, 0.36, 0.34, 0.34),       // body and chest
    el(0, -0.52, 0.86, 0.33, 0.36, 0.34),                                          // neck
    el(0, -0.86, 0.92, 0.215, 0.24, 0.22), el(0, -0.99, 0.72, 0.165, 0.2, 0.3, 18),   // skull; the face bent down
    el(0, -1.04, 0.5, 0.15, 0.15, 0.13),                                           // muzzle
    'box(0.27, 0.16, 0.12, rot=(0, 0, 0), at=(0, -0.99, 1.0))',                    // the brow
  ];
  for (const g of [-1, 1]) {
    parts.push(el(g * 0.3, -0.42, 0.4, 0.16, 0.34, 0.27), el(g * 0.27, -0.76, 0.2, 0.12, 0.3, 0.12), el(g * 0.27, -0.96, 0.13, 0.1, 0.13, 0.1), el(g * 0.27, -0.5, 0.07, 0.1, 0.3, 0.08));   // shoulder, foreleg folded, knee, hoof turned back
    parts.push(el(g * 0.16, -0.98, 0.86, 0.045, 0.05, 0.05), el(g * 0.27, -0.8, 1.0, 0.12, 0.05, 0.07), `cyl(0.045, 0.2, segs=10, axis=z, at=(${f(g * 0.15)}, -0.82, 1.14))`);   // eye, ear, horn (set in separately)
    for (let k = 0; k < 7; k++) { const a = -0.35 + k * 0.32; parts.push(sph(0.062, g * 0.3, -0.62 + 0.24 * Math.sin(a) * -1, 0.62 + 0.36 * Math.cos(a) * 0.9 - 0.02, 9)); }   // the collar's curls
  }
  for (let j = 0; j < 4; j++) for (let k = -2; k <= 2; k++) parts.push(sph(0.06, k * 0.1, -0.78 + Math.abs(k) * 0.05, 0.28 + j * 0.1, 8));   // the curls on the chest
  const cuts = ['box(1.4, 3, 0.4, at=(0, 0, 1.4))', 'box(1.4, 3, 0.4, at=(0, 0, -0.2))', 'box(1, 0.012, 1.4, at=(0, -2, 0.6))', ...pits(24, [0, -0.5, 0.6], [0.4, 0.6, 0.55], 0.008, 0.02)];
  for (const g of [-1, 1]) cuts.push(sph(0.03, g * 0.06, -1.18, 0.5, 8));   // nostrils
  return `bullWhole = union([${parts.join(',\n  ')}])
  | cut([${cuts.join(',\n  ')}])
  | remesh(voxel_size=0.02)
  | decimate(ratio=0.22)
  | smooth(8)`;
}

// ---- what is left of two of them (u-map-57, 59): the blocks behind the lost heads, 1.68 m from front to back, 0.2 of it over the court;
// A is 0.8 wide and 1.07 high in its two courses, B 0.95 x 0.62, the lower course only
function stump(name, w, h, seed) {
  s = seed; const parts = [`box(${w}, 1.68, ${f(Math.min(h, 0.6))}, at=(0, 0.64, ${f(Math.min(h, 0.6) / 2)}))`], cuts = [];
  if (h > 0.7) parts.push(`box(${f(w * 0.94)}, 1.5, ${f(h - 0.57)}, at=(0.02, 0.6, ${f(0.57 + (h - 0.57) / 2)}))`);
  cuts.push(`box(2, 0.6, 1) | rot(24, 8, 0) | move(0, -0.42, ${f(h * 0.62)})`, `box(0.7, 0.7, 0.7) | rot(20, 35, 30) | move(${f(w * 0.62)}, -0.1, ${f(h + 0.1)})`, `box(0.6, 0.6, 0.6) | rot(35, 20, 10) | move(${f(-w * 0.6)}, 1.45, ${f(h)})`);
  if (h > 0.7) cuts.push(`box(${f(w + 0.4)}, 2.2, 0.018, at=(0, 0.6, 0.585))`);   // the bed joint between the two courses
  for (let i = 0; i < 16; i++) cuts.push(sph(0.05 + rnd() * 0.09, (rnd() < 0.5 ? -1 : 1) * w / 2, -0.2 + rnd() * 1.68, rnd() * h, 10));
  cuts.push(...pits(70, [0, 0.64, h / 2], [w / 2, 0.84, h / 2], 0.02, 0.07));
  return `${name} = union([${parts.join(',\n  ')}])
  | cut([${cuts.join(',\n  ')}])
  | remesh(voxel_size=0.024)
  | decimate(ratio=0.2)
  | smooth(7)`;
}

// ---- the door frame: jambs 0.44 wide with a shallow splay round the opening, the head mitred into them, the slab over it a cavetto
// worn round, its top broken, a dark gap over it (b042, b088, f104)
function door() {
  s = 57;
  const W = 1.58, Hd = 3.23, J = 0.44, P = 0.03, O = W / 2 + J, top = 3.66, C0 = 3.62, C1 = 4.09;
  const parts = [
    `box(${J}, 0.34, ${top}, at=(${f(-W / 2 - J / 2)}, ${f(0.17 - P)}, ${f(top / 2)}))`, `box(${J}, 0.34, ${top}, at=(${f(W / 2 + J / 2)}, ${f(0.17 - P)}, ${f(top / 2)}))`,
    `box(${f(W + 0.1)}, 0.34, ${f(top - Hd)}, at=(0, ${f(0.17 - P)}, ${f((top + Hd) / 2)}))`,
    // the slab: a section swept along x (y out, z up)
    `extrude2d([(0.25, ${C0}), (-0.03, ${C0}), (-0.06, ${f(C0 + 0.1)}), (-0.12, ${f(C0 + 0.2)}), (-0.21, ${f(C0 + 0.28)}), (-0.25, ${f(C0 + 0.33)}), (-0.24, ${f(C1 - 0.06)}), (-0.16, ${C1}), (0.25, ${C1})], 0, 3.18) | rot(90, 0, 90) | move(-1.6, 0, 0)`,
  ];
  const cuts = [`box(${W}, 1.6, ${f(Hd * 2)}, at=(0, 0.2, 0))`];
  // the splay: the frame's inner edge cut back on a slant, mitred at the corners
  for (const g of [-1, 1]) cuts.push(`box(0.16, 0.16, ${f(Hd * 2 + 0.1)}) | rot(0, 0, 45) | move(${f(g * W / 2)}, ${f(-P - 0.02)}, 0)`);
  cuts.push(`box(${f(W + 0.1)}, 0.16, 0.16) | rot(45, 0, 0) | move(0, ${f(-P - 0.02)}, ${Hd})`);
  for (const g of [-1, 1]) cuts.push(`box(0.62, 0.05, 0.012) | rot(0, ${g * 44}, 0) | move(${f(g * (W / 2 + J / 2))}, ${f(-P)}, ${f(Hd + 0.21)})`);   // the mitre's joint
  cuts.push(`box(${f(W + 2 * J + 0.1)}, 0.05, 0.014, at=(0, ${f(-P)}, ${f(C0 - 0.005)}))`);
  // worn: arrises chipped, the slab's edge gone in shallow scoops, its ends rounded and one corner lost
  for (let i = 0; i < 34; i++) { const xe = (rnd() < 0.5 ? -1 : 1) * (rnd() < 0.6 ? W / 2 + 0.06 : O), z = rnd() * Hd; cuts.push(sph(0.025 + Math.pow(rnd(), 2) * 0.08, xe, -P, z, 8)); }
  for (let i = 0; i < 22; i++) { const x = (rnd() * 2 - 1) * 1.55; cuts.push(sph(0.07 + rnd() * 0.12, x, -0.3 - rnd() * 0.04, C0 + 0.24 + rnd() * 0.26, 10)); }
  for (let i = 0; i < 9; i++) cuts.push(sph(0.1 + rnd() * 0.1, (rnd() * 2 - 1) * 1.5, -0.14 + rnd() * 0.1, C1 + 0.07, 10));
  cuts.push(sph(0.24, -1.62, -0.3, C1 - 0.05, 12), sph(0.17, 1.64, -0.24, C0 + 0.2, 12), sph(0.2, 1.6, -0.3, C1, 12));
  cuts.push(...pits(110, [0, -P, Hd / 2 + 0.4], [O, 0.02, Hd / 2 + 0.5], 0.012, 0.04));
  const mk = (name, C) => `${name} = union([${parts.join(',\n  ')}])
  | cut([${C.join(',\n  ')}])
  | remesh(voxel_size=0.02)
  | decimate(ratio=0.16)
  | smooth(6)`;
  return mk('door', cuts) + '\n\n' + mk('doorWhole', cuts.slice(0, 7));
}

const out = `# GENERATED by gen-temple.mjs: edit that, not this. Temple of Anahita, Bishapur: the whole bull bracket (bullWhole), what is left of
# two (stumpA, stumpB), the door frame today (door) and new (doorWhole). Z up, metres.
${bullWhole()}

${stump('stumpA', 0.8, 1.07, 41)}

${stump('stumpB', 0.95, 0.62, 43)}

${door()}
`;
writeFileSync(new URL('./temple.sculta', import.meta.url), out);
console.log(`temple.sculta: ${out.length} bytes`);
