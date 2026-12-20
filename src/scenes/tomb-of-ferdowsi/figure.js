// The poet as carved: seated upright on a rough block of stone, a little forward, the head turned a touch to his right
// and down; a tall turban wound in crossing bands with a twisted knot rising at its front right; a broad, furrowed brow
// over deep-set eyes, a strong nose, a drooping moustache and a full beard in wavy locks to the upper chest; a long
// shawl round the neck falling down both sides of the chest over an open coat; the inner robe fastened with three
// frog toggles, a wide wound sash with a flap hanging in front; wide sleeves with turned-back cuffs; the right hand held
// forward at the waist with the pen, the left hand on the open book lying on the left thigh, its pages curved and one
// turning; the robe sagging between the knees in deep folds to a point near the slab, draped over the right shin to a
// flared hem, the left leg a straight column of cloth; a pointed shoe forward right, a broad one on the left; books
// stacked between the feet. Measured on the photos of the statue (front, three-quarter, profile, back), in life-size
// metres: y up from the top of the slab, z forward (where he faces), x to his left. See the progress log for numbers.
import {
  sphere, ellipsoid, cone, chain, rbox, torus, frame, displace, vnoise, meshSteps, smin, smax, ribbon, union_bb,
} from './sdf.js';

const PI = Math.PI, hyp = Math.hypot;

export function figureOps() {
  const O = [];
  let tag = 'body';
  const U = (p, k = 0) => O.push({ p, op: 'u', k, tag });
  const S = (p, k = 0) => O.push({ p, op: 's', k, tag });

  // ------------------------------------------------------------------ the seat: a rough-cut block behind and under him
  const rough = (p, amp, f) => displace(p, amp, (x, y, z) => vnoise(x * f, y * f, z * f) * 0.7 + vnoise(x * f * 2.7, y * f * 2.7, z * f * 2.7) * 0.3);
  U(rough(rbox([0.0, 0.25, -0.17], [0.26, 0.25, 0.19], 0.03), 0.02, 8));
  U(rough(rbox([0.0, 0.08, -0.13], [0.29, 0.08, 0.23], 0.03), 0.022, 7), 0.02);   // its broader foot, a rough step
  U(rough(rbox([-0.31, 0.15, 0.06], [0.07, 0.15, 0.14], 0.04), 0.02, 11), 0.04);   // a broken lump out by the right leg

  // ------------------------------------------------------------------ legs under the robe
  // thighs, close to horizontal, the knees apart
  U(cone([-0.1, 0.45, -0.06], [-0.18, 0.47, 0.35], 0.11, 0.09), 0.0);
  U(cone([0.11, 0.45, -0.06], [0.155, 0.47, 0.35], 0.11, 0.09), 0.05);
  // the lap cloth joining them, the robe pulled over the thighs
  U(rbox([0.0, 0.47, 0.06], [0.15, 0.05, 0.16], 0.04), 0.06);
  // the right leg (his right, -x): the robe draped over the knee and falling to a flared hem, folds running down
  const fallFolds = (cx, cz, n, ph) => (x, y, z) => Math.sin(Math.atan2(x - cx, z - cz) * n + ph + y * 3) * Math.min(1, (0.5 - y) * 2.2);
  U(displace(cone([-0.19, 0.45, 0.37], [-0.21, 0.15, 0.42], 0.1, 0.125), 0.04, fallFolds(-0.23, 0.4, 6, 0.5)), 0.035);
  // the hem's edge: the flare is cut off level a little above the slab, and the lower leg shows below it
  S(rbox([-0.25, 0.06, 0.42], [0.22, 0.085, 0.22], 0.0), 0.015);
  U(cone([-0.25, 0.17, 0.45], [-0.255, 0.05, 0.48], 0.06, 0.055), 0.02);
  // the pointed shoe, toe forward and out, a little upturned
  U(chain([[-0.25, 0.04, 0.45], [-0.265, 0.035, 0.55], [-0.285, 0.035, 0.63], [-0.3, 0.05, 0.67]], [0.05, 0.045, 0.03, 0.012]), 0.02);
  // the left leg: a straight column of cloth from the knee to the ankle, folds down its length, a cuff at the foot
  U(displace(cone([0.155, 0.45, 0.37], [0.175, 0.09, 0.42], 0.09, 0.098), 0.03, (x, y, z) => Math.sin(Math.atan2(x - 0.18, z - 0.4) * 4 + y * 5) * 0.7 + Math.sin(Math.atan2(x - 0.18, z - 0.4) * 9) * 0.3), 0.04);
  U(cone([0.175, 0.1, 0.42], [0.18, 0.06, 0.43], 0.103, 0.108), 0.01);
  U(ellipsoid([0.19, 0.045, 0.5], [0.062, 0.045, 0.115]), 0.02);   // the broad shoe

  // the robe hanging between the knees: a sheet sagging into a deep V whose point falls near the right foot, the folds
  // radiating from that point up to the knees
  {
    const tip = [-0.11, 0.07];
    const zs = (x, y) => 0.38 + 0.08 * (0.48 - y) - 0.11 * Math.max(0, 1 - ((x + 0.02) / 0.17) ** 2) * (y - 0.07) * 2
      + (Math.sin(Math.atan2(x - tip[0], y - tip[1]) * 8 + 0.4) * 0.7 + Math.sin(Math.atan2(x - tip[0], y - tip[1]) * 13 + 1.1) * 0.3) * 0.062 * Math.min(1, (y - tip[1]) * 4) * (0.4 + y);
    const hem = (x) => tip[1] + 1.15 * Math.abs(x - tip[0]) ** 1.15 + 0.02 * Math.sin(x * 60);
    const sheet = {
      f: (x, y, z) => {
        const d = Math.abs(z - zs(x, y)) * 0.5 - 0.016;
        const edge = Math.max(hem(x) - y, y - 0.42, x - 0.15, -0.26 - x);
        return Math.max(d, edge * 0.8);
      },
      bb: [-0.27, 0.05, 0.3, 0.16, 0.43, 0.52],
    };
    U(sheet, 0.06);
  }
  // the robe falling from the thighs to the slab between the seat and the shins (no gap under the legs)
  U(displace(rbox([0.0, 0.24, 0.17], [0.2, 0.22, 0.16], 0.05), 0.022, (x, y, z) => Math.sin(x * 34 + y * 8) * 0.8 + Math.sin(x * 71 + 1.3) * 0.2), 0.06);
  // the coat's skirts hanging down the outer sides of the thighs
  for (const s of [-1, 1]) {
    const p = displace(rbox([s * 0.225, 0.3, 0.08], [0.045, 0.24, 0.2], 0.04), 0.02, (x, y, z) => Math.sin(z * 32 + y * 9 + s));
    U(p, 0.06);
  }

  // the books stacked between the feet: two lying, one leaning on them, a small one in front
  U(frame(rbox([0, 0.026, 0], [0.12, 0.026, 0.085], 0.005), [-0.04, 0, 0.5], { yaw: 0.1 }), 0.003);
  U(frame(rbox([0, 0.022, 0], [0.11, 0.022, 0.08], 0.005), [-0.03, 0.052, 0.49], { yaw: -0.12 }), 0.003);
  U(frame(rbox([0, 0.02, 0], [0.1, 0.02, 0.075], 0.005), [-0.045, 0.096, 0.5], { yaw: 0.22 }), 0.003);
  U(frame(rbox([0, 0.022, 0], [0.075, 0.022, 0.05], 0.004), [0.07, 0, 0.62], { yaw: -0.4 }), 0.003);

  // ------------------------------------------------------------------ torso: the coat over the robe, a little forward
  const lean = (p) => frame(p, [0, 0.5, -0.08], { pitch: 0.08 });
  U(lean(ellipsoid([0, 0.16, 0.0], [0.205, 0.17, 0.155])), 0.06);    // the belly and hips
  U(lean(ellipsoid([0, 0.38, 0.0], [0.196, 0.17, 0.14])), 0.07);    // the chest
  U(lean(cone([-0.15, 0.46, -0.01], [0.15, 0.46, -0.01], 0.056)), 0.08);   // across the shoulders, sloping
  // the back of the coat falling over the seat
  U(lean(ellipsoid([0, 0.2, -0.06], [0.21, 0.2, 0.13])), 0.06);
  // the coat open in front: the robe beneath is set back between the lapels
  S(lean(rbox([0, 0.33, 0.165], [0.085, 0.2, 0.03], 0.02)), 0.015);
  // the frog toggles on the robe: a cord loop and a knot each
  for (const [y, w] of [[0.5, 0.05], [0.42, 0.045], [0.355, 0.042]]) {
    U(lean(cone([-w, y, 0.135], [w, y, 0.135], 0.008)), 0.004);
    U(lean(sphere([0.0, y, 0.142], 0.013)), 0.004);
  }
  // the sash, wound round the waist in a few thick turns, and its end hanging in front
  const ering = (a, b, y0, z0, r) => ({ f: (x, y, z) => hyp(((x / a) ** 2 + ((z - z0) / b) ** 2) ** 0.5 * 0.5 * (a + b) - 0.5 * (a + b), y - y0) - r, bb: [-a - r, y0 - r, z0 - b - r, a + r, y0 + r, z0 + b + r] });
  U(lean(displace(ering(0.198, 0.148, 0.245, -0.005, 0.042), 0.005, (x, y, z) => Math.sin(y * 260 + x * 12))), 0.02);
  // (its end is tucked in: the hanging flap read as a board between the knees)
  // the shawl: a roll round the back of the neck and two long bands down the lapels over the coat
  U(frame(torus(0.088, 0.022), [0, 1.05, -0.05], { pitch: -0.35 }), 0.02);
  // (each band a flat fold of cloth, a little wavy, lying on the lapel; his left one reaches down to the book)
  const wav = (ph) => (x, y, z) => Math.sin(y * 30 + x * 60 + ph) * 0.65 + vnoise(x * 40, y * 40, z * 40) * 0.35;
  U(displace(ribbon([[-0.06, 1.07, 0.0], [-0.1, 1.0, 0.07], [-0.135, 0.88, 0.1], [-0.15, 0.74, 0.115], [-0.155, 0.62, 0.12], [-0.155, 0.52, 0.13]], [0.035, 0.05, 0.06, 0.066, 0.07, 0.07], 0.013,
    [[0.3, 0.3, 1], [0.15, 0.1, 1], [0.1, 0.05, 1], [0.05, 0, 1], [0.05, -0.1, 1]], 0.008), 0.006, wav(0)), 0.02);
  U(displace(ribbon([[0.06, 1.07, 0.0], [0.1, 1.0, 0.07], [0.14, 0.88, 0.1], [0.165, 0.76, 0.11], [0.18, 0.66, 0.13]], [0.035, 0.05, 0.058, 0.062, 0.064], 0.013,
    [[-0.3, 0.3, 1], [-0.15, 0.1, 1], [-0.1, 0.05, 1], [-0.05, 0, 1]], 0.008), 0.006, wav(2)), 0.02);
  // the coat's lapel edges beside the robe

  // ------------------------------------------------------------------ arms in wide sleeves, cuffs turned back
  const sleeve = (pts, rads, ph) => displace(chain(pts, rads), 0.011, (x, y, z) => Math.sin(y * 42 + (x + z) * 30 + ph + vnoise(x * 12, y * 12, z * 12) * 2) * 0.75 + vnoise(x * 30, y * 30 + ph, z * 30) * 0.25);
  // a cuff: a short wide tube along the forearm with a thick turned-back rim at its mouth
  const along = (p, c, d) => { const l = Math.hypot(...d), dx = d[0] / l, dy = d[1] / l, dz = d[2] / l, pitch = Math.acos(dy), sp = Math.sin(pitch) || 1e-6; return frame(p, c, { pitch, yaw: Math.atan2(dx / sp, dz / sp) }); };
  const cuff = (a, b, r) => {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d);
    const tube = along({ f: (x, y, z) => Math.max(Math.hypot(x, z) - r, Math.abs(y - L / 2) - L / 2), bb: [-r, 0, -r, r, L, r] }, a, d);
    const rim = along(torus(r - 0.006, 0.009), b, d);
    return { f: (x, y, z) => smin(tube.f(x, y, z), rim.f(x, y, z), 0.008), bb: [Math.min(tube.bb[0], rim.bb[0]), Math.min(tube.bb[1], rim.bb[1]), Math.min(tube.bb[2], rim.bb[2]), Math.max(tube.bb[3], rim.bb[3]), Math.max(tube.bb[4], rim.bb[4]), Math.max(tube.bb[5], rim.bb[5])] };
  };
  // his right: the upper arm hanging, the forearm forward and in, the hand at the waist with the pen
  U(sleeve([[-0.17, 0.96, -0.07], [-0.21, 0.87, -0.065], [-0.225, 0.77, -0.04]], [0.054, 0.058, 0.062], 0.3), 0.04);
  U(sleeve([[-0.225, 0.77, -0.04], [-0.2, 0.735, 0.06], [-0.175, 0.718, 0.14]], [0.062, 0.066, 0.07], 1.3), 0.03);
  U(cuff([-0.19, 0.722, 0.12], [-0.17, 0.716, 0.175], 0.07), 0.012);              // the turned-back cuff
  tag = 'rhand';
  {
    const H = (p) => frame(p, [-0.155, 0.712, 0.19], { yaw: 0.55, pitch: 0.15 });
    U(cone([-0.175, 0.716, 0.13], [-0.155, 0.712, 0.2], 0.06, 0.03), 0.02);        // the wrist in the mouth of the sleeve
    U(H(ellipsoid([0, 0, 0.035], [0.034, 0.022, 0.048])), 0.015);
    for (let f = 0; f < 4; f++) {
      const x = -0.02 + f * 0.0135, l = [0.022, 0.025, 0.024, 0.019][f];
      U(H(chain([[x, 0.004, 0.075], [x, -0.002, 0.075 + l], [x, -0.022, 0.08 + l], [x, -0.03, 0.07 + l * 0.6]], [0.0085, 0.0078, 0.007, 0.0065])), 0.004);
    }
    U(H(chain([[0.03, 0.0, 0.03], [0.042, 0.01, 0.06], [0.04, 0.012, 0.085]], [0.011, 0.009, 0.0075])), 0.006);   // thumb
    U(H(cone([0.02, 0.012, 0.085], [0.09, 0.018, 0.115], 0.0055, 0.004)), 0.002);   // the pen
  }
  tag = 'body';
  // his left: the forearm down along the thigh, the hand spread on the book's outer edge
  U(sleeve([[0.17, 0.96, -0.07], [0.215, 0.86, -0.065], [0.24, 0.75, -0.04]], [0.054, 0.058, 0.062], 2.1), 0.04);
  U(sleeve([[0.24, 0.75, -0.04], [0.262, 0.68, 0.06], [0.272, 0.63, 0.13]], [0.062, 0.066, 0.07], 0.7), 0.03);
  U(cuff([0.272, 0.645, 0.11], [0.272, 0.622, 0.165], 0.07), 0.012);
  tag = 'book';
  {
    const H = (p) => frame(p, [0.272, 0.6, 0.18], { yaw: -0.25, pitch: 0.55 });
    U(cone([0.272, 0.63, 0.12], [0.272, 0.605, 0.19], 0.06, 0.03), 0.02);
    U(H(ellipsoid([0, 0, 0.035], [0.036, 0.018, 0.05])), 0.015);
    for (let f = 0; f < 4; f++) {
      const x = -0.024 + f * 0.015, l = [0.026, 0.03, 0.028, 0.022][f];
      U(H(chain([[x, 0.0, 0.075], [x, -0.004, 0.08 + l], [x, -0.014, 0.085 + l * 1.6]], [0.009, 0.008, 0.007])), 0.004);
    }
    U(H(chain([[-0.03, 0.0, 0.03], [-0.05, -0.004, 0.06], [-0.055, -0.01, 0.085]], [0.011, 0.009, 0.0075])), 0.006);
  }

  // ------------------------------------------------------------------ the open book on the left thigh, tipped to the viewer
  {
    const B = (p) => frame(p, [0.17, 0.556, 0.24], { yaw: -0.15, pitch: 0.24, roll: 0.16 });   // lying on the thigh, tipped out over the knee
    // the two leaves: each a thick block of pages curving up from the spine and flattening out
    const leaf = (s) => ({
      f: (x, y, z) => {
        const u = s * x; if (u < -0.01) return Math.max(-u - 0.01, 0.0) + 0.02;
        const top = 0.006 + 0.028 * Math.sqrt(Math.min(1, Math.max(0, u) / 0.03)) - 0.014 * Math.max(0, u - 0.03) / 0.12 + 0.014 * Math.max(0, u - 0.11) / 0.04;
        const dy = Math.max(-0.003 - y + 0.01 * Math.max(0, u - 0.11) / 0.04, y - top), du = u - 0.15, dz = Math.abs(z) - 0.105;
        return Math.max(dy, du, dz);
      },
      bb: [s > 0 ? -0.01 : -0.2, -0.01, -0.13, s > 0 ? 0.2 : 0.01, 0.05, 0.13],
    });
    U(B(leaf(1)), 0.004); U(B(leaf(-1)), 0.004);
    U(B(rbox([0, -0.004, 0], [0.153, 0.0025, 0.107], 0.002)), 0.003);   // the thin cover under the pages
    // (the page turning over is left out: carved as a standing arc it read as a board)
  }

  // ------------------------------------------------------------------ head, turned a little to his right and down
  tag = 'head';
  // measured on the close frontal photo, in the head's own frame (y up from the neck's top, 0.12 at the eyes): brows
  // 0.142, the turban's edge 0.203 over the middle of the brow and 0.148 at the temples, its crown 0.293, the knot 0.333;
  // nose tip 0.077, mouth 0.049, beard 0.083 either side at the mouth and down to -0.025; face 0.155 wide, turban 0.22
  const HP = [0, 1.1, -0.035], HR = { yaw: -0.2, pitch: 0.1 };
  const Hd = (p) => frame(p, HP, HR);
  U(cone([0, 1.03, -0.05], [0, 1.12, -0.03], 0.06, 0.058), 0.03);                         // the neck
  U(Hd(ellipsoid([0, 0.15, -0.015], [0.078, 0.1, 0.094])), 0.03);                         // the cranium
  U(Hd(ellipsoid([0, 0.095, 0.032], [0.066, 0.088, 0.072])), 0.035);                      // the face and jaw, well forward of the turban's edge
  U(Hd(ellipsoid([0, 0.165, 0.03], [0.056, 0.036, 0.045])), 0.03);                         // the brow, broad and forward
  for (const s of [-1, 1]) U(Hd(chain([[s * 0.008, 0.142, 0.082], [s * 0.03, 0.143, 0.081], [s * 0.052, 0.137, 0.068]], [0.011, 0.011, 0.009])), 0.018);   // the brow ridge, an arch over each eye
  U(Hd(sphere([0, 0.14, 0.078], 0.01)), 0.014);                                          // knitted at the root of the nose
  for (const s of [-1, 1]) {
    U(Hd(cone([s * 0.01, 0.145, 0.087], [s * 0.054, 0.14, 0.071], 0.0065, 0.0045)), 0.008); // the heavy brows, drawn down inside
    S(Hd(ellipsoid([s * 0.033, 0.123, 0.095], [0.015, 0.008, 0.006])), 0.018);                // the eye socket, shallow
    U(Hd(sphere([s * 0.033, 0.121, 0.075], 0.0135)), 0.006);                               // the eyeball
    U(Hd(chain([[s * 0.019, 0.125, 0.083], [s * 0.033, 0.13, 0.085], [s * 0.048, 0.126, 0.077]], [0.004, 0.0045, 0.0038])), 0.004);   // the upper lid, arched, hooded
    U(Hd(chain([[s * 0.021, 0.111, 0.083], [s * 0.034, 0.107, 0.084], [s * 0.048, 0.111, 0.076]], [0.0042, 0.005, 0.004])), 0.006);   // the lower lid and the bag
    U(Hd(ellipsoid([s * 0.047, 0.1, 0.072], [0.024, 0.017, 0.02])), 0.015);               // the cheekbone
    U(Hd(cone([s * 0.015, 0.078, 0.1], [s * 0.018, 0.08, 0.092], 0.0095)), 0.006);         // the nostril wing
    S(Hd(cone([s * 0.026, 0.1, 0.09], [s * 0.04, 0.075, 0.085], 0.004)), 0.005);           // the line from nose to cheek
  }
  for (const y of [0.158, 0.169, 0.18]) S(Hd(cone([-0.034, y, 0.09 - (y - 0.158) * 0.4], [0.034, y + 0.002, 0.09 - (y - 0.158) * 0.4], 0.002)), 0.004);   // furrows on the brow
  U(Hd(cone([0, 0.134, 0.09], [0, 0.084, 0.112], 0.0085, 0.013)), 0.012);                // the nose, narrow at the root
  U(Hd(sphere([0, 0.081, 0.106], 0.0145)), 0.008);
  // the moustache, drooping into the beard, in strands
  const strands = (a) => (x, y, z) => Math.sin((x * 0.4 + y) * a);
  for (const s of [-1, 1]) U(Hd(displace(chain([[s * 0.004, 0.067, 0.111], [s * 0.022, 0.06, 0.108], [s * 0.034, 0.042, 0.101], [s * 0.038, 0.026, 0.094]], [0.009, 0.011, 0.009, 0.006]), 0.0022, strands(420))), 0.006);
  U(Hd(cone([-0.013, 0.049, 0.104], [0.013, 0.049, 0.104], 0.0065)), 0.005);               // the lower lip
  // the beard: from the cheekbones over the jaw to a broad rounded end on the chest, in wavy locks
  {
    const locks = (x, y, z) => {
      const a = Math.atan2(x, z - 0.0);
      return Math.sin(a * 15 + Math.sin(y * 48 + a * 3) * 1.6 + vnoise(x * 40, y * 25, z * 40) * 2.5) * 0.55 + vnoise(x * 110, y * 50, z * 110) * 0.45;
    };
    const beard = {
      f: (x, y, z) => {
        const d1 = ellipsoid([0, 0.04, 0.05], [0.08, 0.066, 0.064]).f(x, y, z);
        const d2 = ellipsoid([0, -0.018, 0.068], [0.05, 0.064, 0.044]).f(x, y, z);
        let d = smin(d1, d2, 0.03);
        for (const s of [-1, 1]) d = smin(d, ellipsoid([s * 0.054, 0.07, 0.03], [0.026, 0.05, 0.045]).f(x, y, z), 0.04);
        return d;
      },
      bb: [-0.11, -0.09, -0.04, 0.11, 0.14, 0.12],
    };
    U(Hd(displace(beard, 0.0045, locks)), 0.02);
  }
  // the turban: a full rounded mass widening from the head, coming down over the temples and ears and lifted over
  // the brow; its wraps cross it diagonally as soft rolls; the twisted knot rises at its front right
  {
    // a solid wound mass: a lower drum round the head, a wider middle and a domed crown (no hollow top); its lower edge
    // runs round the head as in c1: 0.2 over the middle of the brow, 0.15 at the temples and over the ears, 0.135 behind
    const edgeY = (x, z) => { const a = Math.atan2(x, z + 0.02), c = Math.max(0, Math.cos(a)); return 0.137 + 0.064 * c * c * c + 0.012 * Math.max(0, Math.cos(a * 2)); };
    const cut = (p, k = 0.006) => ({ f: (x, y, z) => smax(p.f(x, y, z), edgeY(x, z) - y, k), bb: p.bb });
    // c1/c3: an onion of cloth, 0.19 wide at its fullest a little above the brow, narrowing to a rounded top at 0.31
    const c1 = ellipsoid([0.004, 0.19, -0.02], [0.088, 0.05, 0.098]), c2 = ellipsoid([0.004, 0.226, -0.024], [0.095, 0.045, 0.105]),
      c3 = ellipsoid([0.004, 0.262, -0.028], [0.077, 0.04, 0.086]), c4 = ellipsoid([0.0, 0.29, -0.03], [0.05, 0.028, 0.056]);
    const core = { f: (x, y, z) => smin(smin(smin(c1.f(x, y, z), c2.f(x, y, z), 0.035), c3.f(x, y, z), 0.03), c4.f(x, y, z), 0.025), bb: union_bb([c1.bb, c2.bb, c3.bb, c4.bb]) };
    const RY = [[0.172, 0.086], [0.19, 0.091], [0.21, 0.095], [0.23, 0.095], [0.25, 0.086], [0.27, 0.07], [0.29, 0.047], [0.3, 0.03]];
    const rAt = (y) => { for (let i = 1; i < RY.length; i++) if (y <= RY[i][0]) { const [y0, r0] = RY[i - 1], [y1, r1] = RY[i]; return r0 + (r1 - r0) * (y - y0) / (y1 - y0); } return 0.03; };
    U(Hd(cut(core, 0.01)), 0.016);
    // the wraps: soft rolls crossing the mass diagonally, each a tilted ring that sits on the core's surface
    for (let k = 0; k < 7; k++) {
      const yy = 0.176 + k * 0.017, R = rAt(yy) * 0.97;
      const roll = (k % 2 ? 0.3 : -0.26) * (1 - k * 0.06), r = 0.012 - k * 0.0006;
      U(Hd(cut(frame(torus(R, r), [0.004, yy, -0.024], { roll, pitch: 0.05, yaw: k * 0.9 }))), 0.012);
    }
    // the folded lower edge over the brow: a thicker roll following the edge line
    U(Hd(cut(frame(torus(0.087, 0.014), [0.004, 0.17, -0.018], { pitch: -0.32 }), 0.004)), 0.012);
    // the knot: cloth twisted and fanned out upward at the front right of the crown
    const knot = displace(chain([[-0.02, 0.268, 0.035], [-0.024, 0.286, 0.042], [-0.022, 0.3, 0.042]], [0.022, 0.018, 0.011]), 0.005,
      (x, y, z) => Math.sin(Math.atan2(x + 0.022, z - 0.035) * 3 + y * 110));
    U(Hd(knot), 0.012);
    for (const [dx, dy, rz] of [[-0.012, 0.0, 0.65], [0.011, 0.002, -0.55], [0, 0.006, 0.05]]) U(Hd(frame(ellipsoid([0, 0.01, 0], [0.009, 0.015, 0.02]), [-0.022 + dx, 0.296 + dy, 0.04], { roll: rz })), 0.008);
  }
  return O;
}

// the body on a 1.2 cm (life) grid; the head, beard and turban, the right hand, and the book with the left hand each on
// a finer 0.6 cm one, joined into one geometry
export function sculpt() { const g = sculptSteps(); let r; while (!(r = g.next()).done); return r.value; }
export function* sculptSteps() {
  const ops = figureOps();
  const only = (t) => ops.filter((o) => o.tag === t);
  const jobs = [
    [only('body'), { min: [-0.44, -0.005, -0.42], max: [0.47, 1.2, 0.72], cell: 0.012, block: 6, ao: [0.014, 0.035, 0.07], aoK: 1.1 }],
    [only('head'), { min: [-0.165, 0.98, -0.19], max: [0.16, 1.5, 0.19], cell: 0.006, block: 6, ao: [0.008, 0.02, 0.045], aoK: 0.75 }],
    [only('rhand'), { min: [-0.2, 0.66, 0.13], max: [-0.03, 0.77, 0.3], cell: 0.005, block: 6, ao: [0.006, 0.015, 0.03], aoK: 1.0 }],
    [only('book'), { min: [-0.05, 0.5, 0.1], max: [0.36, 0.72, 0.44], cell: 0.006, block: 6, ao: [0.006, 0.015, 0.035], aoK: 1.0 }],
  ];
  const parts = [];
  for (const [o, opt] of jobs) parts.push(yield* meshSteps(o, opt));
  const g = parts[0].clone();
  let n = 0; const idx = [];
  for (const k of ['position', 'normal', 'color']) {
    const len = parts.reduce((s, q) => s + q.attributes[k].array.length, 0), out = new Float32Array(len); let o = 0;
    for (const q of parts) { out.set(q.attributes[k].array, o); o += q.attributes[k].array.length; }
    g.setAttribute(k, new parts[0].attributes[k].constructor(out, 3));
  }
  const total = parts.reduce((s, q) => s + q.index.count, 0), I = new Uint32Array(total); let o = 0;
  for (const q of parts) { const a = q.index.array; for (let i = 0; i < a.length; i++) I[o++] = a[i] + n; n += q.attributes.position.count; }
  g.setIndex(new parts[0].index.constructor(I, 1));
  return g;
}
