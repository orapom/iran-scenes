// The colossi of the Gate of All Nations as solids for gate-sculpt.js, each in its own figure frame: metres, x forward
// (the way the figure looks, out of the gate), y up from the top of its plinth, z across, +z toward the passage (the
// side carved in high relief; -z runs into the jamb). The origin is the front of the chest at the plinth top.
// Sizes from the excavation report's reconstruction of the west doorway (1:100: hoof to horn tip 5.5 m, to the poll
// 5.15 m, 1.93 m across the chest, horns 2.3 m apart, the plinth 1.47 m high) and photographs of all four from the
// front, both sides and close up (the dewlap band, the collar of rosettes, the rows of curls along the belly and
// the mane; the man-bulls' crowns, long beards in rows of locks, hair rolled at the nape, the great wings rising
// from the shoulder over the back in rows of long feathers).
// Regions (the shader's carving): 0 plain hide, 1 curls, 2 long feathers, 3 small scale feathers, 4 beard locks,
// 5 crown, 6 rosettes, 7 eye, 8 hoof, 9 fresh break (damage). The colossi's curls, feathers and locks are modelled
// in the solids (gate-bull-body.js, gate-manbull-body.js and their heads), so they are plain stone (0) but for the
// hooves (8) and the breaks (9); the shader's patterns are left to the double bulls.

import { bullIntact, bullLosses } from './gate-bull-body.js';
import { manBullIntact, manBullLosses } from './gate-manbull-body.js';

const cap = (a, b, ra, rb, o = {}) => ({ t: 'cap', a, b, ra, rb, k: 0.12, ...o });
const ell = (c, r, o = {}) => ({ t: 'ell', c, r, k: 0.12, ...o });
const box = (c, h, o = {}) => ({ t: 'box', c, h, rr: 0.04, k: 0.1, ...o });

// the west bulls, whole, head included (both eras: today adds damage('bull')): one figure carved out of the jamb's
// block, the chest and forelegs standing free in front of it and the flank, belly and hind legs in high relief on
// its passage face, joined to it by a return behind the forequarters and a web under the flank (gate-bull-body.js)
export function bullPrims() { return [...bullIntact()]; }
// the head is part of bullPrims() now; kept so the callers' complete list ([...bullPrims(), ...bullHead()]) holds
export function bullHead() { return []; }

// the winged man-bulls of the east doorway, whole, head and crown included; the wing in long overlapping feathers on
// the passage face (gate-manbull-body.js). Both eras: today adds damage('man').
export function manBullPrims() { return [...manBullIntact()]; }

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

// the damage each colossus shows today, given in the figure's own frame before mirroring (+z the passage side);
// 'which' picks the other jamb's chips: the west bulls' faces sheared off on a plane leaning back, the horns, ears
// and poll gone; the man-bulls' faces, the beard's front, the crown's rim and the wing's top broken; on all four the
// flank's relief and the legs chipped along the course joints
export function damage(kind, which) { return kind === 'bull' ? bullLosses(which) : manBullLosses(which); }
