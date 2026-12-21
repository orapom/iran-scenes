// The beasts' units on the Apadana's columns as built (the complete state), as solids for the gate's sculpting worker
// (gate-sculpt.js): two foreparts back to back, kneeling, the heads out along ±x, the saddle between their necks
// carrying a main beam across (along z). Frame: the centre of the unit's foot (the top of the volute block or of the
// shaft), metres, y up. Height 2.10 m to the saddle's level plus the heads (PLAN.md: the impost ≈ 2.10 m, the
// report's table); length 3.3 m over the muzzles.
//  - bullUnit: the double bulls (the hall, the north and west porticoes): the forepart's chest in a mass of curls
//    under a collar, the folded forelegs with their hooves on the block's ends, the neck rising to a head with ears
//    and two horns; as the bull capitals lying on the site and the one in the museum (looked at only).
//  - griffinUnit: the horned lion-griffins of the east portico (the report): the same body with a feathered crest
//    on the neck, an eagle's hooked beak open, pointed ears and long horns swept back, lion's paws.
// Regions (aReg, as the gate's figures): 0 plain, 1 curls, 2 feathers, 6 rosettes, 7 eye, 8 hoof.
const cap = (a, b, ra, rb, o = {}) => ({ t: 'cap', a, b, ra, rb, k: 0.1, ...o });
const ell = (c, r, o = {}) => ({ t: 'ell', c, r, k: 0.1, ...o });
const box = (c, h, o = {}) => ({ t: 'box', c, h, rr: 0.04, k: 0.06, ...o });

export const UNIT_BOUNDS = [-1.85, -0.02, -0.8, 1.85, 2.4, 0.8];
// the saddle's top over the unit's foot: where the main beam sits (apadana-hall.js)
export const SADDLE = 1.04;

function body(P, s, griffin) {
  P.push(ell([s * 0.55, 0.82, 0], [0.62, 0.56, 0.5], { k: 0.16 }));                               // the forepart
  P.push(ell([s * 0.98, 0.78, 0], [0.36, 0.5, 0.45], { k: 0.14, reg: griffin ? 2 : 1 }));         // the chest: curls / feathers
  P.push(cap([s * 0.92, 1.0, 0], [s * 1.16, 1.42, 0], 0.39, 0.3, { k: 0.14 }));                    // the neck
  P.push({ t: 'tor', c: [s * 0.98, 1.08, 0], n: [s * 0.72, 0.7, 0], R: 0.37, r: 0.045, k: 0.03, reg: 6 });   // the collar
  for (const z of [-0.27, 0.27]) {                                                                // the folded forelegs
    P.push(cap([s * 0.9, 0.62, z], [s * 1.08, 0.16, z], 0.15, 0.11, { k: 0.06 }));
    P.push(cap([s * 1.08, 0.16, z], [s * 1.42, 0.12, z], 0.11, 0.09, { k: 0.04, reg: 8 }));
  }
}

export function bullUnit() {
  const P = [box([0, 0.2, 0], [0.72, 0.2, 0.56]), box([0, 0.7, 0], [0.42, 0.34, 0.56], { rr: 0.06 })];   // the block, the saddle
  for (const s of [-1, 1]) {
    body(P, s, false);
    P.push(ell([s * 1.28, 1.56, 0], [0.28, 0.27, 0.25], { k: 0.08 }));                             // the head
    P.push(cap([s * 1.36, 1.5, 0], [s * 1.56, 1.2, 0], 0.21, 0.155, { k: 0.08 }));                 // the face to the muzzle
    P.push(ell([s * 1.6, 1.16, 0], [0.12, 0.1, 0.16], { k: 0.04 }));                               // the muzzle
    for (const z of [-1, 1]) {
      P.push(ell([s * 1.41, 1.6, z * 0.19], [0.06, 0.045, 0.04], { k: 0.02, reg: 7 }));              // the eyes
      P.push(cap([s * 1.2, 1.68, z * 0.22], [s * 1.12, 1.74, z * 0.46], 0.075, 0.035, { k: 0.03 }));   // the ears
      P.push(cap([s * 1.22, 1.76, z * 0.13], [s * 1.28, 2.06, z * 0.23], 0.075, 0.03, { k: 0.03 }));   // the horns
    }
  }
  return P;
}

export function griffinUnit() {
  const P = [box([0, 0.2, 0], [0.72, 0.2, 0.56]), box([0, 0.7, 0], [0.42, 0.34, 0.56], { rr: 0.06 })];
  for (const s of [-1, 1]) {
    body(P, s, true);
    P.push(ell([s * 1.06, 1.42, 0], [0.18, 0.36, 0.07], { k: 0.06, reg: 2 }));                     // the crest along the neck
    P.push(ell([s * 1.27, 1.58, 0], [0.27, 0.27, 0.25], { k: 0.08 }));                             // the head
    P.push(cap([s * 1.4, 1.6, 0], [s * 1.72, 1.36, 0], 0.15, 0.035, { k: 0.04 }));                 // the upper beak, hooked down
    P.push(cap([s * 1.7, 1.38, 0], [s * 1.74, 1.24, 0], 0.04, 0.015, { k: 0.02 }));
    P.push(cap([s * 1.36, 1.42, 0], [s * 1.62, 1.3, 0], 0.1, 0.03, { k: 0.04 }));                  // the lower beak, open
    for (const z of [-1, 1]) {
      P.push(ell([s * 1.42, 1.64, z * 0.18], [0.06, 0.05, 0.04], { k: 0.02, reg: 7 }));
      P.push(cap([s * 1.2, 1.72, z * 0.18], [s * 1.16, 1.98, z * 0.3], 0.07, 0.02, { k: 0.03 }));    // pointed ears
      P.push(cap([s * 1.18, 1.78, z * 0.11], [s * 0.92, 2.2, z * 0.2], 0.07, 0.025, { k: 0.03 }));   // long horns swept back
    }
  }
  return P;
}
