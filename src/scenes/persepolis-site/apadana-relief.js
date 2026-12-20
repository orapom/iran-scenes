// The Apadana stairways' reliefs (part 3), drawn once at start-up into a height atlas and carved from it.
//
// Nothing is taken from a photograph: every figure is drawn here as shapes (silhouette, then softened into rounded
// low relief, then the sharper details: folds, curls, fringes, the spear, the vessels), from what the photographs of
// the east stairway show: rows of guards with spears, bows and quivers; Persians in the pleated court robe and fluted
// hat, Medes in the belted tunic, trousers and rounded cap, walking in step, some with a hand on the shoulder of the
// one in front; the delegations led by an usher, carrying bowls and jars, leading rams, bulls and horses, each group
// parted from the next by a cypress; bands of twelve-petalled rosettes framing the registers; in the triangles at the
// ends the lion leaping onto the bull's back; the central panel of guards turned toward the middle under the winged
// ring; the inscription panels in rows of wedge signs (illegible, no real text).
//
// The atlas (pass 2): ATLAS_MX x ATLAS_M metres (16 x 8) at PPM px a metre (256), rows of 1 m:
//   0 guards: Persians and Medes alternating, spear upright, the Persians with the big oval shield (cm-04)
//   1 nobles: Persians and Medes alternating, walking, turning back, a hand on the shoulder in front, flowers
//   2-3 the delegations: twelve, each different (dress, headgear, gifts), each led by an usher holding its leader's
//      hand, parted by cypresses (cm-01, cm-relief, lv-02, lv-06, the museum board): Medes, Elamites, Armenians,
//      Babylonians, Lydians with a chariot, Scythians, Bactrians with a camel, Indians, Arabs with a dromedary,
//      Kushites with an okapi and a tusk, Ionians with cloth and bowls, Sagartians with a horse
//   4-5 (left 8 m) the central panel (guards facing the middle, the winged ring; 8 m x 2 m)
//   6-7 (left 6 m) the end triangle at half scale; (6-8 m) the rosette band and plain dressed ground
// Height: 0 the ground of the relief, 1 the highest point (DEPTH metres proud). Figures 0.92 m tall in a 1 m row.
import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, ClampToEdgeWrapping, BufferGeometry, Float32BufferAttribute } from 'three';
import { rnd } from './apadana-plan.js';

export const ATLAS_M = 8, ATLAS_MX = 16, PPM = 256, ATLAS_PX = ATLAS_M * PPM, ATLAS_PXX = ATLAS_MX * PPM, DEPTH = 0.075;
// the atlas regions in metres: [u0, v0 (from the atlas top), w, h]
export const REG = {
  guards: [0, 0, 16, 1], dign: [0, 1, 16, 1], vessels: [0, 2, 16, 1], animals: [0, 3, 16, 1],
  centre: [0, 4, 8, 2], tri: [0, 6, 6, 1.3], rosette: [6, 6, 2, 0.25], plain: [6, 6.5, 2, 1],
};

// ------------------------------------------------------------------ drawing helpers (metres, y up, origin at the foot)
let ctx = null;
const P = PPM;
function fig(x, y, dir, s, fn) { ctx.save(); ctx.translate(x * P, y * P); ctx.scale(dir * s * P, -s * P); fn(); ctx.restore(); }
const g = (v) => `rgb(${v * 255 | 0},${v * 255 | 0},${v * 255 | 0})`;
function poly(pts, v) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fillStyle = g(v); ctx.fill(); }
function ell(x, y, rx, ry, v, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, Math.PI * 2); ctx.fillStyle = g(v); ctx.fill(); }
function line(pts, v, w) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.strokeStyle = g(v); ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
function curve(pts, v) { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) { const [x, y] = pts[i], [x2, y2] = pts[i + 1]; ctx.quadraticCurveTo(x, y, (x + x2) / 2, (y + y2) / 2); } ctx.lineTo(...pts[pts.length - 1]); ctx.closePath(); ctx.fillStyle = g(v); ctx.fill(); }

// ------------------------------------------------------------------ a person in profile facing +x, 0.92 m tall
// o: { hat, dress, hold, shield, back (hand on the one in front), lead (hand held back to lead), turn }
// hats: 'fluted' (Persian), 'cap' (Median, round with a neck flap), 'fillet' (a band round long hair), 'phryg' (a soft
// cap, its tip forward), 'tassel' (a tall cap, a tail hanging), 'turban', 'pointed' (tall, the tip up), 'bare'
// (a band), 'curly', 'hood' (with flaps under the chin)
// dress: 'robe' (the Persian court robe: wide sleeves, the pleats fanning to the front), 'tunic' (knee-length,
// belted, trousers; 'kandys' adds the coat on the shoulders), 'long' (an ankle robe, a fringed edge), 'dhoti'
// (bare chest, a cloth to the knee), 'short' (a short tunic, bare legs)
// pass 0: masses (rounded later by the blur), pass 1: crisp details (folds, curls, fringes, the spear)
function person(o, pass) {
  const { hat = 'fluted', dress = 'robe', hold = 'none', shield = false, back = false, lead = false, kandys = false } = o;
  const M = 0.6, H = 0.66;   // mass levels: body, the nearer arm and the head stand higher
  if (pass === 0) {
    // legs and dress
    if (dress === 'robe') {
      curve([[-0.07, 0.5], [-0.095, 0.3], [-0.13, 0.08], [-0.125, 0.03], [0.16, 0.03], [0.15, 0.1], [0.09, 0.32], [0.07, 0.5]], M);
      poly([[-0.065, 0.66], [-0.17, 0.4], [-0.145, 0.33], [-0.02, 0.5]], M + 0.03);                 // the sleeve hanging behind
    } else if (dress === 'tunic' || dress === 'short') {
      curve([[-0.07, 0.6], [-0.095, 0.42], [-0.105, 0.31], [0.105, 0.31], [0.1, 0.44], [0.075, 0.6]], M);
      const legV = dress === 'short' ? M - 0.02 : M - 0.04;
      poly([[-0.065, 0.32], [-0.055, 0.03], [0.0, 0.03], [0.005, 0.32]], legV); poly([[0.025, 0.32], [0.06, 0.03], [0.115, 0.03], [0.085, 0.32]], legV + 0.02);
      if (kandys) poly([[-0.075, 0.68], [-0.14, 0.28], [-0.1, 0.27], [-0.045, 0.6]], M + 0.03);
    } else if (dress === 'long') {
      curve([[-0.075, 0.55], [-0.09, 0.3], [-0.1, 0.04], [0.12, 0.04], [0.1, 0.3], [0.08, 0.55]], M);
    } else if (dress === 'dhoti') {
      curve([[-0.07, 0.5], [-0.09, 0.3], [0.1, 0.3], [0.08, 0.5]], M);
      poly([[-0.06, 0.32], [-0.05, 0.03], [0.0, 0.03], [0.005, 0.32]], M - 0.04); poly([[0.025, 0.32], [0.06, 0.03], [0.11, 0.03], [0.08, 0.32]], M - 0.02);
    }
    poly([[0.06, 0.0], [0.17, 0.0], [0.165, 0.035], [0.065, 0.04]], M - 0.04); poly([[-0.06, 0.0], [0.035, 0.0], [0.03, 0.035], [-0.06, 0.035]], M - 0.06);   // shoes
    // torso, neck, head
    curve([[-0.075, 0.48], [-0.085, 0.64], [-0.06, 0.72], [0.045, 0.725], [0.085, 0.66], [0.075, 0.48]], M + 0.02);
    poly([[-0.025, 0.7], [0.035, 0.7], [0.04, 0.76], [-0.025, 0.76]], M + 0.03);
    ell(0.018, 0.8, 0.05, 0.058, H);
    poly([[0.062, 0.81], [0.084, 0.787], [0.062, 0.777]], H);                                             // the nose
    if (hat !== 'curly' && dress !== 'dhoti') curve([[-0.012, 0.78], [0.07, 0.772], [0.068, 0.72], [0.045, 0.69], [-0.005, 0.69], [-0.025, 0.73]], H + 0.02);   // the beard
    if (hat !== 'curly') ell(-0.045, 0.765, 0.04, 0.045, H);                                               // hair bunched at the nape
    // headgear
    if (hat === 'fluted') poly([[-0.045, 0.835], [0.062, 0.835], [0.072, 0.925], [-0.055, 0.925]], H + 0.01);
    else if (hat === 'cap') { curve([[-0.06, 0.73], [-0.065, 0.86], [0.0, 0.895], [0.058, 0.87], [0.062, 0.83], [0.02, 0.84]], H - 0.01); }
    else if (hat === 'fillet') { ell(-0.04, 0.73, 0.045, 0.09, H - 0.02); }
    else if (hat === 'phryg') curve([[-0.06, 0.74], [-0.06, 0.86], [0.0, 0.905], [0.07, 0.9], [0.09, 0.87], [0.05, 0.85], [0.058, 0.83]], H - 0.01);
    else if (hat === 'tassel') { poly([[-0.045, 0.83], [0.058, 0.83], [0.05, 0.94], [-0.035, 0.94]], H); line([[-0.035, 0.93], [-0.1, 0.86], [-0.11, 0.72]], H - 0.02, 0.014); }
    else if (hat === 'turban') curve([[-0.055, 0.82], [-0.065, 0.88], [-0.02, 0.93], [0.045, 0.92], [0.065, 0.87], [0.06, 0.82]], H);
    else if (hat === 'pointed') poly([[-0.05, 0.82], [0.06, 0.82], [0.01, 0.97], [-0.015, 0.97]], H - 0.01);
    else if (hat === 'hood') curve([[-0.065, 0.7], [-0.065, 0.87], [0.0, 0.9], [0.06, 0.87], [0.065, 0.78], [0.04, 0.72], [0.035, 0.68]], H - 0.02);
    else if (hat === 'curly') ell(0.01, 0.83, 0.06, 0.05, H);
    // the near arm: forward (holding, leading) or down
    const armUp = hold !== 'none' || lead;
    if (armUp) poly([[0.0, 0.7], [0.1, 0.58], [0.135, 0.6], [0.05, 0.71]], H);
    else poly([[0.0, 0.7], [0.03, 0.5], [0.065, 0.5], [0.05, 0.7]], H);
    if (lead) poly([[-0.02, 0.68], [-0.12, 0.55], [-0.15, 0.57], [-0.05, 0.69]], H - 0.02);   // the far arm held back: leading
    if (back) poly([[0.05, 0.69], [0.21, 0.7], [0.21, 0.68], [0.06, 0.66]], H - 0.02);       // a hand on the shoulder in front
    // what is held
    if (hold === 'spear') { line([[0.135, 0.005], [0.135, 1.0]], H + 0.02, 0.02); ell(0.135, 0.02, 0.02, 0.022, H + 0.02); }
    else if (hold === 'bowl') poly([[0.1, 0.62], [0.22, 0.62], [0.2, 0.57], [0.12, 0.57]], H + 0.04);
    else if (hold === 'jar') curve([[0.13, 0.52], [0.11, 0.59], [0.12, 0.67], [0.15, 0.71], [0.18, 0.67], [0.19, 0.59], [0.17, 0.52]], H + 0.04);
    else if (hold === 'amphora') { curve([[0.14, 0.44], [0.11, 0.53], [0.12, 0.63], [0.15, 0.7], [0.18, 0.63], [0.19, 0.53], [0.16, 0.44]], H + 0.04); }
    else if (hold === 'cloth') poly([[0.08, 0.6], [0.21, 0.6], [0.21, 0.5], [0.08, 0.5]], H + 0.03);
    else if (hold === 'bow') { line([[0.16, 0.38], [0.2, 0.55], [0.16, 0.72]], H + 0.03, 0.018); }
    else if (hold === 'tusk') line([[0.08, 0.62], [0.25, 0.66], [0.33, 0.74]], H + 0.04, 0.035);
    else if (hold === 'cub') { ell(0.16, 0.63, 0.075, 0.045, H + 0.03); ell(0.22, 0.66, 0.03, 0.028, H + 0.03); }
    else if (hold === 'yoke') { line([[-0.12, 0.74], [0.2, 0.74]], H + 0.02, 0.016); for (const x of [-0.12, 0.2]) { line([[x, 0.74], [x, 0.5]], H, 0.006); poly([[x - 0.05, 0.5], [x + 0.05, 0.5], [x + 0.03, 0.44], [x - 0.03, 0.44]], H + 0.02); } }
    else if (hold === 'flower') line([[0.12, 0.6], [0.13, 0.74]], H, 0.012);
    if (shield) curve([[0.08, 0.2], [0.04, 0.4], [0.06, 0.62], [0.16, 0.66], [0.24, 0.6], [0.25, 0.4], [0.2, 0.22], [0.14, 0.18]], H + 0.06);
  } else {
    // crisp details: hollows (darker) and ridges (lighter) drawn as lines
    const dk = 0.42, lt = 0.78;
    if (dress === 'robe') {
      for (let i = 0; i < 7; i++) { const t = i / 6; line([[0.02 + t * 0.02, 0.5], [-0.11 + t * 0.25, 0.05]], dk, 0.006); }      // the pleats fanning forward
      for (let i = 0; i < 6; i++) line([[0.1 - i * 0.006, 0.42 - i * 0.06], [0.14 - i * 0.005, 0.38 - i * 0.06]], dk, 0.006);        // the zigzag of the front edge
      for (let i = 0; i < 5; i++) line([[-0.07 - i * 0.018, 0.62 - i * 0.04], [-0.04 - i * 0.02, 0.44 - i * 0.02]], dk, 0.006);     // the sleeve's falling folds
      line([[-0.08, 0.5], [0.08, 0.5]], dk, 0.009);
    } else if (dress === 'tunic' || dress === 'short') {
      line([[-0.09, 0.52], [0.09, 0.52]], dk, 0.012); line([[-0.1, 0.32], [0.1, 0.32]], lt, 0.008);
      line([[0.07, 0.52], [0.14, 0.4]], lt, 0.016);                                                                                   // the short sword (akinakes)
      if (dress === 'tunic') { line([[-0.03, 0.3], [-0.03, 0.05]], dk, 0.005); line([[0.07, 0.3], [0.085, 0.05]], dk, 0.005); }
      if (kandys) for (let i = 0; i < 3; i++) line([[-0.08 - i * 0.015, 0.64], [-0.11 - i * 0.008, 0.32]], dk, 0.005);
    } else if (dress === 'long') {
      for (let i = 0; i < 4; i++) line([[-0.06 + i * 0.045, 0.5], [-0.08 + i * 0.06, 0.06]], dk, 0.005);
      for (let x = -0.09; x < 0.12; x += 0.016) line([[x, 0.07], [x, 0.035]], lt, 0.005);                                             // the fringe
    } else if (dress === 'dhoti') { line([[-0.08, 0.48], [0.08, 0.48]], dk, 0.01); for (let i = 0; i < 3; i++) line([[-0.05 + i * 0.05, 0.47], [-0.06 + i * 0.06, 0.32]], dk, 0.005); }
    if (hat === 'fluted') for (let i = 0; i < 7; i++) line([[-0.043 + i * 0.017, 0.84], [-0.05 + i * 0.02, 0.92]], dk, 0.005);
    if (hat === 'cap' || hat === 'hood') line([[-0.06, 0.84], [0.05, 0.85]], dk, 0.005);
    if (hat === 'turban') for (let i = 0; i < 3; i++) line([[-0.06, 0.84 + i * 0.03], [0.06, 0.85 + i * 0.03]], dk, 0.005);
    if (hat === 'fillet' || hat === 'bare') line([[-0.05, 0.83], [0.06, 0.835]], lt, 0.01);
    if (hat === 'curly') for (let i = 0; i < 16; i++) { const a = i * 2.4; ell(0.01 + Math.cos(a) * 0.04, 0.83 + Math.sin(a) * 0.035, 0.008, 0.008, lt); }
    if (hat !== 'curly' && dress !== 'dhoti') for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) ell(0.0 + j * 0.022, 0.705 + i * 0.018, 0.007, 0.007, lt);   // the beard's rows of curls
    if (hat !== 'curly') for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) ell(-0.06 + j * 0.025, 0.745 + i * 0.02, 0.008, 0.008, lt);
    ell(0.047, 0.81, 0.012, 0.006, dk); line([[0.025, 0.823], [0.062, 0.826]], dk, 0.005);                                         // the eye, the brow
    if (hold === 'spear') { poly([[0.12, 1.0], [0.15, 1.0], [0.135, 1.07]], 0.7); line([[0.135, 0.06], [0.135, 0.98]], lt, 0.006); }
    if (shield) { line([[0.07, 0.42], [0.24, 0.42]], dk, 0.006); ell(0.155, 0.53, 0.03, 0.04, dk); }
    if (hold === 'amphora' || hold === 'jar') { line([[0.115, 0.62], [0.1, 0.57]], H + 0.04, 0.012); line([[0.185, 0.62], [0.2, 0.57]], H + 0.04, 0.012); }
    if (hold === 'cloth') for (let i = 0; i < 4; i++) line([[0.08, 0.59 - i * 0.025], [0.21, 0.59 - i * 0.025]], dk, 0.004);
  }
}
function cypress(x, y, h) {
  fig(x, y, 1, 1, () => { poly([[-0.014, 0], [0.014, 0], [0.014, 0.12], [-0.014, 0.12]], 0.5);
    curve([[-0.002, h], [-0.06, h * 0.7], [-0.078, h * 0.35], [-0.072, 0.12], [0.072, 0.12], [0.078, h * 0.35], [0.06, h * 0.7], [0.002, h]], 0.62);
    for (let k = 0.16; k < h - 0.05; k += 0.04) line([[-0.06 * (1 - k / h * 0.6), k], [0, k + 0.03], [0.06 * (1 - k / h * 0.6), k]], 0.74, 0.007); });
}
// a beast walking toward +x: 'horse', 'bull', 'zebu' (humped), 'ram', 'camel', 'dromedary', 'donkey', 'okapi', 'lioness'
function beast(x, y, s, kind, pass) {
  fig(x, y, 1, s, () => {
    const B = 0.6, big = { ram: 0.72, donkey: 0.8, lioness: 0.78 }[kind] || 1;
    const bh = (kind === 'camel' || kind === 'dromedary' ? 0.5 : kind === 'okapi' ? 0.46 : 0.36) * big, bw = (kind === 'horse' || kind === 'camel' || kind === 'dromedary' ? 0.25 : 0.23) * big;
    if (pass === 0) {
      ell(0, bh + 0.05, bw, 0.12 * big, B);                                                                        // body
      for (const [lx, w] of [[-0.17, 0.038], [-0.12, 0.032], [0.13, 0.038], [0.18, 0.032]]) poly([[lx * big - w / 2, bh], [lx * big + w / 2, bh], [lx * big + w / 2 - 0.006, 0.02], [lx * big - w / 2 + 0.006, 0.02]], B - 0.04);
      if (kind === 'camel' || kind === 'dromedary') { ell(-0.03, bh + 0.18, 0.08, 0.08, B); if (kind === 'camel') ell(0.09, bh + 0.17, 0.07, 0.07, B); poly([[0.18, bh + 0.08], [0.34, bh + 0.28], [0.37, bh + 0.24], [0.24, bh]], B); ell(0.38, bh + 0.3, 0.06, 0.035, B + 0.02, -0.3); }
      else if (kind === 'okapi') { poly([[0.16, bh + 0.1], [0.3, bh + 0.42], [0.35, bh + 0.4], [0.24, bh]], B); ell(0.35, bh + 0.44, 0.065, 0.035, B + 0.02, -0.4); }
      else if (kind === 'lioness') { poly([[0.18, bh + 0.08], [0.28, bh + 0.14], [0.28, bh + 0.02], [0.2, bh - 0.02]], B); ell(0.3, bh + 0.1, 0.06, 0.05, B + 0.02); line([[-0.22, bh + 0.05], [-0.3, bh + 0.2], [-0.26, bh + 0.25]], B, 0.016); }
      else {
        poly([[0.17 * big, bh + 0.08], [0.28 * big, bh + 0.24], [0.32 * big, bh + 0.21], [0.22 * big, bh]], B);    // neck
        ell(0.32 * big, bh + 0.24, (kind === 'horse' || kind === 'donkey' ? 0.075 : 0.065) * big, 0.04 * big, B + 0.02, kind === 'horse' || kind === 'donkey' ? -0.9 : -0.5);
        if (kind === 'zebu') ell(0.12, bh + 0.17, 0.06, 0.06, B);
        if (kind === 'ram') ell(0.29 * big, bh + 0.27, 0.04, 0.04, B + 0.06);
        if (kind === 'donkey') { line([[0.3 * big, bh + 0.28], [0.27 * big, bh + 0.38]], B + 0.02, 0.015); }
        line([[-0.24 * big, bh + 0.08], [-0.28 * big, bh - 0.12]], B, 0.014);                                       // tail
      }
    } else {
      if (kind === 'horse') { for (let i = 0; i < 7; i++) line([[0.19 + i * 0.016, bh + 0.11 + i * 0.022], [0.16 + i * 0.016, bh + 0.13 + i * 0.022]], 0.78, 0.008); line([[0.25, bh + 0.2], [0.1, bh + 0.15]], 0.42, 0.006); }
      if (kind === 'bull' || kind === 'zebu') { line([[0.3, bh + 0.27], [0.27, bh + 0.33], [0.3, bh + 0.36]], 0.75, 0.012); for (let i = 0; i < 5; i++) line([[0.2 + i * 0.012, bh - 0.02 + i * 0.02], [0.23 + i * 0.012, bh - 0.04 + i * 0.02]], 0.42, 0.005); }
      if (kind === 'ram') for (let i = 0; i < 20; i++) ell(-0.15 + (i % 7) * 0.05, bh + (Math.floor(i / 7) - 1) * 0.05, 0.012, 0.012, 0.74);
      if (kind === 'okapi') for (let i = 0; i < 5; i++) line([[-0.2 + i * 0.03, bh + 0.02], [-0.2 + i * 0.03, bh - 0.2]], 0.42, 0.008);
      if (kind === 'lioness') for (let i = 0; i < 4; i++) line([[-0.12 + i * 0.06, bh + 0.1], [-0.1 + i * 0.06, bh - 0.04]], 0.42, 0.005);
    }
  });
}
function chariot(x, y, pass) {
  fig(x, y, 1, 1, () => {
    if (pass === 0) {
      ell(0, 0.22, 0.2, 0.2, 0.6); ell(0, 0.22, 0.15, 0.15, 0.5);                                   // the wheel, its rim proud
      poly([[-0.15, 0.3], [0.17, 0.3], [0.15, 0.62], [-0.1, 0.58]], 0.62);                            // the box
      line([[0.15, 0.36], [0.55, 0.48]], 0.6, 0.025);                                                 // the pole
    } else { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; line([[0, 0.22], [Math.cos(a) * 0.15, 0.22 + Math.sin(a) * 0.15]], 0.72, 0.01); } ell(0, 0.22, 0.035, 0.035, 0.75); }
  });
}
function rosettes(x0, y0, w, h) {
  const d = h * 0.82, step = h;
  for (let x = x0 + step / 2; x < x0 + w; x += step) {
    const cx = x * P, cy = y0 * P;
    for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * d * 0.27 * P, cy + Math.sin(a) * d * 0.27 * P, d * 0.2 * P, d * 0.07 * P, a, 0, Math.PI * 2); ctx.fillStyle = g(0.62); ctx.fill(); }
    ctx.beginPath(); ctx.arc(cx, cy, d * 0.1 * P, 0, Math.PI * 2); ctx.fillStyle = g(0.75); ctx.fill();
  }
}
// rows of wedge signs (no real text), in ruled lines, inside a panel frame
function inscription(x0, yTop, w, h, r) {
  ctx.fillStyle = g(0.35); ctx.fillRect(x0 * P, yTop * P, w * P, h * P);
  ctx.fillStyle = g(0.0); ctx.fillRect((x0 + 0.05) * P, (yTop + 0.05) * P, (w - 0.1) * P, (h - 0.1) * P);
  for (let ly = yTop + 0.1; ly < yTop + h - 0.08; ly += 0.06) {
    for (let x = x0 + 0.1; x < x0 + w - 0.1; x += 0.012 + r() * 0.02) {
      const k = r(); ctx.fillStyle = g(0.45);
      if (k < 0.6) { ctx.beginPath(); ctx.moveTo(x * P, ly * P); ctx.lineTo((x + 0.012) * P, (ly + 0.006) * P); ctx.lineTo(x * P, (ly + 0.012) * P); ctx.fill(); ctx.fillRect(x * P, (ly + 0.004) * P, 0.02 * P, 0.004 * P); }
      else { ctx.fillRect((x + 0.004) * P, ly * P, 0.004 * P, 0.04 * P); ctx.beginPath(); ctx.moveTo(x * P, ly * P); ctx.lineTo((x + 0.012) * P, ly * P); ctx.lineTo((x + 0.006) * P, (ly + 0.01) * P); ctx.fill(); }
    }
  }
}
function lionBull(x, y, s) {   // the lion leaping onto the bull's back from behind, the bull rearing and turning (1 unit = 1 m at s 1)
  fig(x, y, 1, s, () => {
    curve([[-0.2, 0.55], [0.1, 0.8], [0.7, 1.15], [0.95, 1.2], [1.05, 1.0], [0.85, 0.75], [0.3, 0.45], [-0.15, 0.35]], 0.55);
    poly([[-0.15, 0.4], [-0.1, 0.0], [0.02, 0.0], [0.05, 0.45]], 0.52); poly([[0.08, 0.48], [0.2, 0.0], [0.3, 0.0], [0.24, 0.52]], 0.52);
    poly([[0.8, 0.85], [0.95, 0.45], [1.1, 0.5], [0.95, 0.9]], 0.53); poly([[0.95, 0.9], [1.2, 0.7], [1.25, 0.8], [1.05, 1.0]], 0.53);
    ell(0.95, 1.32, 0.16, 0.11, 0.6, 0.6); line([[0.88, 1.42], [0.8, 1.55], [0.86, 1.62]], 0.66, 0.03); line([[0.98, 1.42], [1.02, 1.56]], 0.66, 0.03);
    curve([[-0.6, 0.5], [-0.45, 0.85], [0.0, 1.15], [0.35, 1.25], [0.5, 1.1], [0.2, 0.85], [-0.3, 0.45]], 0.62);
    poly([[-0.62, 0.55], [-0.75, 0.0], [-0.6, 0.0], [-0.45, 0.5]], 0.58); poly([[-0.4, 0.52], [-0.42, 0.05], [-0.3, 0.05], [-0.25, 0.5]], 0.58);
    poly([[0.3, 1.18], [0.55, 0.95], [0.62, 1.0], [0.4, 1.25]], 0.6);
    ell(0.42, 1.32, 0.17, 0.15, 0.66, -0.3);
    line([[-0.6, 0.55], [-0.85, 0.75], [-0.95, 0.65]], 0.6, 0.03);
  });
}
function lionBullDetail(x, y, s, r) {
  fig(x, y, 1, s, () => {
    for (let i = 0; i < 40; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 0.15; ell(0.42 + Math.cos(a) * d, 1.32 + Math.sin(a) * d * 0.9, 0.018, 0.012, 0.76, a); }
    for (let i = 0; i < 8; i++) line([[0.2 + i * 0.07, 0.62 + i * 0.06], [0.24 + i * 0.07, 0.56 + i * 0.06]], 0.48, 0.008);
    ell(0.99, 1.33, 0.018, 0.012, 0.45);
  });
}
function wingedRing(x, y, s) {
  fig(x, y, 1, s, () => {
    ell(0, 0, 0.1, 0.1, 0.65); ell(0, 0, 0.06, 0.06, 0.3);
    for (const d of [-1, 1]) for (let k = 0; k < 5; k++) poly([[d * 0.1, 0.03 - k * 0.012], [d * (0.75 - k * 0.07), 0.12 - k * 0.04], [d * (0.75 - k * 0.07), 0.08 - k * 0.04], [d * 0.1, -0.01 - k * 0.012]], 0.6 - k * 0.02);
    poly([[-0.07, -0.1], [0.07, -0.1], [0.12, -0.3], [-0.12, -0.3]], 0.6);
  });
}
function soften(px) { ctx.filter = `blur(${px}px)`; ctx.drawImage(ctx.canvas, 0, 0); ctx.filter = 'none'; }

// ------------------------------------------------------------------ the delegations: who, what they wear, what they bring
// each: [hat, dress, kandys, [members' holds and led beasts / chariot, in order]]
const DELEG = [
  ['cap', 'tunic', true, ['jar', 'cloth', 'bowl', 'B:horse', 'none']],                 // Medes
  ['fillet', 'long', false, ['bow', 'cub', 'B:lioness', 'none']],                      // Elamites
  ['phryg', 'tunic', false, ['amphora', 'B:horse', 'none']],                           // Armenians
  ['tassel', 'long', false, ['bowl', 'cloth', 'B:zebu', 'none']],                      // Babylonians
  ['turban', 'long', false, ['amphora', 'jar', 'C:chariot', 'none']],                  // Lydians
  ['pointed', 'tunic', false, ['cloth', 'bowl', 'B:horse']],                           // Scythians
  ['bare', 'tunic', false, ['bowl', 'B:camel', 'none']],                               // Bactrians
  ['bare', 'dhoti', false, ['yoke', 'none', 'B:donkey', 'none']],                      // Indians
  ['fillet', 'long', false, ['cloth', 'B:dromedary']],                                 // Arabs
  ['curly', 'long', false, ['tusk', 'none', 'B:okapi']],                               // Kushites
  ['hood', 'long', false, ['bowl', 'cloth', 'cloth', 'bowl']],                         // Ionians
  ['hood', 'tunic', true, ['cloth', 'B:horse', 'none']],                               // Sagartians
];

// ------------------------------------------------------------------ the rows
function drawRow(y0, kind, r, pass) {
  const foot = y0 + 0.965;
  const P0 = (x, o, dir = 1) => fig(x, foot, dir, 1, () => person(o, pass));
  if (kind === 'guards') for (let x = 0.15, i = 0; x < 15.85; x += 0.44, i++) P0(x, { hat: i % 2 ? 'cap' : 'fluted', dress: i % 2 ? 'tunic' : 'robe', hold: 'spear', shield: i % 2 === 0, kandys: i % 2 === 1 });
  else if (kind === 'dign') for (let x = 0.15, i = 0; x < 15.85; x += 0.4, i++) {
    if (i % 11 === 10) { if (pass === 0) cypress(x + 0.06, foot, 0.92); continue; }
    P0(x, { hat: i % 2 ? 'cap' : 'fluted', dress: i % 2 ? 'tunic' : 'robe', kandys: i % 2 === 1, hold: i % 3 === 0 ? 'flower' : 'none', back: i % 4 === 1 }, i % 7 === 3 ? -1 : 1);   // now and then one turns back to talk
  }
  else {
    // the delegations: six a row, each led by an usher (Persian and Mede by turns) who holds its leader's hand
    const list = kind === 'vessels' ? DELEG.slice(0, 6) : DELEG.slice(6);
    let x = 0.12;
    list.forEach(([hat, dress, kandys, items], gi) => {
      if (pass === 0) cypress(x + 0.05, foot, 0.94); x += 0.24;
      P0(x, { hat: gi % 2 ? 'cap' : 'fluted', dress: gi % 2 ? 'tunic' : 'robe', kandys: gi % 2 === 1, lead: true, hold: 'none' }); x += 0.33;
      for (const it of items) {
        if (it.startsWith('B:')) { beast(x + 0.2, foot, 1, it.slice(2), pass); x += it === 'B:lioness' ? 0.5 : 0.62; continue; }
        if (it.startsWith('C:')) { chariot(x + 0.1, foot, pass); beast(x + 0.85, foot, 0.95, 'horse', pass); x += 1.15; continue; }
        P0(x, { hat, dress, kandys, hold: it, back: it === 'none' }); x += 0.33;
      }
      x += 0.06;
    });
  }
}

let ATLAS = null;
// the atlas: { tex, data (Uint8 heights, ATLAS_PXX x ATLAS_PX), sample(u, v) -> 0..1 (u, v in atlas metres from its top-left) }
export function reliefAtlas() {
  if (ATLAS) return ATLAS;
  const cv = document.createElement('canvas'); cv.width = ATLAS_PXX; cv.height = ATLAS_PX;
  ctx = cv.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, ATLAS_PXX, ATLAS_PX);
  const r = rnd(7.3);
  const rows = [[0, 'guards'], [1, 'dign'], [2, 'vessels'], [3, 'animals']];
  for (const [y0, k] of rows) drawRow(y0, k, r, 0);
  // the central panel: guards turned toward the middle at 1.75x, the winged ring over them
  const cFoot = 4 + 1.94;
  const cg = (i, pass) => { fig(0.9 + i * 0.75, cFoot, 1, 1.75, () => person({ hat: i % 2 ? 'cap' : 'fluted', dress: i % 2 ? 'tunic' : 'robe', hold: 'spear', shield: i % 2 === 0, r }, pass)); fig(7.1 - i * 0.75, cFoot, -1, 1.75, () => person({ hat: i % 2 ? 'fluted' : 'cap', dress: i % 2 ? 'robe' : 'tunic', hold: 'spear', shield: i % 2 === 1, r }, pass)); };
  for (let i = 0; i < 4; i++) cg(i, 0);
  wingedRing(4.0, 4.22, 1.3);
  const tY = 6 + 1.3;
  for (let x = 1.35; x < 2.9; x += 0.17) cypress(x, tY - 0.02, (1.3 - x * 1.3 / 6 - 0.12) * 1.0);
  lionBull(3.35, tY - 0.03, 0.62);
  rosettes(6, 6 + 0.125, 2, 0.25);
  // the masses rounded, less than before: the carving's edges stand crisp (photos: cut steep, the faces rounded)
  soften(2.2);
  for (const [y0, k] of rows) drawRow(y0, k, r, 1);
  for (let i = 0; i < 4; i++) cg(i, 1);
  lionBullDetail(3.35, tY - 0.03, 0.62, r);
  inscription(0.08, 6.05, 1.05, 1.15, r);
  rosettes(6, 6 + 0.125, 2, 0.25);
  ctx.fillStyle = g(0.4);
  for (let k = 0; k < 4; k++) { ctx.fillRect(0, (k + 0.965) * P, ATLAS_PXX, 0.035 * P); ctx.fillRect(0, k * P, ATLAS_PXX, 0.015 * P); }
  soften(0.9);
  // the weathering: pits and lost flakes, more toward the rows' feet
  for (let i = 0; i < 9000; i++) { const x = r() * ATLAS_PXX, y = r() * ATLAS_PX, rr = 0.5 + r() * r() * 2.4; ctx.fillStyle = `rgba(0,0,0,${0.15 + r() * 0.3})`; ctx.beginPath(); ctx.arc(x, y, rr, 0, 7); ctx.fill(); }
  const img = ctx.getImageData(0, 0, ATLAS_PXX, ATLAS_PX).data, data = new Uint8Array(ATLAS_PXX * ATLAS_PX);
  for (let i = 0; i < data.length; i++) data[i] = img[i * 4];
  const tex = new CanvasTexture(cv);
  tex.wrapS = RepeatWrapping; tex.wrapT = ClampToEdgeWrapping; tex.minFilter = LinearMipmapLinearFilter; tex.magFilter = LinearFilter; tex.anisotropy = 8; tex.generateMipmaps = true;
  const sample = (u, v) => {   // bilinear, u wraps across the atlas
    const x = ((u * PPM) % ATLAS_PXX + ATLAS_PXX) % ATLAS_PXX, y = Math.min(ATLAS_PX - 1.001, Math.max(0, v * PPM));
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, x1 = (xi + 1) % ATLAS_PXX;
    const a = data[yi * ATLAS_PXX + xi], b = data[yi * ATLAS_PXX + x1], c = data[(yi + 1) * ATLAS_PXX + xi], d = data[(yi + 1) * ATLAS_PXX + x1];
    return (a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy) / 255;
  };
  ctx = null;
  ATLAS = { tex, data, sample, canvas: cv };
  return ATLAS;
}

// ------------------------------------------------------------------ carving a face from the atlas
// A relief panel on a vertical plane: origin O (terrace frame, the panel's bottom-left as seen from the front), T the
// unit vector along it (to the viewer's right), N its outward normal; the panel spans `len` metres along T, from
// bottom(a) to top(a) metres up (a = 0..len). The atlas region reg = [u0, v0, w, h] is laid on it from uOff (metres
// into the region, wrapping across the atlas' width) with `scale` atlas metres per metre; the atlas row's foot sits
// at the panel's bottom line (shear: each column follows bottom(a), so figures stay upright on a sloping band).
// flip: mirror along (figures face the other way). step: the grid (m); 0 = flat (far level).
export class ReliefBuilder {
  constructor(atlas) { this.A = atlas; this.p = []; this.n = []; this.uv = []; this.t = []; this.k = []; }
  panel({ O, T, N, len, bottom, top, reg, uOff = 0, scale = 1, flip = false, step = 0.04, depth = DEPTH, worn = 0 }) {
    const nx = Math.max(1, Math.ceil(len / (step || 1e9))), cols = step ? Math.ceil(len / step) : 1;
    const ny = (a) => step ? Math.max(1, Math.ceil((top(a) - bottom(a)) / step)) : 1;
    const NY = step ? Math.max(...Array.from({ length: 9 }, (_, i) => ny(len * i / 8))) : 1;
    const [ru0, rv0, rw, rh] = reg;
    const vert = (a, f) => {   // a along, f 0..1 up
      const yb = bottom(a), yt = top(a), y = yb + (yt - yb) * f, hgt = y - yb;
      const ua = flip ? (len - a) : a;
      const au = ru0 + ((uOff + ua * scale) % rw + rw) % rw, av = rv0 + rh - Math.min(rh, hgt * scale);   // atlas metres from the top
      const inside = hgt * scale <= rh + 1e-6;
      let h = step && inside ? this.A.sample(au, av) : 0;
      h *= depth * (1 - worn * 0.5);
      const x = O[0] + T[0] * a + N[0] * h, z = O[2] + T[2] * a + N[2] * h;
      this.p.push(x, y, z); this.n.push(N[0], 0, N[2]); this.uv.push(au / ATLAS_MX, 1 - (inside ? av : rv0) / ATLAS_M);
      const td = flip ? -1 : 1; this.t.push(T[0] * td, 0, T[2] * td); this.k.push(0);
    };
    const cx = step ? nx : 1;
    const base = this.p.length / 3, W = cx + 1;
    for (let j = 0; j <= NY; j++) for (let i = 0; i <= cx; i++) vert(len * i / cx, j / NY);
    const idx = this.idx || (this.idx = []);
    for (let j = 0; j < NY; j++) for (let i = 0; i < cx; i++) {
      const a = base + j * W + i, b = a + 1, c = a + W, d = c + 1;
      // wind so the face looks along N
      idx.push(a, b, d, a, d, c);
    }
    void cols;
  }
  build() {
    const g2 = new BufferGeometry();
    g2.setAttribute('position', new Float32BufferAttribute(this.p, 3)); g2.setAttribute('normal', new Float32BufferAttribute(this.n, 3));
    g2.setAttribute('aUv', new Float32BufferAttribute(this.uv, 2)); g2.setAttribute('aT', new Float32BufferAttribute(this.t, 3)); g2.setAttribute('aK', new Float32BufferAttribute(this.k, 1));
    g2.setIndex(this.idx || []); g2.computeBoundingSphere();
    return g2;
  }
}
