// Writes hood.sculta: the gold iwan's vault for sculta (a headless polyhedral modeller). sculta's language has no
// powers, no list indexing and a limit of 2048 macro calls per script, so the plan maths (the vault's sections, the
// ribs' lines, the muqarnas tiers and cell positions, the arch profiles) is done here and written out as literal
// numbers; the modelling itself (the vault cut from one mass, the cells, the booleans) stays in sculta.
//   node src/scenes/imam-reza-shrine/sculta/gen-hood.mjs   (then: sculta eval --scene hood.sculta -o hood.glb)
//
// What photo c2 shows (the Enghelab courtyard's gold iwan, from the courtyard):
// - the vault is a pointed barrel that keeps the hall's full width and comes down toward the back, so the back wall
//   rises into a pointed tympanum under it (a pale gilded panel with the pierced lattice window in it);
// - its gilding is crossed by 8 thick flat ribs, set as 4 nested chevrons on the centre line: the outer pair (the
//   hips) run from the front apex back to the corners, the inner pairs land closer in, the last on the tympanum's
//   shoulders; between them the vault sinks in deep dark cells;
// - in each back corner a cluster of muqarnas hangs under the vault's springing: three corbelled tiers with faceted
//   fronts, cells cut into their undersides and small pendants hanging from the lowest tier.
import { writeFileSync } from 'node:fs';
import { persianArch, archPts } from '../paint.js';

const OW = 5.05, SP = 11.3, RISE = 4.3, D = 8.0, RB = 2.0;
const f = (v) => (Math.abs(v) < 5e-4 ? 0 : +v.toFixed(3));
const T = (a) => '[' + a.map((p) => '(' + p.join(', ') + ')').join(', ') + ']';
const arch = persianArch(-OW, OW, 0, 0, RISE, 48).slice(1, -1);        // [x, height above the springing] at rise 4.3
const archZ = (x) => {                                                 // the arch's height at x (rise 4.3)
  const a = Math.min(Math.abs(x), OW);
  for (let i = 0; i < arch.length - 1; i++) {
    const [x0, y0] = arch[i], [x1, y1] = arch[i + 1];
    if (-a >= x0 && -a <= x1) return y0 + (y1 - y0) * (-a - x0) / Math.max(1e-9, x1 - x0);
  }
  return 0;
};
// the vault's rise at depth y: the full 4.3 m over the first metre, then easing down to RB at the back wall
const rise = (y) => { const t = Math.min(1, Math.max(0, (y - 1) / (D - 1))); return RISE - (RISE - RB) * t * t * (3 - 2 * t) * 0.35 - (RISE - RB) * t * 0.65; };
const surf = (x, y) => SP + archZ(x) * rise(y) / RISE;                 // the vault's soffit height
// a section of the hollow at depth y, offset `o` inward (for the ribs' faces): the arch, then down below the springing
const sec = (y, o = 0, flare = 1) => {
  const k = rise(y) / RISE, sx = (OW - o) / OW;
  const pts = arch.map(([x, h]) => [f(x * sx * flare), f(Math.max(-0.4, h * k - o * (h > 0.05 ? 1 : 0)))]);
  return [...pts, [f((OW - o) * flare + 0.02), -0.4], [f(-(OW - o) * flare - 0.02), -0.4]];
};
const DEP = [-0.5, 0, 1, 2, 3, 4, 5, 6, 7, D];
const loft = (o) => `loft([${DEP.map((y) => `(${f(-y)}, ${T(sec(Math.max(0, y), o, y < 0 ? 1.06 : 1))})`).join(', ')}]) | rot(90, 0, 0) | move(0, 0, ${SP})`;

// ---- the ribs: 4 chevrons, each from a point on the centre line back and down to the back wall
const CHEV = [[0.15, 4.95], [2.1, 4.15], [3.9, 3.3], [5.5, 2.45]];   // [depth of the peak on the centre line, x where it lands at the back]
const ribs = [];
for (const [yk, xk] of CHEV) for (const s of [-1, 1]) {
  const pts = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14, x = s * xk * t, y = yk + (D + 0.15 - yk) * t;
    const h = surf(x, y), dh = (surf(x + 0.02, y) - surf(x - 0.02, y)) / 0.04, l = Math.hypot(dh, 1);
    const nx = dh / l, nz = -1 / l;                                    // the soffit's normal, pointing down into the hollow
    pts.push([f(x - nx * 0.05), f(y), f(h - nz * 0.05)]);              // the rib's axis 5 cm up in the masonry
  }
  ribs.push(pts);
}
const rim = arch.filter((_, i) => i % 2 === 0).map(([x, h]) => [f(x * 0.995), 0.14, f(SP + h * 0.995 - 0.03)]);

// ---- the corner muqarnas: per back corner (sx = -1 west, +1 east) three tiers, each an L along the back wall and the
// side wall, its front faceted in plan (teeth every ~0.5 m); every tier projects further and runs further along the
// walls than the one under it (corbelled), up into the vault's springing
const TIERS = [   // z0, z1, projection, length along the back wall, length along the side wall
  [10.45, 11.05, 0.4, 1.25, 0.85],
  [11.05, 11.65, 0.8, 1.75, 1.25],
  [11.65, 12.3, 1.2, 2.3, 1.7],
];
const tierParts = [], cells = [], pend = [];
function zig(a, b, n, depth, inward) {   // points from a to b with n teeth pointing out (away from the wall) by `depth`
  const out = [];
  for (let i = 0; i <= 2 * n; i++) {
    const t = i / (2 * n), x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, o = i % 2 ? depth : 0;
    out.push([x - inward[0] * o, y - inward[1] * o, i % 2]);
  }
  return out;
}
for (const sx of [-1, 1]) TIERS.forEach(([z0, z1, p, lb, ls], k) => {
  const xw = sx * OW, yw = D, td = 0.16;
  // the back run: along y = D - p, from x = xw - sx*lb to the corner's inner point; the side run along x = xw - sx*p
  const nb = Math.max(2, Math.round((lb - p) / 0.5)), ns = Math.max(2, Math.round((ls - p) / 0.5));
  const back = zig([xw - sx * lb, yw - p + td], [xw - sx * p, yw - p + td], nb, td, [0, 1]);       // teeth toward -y
  const side = zig([xw - sx * p + sx * td, yw - p], [xw - sx * p + sx * td, yw - ls], ns, td, [sx, 0]).slice(1);
  const poly = [[xw - sx * (lb + 0.25), yw + 0.3], [xw - sx * (lb + 0.1), yw - p + td + 0.12], ...back, ...side, [xw - sx * p + sx * 0.1, yw - ls - 0.2], [xw + sx * 0.3, yw - ls - 0.35], [xw + sx * 0.3, yw + 0.3]];
  const P = poly.map(([x, y]) => [f(x), f(y)]);
  tierParts.push(`extrude2d(${T(sx < 0 ? P.slice().reverse() : P)}, ${f(z0)}, ${f(z1)})`);
  // cells in the tier's underside: one at every recess between two teeth (facing out from the wall), half in and half
  // out of the front, so each opens downward and outward; pendants hang from the lowest tier's tooth tips
  const w = 0.5, h = Math.min(z1 - z0 - 0.08, 0.5), R = (w / 2 + h * h / (w / 2)) / 2, e = (h * h / (w / 2) - w / 2) / 2;
  const put = (pts, nx, ny) => pts.forEach(([x, y, tip]) => {
    if (!tip) cells.push([f(x + nx * 0.04), f(y + ny * 0.04), f(z0), f(Math.atan2(-nx, ny) * 180 / Math.PI), f(R), f(e), f(0.42)]);
    else if (k === 0) pend.push([f(x), f(y), f(z0)]);
  });
  put(back.slice(1, -1), 0, 1); put(side.slice(0, -1), sx, 0);
});

// ---- the back wall (round 7, measured on c2 x700-1110 at ~55 px/m across and ~69 px/m up, the back wall being
// 10.1 m wide and 11.3 m to the springing): below the band, a tall central door 3.7 m wide with a flat four-centred
// head at 6.5 m, recessed 0.6 m (its gilded lattice is added in iwan.js); either side a low dark door 1.6 x 2.4 m,
// a shallow pointed niche over it (2.6-4.3 m) and a taller one above (4.9-6.9 m); the dark-blue band (7.2-8.0 m,
// in iwan.js); over the band the pale gilded tympanum (5.2 m wide, apex 12 m) with the window niche 3 m wide and
// 0.9 m deep, its head filled with three stepped rows of hanging muqarnas cells and pendants, a small pointed window
// at the back of it. The wall is a thick block (its back 1.2 m behind the hall's back wall) so every recess has a back.
const BAND0 = 7.2, BAND = 8.0;
const pA = (xa, xb, yb, sp, rise) => persianArch(xa, xb, yb, sp, rise, 12).map(([x, y]) => [f(x), f(y)]);
const ex = (pts, d0, d1) => `extrude2d(${T(pts)}, ${f(-(D + d1))}, ${f(-(D + d0))}) | rot(90, 0, 0)`;
const lowCuts = [ex(pA(-1.85, 1.85, -0.1, 5.2, 1.3), -0.12, 0.55)];
for (const s of [-1, 1]) {
  const a = s < 0 ? -4.65 : 3.0, b = s < 0 ? -3.0 : 4.65;
  lowCuts.push(`box(1.6, 0.6, 2.5, at=(${f(s * 3.825)}, ${f(D + 0.2)}, 1.15))`);
  lowCuts.push(ex(pA(a, b, 2.6, 3.55, 0.75), -0.12, 0.42));
  const c = s < 0 ? -4.8 : 2.85, d2 = s < 0 ? -2.85 : 4.8;
  lowCuts.push(ex(pA(c, d2, 4.9, 6.1, 0.8), -0.12, 0.5));
}
const tymp = pA(-2.6, 2.6, BAND, 10.0, 2.0);
const niche = pA(-1.5, 1.5, BAND + 0.25, 10.1, 0.9);
const tparts = [
  `extrude2d(${T(tymp)}, ${f(-D - 0.3)}, ${f(-D + 0.07)}) | rot(90, 0, 0)`,
  `box(${f(2 * OW + 0.2)}, 1.3, ${f(11.4 - BAND0)}, at=(0, ${f(D + 0.58)}, ${f((11.4 + BAND0) / 2)}))`,
];
const tcut = [ex(niche, -0.12, 0.9), ex(pA(-0.5, 0.5, BAND + 0.25, 9.05, 0.45), 0.85, 1.12)];
const mull = [];
const hoodCells = [], pendW = [];
// three stepped rows of cells cut up into the head block from below, each row set further back and higher
for (const [z, cy, n, w] of [[9.55, 0.0, 5, 0.58], [10.05, 0.3, 4, 0.56], [10.5, 0.58, 3, 0.5]]) {
  for (let i = 0; i < n; i++) hoodCells.push(`cell(${f((i - (n - 1) / 2) * w)}, ${f(D + cy)}, ${f(z)}, 0, ${f(w * 0.52)}, ${f(w * 0.12)}, 0.34)`);
}
for (let i = 0; i < 4; i++) pendW.push(`pendant(${f((i - 1.5) * 0.58)}, ${f(D + 0.02)}, 9.55)`);
const headBlock = `box(3.1, 0.95, 1.9, at=(0, ${f(D + 0.4)}, ${f(9.55 + 0.95)})) | intersect(${ex(niche, -0.13, 0.95)})`;
const lower = `box(${f(2 * OW + 0.2)}, 1.3, ${f(BAND0 + 0.12)}, at=(0, ${f(D + 0.58)}, ${f((BAND0 + 0.12) / 2 - 0.1)})) | cut(union([
${lowCuts.map((c) => '  ' + c).join(',\n')}
])) | flat()`;

const src = `# GENERATED by gen-hood.mjs: edit that, not this. The gold iwan's vault (Imam Reza Shrine, Enghelab courtyard),
# after photo c2: a pointed vault of the hall's full width, coming down from ${f(SP + RISE)} m at the front arch to
# ${f(SP + RB)} m at the back wall, so the back wall rises into a pointed tympanum; ${ribs.length} flat ribs as 4 nested chevrons
# on the centre line; a muqarnas cluster of 3 corbelled tiers hanging in each back corner under the springing.
# Frame: Z up, metres; x east, y = depth into the iwan from the pishtaq's face (0) to the back wall (${D}), z height.
# Sizes from iwan.js (IWAN): opening ${2 * OW} m, springing ${SP} m, rise ${RISE} m, depth ${D} m.
# A muqarnas cell: a pointed front (two offset cylinders intersected) with a curved back (a sphere), its local +y
# pointing into the masonry; cut up into its tier from below.
def cell(cx, cy, cz, ang, R, e, d) = cyl(R, 2 * d, segs=16, axis="y", at=(e, 0, 0)) | intersect(cyl(R, 2 * d, segs=16, axis="y", at=(0 - e, 0, 0))) | intersect(sphere(d, segs=16, rings=8)) | intersect(box(2 * d, 2 * d, d, at=(0, 0, d / 2 - 0.01))) | rot(0, 0, ang) | move(cx, cy, cz)
def pendant(x, y, z) = box(0.17, 0.17, 0.42, at=(x, y, z - 0.2)) | add(cone(0.12, 0.0, 0.2, segs=4, at=(x, y, z - 0.61)))
_mass = box(11.2, ${f(D + 0.78)}, 5.4, at=(0, ${f((D + 0.82) / 2)}, ${f(SP + 2.5)}))
_hollow = ${loft(0)}
_inner = ${loft(0.1)}
_cells = union([
${cells.map((c) => `  cell(${c.join(', ')})`).join(',\n')}
])
_tiers = union([
${tierParts.map((t) => '  ' + t).join(',\n')}
])
vault = _mass | cut(_hollow) | smooth(40)
hood = _tiers | cut(_cells) | add(union([
${pend.map((p) => `  pendant(${p.join(', ')})`).join(',\n')}
])) | flat()
ribs = union([
${ribs.map((p) => `  tube(${T(p)}, r=0.17)`).join(',\n')}
]) | cut(_inner) | add(tube(${T(rim)}, r=0.07)) | smooth(50)
tymp = union([
${tparts.map((p) => '  ' + p).join(',\n')}
]) | cut(union([
${tcut.map((p) => '  ' + p).join(',\n')}
])) | add(union([
  ${headBlock} | cut(union([${hoodCells.join(', ')}])),
${pendW.map((p) => '  ' + p).join(',\n')}
])) | flat()
lower = ${lower}
`;
// the frame (pishtaq face) is unchanged from pass 1: kept in frame.sculta.part, appended here
const FRAME = (await import('node:fs')).readFileSync(new URL('./frame.sculta.part', import.meta.url), 'utf8');
writeFileSync(new URL('./hood.sculta', import.meta.url), src + FRAME);
console.log(`hood.sculta: ${TIERS.length} tiers x 2 corners, ${cells.length} cells, ${pend.length} pendants, ${ribs.length} ribs, ${(src + FRAME).length} bytes`);
