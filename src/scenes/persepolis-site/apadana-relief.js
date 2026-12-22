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
// The atlas (pass 3): ATLAS_MX x ATLAS_M metres (16 x 8) at PPM px a metre (256, 3.9 mm), rows of 1 m:
//   0 guards: Persians and Medes alternating, spear upright, the Persians with the big oval shield (cm-04, cm-03)
//   1 nobles: Persians and Medes alternating, walking, turning back, a hand on the shoulder in front, flowers
//   2 the king's horses and chariots with their grooms (the board in cm-01: the north wing's top register)
//   3-5 the twenty-three delegations in their order (cm-01's board: "to the left of the central panel", each led by
//      a Persian or Median usher, parted by cypresses), numbered by columns from the middle: row 3 the top register
//      (1, 4, 7 .. 22), row 4 the middle (2, 5 .. 23), row 5 the bottom (3, 6 .. 21); each row's first delegation at
//      its +x end (the figures face +x, toward the middle)
//   6-7 (u 0-8) the central panel: four Persian and four Median guards facing a blank middle slab, the winged ring
//      between two seated sphinxes over them; (u 8-14) the end triangle at half scale with the inscription panel;
//      (u 14-16) the rosette band and plain dressed ground
// Height (R): 0 the relief's ground, 1 DEPTH metres proud. Pass 3: the masses are drawn as flat levels and NOT
// blurred: each figure rises from the ground in a near-vertical cut (one texel, 4 mm), its face rounded over the
// first 10 cm from the outline (a distance field: the cut stands at 58% of the face's height, the body rounds up from it), the overlapping parts stepped sharp, the details cut crisp; then
// the losses: chips and flakes broken off along the edges and the cracks (G = 1 where the break is fresh).
// Measured from cm-04 (guards, frontal, 1350 px a metre at the figures): figure 0.92 m sole to hat top, step 0.31-0.44
// m between figures, shield 0.30 m wide; the cut walls show 5-11 mm wide in its slanting light; depth from the
// raking cm-03: the faces stand 7-10 cm proud, the hands and shields over the body a few cm more.
import { DataTexture, DataUtils, RGFormat, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, ClampToEdgeWrapping, BufferGeometry, Float32BufferAttribute } from 'three';
import { rnd } from './apadana-plan.js';
import { personSolids, beastSolids, SCULPTED_BEASTS, figKey } from './apadana-figures.js';
import { sculptHeight } from './apadana-sculpt.js';

// pass 4: the people and the larger beasts are sculpted (apadana-figures.js, apadana-sculpt.js), not drawn: drawRow
// records each as a placement (FIGS: kind, the figure's params, its foot in the atlas, its direction and scale), the
// workers turn each kind into a height map, and finish() stamps them into the atlas; the near window shows the same
// figures as meshes. Until the height maps arrive (a second or two after start) the rows show only the drawn parts.
export let FIGS = [];   // the figures of the atlas being drawn (each atlas keeps its own list: atlas.figs)
let RECORD = false;

export const ATLAS_M = 8, ATLAS_MX = 16, PPM = 256, ATLAS_PX = ATLAS_M * PPM, ATLAS_PXX = ATLAS_MX * PPM, DEPTH = 0.03;   // pass 5: the scans' 2-2.4 cm relief (pass 4: 0.12)
// the atlas regions in metres: [u0, v0 (from the atlas top), w, h]
export const REG = {
  guards: [0, 0, 16, 1], dign: [0, 1, 16, 1], royal: [0, 2, 16, 1], delegA: [0, 3, 16, 1], delegB: [0, 4, 16, 1], delegC: [0, 5, 16, 1],
  centre: [0, 6, 8, 2], tri: [8, 6, 6, 1.3], rosette: [14, 6, 2, 0.25], plain: [14, 6.5, 2, 1],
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
      // the robe's gathered front: a cascade of stepped folds hanging from the belt, a little proud of the skirt
      poly([[0.045, 0.49], [0.11, 0.44], [0.085, 0.42], [0.13, 0.36], [0.1, 0.34], [0.145, 0.27], [0.115, 0.25], [0.155, 0.17], [0.125, 0.15], [0.16, 0.06], [0.06, 0.06], [0.035, 0.3]], M + 0.03);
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
    else if (hat === 'tassel') { poly([[-0.052, 0.826], [0.062, 0.826], [0.046, 0.925], [-0.028, 0.972], [-0.104, 0.936], [-0.122, 0.9], [-0.072, 0.878]], H); }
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
      for (let i = 0; i < 5; i++) line([[0.06 + i * 0.006, 0.44 - i * 0.07], [0.1 + i * 0.01, 0.42 - i * 0.075]], dk, 0.004);         // the cascade's fold edges
      for (let i = 0; i < 4; i++) line([[-0.07 - i * 0.02, 0.62 - i * 0.045], [-0.04 - i * 0.022, 0.48 - i * 0.03]], dk, 0.004);    // the sleeve's falling folds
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
    if (hat === 'curly') for (let i = 0; i < 16; i++) { const a = i * 2.4, q = Math.sqrt((i + 0.5) / 16); ell(0.01 + Math.cos(a) * 0.045 * q, 0.83 + Math.sin(a) * 0.04 * q, 0.007, 0.007, lt); }
    const curl = (x, y, rr) => { ctx.beginPath(); ctx.arc(x, y, rr, 0.6, 6.0); ctx.strokeStyle = g(dk); ctx.lineWidth = 0.0035; ctx.stroke(); ell(x, y, rr * 0.35, rr * 0.35, lt - 0.06); };
    if (hat !== 'curly' && dress !== 'dhoti') for (let i = 0; i < 4; i++) for (let j = 0; j < 4 - (i === 0 ? 1 : 0); j++) curl(-0.004 + j * 0.017 + (i % 2) * 0.008, 0.7 + i * 0.019, 0.0075);   // the beard's rows of curls
    if (hat !== 'curly') for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) curl(-0.075 + j * 0.019 + (i % 2) * 0.009, 0.74 + i * 0.019, 0.008);
    ell(0.046, 0.81, 0.014, 0.0065, dk); ell(0.049, 0.81, 0.005, 0.005, lt - 0.1); line([[0.024, 0.824], [0.064, 0.827]], dk, 0.004);   // the eye, the brow
    ctx.beginPath(); ctx.ellipse(-0.012, 0.79, 0.011, 0.017, 0, 0, Math.PI * 2); ctx.strokeStyle = g(dk); ctx.lineWidth = 0.004; ctx.stroke();       // the ear
    line([[0.06, 0.783], [0.045, 0.777]], dk, 0.003);                                                                               // the mouth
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
  if (RECORD && SCULPTED_BEASTS.has(kind)) { if (pass === 0) { const v0 = Math.floor(y - 0.5); FIGS.push({ kind: 'b', k: kind, x, foot: y, dir: 1, s, v0, v1: v0 + 1 }); } return; }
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

// ------------------------------------------------------------------ the delegations: who, what they wear, what they bring
// the twenty-three of the east stairway in their order (cm-01's board; the numbering by columns from the middle,
// three registers a column): [hat, dress, kandys, [members' holds, led beasts (B:) or a chariot (C:), front to back]]
const DELEG = [
  ['cap', 'tunic', true, ['jar', 'cloth', 'bowl', 'none']],                 // 1 Medes: vessels, a coat, a sword
  ['fillet', 'long', false, ['bow', 'cub', 'B:lioness', 'cub']],            // 2 Elamites: bows, the lioness and her cubs
  ['phryg', 'tunic', false, ['B:horse', 'amphora']],                        // 3 Armenians: a horse, an amphora
  ['hood', 'tunic', false, ['bowl', 'B:camel']],                            // 4 Areians: bowls, a camel
  ['tassel', 'long', false, ['bowl', 'cloth', 'B:zebu']],                   // 5 Babylonians: bowls, cloth, a humped bull
  ['turban', 'long', false, ['amphora', 'jar', 'C:chariot']],               // 6 Lydians: vessels, armlets, a chariot
  ['hood', 'tunic', true, ['bowl', 'cloth', 'B:camel']],                    // 7 Arachosians: vessels, a skin, a camel
  ['tassel', 'long', false, ['jar', 'cloth', 'B:ram', 'B:ram']],            // 8 Syrians: vessels, cloth, rams
  ['phryg', 'tunic', true, ['cloth', 'B:horse']],                           // 9 Cappadocians: coats, a horse
  ['bare', 'long', false, ['cloth', 'B:bull']],                             // 10 Egyptians (mostly lost): cloth, a bull
  ['pointed', 'tunic', false, ['bowl', 'cloth', 'B:horse']],                // 11 Scythians with pointed caps: a horse, coats
  ['hood', 'long', false, ['cloth', 'bowl', 'cloth', 'bowl']],              // 12 Ionians: cloth, bowls, skeins of wool
  ['bare', 'tunic', false, ['bowl', 'B:camel']],                            // 13 Bactrians: bowls, a camel
  ['fillet', 'long', false, ['spear', 'B:zebu']],                           // 14 Gandarans: a spear, a shield, a humped bull
  ['hood', 'tunic', true, ['bowl', 'B:camel', 'none']],                     // 15 Parthians: bowls, a camel
  ['hood', 'tunic', true, ['cloth', 'B:horse']],                            // 16 Sagartians: coats, a horse
  ['pointed', 'tunic', false, ['bowl', 'B:horse']],                         // 17 Saka: a horse, bracelets
  ['bare', 'dhoti', false, ['yoke', 'none', 'B:donkey']],                   // 18 Indians: baskets on a yoke, a donkey
  ['phryg', 'tunic', false, ['spear', 'spear', 'B:horse']],                 // 19 Skudrians: spears, shields, a horse
  ['fillet', 'long', false, ['cloth', 'B:dromedary']],                      // 20 Arabs: cloth, a dromedary
  ['bare', 'tunic', false, ['spear', 'B:bull']],                            // 21 Drangians: a spear, a shield, a bull
  ['curly', 'long', false, ['spear', 'B:ram', 'C:chariot']],                // 22 Libyans: a spear, a goat, a chariot
  ['curly', 'long', false, ['tusk', 'jar', 'B:okapi']],                     // 23 Kushites: a tusk, a vessel, an okapi
];
const BW = { horse: 0.66, bull: 0.66, zebu: 0.64, camel: 0.76, dromedary: 0.76, okapi: 0.62, donkey: 0.54, ram: 0.46, lioness: 0.5 };

// ------------------------------------------------------------------ the rows
function drawRow(y0, kind, r, pass) {
  const foot = y0 + 0.965;
  const P0 = (x, o, dir = 1) => { if (RECORD) { if (pass === 0) FIGS.push({ kind: 'p', o, x, foot, dir, s: 1, v0: y0, v1: y0 + 1 }); return; } fig(x, foot, dir, 1, () => person(o, pass)); };
  // the guards (cm-04): Persians with the quiver and the bow over the shoulder, Medes with the gorytos at the hip
  if (kind === 'guards') for (let x = 0.15, i = 0; x < 15.85; x += 0.44, i++) P0(x, { hat: i % 2 ? 'cap' : 'fluted', dress: i % 2 ? 'tunic' : 'robe', hold: 'spear', kandys: i % 2 === 1, v: (i >> 1) % 2 });
  else if (kind === 'dign') for (let x = 0.15, i = 0; x < 15.85; x += 0.4, i++) {
    if (i % 11 === 10) { if (pass === 0) cypress(x + 0.06, foot, 0.92); continue; }
    P0(x, { hat: i % 2 ? 'cap' : 'fluted', dress: i % 2 ? 'tunic' : 'robe', kandys: i % 2 === 1, hold: i % 3 === 0 ? 'flower' : 'none', back: i % 4 === 1, v: (i >> 1) % 2 }, i % 7 === 3 ? -1 : 1);   // now and then one turns back to talk
  }
  else if (kind === 'royal') {
    // the king's horses led by grooms, then his chariots, each a groom at the horses' heads
    let x = 15.6, i = 0;
    while (x > 0.6) {
      if (i % 4 === 3 && x > 1.6) { beast(x - 0.25, foot, 1, 'horse', pass); chariot(x - 0.95, foot, pass); P0(x - 0.05, { hat: 'fillet', dress: 'long', hold: 'none', lead: true }); x -= 1.45; }
      else { P0(x, { hat: i % 2 ? 'cap' : 'fluted', dress: i % 2 ? 'tunic' : 'robe', kandys: i % 2 === 1, lead: true }); beast(x - 0.45, foot, 1, 'horse', pass); x -= 1.0; }
      i++;
    }
  } else {
    // a register of delegations, the first at the +x end: cypress, the usher (who leads by the hand), the members
    const k = { delegA: 0, delegB: 1, delegC: 2 }[kind], list = DELEG.filter((_, i) => i % 3 === k);
    const items = [];
    for (const [hat, dress, kandys, its] of list) {
      items.push({ t: 'cy', w: 0.2 }, { t: 'p', w: 0.33, o: { hat: items.length % 2 ? 'cap' : 'fluted', dress: 'robe', lead: true, hold: 'none' } });
      its.forEach((it, j) => {
        if (it.startsWith('B:')) items.push({ t: 'b', k: it.slice(2), w: BW[it.slice(2)] });
        else if (it.startsWith('C:')) items.push({ t: 'c', w: 1.2 });
        else items.push({ t: 'p', w: 0.33, o: { hat, dress, kandys, hold: it, back: it === 'none' || (j === 0 && false), shield: it === 'spear' && hat !== 'curly' } });
      });
      items.push({ t: 'gap', w: 0.05 });
    }
    const tot = items.reduce((q, it) => q + it.w, 0), f = Math.min(1, 15.75 / tot);
    let x = 15.92;
    for (const it of items) {
      const w = it.w * f;
      if (it.t === 'cy') { if (pass === 0) cypress(x - w * 0.5, foot, 0.94); }
      else if (it.t === 'p') P0(x - 0.21 * Math.min(1, f + 0.15), it.o);
      else if (it.t === 'b') beast(x - w + 0.22 * (it.w / 0.66), foot, 1, it.k, pass);
      else if (it.t === 'c') { beast(x - 0.42, foot, 0.95, 'horse', pass); chariot(x - w + 0.2, foot, pass); }
      x -= w;
    }
  }
}
// a seated sphinx facing +x (the central panel's crown): a lion's body on its haunches, a wing curving up, a man's
// head with the crown, the near foreleg raised
function sphinx(x, y, s, pass) {
  fig(x, y, 1, s, () => {
    if (pass === 0) {
      curve([[-0.45, 0.05], [-0.5, 0.3], [-0.3, 0.42], [0.1, 0.45], [0.25, 0.4], [0.28, 0.05]], 0.58);
      poly([[0.12, 0.4], [0.2, 0.02], [0.28, 0.02], [0.27, 0.42]], 0.62);
      poly([[0.2, 0.42], [0.42, 0.5], [0.44, 0.46], [0.26, 0.36]], 0.64);
      curve([[-0.25, 0.4], [-0.35, 0.7], [-0.2, 0.9], [0.05, 0.98], [0.1, 0.8], [0.05, 0.45]], 0.66);
      ell(0.22, 0.66, 0.08, 0.1, 0.66); poly([[0.15, 0.74], [0.3, 0.74], [0.31, 0.86], [0.14, 0.86]], 0.68);
      line([[-0.48, 0.1], [-0.6, 0.3], [-0.55, 0.45]], 0.58, 0.025);
    } else {
      for (let i = 0; i < 6; i++) line([[-0.25 + i * 0.05, 0.5 + i * 0.05], [-0.15 + i * 0.05, 0.9 - i * 0.02]], 0.48, 0.008);
      for (let i = 0; i < 5; i++) line([[0.16 + i * 0.033, 0.75], [0.16 + i * 0.033, 0.85]], 0.5, 0.006);
      ell(0.27, 0.68, 0.012, 0.007, 0.45);
    }
  });
}
function soften(px) { if (px > 0) { ctx.filter = `blur(${px}px)`; ctx.drawImage(ctx.canvas, 0, 0); ctx.filter = 'none'; } }

const ATLASES = {};   // one atlas per era: 'today' (worn and broken) and 'complete' (as carved: no losses, pits or cracks)
// the atlas: { tex (R height, G fresh break), data (Uint8 heights, ATLAS_PXX x ATLAS_PX), sample(u, v [, blur]) -> 0..1
// (u, v in atlas metres from its top-left; blur: a box of that many metres, for the coarser meshes) }
export function reliefAtlas(era = 'today') {
  if (ATLASES[era]) return ATLASES[era];
  const COMPLETE = era === 'complete';
  let ATLAS = null;
  const W = ATLAS_PXX, Hh = ATLAS_PX, N = W * Hh;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = Hh;
  ctx = cv.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, Hh);
  const r = rnd(7.3);
  // ?apasculpt=0 (tests): the figures drawn as in pass 3, nothing sculpted
  RECORD = !(typeof location !== 'undefined' && /[?&]apasculpt=0/.test(location.search)); FIGS = [];
  const rows = [[0, 'guards'], [1, 'dign'], [2, 'royal'], [3, 'delegA'], [4, 'delegB'], [5, 'delegC']];
  for (const [y0, k] of rows) drawRow(y0, k, r, 0);
  // the central panel: guards turned toward a blank middle slab at 1.75x, the winged ring between sphinxes over them
  const cFoot = 6 + 1.94;
  const cg = (i, pass) => {
    const oa = { hat: i % 2 ? 'cap' : 'fluted', dress: i % 2 ? 'tunic' : 'robe', hold: 'spear', kandys: i % 2 === 1, v: i >> 1 }, ob = { hat: i % 2 ? 'fluted' : 'cap', dress: i % 2 ? 'robe' : 'tunic', hold: 'spear', kandys: i % 2 === 0, v: 1 - (i >> 1) };
    if (RECORD) { if (pass === 0) FIGS.push({ kind: 'p', o: oa, x: 0.55 + i * 0.72, foot: cFoot, dir: 1, s: 1.75, v0: 6, v1: 8 }, { kind: 'p', o: ob, x: 7.45 - i * 0.72, foot: cFoot, dir: -1, s: 1.75, v0: 6, v1: 8 }); return; }
    fig(0.55 + i * 0.72, cFoot, 1, 1.75, () => person(oa, pass)); fig(7.45 - i * 0.72, cFoot, -1, 1.75, () => person(ob, pass)); };
  for (let i = 0; i < 4; i++) cg(i, 0);
  sphinx(2.75, 6.3, 0.32, 0); ctx.save(); ctx.translate(5.25 * P, 0); ctx.scale(-1, 1); ctx.translate(-5.25 * P, 0); sphinx(5.25, 6.3, 0.32, 0); ctx.restore();
  wingedRing(4.0, 6.17, 0.9);
  const tY = 6 + 1.3;
  for (let x = 9.35; x < 10.9; x += 0.17) cypress(x, tY - 0.02, (1.3 - (x - 8) * 1.3 / 6 - 0.12) * 1.0);
  lionBull(11.35, tY - 0.03, 0.62);
  rosettes(14, 6 + 0.125, 2, 0.25);
  // the masses as flat levels -> a cut at the outline and a rounding over its first 4 cm (chamfer distance to the ground)
  {
    const img = ctx.getImageData(0, 0, W, Hh), d = img.data, dist = new Float32Array(N), BIG = 1e4;
    for (let i = 0; i < N; i++) dist[i] = d[i * 4] < 8 ? 0 : BIG;
    const a = 1, b = 1.414;
    for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) { const i = y * W + x; let v = dist[i]; if (!v) continue;
      if (x > 0) v = Math.min(v, dist[i - 1] + a); if (y > 0) { v = Math.min(v, dist[i - W] + a); if (x > 0) v = Math.min(v, dist[i - W - 1] + b); if (x < W - 1) v = Math.min(v, dist[i - W + 1] + b); } dist[i] = v; }
    for (let y = Hh - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) { const i = y * W + x; let v = dist[i]; if (!v) continue;
      if (x < W - 1) v = Math.min(v, dist[i + 1] + a); if (y < Hh - 1) { v = Math.min(v, dist[i + W] + a); if (x < W - 1) v = Math.min(v, dist[i + W + 1] + b); if (x > 0) v = Math.min(v, dist[i + W - 1] + b); } dist[i] = v; }
    for (let i = 0; i < N; i++) { const t = Math.min(1, dist[i] / 26), e = t * (2 - t); const v = d[i * 4] * (0.58 + 0.42 * e); d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; }
    ctx.putImageData(img, 0, 0);
  }
  soften(0.6);   // only the anti-aliasing: the cut stays one texel wide
  for (const [y0, k] of rows) drawRow(y0, k, r, 1);
  for (let i = 0; i < 4; i++) cg(i, 1);
  sphinx(2.75, 6.3, 0.32, 1); ctx.save(); ctx.translate(5.25 * P, 0); ctx.scale(-1, 1); ctx.translate(-5.25 * P, 0); sphinx(5.25, 6.3, 0.32, 1); ctx.restore();
  lionBullDetail(11.35, tY - 0.03, 0.62, r);
  inscription(8.08, 6.05, 1.05, 1.15, r);
  rosettes(14, 6 + 0.125, 2, 0.25);
  ctx.fillStyle = g(0.4);
  for (let k = 0; k < 6; k++) { ctx.fillRect(0, (k + 0.965) * P, W, 0.035 * P); ctx.fillRect(0, k * P, W, 0.015 * P); }
  // the central panel's blank middle slab (today: its scene gone, a plain dressed face) and the panel's frame
  ctx.fillStyle = g(0.05); ctx.fillRect(3.45 * P, 6.55 * P, 1.1 * P, 1.4 * P);
  // the weathering: pits
  if (!COMPLETE) for (let i = 0; i < 7000; i++) { const x = r() * W, y = r() * Hh, rr = 0.5 + r() * r() * 2.0; ctx.fillStyle = `rgba(0,0,0,${0.1 + r() * 0.25})`; ctx.beginPath(); ctx.arc(x, y, rr, 0, 7); ctx.fill(); }
  // everything drawn: the base heights (R). finish() makes the atlas from them: the sculpted figures stamped in (when
  // their height maps are in), then the losses: chips and flakes off the figures' edges and faces (photos: pale fresh
  // breaks, the carving's face gone to a rough lower level), a face lost here and there, and the long hairline cracks
  const img = ctx.getImageData(0, 0, W, Hh), px = img.data, base = new Uint8Array(N), data = new Uint8Array(N), brk = new Uint8Array(N), fid = new Uint16Array(N), fine = new Uint16Array(N);
  // the texture: R the height, G a fresh break, as half floats (the sculpted bodies' smooth slopes need more than 8 bits:
  // 8-bit heights read as contour terraces in raking light), its mipmaps made here (no float render target needed)
  const ENC = new Uint16Array(65536), DEC = new Float32Array(65536);
  for (let i = 0; i < 65536; i++) { ENC[i] = DataUtils.toHalfFloat(i / 65535); DEC[i] = DataUtils.fromHalfFloat(i); }
  const mips = []; for (let w = W, h = Hh; ; w = Math.max(1, w >> 1), h = Math.max(1, h >> 1)) { mips.push({ data: new Uint16Array(w * h * 2), width: w, height: h }); if (w === 1 && h === 1) break; }
  const tex = new DataTexture(mips[0].data, W, Hh, RGFormat, HalfFloatType);
  tex.mipmaps = mips; tex.generateMipmaps = false;
  tex.wrapS = RepeatWrapping; tex.wrapT = ClampToEdgeWrapping; tex.minFilter = LinearMipmapLinearFilter; tex.magFilter = LinearFilter; tex.anisotropy = 8;
  // finish() and its upload are generators: at start-up run through at once, when the height maps land run a slice a
  // frame (no long stall on the main thread)
  function* upload() {
    const L0 = mips[0].data;
    for (let y = 0; y < Hh; y++) { if (y % 256 === 255) yield; const row = (Hh - 1 - y) * W; for (let x = 0; x < W; x++) {
      const q = y * W + x, f = fine[q], d = data[q] * 257;
      L0[(row + x) * 2] = ENC[f && !brk[q] && Math.abs(f - d) <= 300 ? f : d]; L0[(row + x) * 2 + 1] = ENC[brk[q] * 257]; } }
    for (let k = 1; k < mips.length; k++) {
      yield;
      const A = mips[k - 1], B = mips[k], sw = A.width, sh = A.height, a = A.data, b = B.data;
      for (let y = 0; y < B.height; y++) { if (y % 192 === 191) yield; for (let x = 0; x < B.width; x++) {
        const x0 = Math.min(sw - 1, x * 2), x1 = Math.min(sw - 1, x * 2 + 1), y0 = Math.min(sh - 1, y * 2), y1 = Math.min(sh - 1, y * 2 + 1);
        for (let c = 0; c < 2; c++) { const v = (DEC[a[(y0 * sw + x0) * 2 + c]] + DEC[a[(y0 * sw + x1) * 2 + c]] + DEC[a[(y1 * sw + x0) * 2 + c]] + DEC[a[(y1 * sw + x1) * 2 + c]]) * 0.25; b[(y * B.width + x) * 2 + c] = ENC[Math.min(65535, Math.round(v * 65535))]; }
      } }
    }
    tex.needsUpdate = true;
  }
  for (let i = 0; i < N; i++) base[i] = px[i * 4];
  const FL = FIGS;   // this atlas' own figures (another era's atlas may be drawn meanwhile)
  function* finish(maps) {
    const r = rnd(9.1);
    data.set(base); brk.fill(0); fid.fill(0); fine.fill(0);
    for (let fi = 0; fi < FL.length; fi++) {
      const f = FL[fi];
      f.flakes = []; if (fi % 40 === 39) yield;
      const m = maps && maps.get(f.key); if (!m) continue;
      const sP = f.s * P, xb = f.x * P + f.dir * m.o[0] * sP, yb = f.foot * P - m.o[1] * sP, ya = f.v0 * P, yz = f.v1 * P, k = 255 / DEPTH;
      for (let j = 0; j < m.ny; j++) {
        const Y = Math.floor(yb - (j + 0.5)); if (Y < ya || Y >= yz) continue;
        for (let i = 0; i < m.nx; i++) {
          const hv = m.h[j * m.nx + i]; if (hv <= 0.0004) continue;
          const X = ((Math.floor(xb + f.dir * (i + 0.5)) % W) + W) % W, q = Y * W + X, val = Math.min(255, hv * k);
          if (val > data[q]) data[q] = Math.round(val);
          if (val * 257 > fine[q]) fine[q] = Math.round(val * 257);
          if (val >= base[q] - 1) fid[q] = fi + 1;
        }
      }
    }
    yield;
    const flake = (cx, cy, rad, floor) => {
      const n = 9, rs = Array.from({ length: n }, () => 0.45 + r() * 0.7);
      const x0 = Math.max(0, cx - rad * 1.2 | 0), x1 = Math.min(W - 1, cx + rad * 1.2 | 0), y0 = Math.max(0, cy - rad * 1.2 | 0), y1 = Math.min(Hh - 1, cy + rad * 1.2 | 0);
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy, an = (Math.atan2(dy, dx) / (Math.PI * 2) + 1) * n, i0 = Math.floor(an) % n, ft = an - Math.floor(an);
        const lim = rad * (rs[i0] * (1 - ft) + rs[(i0 + 1) % n] * ft);
        if (dx * dx + dy * dy < lim * lim) { const i = y * W + x; if (data[i] > floor) { data[i] = floor; brk[i] = 255; } }
      }
      // the same break on the sculpted figure under it (its mesh near the camera), in the figure's frame
      const id = fid[(cy | 0) * W + (cx | 0)];
      if (id) { const f = FL[id - 1]; f.flakes.push({ t: 'flk', c: [(cx / P - f.x) / (f.dir * f.s), (f.foot - cy / P) / f.s], R: rad / P / f.s, rs, fl: floor / 255 * DEPTH, dir: f.dir }); }
    };
    if (COMPLETE) { yield; yield* upload(); return; }   // as carved: none of the losses below
    // a face lost (photos: here and there a face or a hand broken away)
    // pass 5c: a nose broken off here and there (photos: the tip gone to a pale break, the face kept)
    if (maps) FL.forEach((f, i) => { if (f.kind === 'p' && ((i * 2654435761) >>> 0) % 100 < 9) flake(f.x * P + f.dir * 0.085 * f.s * P | 0, (f.foot - 0.757 * f.s) * P | 0, 0.011 * f.s * P, 255 * 0.5); });
    if (maps) FL.forEach((f) => { if (f.kind === 'p' && r() < 0.09) flake(f.x * P + f.dir * 0.042 * f.s * P | 0, (f.foot - 0.8 * f.s) * P | 0, (0.032 + r() * 0.02) * f.s * P, 255 * (0.25 + r() * 0.2)); });
    // pass 5: chips along the carving's edges and the slab joints (the scans and photos), none in the middle of a body
    const edgeAt = (x, y) => { const h = data[y * W + x]; if (h < 90) return false; for (const [dx, dy] of [[4, 0], [-4, 0], [0, 4], [0, -4]]) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < W && yy < Hh && data[yy * W + xx] < h * 0.5) return true; } return false; };
    for (let i = 0; i < 520; i++) {
      let x = 0, y = 0, tries = 0;
      do { x = r() * W | 0; y = r() * Hh | 0; tries++; } while (!edgeAt(x, y) && tries < 60);
      if (tries >= 60) continue;
      const rad = (0.004 + r() * r() * 0.022) * P, h = data[y * W + x];
      flake(x, y, rad, h * (0.3 + r() * 0.4));
    }
    for (let i = 0; i < 70; i++) {   // cracks: a jagged line wandering down (and along) through a register
      let x = r() * W, y = Math.floor(r() * 6) * P + r() * 0.3 * P, ang = Math.PI / 2 + (r() - 0.5) * 0.8;
      const L = (0.3 + r() * 1.0) * P;
      for (let t = 0; t < L; t += 1) {
        ang += (r() - 0.5) * 0.25; x += Math.cos(ang); y += Math.sin(ang);
        const xi = x | 0, yi = y | 0; if (xi < 1 || yi < 1 || xi >= W - 1 || yi >= Hh - 1) break;
        for (const o of [0, 1]) { const j = yi * W + xi + o; data[j] = Math.max(0, data[j] - 30); brk[j] = Math.max(brk[j], 90); }
        if (r() < 0.04 && edgeAt(xi, yi)) flake(xi, yi, (0.008 + r() * 0.02) * P, data[yi * W + xi] * 0.4);   // a chip where the crack meets an edge (pass 5b: only there; on a body they read as round holes)
      }
    }
    yield;
    yield* upload();
  }
  for (const _ of finish(null)) ;   // eslint-disable-line no-unused-vars
  const tapA = (arr, u, v) => {   // bilinear, u wraps across the atlas
    const x = ((u * PPM) % W + W) % W, y = Math.min(Hh - 1.001, Math.max(0, v * PPM));
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, x1 = (xi + 1) % W;
    const a = arr(yi * W + xi), b = arr(yi * W + x1), c = arr((yi + 1) * W + xi), d = arr((yi + 1) * W + x1);
    return (a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy) / 255;
  };
  const full = (i) => data[i];
  const sample = (u, v, blur = 0) => blur ? (tapA(full, u, v) * 2 + tapA(full, u - blur, v) + tapA(full, u + blur, v) + tapA(full, u, v - blur) + tapA(full, u, v + blur)) / 6 : tapA(full, u, v);
  // the same with the figures in `present` (figure index + 1) taken out: the ground under the sculpted meshes
  const sampleG = (u, v, blur, present) => {
    const ar = (i) => { const id = fid[i]; return id && present.has(id) ? base[i] : data[i]; };
    return blur ? (tapA(ar, u, v) * 2 + tapA(ar, u - blur, v) + tapA(ar, u + blur, v) + tapA(ar, u, v - blur) + tapA(ar, u, v + blur)) / 6 : tapA(ar, u, v);
  };
  ctx = null; RECORD = false;
  // the height maps of every kind of figure, in the workers; then the atlas made again with them stamped in
  const maps = new Map(), t0 = performance.now();
  for (const f of FL) { f.key = figKey(f); if (!maps.has(f.key)) maps.set(f.key, f); }
  const jobs = [...maps.entries()].map(([key, f]) => sculptHeight(f.kind === 'p' ? personSolids(f.o) : beastSolids(f.k), 1 / (PPM * f.s), 'apadana').then((m) => maps.set(key, m)));
  const ready = Promise.all(jobs).then(async () => { performance.mark('reliefs-apadana-heights'); for (const _ of finish(maps)) await new Promise((r) => setTimeout(r, 0)); ATLAS.stamped = true; performance.mark('reliefs-apadana-ready'); ATLAS.stampMs = performance.now() - t0; ATLAS.kinds = maps.size; return ATLAS; });
  // 1 where a figure in `present` lies within ~1.6 cm (the fine mesh's vertices there drop the atlas' drawn cut, which the
  // sculpted mesh replaces; its halo would stick out past the mesh's outline as a pixel comb)
  const nearG = (u, v, present) => {
    const x0 = Math.floor(((u * PPM) % W + W) % W), y0 = Math.floor(v * PPM);
    for (let dy = -4; dy <= 4; dy += 2) { const y = y0 + dy; if (y < 0 || y >= Hh) continue;
      for (let dx = -4; dx <= 4; dx += 2) { const id = fid[y * W + ((x0 + dx) % W + W) % W]; if (id && present.has(id)) return 1; } }
    return 0;
  };
  ATLAS = ATLASES[era] = { tex, data, sample, sampleG, nearG, canvas: cv, ready, stamped: false, figs: FL, fid, era };
  return ATLAS;
}

// ------------------------------------------------------------------ carving a face from the atlas
// A relief panel on a vertical plane: origin O (terrace frame, the panel's bottom-left as seen from the front), T the
// unit vector along it (to the viewer's right), N its outward normal; the panel spans `len` metres along T, from
// bottom(a) to top(a) metres up (a = 0..len). The atlas region reg = [u0, v0, w, h] is laid on it from uOff (metres
// into the region, wrapping across the atlas' width) with `scale` atlas metres per metre; the atlas row's foot sits
// at the panel's bottom line (shear: each column follows bottom(a), so figures stay upright on a sloping band).
// flip: mirror along (figures face the other way). step: the grid (m); 0 = flat (far level). a0..a1: build only that
// stretch along (the near window). blur: the heights averaged over that many atlas metres (the coarse meshes, so the
// crisp cuts do not alias into a saw on a 5 cm grid; the shader draws the cut at every pixel).
export class ReliefBuilder {
  constructor(atlas) { this.A = atlas; this.p = []; this.n = []; this.uv = []; this.t = []; this.k = []; this.sc = []; }
  panel({ O, T, N, len, bottom, top, reg, uOff = 0, scale = 1, flip = false, step = 0.04, depth = DEPTH, worn = 0, a0 = 0, a1 = null, blur = 0, samp = null, hide = null, ny: nyF = 0 }) {
    const A1 = a1 ?? len, span = A1 - a0;
    if (span <= 1e-4) return;
    const cx = step ? Math.max(1, Math.ceil(span / step)) : 1;
    const ny = (a) => step ? Math.max(1, Math.ceil((top(a) - bottom(a)) / step)) : 1;
    const NY = nyF || (step ? Math.max(...Array.from({ length: 9 }, (_, i) => ny(a0 + span * i / 8))) : 1);
    const [ru0, rv0, rw, rh] = reg;
    const vert = (a, f) => {   // a along, f 0..1 up
      const yb = bottom(a), yt = top(a), y = yb + (yt - yb) * f, hgt = y - yb;
      const ua = flip ? (len - a) : a;
      const au = ru0 + ((uOff + ua * scale) % rw + rw) % rw, av = rv0 + rh - Math.min(rh, hgt * scale);   // atlas metres from the top
      const inside = hgt * scale <= rh + 1e-6;
      let h = step && inside ? (samp ? samp(au, av, blur) : this.A.sample(au, av, blur)) : 0;
      h *= depth * (1 - worn * 0.5);
      const x = O[0] + T[0] * a + N[0] * h, z = O[2] + T[2] * a + N[2] * h;
      this.p.push(x, y, z); this.n.push(N[0], 0, N[2]); this.uv.push(au / ATLAS_MX, 1 - (inside ? av : rv0) / ATLAS_M);
      const td = flip ? -1 : 1; this.t.push(T[0] * td, 0, T[2] * td); this.k.push(hide && inside ? -hide(au, av) : 0); this.sc.push(scale);
    };
    const base = this.p.length / 3, W = cx + 1;
    for (let j = 0; j <= NY; j++) for (let i = 0; i <= cx; i++) vert(a0 + span * i / cx, j / NY);
    const idx = this.idx || (this.idx = []);
    for (let j = 0; j < NY; j++) for (let i = 0; i < cx; i++) {
      const a = base + j * W + i, b = a + 1, c = a + W, d = c + 1;
      // wind so the face looks along N
      idx.push(a, b, d, a, d, c);
    }
  }
  build() {
    const g2 = new BufferGeometry();
    g2.setAttribute('position', new Float32BufferAttribute(this.p, 3)); g2.setAttribute('normal', new Float32BufferAttribute(this.n, 3));
    g2.setAttribute('aUv', new Float32BufferAttribute(this.uv, 2)); g2.setAttribute('aT', new Float32BufferAttribute(this.t, 3)); g2.setAttribute('aK', new Float32BufferAttribute(this.k, 1)); g2.setAttribute('aSc', new Float32BufferAttribute(this.sc, 1));
    g2.setIndex(this.idx || []); g2.computeBoundingSphere();
    return g2;
  }
}
