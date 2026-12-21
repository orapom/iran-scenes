// Writes temple.sculta: the carved and broken stone of the Temple of Anahita for sculta (headless CSG): the worn
// double-bull capital lying on the SW gable's top (b009, b044, f188, f203: a rough block ~1.4 m with a broken head;
// from the court it shows as the two stumps of f272) and the door frame: two monolithic jambs, the lintel and
// the moulded cornice over it (f104, f272, b088), worn soft and chipped. Layout and weathering are computed here and
// written as literal numbers (sculta has no seeded randomness); the modelling and booleans stay in sculta.
//   node src/scenes/bishapur/sculta/gen-temple.mjs
//   sculta eval --scene --no-strict -o /tmp/temple.glb src/scenes/bishapur/sculta/temple.sculta
//   node src/scenes/bishapur/sculta/convert.mjs /tmp/temple.glb temple-mesh.js
// Frame: Z up, metres. The capital and stumps: centred on x = y = 0, foot at z = 0, long axis along x. The door:
// the opening centred on x = 0, the wall face at y = 0 (the frame stands proud towards -y), foot at z = 0.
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

// ---- the bull capital: a saddle block with a bull's forepart at each end (back to back, as on the palace's other
// capitals), lying on the gable's top; one head and most of the legs broken off, the whole worn to lumps
function bull() {
  s = 23;
  const parts = [
    'box(0.62, 0.66, 0.5, at=(0, 0, 0.27))',                       // the saddle between the two foreparts
    'box(0.7, 0.72, 0.18, at=(0, 0, 0.09))',                       // the plinth it lies on
  ];
  for (const sg of [-1, 1]) {
    parts.push(`box(0.46, 0.62, 0.62, at=(${f(sg * 0.5)}, 0, 0.42))`);           // shoulders and chest
    parts.push(sph(0.33, sg * 0.56, 0, 0.5, 16));                                  // the chest rounded
    parts.push(`box(0.34, 0.5, 0.2, at=(${f(sg * 0.6)}, 0, 0.12))`);              // the folded forelegs under it
    if (sg > 0) {   // the surviving head and neck, worn: a lump leaning out and down
      parts.push(sph(0.24, 0.84, 0.0, 0.66, 14), sph(0.19, 0.98, 0.0, 0.58, 12), `box(0.2, 0.3, 0.26, at=(1.06, 0, 0.5), rot=(0, 25, 0))`);
      parts.push(sph(0.09, 0.84, 0.2, 0.84, 10), sph(0.09, 0.84, -0.2, 0.84, 10));   // stumps of the horns/ears
    }
  }
  const cuts = [
    'box(0.8, 1.2, 1.2) | rot(0, -38, 8) | move(-1.08, 0, 0.62)',      // the other head and chest sheared off
    'box(1.6, 1.2, 0.6) | rot(14, 6, 0) | move(-0.1, 0.62, 0.98)',      // a long fracture along the top's back
    'box(0.5, 0.5, 0.5) | rot(30, 20, 40) | move(0.55, -0.46, 0.06)',   // a foot of the plinth gone
    ...pits(110, [0, 0, 0.45], [0.9, 0.36, 0.42], 0.03, 0.09),
  ];
  for (let i = 0; i < 10; i++) cuts.push(sph(0.07 + rnd() * 0.09, (rnd() * 2 - 1) * 0.8, (rnd() < 0.5 ? -1 : 1) * 0.36, 0.2 + rnd() * 0.6, 10));
  return `bull = union([${parts.join(',\n  ')}])
  | cut([${cuts.join(',\n  ')}])
  | remesh(voxel_size=0.025)
  | decimate(ratio=0.18)
  | smooth(10)`;
}

// ---- the whole capital (the «کامل» state): the same saddle and foreparts, both heads with their horns and ears, the
// forelegs folded under, the surface dressed but soft (Sasanian bull imposts on the palace's model, Persepolis's
// type); no breaks. Only a few shallow pits: new stone
function bullWhole() {
  s = 29;
  const parts = [
    'box(0.62, 0.66, 0.5, at=(0, 0, 0.27))',
    'box(0.7, 0.72, 0.18, at=(0, 0, 0.09))',
  ];
  for (const sg of [-1, 1]) {
    parts.push(`box(0.46, 0.62, 0.62, at=(${f(sg * 0.5)}, 0, 0.42))`);
    parts.push(sph(0.33, sg * 0.56, 0, 0.5, 18));
    parts.push(`box(0.34, 0.5, 0.2, at=(${f(sg * 0.6)}, 0, 0.12))`);
    parts.push(`box(0.16, 0.18, 0.12, at=(${f(sg * 0.8)}, 0.14, 0.08))`, `box(0.16, 0.18, 0.12, at=(${f(sg * 0.8)}, -0.14, 0.08))`);   // hooves
    parts.push(sph(0.24, sg * 0.84, 0, 0.68, 16), sph(0.19, sg * 0.99, 0, 0.6, 14), `box(0.2, 0.28, 0.24, at=(${f(sg * 1.08)}, 0, 0.52), rot=(0, ${sg * 25}, 0))`);   // neck, head, muzzle
    parts.push(sph(0.08, sg * 0.86, 0.21, 0.83, 10), sph(0.08, sg * 0.86, -0.21, 0.83, 10));   // ears
    parts.push(`cyl(0.04, 0.34, segs=10, axis=y, at=(${f(sg * 0.9)}, 0, 0.9))`);   // the horns' bar
    parts.push(`cyl(0.035, 0.16, segs=8, axis=z, at=(${f(sg * 0.92)}, 0.17, 0.97))`, `cyl(0.035, 0.16, segs=8, axis=z, at=(${f(sg * 0.92)}, -0.17, 0.97))`);
    parts.push(`box(0.1, 0.5, 0.36, at=(${f(sg * 0.66)}, 0, 0.36))`);   // the collar of curls (a plain band)
  }
  const cuts = [...pits(30, [0, 0, 0.45], [0.9, 0.36, 0.42], 0.01, 0.03)];
  return `bullWhole = union([${parts.join(',\n  ')}])
  | cut([${cuts.join(',\n  ')}])
  | remesh(voxel_size=0.022)
  | decimate(ratio=0.2)
  | smooth(5)`;
}

// ---- the two stumps on the SW gable's top, court side (b081, f272, b066): rough uprights ~0.6 x 0.6 x 0.7, 1.4 m
// apart (centres), broken tops: what is left of the capital's two foreparts
function stumps() {
  s = 41;
  const parts = [], cuts = [];
  for (const [x, h, tilt] of [[-0.7, 0.74, 9], [0.7, 0.66, -14]]) {
    parts.push(`box(0.6, 0.6, ${f(h)}, at=(${f(x)}, 0, ${f(h / 2)}))`);
    cuts.push(`box(1, 1, 0.6) | rot(${f(rnd() * 20 - 10)}, ${f(tilt)}, 0) | move(${f(x)}, 0, ${f(h + 0.18)})`);   // the broken top
    cuts.push(...pits(28, [x, 0, h / 2], [0.3, 0.3, h / 2], 0.025, 0.08));
    for (let i = 0; i < 3; i++) cuts.push(sph(0.08 + rnd() * 0.08, x + (rnd() < 0.5 ? -0.3 : 0.3), (rnd() < 0.5 ? -0.3 : 0.3), h * (0.4 + rnd() * 0.6), 10));
  }
  parts.push('box(2.2, 0.7, 0.12, at=(0, 0, 0.0))');   // the bed they stand on (merges into the top course)
  return `stumps = union([${parts.join(',\n  ')}])
  | cut([${cuts.join(',\n  ')}])
  | remesh(voxel_size=0.022)
  | decimate(ratio=0.2)
  | smooth(8)`;
}

// ---- the door frame (f104, f272, b088): opening 1.14 x 2.5; jambs 0.36 wide standing 0.05 proud; lintel 2.0 x 0.5;
// the cornice over it projecting ~0.22: a fillet, a half-round, a cavetto and a flat crown slab, 2.5 m long
function door() {
  s = 57;
  const W = 1.14, Hd = 2.5, J = 0.36, P = 0.05;
  const parts = [
    `box(${J}, ${0.3 + P}, ${Hd}, at=(${f(-W / 2 - J / 2)}, ${f(0.15 - P / 2)}, ${f(Hd / 2)}))`,
    `box(${J}, ${0.3 + P}, ${Hd}, at=(${f(W / 2 + J / 2)}, ${f(0.15 - P / 2)}, ${f(Hd / 2)}))`,
    `box(${f(W + 2 * J + 0.06)}, ${0.3 + P}, 0.5, at=(0, ${f(0.15 - P / 2)}, ${f(Hd + 0.25 - 0.02)}))`,   // lintel
    // cornice (bottom up): fillet, half-round, cavetto (a box cut by a cylinder), crown slab
    `box(2.2, 0.16, 0.08, at=(0, ${f(-P - 0.05)}, ${f(Hd + 0.52)}))`,
    `cyl(0.07, 2.25, segs=16, axis=x, at=(0, ${f(-P - 0.09)}, ${f(Hd + 0.62)}))`,
    `box(2.35, 0.3, 0.2, at=(0, ${f(-P - 0.02)}, ${f(Hd + 0.78)})) | cut([cyl(0.2, 2.5, segs=24, axis=x, at=(0, ${f(-P - 0.2)}, ${f(Hd + 0.68)}))])`,
    `box(2.5, 0.36, 0.13, at=(0, ${f(-P - 0.04)}, ${f(Hd + 0.94)}))`,
    `box(2.5, 0.4, 0.4, at=(0, 0.2, ${f(Hd + 0.75)}))`,   // the cornice's tail in the wall (hidden)
  ];
  const cuts = [`box(${W}, 1.2, ${Hd}, at=(0, 0.2, ${f(Hd / 2 - 0.01)}))`];   // keep the opening clear
  // chips: the jambs' arrises, the cornice's ends and corners; the crown's front edge worn back
  for (let i = 0; i < 26; i++) { const sx = rnd() < 0.5 ? -1 : 1, xe = sx * (W / 2 + (rnd() < 0.5 ? 0 : J)), z = rnd() * Hd; cuts.push(sph(0.025 + Math.pow(rnd(), 2) * 0.07, xe, -P, z, 8)); }
  for (let i = 0; i < 16; i++) { const x = (rnd() * 2 - 1) * 1.25, z = Hd + 0.5 + rnd() * 0.5; cuts.push(sph(0.03 + Math.pow(rnd(), 2) * 0.08, x, -P - 0.22 + rnd() * 0.08, z, 8)); }
  cuts.push(sph(0.22, -1.25, -0.22, Hd + 0.9, 12), sph(0.16, 1.22, -0.2, Hd + 0.64, 12));   // broken cornice ends
  cuts.push(...pits(70, [0, -P, Hd / 2 + 0.4], [1.0, 0.02, Hd / 2 + 0.5], 0.015, 0.045));
  return `door = union([${parts.join(',\n  ')}])
  | cut([${cuts.join(',\n  ')}])
  | remesh(voxel_size=0.018)
  | decimate(ratio=0.16)
  | smooth(6)`;
}

const out = `# GENERATED by gen-temple.mjs: edit that, not this. Temple of Anahita, Bishapur: the worn bull capital (bull), the
# whole capital (bullWhole), the SW gable's stumps (stumps) and the door frame with its cornice (door). Z up, metres.
${bull()}

${bullWhole()}

${stumps()}

${door()}
`;
writeFileSync(new URL('./temple.sculta', import.meta.url), out);
console.log(`temple.sculta: ${out.length} bytes`);
