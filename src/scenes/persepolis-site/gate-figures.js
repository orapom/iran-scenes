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
import { bullUnit, UNIT_BOUNDS } from './apadana-capital.js';
import { manBullIntact, manBullLosses } from './gate-manbull-body.js';


// the west bulls, whole, head included (both eras: today adds damage('bull')): one figure carved out of the jamb's
// block, the chest and forelegs standing free in front of it and the flank, belly and hind legs in high relief on
// its passage face, joined to it by a return behind the forequarters and a web under the flank (gate-bull-body.js)
export function bullPrims() { return [...bullIntact()]; }
// the head is part of bullPrims() now; kept so the callers' complete list ([...bullPrims(), ...bullHead()]) holds
export function bullHead() { return []; }

// the winged man-bulls of the east doorway, whole, head and crown included; the wing in long overlapping feathers on
// the passage face (gate-manbull-body.js). Both eras: today adds damage('man').
export function manBullPrims() { return [...manBullIntact()]; }

// the double-bull unit on top of a column (the re-erected SE one): the same beast as on the Apadana's columns
// (apadana-capital.js), set at .894 of its size: the gate's saddles lie .93 m over the unit's foot
export const DB = { scale: 0.894, bounds: UNIT_BOUNDS };
export function doubleBullPrims() { return bullUnit(); }

// mirror a figure across z (for the jamb whose passage lies on the other side)
export const mirrorZ = (P) => P.map((p) => {
  const q = { ...p };
  if (q.a) q.a = [q.a[0], q.a[1], -q.a[2]]; if (q.b) q.b = [q.b[0], q.b[1], -q.b[2]]; if (q.c) q.c = [q.c[0], q.c[1], -q.c[2]];
  if (q.n && q.t !== 'lat') q.n = [q.n[0], q.n[1], -q.n[2]];
  if (q.t === 'loft') q.st = q.st.map((v) => [v[0], v[1], -v[2], v[3], v[4]]);
  if (q.t === 'lat') q.p = q.p.map((v, i) => (i % 3 === 2 ? -v : v));
  if (q.t === 'poly') { q.z0 = -p.z1; q.z1 = -p.z0; }
  if (q.m) { const m = q.m; q.m = [m[0], m[1], -m[2], m[3], m[4], -m[5], -m[6], -m[7], m[8]]; }
  return q;
});

// the damage each colossus shows today, given in the figure's own frame before mirroring (+z the passage side);
// 'which' picks the other jamb's chips: the west bulls' faces sheared off on a plane leaning back, the horns, ears
// and poll gone; the man-bulls' faces, the beard's front, the crown's rim and the wing's top broken; on all four the
// flank's relief and the legs chipped along the course joints
export function damage(kind, which) { return kind === 'bull' ? bullLosses(which) : manBullLosses(which); }
