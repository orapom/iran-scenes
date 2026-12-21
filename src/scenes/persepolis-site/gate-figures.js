// The colossi of the Gate of All Nations as solids for gate-sculpt.js, each in its own figure frame: metres, x forward
// (the way the figure looks, out of the gate), y up from the top of its plinth, z across, +z toward the passage (the
// side carved in high relief; -z runs into the jamb). The origin is the front of the chest at the plinth top.
// Sizes from the excavation report's reconstruction of the west doorway (1:100: hoof to horn tip 5.5 m, to the poll
// 5.15 m, 1.93 m across the chest, horns 2.3 m apart, the plinth 1.47 m high) and photographs of all four from the
// front, both sides and close up (the dewlap band, the collar of rosettes, the rows of curls along the belly and
// the mane; the man-bulls' crowns, long beards in rows of locks, hair rolled at the nape, the great wings rising
// from the shoulder over the back in rows of long feathers).
// Regions (the shader's carving): 0 plain hide, 1 curls, 2 long feathers, 3 small scale feathers, 4 beard locks,
// 5 crown, 6 rosettes, 7 eye, 8 hoof, 9 fresh break (damage).

import { bullHeadPrims } from './gate-bull-head.js';
import { manBullHeadPrims } from './gate-manbull-head.js';

const cap = (a, b, ra, rb, o = {}) => ({ t: 'cap', a, b, ra, rb, k: 0.12, ...o });
const ell = (c, r, o = {}) => ({ t: 'ell', c, r, k: 0.12, ...o });
const box = (c, h, o = {}) => ({ t: 'box', c, h, rr: 0.04, k: 0.1, ...o });
const rotZ = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, -s, c, 0, 0, 0, 1]; };   // turns the box by a about z (x toward y)
// a break: a rough hollow cut out of the stone
const brk = (c, r, rough = 0.05, k = 0.04) => ({ t: 'ell', c, r, op: 's', k, rough, rf: 5.5, reg: 9 });

// the bull's body and legs, shared by the bulls and the man-bulls. Measured on photographs from the front and the
// side (the plinth's 1.47 m as the scale): the stone was cut as one square block, so the forms stay square and stiff:
// forelegs 0.48 m wide and 0.56 m deep, 0.85 m apart, a ring at the knee (1.2 m) and the fetlock, the hoof 0.3 m;
// the belly 1.9 m and the back 3.35 m above the plinth; the chest and the neck one upright square mass ~1.7 m wide
// with an apron of curls down its front; the stone left between the forelegs as a web set back behind them; the
// hind legs in a stiff stride. Rough boxes, small blends: hewn, not modelled in clay.
const rb = (x0, x1, y0, y1, z0, z1, o = {}) => box([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [(x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2], { rr: 0.08, k: 0.08, rough: 0.012, rf: 3.2, ...o });
function body(o = {}) {
  const P = [], L = o.long ?? 0, W = o.wide ?? 0.92;
  // the barrel and the forepart: square in section, the corners rounded off, the back level
  // (pass 3: the forms under the breakage are rounded, the photos from the NW and SW: a barrel round in section,
  // the chest a swelling curve forward and down, the shoulder and haunch muscles standing out over the legs)
  P.push(rb(-4.9 - L, -1.1, 2.0, 3.3, -W + 0.12, W - 0.12, { rr: 0.6, k: 0.45 }));
  P.push(ell([-3.0 - L / 2, 2.66, 0], [2.05 + L / 2, 0.8, W + 0.02], { k: 0.35, rough: 0.012, rf: 3.2 }));         // the barrel, round
  P.push(rb(-1.7, -0.2, 1.9, 3.45, -0.8, 0.8, { rr: 0.55, k: 0.35 }));                       // the chest's core
  P.push(ell([-0.62, 2.62, 0], [0.66, 0.92, 0.88], { k: 0.4, rough: 0.012, rf: 3.2 }));      // the chest swelling forward
  P.push(ell([-0.3, 2.05, 0], [0.32, 0.36, 0.42], { k: 0.25 }));                              // the dewlap's fold low on the chest
  for (const s of [-1, 1]) {
    P.push(ell([-1.35, 2.75, s * 0.52], [0.72, 0.66, 0.5], { k: 0.3, rough: 0.012, rf: 3.2 }));        // shoulder muscle
    P.push(ell([-1.0, 2.15, s * 0.5], [0.42, 0.5, 0.38], { k: 0.25 }));                                // the forearm's top, the elbow
    P.push(ell([-4.35 - L, 2.72, s * 0.52], [0.82, 0.74, 0.5], { k: 0.3, rough: 0.012, rf: 3.2 }));    // haunch
    P.push(ell([-4.55 - L, 2.05, s * 0.45], [0.45, 0.6, 0.36], { k: 0.25 }));                          // thigh
  }
  // the fringe of curls along the belly, from the forelegs to the flank, cut against the body (not hanging below)
  P.push(rb(-4.1 - L, -0.9, 1.84, 2.1, -0.86, 0.86, { rr: 0.1, k: 0.1, reg: 1 }));
  // forelegs: stiff square posts, the knee ring, the cannon, the fetlock ring, the hoof
  for (const s of [-1, 1]) {
    const z = s * 0.42, fx = o.fore ?? 0;
    P.push(cap([-0.42 + fx, 2.15, z], [-0.38 + fx, 1.3, z], 0.33, 0.25, { k: 0.12, rough: 0.012, rf: 3.2 }));   // forearm, tapering to the knee
    P.push(ell([-0.39 + fx, 1.2, z], [0.28, 0.17, 0.26], { k: 0.12 }));                       // knee
    P.push(cap([-0.38 + fx, 1.12, z], [-0.38 + fx, 0.45, z], 0.2, 0.18, { k: 0.08 }));          // cannon
    P.push(ell([-0.36 + fx, 0.37, z], [0.25, 0.12, 0.23], { k: 0.1 }));                        // fetlock
    P.push(rb(-0.62 + fx, -0.02 + fx, 0.0, 0.3, z - 0.22, z + 0.22, { rr: 0.06, k: 0.04, reg: 8 }));   // hoof
  }
  // the web of stone left between the forelegs, set back
  P.push(rb(-1.1, -0.5, 0.0, 1.95, -0.3, 0.3, { rr: 0.05, k: 0.04 }));
  // hind legs in a stride: the near (passage) one set back, the far one forward
  for (const [z, hx] of [[0.42, -4.6 - L], [-0.42, -4.05 - L]]) {
    P.push(cap([hx + 0.25, 2.7, z], [hx - 0.05, 1.45, z], 0.42, 0.26, { k: 0.15, rough: 0.012, rf: 3.2 }));   // thigh, gaskin
    P.push(ell([hx - 0.08, 1.33, z], [0.24, 0.2, 0.21], { k: 0.1 }));                                  // hock
    P.push(cap([hx, 1.25, z], [hx, 0.45, z], 0.18, 0.16, { k: 0.06 }));                                // cannon
    P.push(ell([hx + 0.01, 0.37, z], [0.24, 0.12, 0.22], { k: 0.08 }));
    P.push(rb(hx - 0.2, hx + 0.36, 0.0, 0.3, z - 0.21, z + 0.21, { rr: 0.06, k: 0.04, reg: 8 }));
  }
  // the tail down the rump to a tassel of curls
  P.push(cap([-5.0 - L, 3.1, 0.55], [-5.02 - L, 1.3, 0.6], 0.1, 0.08, { k: 0.05 }));
  P.push(rb(-5.12 - L, -4.88 - L, 0.95, 1.35, 0.45, 0.75, { rr: 0.08, k: 0.05, reg: 1 }));
  return P;
}

// the bulls of the west doorway (all four faces lost today): the neck and head one tall block rising from the
// chest, the face sheared away, a band of curls along the back of the head and the mane, a collar of rosettes at
// the foot of the neck, the curl apron down the chest. The broken top and the lost blocks are cut in damage().
export function bullPrims() {
  const P = body();
  P.push(rb(-1.6, 0.0, 3.0, 5.2, -0.82, 0.82, { rr: 0.5, k: 0.35 }));             // neck, as wide as the chest, rounded
  P.push(ell([-0.75, 3.55, 0], [0.85, 0.7, 0.86], { k: 0.35 }));                   // the neck's swell over the chest
  P.push(rb(-0.95, 0.3, 3.8, 5.45, -0.78, 0.78, { rr: 0.4, k: 0.25 }));           // head (the face is cut off)
  P.push(ell([-0.45, 4.9, 0], [0.7, 0.62, 0.8], { k: 0.3 }));                      // the poll and brow, domed
  P.push(rb(-0.05, 0.1, 1.95, 3.2, -0.36, 0.36, { rr: 0.04, k: 0.04, reg: 1 }));   // the apron of curls
  P.push(rb(-1.65, 0.06, 3.4, 3.54, -0.89, 0.89, { rr: 0.05, k: 0.03, reg: 6 }));  // collar of rosettes
  // the band of curls round the back of the head and down the mane, both faces
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) {
    const a0 = Math.PI * (0.62 + i * 0.09), a1 = Math.PI * (0.62 + (i + 1) * 0.09), c = [-0.35, 4.25], r = 0.78;
    P.push(cap([c[0] + Math.cos(a0) * r, c[1] + Math.sin(a0) * r, s * 0.66], [c[0] + Math.cos(a1) * r, c[1] + Math.sin(a1) * r, s * 0.66], 0.1, 0.1, { k: 0.05, reg: 1 }));
  }
  return P;
}

// what the west bulls lost (the complete state): the face, ears, horns, forelock and mane, carved in the solids
// themselves (gate-bull-head.js), laid onto the head block and the domed poll of bullPrims(). The curls, locks and
// ornament are modelled, so the shader's own carving patterns (regions 1-6, drawn for the plain blocks of the ruin)
// would cut a second, unrelated pattern across them (the eye's region drew a dark inset over the carved lids): every
// solid of the heads is plain stone (0) and its relief comes from the shape.
const modelled = (P) => P.map((p) => ({ ...p, reg: 0 }));
export function bullHead() { return modelled(bullHeadPrims()); }

// the winged man-bulls of the east doorway: a man's head with the tall crown, the long squared beard in rows of
// locks, hair in rolls on both sides and at the nape; the breast in small feathers; a great wing in high relief
// on the passage side, rising from the shoulder in rows of long feathers to its tip curled up behind the crown
// complete: the head as built (gate-manbull-head.js) in place of the plain blocks of the beard, face, curls and crown
export function manBullPrims(complete = false) {
  // measured on the photograph square-on to the east doorway (fl-east2) by the chest's 1.76 m: the crown 1.0 m wide
  // and 0.93 m tall with a row of upright feathers on its rim and a band of rosettes; a pair of horns curling over
  // the brow at its foot; the face 0.8 m; the beard 0.75 m wide in rows of locks from the chin to 2.85 m; the chest
  // below it in small feathers; rolls of curls beside the beard on both sides
  const P = body({ long: 0.15 });
  P.push(rb(-1.6, 0.0, 3.1, 4.5, -0.74, 0.74, { rr: 0.3, k: 0.2 }));                 // neck and the hair behind the face
  P.push(rb(-0.2, 0.12, 1.95, 2.95, -0.62, 0.62, { rr: 0.06, k: 0.06, reg: 3 }));    // the chest's small feathers
  if (complete) P.push(...modelled(manBullHeadPrims()));
  else {
  P.push(rb(0.02, 0.52, 2.85, 4.08, -0.37, 0.37, { rr: 0.08, k: 0.08, reg: 4 }));    // the beard
  P.push(ell([0.5, 4.06, 0], [0.12, 0.1, 0.33], { k: 0.05, reg: 4 }));               // moustache
  P.push(rb(-0.45, 0.62, 4.0, 4.88, -0.42, 0.42, { rr: 0.18, k: 0.12 }));            // face and skull
  P.push(ell([0.68, 4.36, 0], [0.09, 0.17, 0.08], { k: 0.04 }));                     // nose
  for (const s of [-1, 1]) {
    P.push(ell([0.6, 4.52, s * 0.17], [0.05, 0.045, 0.08], { k: 0.03, reg: 7 }));
    P.push(rb(-0.35, 0.3, 3.05, 4.55, s > 0 ? 0.37 : -0.66, s > 0 ? 0.66 : -0.37, { rr: 0.1, k: 0.08, reg: 4 }));   // the rolls of curls beside the beard
    P.push(cap([0.45, 4.9, s * 0.42], [0.62, 4.72, s * 0.25], 0.06, 0.04, { k: 0.03 }));          // the horn curling over the brow
  }
  P.push({ t: 'cyl', c: [0.1, 5.33, 0], r: 0.5, h: 0.45, rr: 0.03, k: 0.06, reg: 5 });    // the crown
  P.push({ t: 'cyl', c: [0.1, 5.86, 0], r: 0.52, h: 0.08, rr: 0.03, k: 0.02, reg: 5 });   // its rim of upright feathers
  P.push({ t: 'cyl', c: [0.1, 4.95, 0], r: 0.53, h: 0.07, rr: 0.03, k: 0.02, reg: 6 });   // the band of rosettes at its foot
  }
  P.push(ell([-1.0, 3.3, 0.55], [0.75, 0.55, 0.4], { k: 0.12, reg: 3 }));             // the wing's root over the shoulder
  // the wing (photographed from behind, fk-04, cm-lamassus): relief on the jamb's passage face (z 0.39) standing
  // ~0.25 proud, rising from the back over the shoulder and fanning out upward and back, its rounded top higher
  // than the crown; the rump behind it is plain jamb
  P.push({ t: 'poly', poly: [[-0.6, 3.35], [-0.7, 4.4], [-0.85, 5.3], [-1.05, 5.95], [-1.45, 6.4], [-1.95, 6.6], [-2.5, 6.5], [-2.95, 6.15], [-3.2, 5.55], [-3.3, 4.6], [-3.35, 3.35]],
    z0: 0.3, z1: 0.64, rr: 0.05, k: 0.06, reg: 2 });
  return P;
}

// the double-bull unit on top of a column (the re-erected SE one): two bulls' foreparts back to back, kneeling,
// the heads out along x, a saddle between their necks for the beam. Frame: centre of the unit's base, y up
export function doubleBullPrims() {
  const P = [];
  P.push(box([0, 0.2, 0], [0.62, 0.2, 0.5], { rr: 0.04, k: 0.05 }));             // the block under them
  P.push(box([0, 0.65, 0], [0.42, 0.28, 0.48], { rr: 0.06, k: 0.1 }));           // the saddle
  for (const s of [-1, 1]) {
    P.push(cap([s * 0.35, 0.75, 0], [s * 0.75, 0.85, 0], 0.5, 0.42, { k: 0.15 }));               // forepart
    P.push(ell([s * 0.82, 0.62, 0], [0.32, 0.45, 0.4], { k: 0.15, reg: 1 }));                    // breast curls
    P.push(cap([s * 0.8, 1.05, 0], [s * 0.98, 1.35, 0], 0.36, 0.26, { k: 0.12 }));               // neck
    P.push(ell([s * 1.05, 1.42, 0], [0.24, 0.24, 0.22], { k: 0.08 }));                           // head
    P.push(cap([s * 1.08, 1.35, 0], [s * 1.18, 1.05, 0], 0.17, 0.13, { k: 0.08 }));              // face
    for (const z of [-0.25, 0.25]) {
      P.push(cap([s * 0.75, 0.55, z], [s * 0.95, 0.12, z], 0.12, 0.09, { k: 0.06 }));            // folded foreleg
      P.push(cap([s * 0.95, 0.12, z], [s * 1.2, 0.08, z], 0.09, 0.08, { k: 0.04, reg: 8 }));
      P.push(cap([s * 1.0, 1.52, z * 0.9], [s * 0.98, 1.62, z * 2.2], 0.05, 0.035, { k: 0.03 })); // horn stub
    }
    P.push({ t: 'tor', c: [s * 0.86, 1.0, 0], n: [s * 0.7, 0.7, 0], R: 0.32, r: 0.05, k: 0.03, reg: 6 });
  }
  return P;
}

// mirror a figure across z (for the jamb whose passage lies on the other side)
export const mirrorZ = (P) => P.map((p) => {
  const q = { ...p };
  if (q.a) q.a = [q.a[0], q.a[1], -q.a[2]]; if (q.b) q.b = [q.b[0], q.b[1], -q.b[2]]; if (q.c) q.c = [q.c[0], q.c[1], -q.c[2]];
  if (q.n) q.n = [q.n[0], q.n[1], -q.n[2]];
  if (q.t === 'poly') { q.z0 = -p.z1; q.z1 = -p.z0; }
  if (q.m) { const m = q.m; q.m = [m[0], m[1], -m[2], m[3], m[4], -m[5], -m[6], -m[7], m[8]]; }
  return q;
});

// the damage each colossus shows today (photos from both sides and the front): the west bulls' heads battered to
// shapeless masses with the horns and ears gone, chips off the legs and the back edge; the man-bulls' faces broken
// away (nose, mouth, part of the beard's front), the crowns' rims and the wing tips chipped, the forelegs scarred.
// Given in the figure's own frame before mirroring (+z the passage side).
export function damage(kind, which) {
  const D = [];
  if (kind === 'bull') {
    // breaks as rough cuts: a box with a ragged face (cut = box in the figure frame, rough amplitude)
    // (rounded and ragged: a break in stone follows no straight line except along a joint)
    const cutB = (x0, x1, y0, y1, z0, z1, rough = 0.06, rf = 3.5) => D.push({ ...rb(x0, x1, y0, y1, z0, z1, { rr: Math.min(0.25, (x1 - x0) * 0.3, (y1 - y0) * 0.3, (z1 - z0) * 0.3), k: 0.08, rough: Math.max(rough, 0.09), rf: Math.min(rf, 2.6) }), op: 's', reg: 9 });
    // the face and the muzzle sheared off: the break leans back as it rises (photos from the NW and the SW: flush with
    // the chest at the foot of the neck, ~0.6 m back at the poll), rough and set back, the head's mass ending in it,
    // nothing left overhanging it
    { const a = (19 + which * 4) * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), p0 = [0.08, 3.65], dep = 0.8;
      D.push({ t: 'box', c: [p0[0] + ca * dep, p0[1] + sa * dep, 0], h: [dep, 2.4, 1.2], m: rotZ(a), rr: 0.05, k: 0.1, rough: 0.09, rf: 2.4, op: 's', reg: 9 }); }
    // the top: a big rough broken mass, the horns, ears and poll gone, lower at the front
    D.push({ ...ell([0.2, 6.0, 0], [0.95, 0.95, 1.3], { rough: 0.2, rf: 1.8 }), k: 0.15, op: 's', reg: 9 });
    D.push({ ...ell([-1.3, 6.25 - which * 0.15, 0], [0.85, 0.95, 1.3], { rough: 0.18, rf: 2.0 }), k: 0.15, op: 's', reg: 9 });
    cutB(-1.0, 0.3, 4.3, 5.6, 0.45, 1.1, 0.08, 3); cutB(-1.0, 0.3, 4.45, 5.6, -1.1, -0.5, 0.08, 3);
    // blocks lost along the course joints (local 1.13, 2.25, 3.38, 4.48): corners and edges of whole courses
    if (which === 0) {
      cutB(-3.5, -2.1, 2.27, 3.6, 0.55, 1.2, 0.05);            // the back's edge over the flank, one course
      cutB(-1.95, -1.15, 3.4, 4.5, -1.1, -0.55, 0.06);         // the neck's outer corner
      cutB(-0.75, -0.05, 1.13, 1.55, -0.7, -0.15, 0.04);       // the outer foreleg's knee
      cutB(-5.3, -4.5, 2.25, 3.5, 0.5, 1.1, 0.05);             // the rump
    } else {
      cutB(-2.6, -1.4, 2.27, 3.6, 0.6, 1.2, 0.05);
      cutB(-4.6, -3.5, 3.0, 3.6, 0.3, 1.1, 0.05);
      cutB(0.0, 0.3, 3.38, 4.48, -1.0, -0.3, 0.06);            // the neck's front corner
      cutB(-0.7, -0.05, 0.3, 1.13, 0.2, 0.75, 0.04);           // the inner foreleg's cannon, split along its joint
    }
  } else {
    D.push(brk([0.85, 4.25, 0], [0.22, 0.32, 0.3], 0.04), brk([0.72, 3.65, 0.05], [0.18, 0.35, 0.3], 0.04));  // face, the beard's front
    D.push(brk([0.62, 5.6, which ? 0.3 : -0.3], [0.25, 0.18, 0.3], 0.03));                                    // the crown's rim
    D.push(brk([-2.2, 6.6, 0.6], [0.45, 0.25, 0.3], 0.05));                                                   // the fan's rim chipped
    // the body's relief on the passage side broken away in whole blocks along the course joints (fk-04: the flank
    // and the belly a rough mass, the legs and the tail kept)
    const cutB = (x0, x1, y0, y1, z0, z1, rough = 0.06, rf = 3.5) => D.push({ ...rb(x0, x1, y0, y1, z0, z1, { rr: 0.05, k: 0.04, rough, rf }), op: 's', reg: 9 });
    if (which === 0) { cutB(-3.6, -1.9, 2.27, 3.38, 0.62, 1.2, 0.07); cutB(-1.6, -0.9, 3.38, 4.2, -1.1, -0.5, 0.06); }
    else { cutB(-2.9, -1.3, 1.9, 3.0, 0.6, 1.2, 0.07); cutB(-4.9, -3.9, 2.25, 3.38, 0.55, 1.2, 0.06); }
    if (which === 0) D.push(brk([-0.05, 1.5, -0.45], [0.25, 0.5, 0.25], 0.04), brk([-4.4, 0.9, 0.45], [0.3, 0.45, 0.25], 0.04));
    else D.push(brk([-0.15, 0.9, 0.45], [0.25, 0.3, 0.25], 0.04), brk([-0.4, 2.2, -0.7], [0.4, 0.5, 0.3], 0.05));
  }
  return D;
}
