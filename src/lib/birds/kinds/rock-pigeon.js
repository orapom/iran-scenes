// Rock pigeon (Columba livia): 31-34 cm, span 62-68 cm, bill 17-20 mm, tarsus 28-32 mm. The shape is read off side photos, point by point.
// `plan` (used by ../real/): all points [px, py] are pixels of one side photo (rock pigeon standing, facing left; SOURCES.md), 0.385 mm each.
//   skin: cross sections from tail to bill: [back point, belly point, half width in metres, fullness, height of the widest place]
//   rows: the feathers. fb, ft: where a row's feathers begin and end on the spread wing (metres from the middle line, before the shoulder); rb, rt: on the folded one (photo points)
//   poses: off = where the eye stands from the root of the neck (aside, up, forward, metres); up, yaw, roll = how the head is held; body = how far the body is raised
import { mix, ss, band } from '../paint.js';
import { birdAlone } from '../alone.js';

export const meta = {
  id: 'shared/rock-pigeon', name: { fa: 'کبوتر چاهی', en: 'Rock pigeon' },
  kind: 'animal', place: 'shared', made: 'code',
  size: { w: 0.11, d: 0.27, h: 0.21 },
  sources: ['src/lib/birds/README.md#species', 'src/lib/birds/SOURCES.md'],
  budget: { tris: 40000 }, show: false,   // (the treasury has it already, as shared/bird-rock-pigeon)
};
export const build = () => birdAlone('rockPigeon', meta.id);

const R = Math.PI / 180;
const plan = {
  photo: { o: [652, 708], s: 0.000385, dir: -1 }, pitch: 34 * R, hip: [628, 560], hb: 0.105, sit: 0.036,
  skin: [
    [[1000, 618], [985, 640], 0.012], [[955, 572], [925, 624], 0.021], [[900, 512], [848, 620], 0.032], [[850, 466], [772, 614], 0.041], [[800, 422], [702, 606], 0.046, 0.92],
    [[750, 374], [640, 586], 0.049, 0.9], [[702, 330], [588, 546], 0.05, 0.9], [[662, 302], [533, 500], 0.048, 0.92], [[632, 283], [488, 450], 0.043],
    [[609, 266], [461, 395], 0.037], [[591, 248], [452, 340], 0.0295], [[577, 229], [466, 290], 0.0232], [[566, 210], [473, 262], 0.0194],
    [[554, 191], [468, 253.5], 0.0172], [[536, 176], [463, 247], 0.016], [[512, 168], [458, 242.5], 0.0152], [[487, 168.5], [454, 239.5], 0.0134], [[467, 174], [450.5, 237.5], 0.0102], [[455, 183], [448, 236], 0.0068], [[448, 196], [446, 235], 0.0038],
  ],
  neckAt: 9, headAt: 13, rings: { close: [28, 20, 20], near: [9, 6, 6], far: [5, 2, 3] }, around: 30, cell: 0.0105,
  env: [
    [[1110, 655], [1075, 735], 0.013], [[1000, 584], [955, 700], 0.0245], [[945, 543], [880, 668], 0.034], [[893, 497], [800, 634], 0.0465], [[850, 458], [745, 615], 0.0515, 0.86], [[800, 412], [690, 590], 0.0555, 0.84],
    [[750, 364], [640, 568], 0.0575, 0.84], [[702, 324], [590, 530], 0.0535, 0.88], [[662, 300], [545, 480], 0.0495, 0.9], [[632, 283], [500, 430], 0.0425], [[609, 266], [470, 380], 0.036],
  ],
  eye: { at: [507, 198.5], r: 0.004, out: [0.93, 0.08, 0.36], lid: 0.0015, deep: 0.46 }, face: { kind: 1, horn: '#4b4644', plume: '#666c77' },
  bill: {
    at: [[460, 206, 225, 238, 0.0064], [446, 211, 226.3, 236, 0.0047], [436, 215.6, 228, 235.4, 0.0036], [427, 219.6, 230, 235.6, 0.0029], [419, 224.6, 232.4, 236.8, 0.0022], [413.8, 231.6, 236.6, 238.8, 0.0013], [412.4, 238.6, 240, 240.6, 0.0004]], lower: 0.94,
    lumps: [{ name: 'cere', at: [453, 215.4], x: 0.0025, r: [0.0044, 0.0028, 0.0074], turn: 0.16, roll: -0.3 }],
  },
  leg: {
    hip: [705, 572], ankle: [676, 638], foot: [652, 698], xHip: 0.021, xFoot: 0.019, scute: 0.0021, fly: [-3.05, -3.12, -2.95, 1], lift: 0.03,
    thigh: [[-0.25, 0.007, 0.01], [-0.02, 0.0122, 0.0185], [0.15, 0.012, 0.0195], [0.4, 0.0092, 0.0145], [0.7, 0.006, 0.0085], [0.9, 0.004, 0.005], [1.02, 0.003, 0.0034]],
    shank: [[-0.06, 0.0024, 0.0026], [0.1, 0.0026, 0.003], [0.35, 0.0021, 0.0023], [0.75, 0.0022, 0.0024], [0.95, 0.0031, 0.0032], [1.05, 0.0026, 0.0026]],
    toes: [[-0.42, 0.027, 0.0024], [0.03, 0.033, 0.0025], [0.5, 0.027, 0.0024], [2.75, 0.018, 0.0021, 0.24]],
  },
  shoulder: { at: [585, 345], x: 0.026 }, wrist: [0.132, 0.012],
  arm: { rows: 14, fly: [[0.012, -0.004, -0.004, 0.012, 0.034], [0.06, 0.018, 0.001, 0.0095, 0.03], [0.13, 0.027, 0.002, 0.0062, 0.022], [0.175, 0.021, 0.001, 0.0035, 0.013], [0.21, 0.013, 0.0, 0.0015, 0.006]],
    rest: [[625, 330, 0.01, -0.004], [585, 372, 0.01, -0.005], [570, 420, 0.01, -0.005], [600, 480, 0.008, -0.006], [660, 540, 0.004, -0.008]] },
  rows: [
    { key: 'primary', disc: true, tip: 0.0013, n: 10, shape: (k) => (k > 0.55 ? 'blade' : 'quill'), w: (k) => 0.0152 - 0.003 * k, wr: 0.62, vane: 0.34, hand: [0.55, 1], lay: [0, 0.0006], puff: 0.6, cam: 0.05, far: 4,
      fb: [[0.128, 0.004], [0.15, 0.008], [0.176, 0.012]], ft: [[0.158, -0.093], [0.2, -0.094], [0.242, -0.085], [0.284, -0.07], [0.32, -0.046], [0.334, -0.016]],
      rb: [[770, 508], [738, 548], [705, 582]], rt: [[846, 588], [868, 596], [892, 602], [920, 604], [950, 616], [982, 638], [1012, 660], [1038, 680], [1056, 696], [1068, 706]] },
    { key: 'secondary', n: 14, shape: 'quill', w: (k) => 0.0122 - 0.002 * k, vane: 0.42, hand: [0, 0.35], lay: [0.0002, 0.0024], cam: 0.07,
      fb: [[0.034, -0.008], [0.08, 0.0], [0.126, 0.004]], ft: [[0.034, -0.103], [0.08, -0.106], [0.143, -0.095]],
      rb: [[790, 404], [775, 425], [720, 490], [640, 535]], rt: [[908, 516], [927, 538], [921, 556], [896, 570], [854, 592], [806, 600]] },
    { key: 'pcov', n: 9, shape: 'covert', w: 0.008, hand: [0.6, 1], lay: [0.0032, 0.001], tip: 4e-4, fb: [[0.13, 0.015], [0.17, 0.02]], ft: [[0.148, -0.034], [0.19, -0.026], [0.22, -0.006]], rb: [[655, 535], [648, 545]], rt: [[765, 585], [790, 598]], far: 2 },
    { key: 'greater', disc: true, puff: 0.45, n: 11, shape: 'covert', w: 0.0112, wr: 1.05, hand: [0, 0.3], lay: [0.0042, 0.0032], cam: 0.03,
      fb: [[0.03, 0.006], [0.08, 0.014], [0.132, 0.016]], ft: [[0.034, -0.064], [0.08, -0.062], [0.14, -0.05]],
      rb: [[745, 364], [690, 430], [620, 470], [590, 480]], rt: [[842, 430], [830, 500], [786, 556], [712, 562], [636, 533]] },
    { key: 'median', disc: true, puff: 0.45, n: 11, shape: 'covert', w: 0.0104, wr: 1.05, hand: [0, 0.3], lay: [0.0068, 0.004], cam: 0.03,
      fb: [[0.03, 0.014], [0.08, 0.026], [0.132, 0.028]], ft: [[0.034, -0.034], [0.08, -0.03], [0.142, -0.018]],
      rb: [[690, 350], [650, 400], [592, 440], [574, 445]], rt: [[772, 424], [762, 466], [712, 508], [654, 516], [600, 497]] },
    { key: 'lesser', disc: true, puff: 0.45, n: 11, shape: 'covert', w: 0.009, hand: [0, 0.3], lay: [0.0096, 0.0045], tip: 5e-4, cam: 0.02,
      fb: [[0.03, 0.003], [0.08, 0.03], [0.13, 0.034]], ft: [[0.034, -0.012], [0.08, -0.008], [0.142, 0.002]],
      rb: [[655, 332], [620, 372], [570, 405], [560, 420]], rt: [[730, 396], [700, 440], [655, 470], [606, 468], [575, 455]] },
    { key: 'lesser2', disc: true, puff: 0.45, n: 13, shape: 'covert', w: 0.0068, hand: [0, 0.3], lay: [0.0108, 0.0052], tip: 4e-4, cam: 0.02, far: 0,
      fb: [[0.03, 0.005], [0.08, 0.034], [0.128, 0.037]], ft: [[0.034, 0.006], [0.08, 0.012], [0.138, 0.018]],
      rb: [[628, 322], [595, 352], [560, 385], [553, 398]], rt: [[688, 372], [655, 410], [612, 436], [570, 428]] },
    { key: 'lesser3', disc: true, puff: 0.45, n: 12, shape: 'covert', w: 0.0064, hand: [0, 0.3], lay: [0.0114, 0.0055], tip: 3e-4, cam: 0.02, far: 0,
      fb: [[0.03, 0.003], [0.08, 0.03], [0.126, 0.033]], ft: [[0.034, 0.004], [0.08, 0.016], [0.136, 0.021]],
      rb: [[604, 318], [570, 345], [545, 376], [542, 398]], rt: [[648, 352], [614, 385], [584, 408], [560, 418]] },
    { key: 'undercov', puff: 0.3, n: 14, shape: 'covert', w: 0.0115, hand: [0, 0.8], lay: [-0.0075, -0.0075], far: 3, cam: 0.06, fb: [[0.03, -0.012], [0.08, -0.004], [0.17, 0.004]], ft: [[0.032, -0.072], [0.085, -0.07], [0.205, -0.036]], rb: [[700, 420], [640, 470]], rt: [[800, 480], [740, 540]] },
    { key: 'undercov2', puff: 0.3, n: 14, shape: 'covert', w: 0.0098, hand: [0, 0.8], lay: [-0.0105, -0.0082], far: 0, cam: 0.05, fb: [[0.03, -0.003], [0.08, 0.014], [0.16, 0.009]], ft: [[0.032, -0.042], [0.085, -0.034], [0.19, -0.012]], rb: [[700, 420], [640, 470]], rt: [[790, 470], [730, 530]] },
    { key: 'axillar', n: 5, shape: 'covert', w: 0.012, hand: [0, 0], lay: [-0.0085, -0.0085], far: 0, fb: [[0.026, 0.0], [0.05, 0.004]], ft: [[0.03, -0.088], [0.062, -0.08]], rb: [[700, 440], [660, 470]], rt: [[800, 500], [760, 540]] },
    { key: 'scapular', disc: true, puff: 0.45, on: 'body', n: 9, w: 0.0105, lay: [0.0012, 0.0052], rb: [[715, 318], [690, 372]], rt: [[832, 412], [800, 432], [752, 424]] },
    { key: 'scapular2', disc: true, puff: 0.45, on: 'body', n: 9, w: 0.0098, lay: [0.0018, 0.0056], far: 0, rb: [[680, 295], [652, 345]], rt: [[792, 380], [752, 402], [712, 396]] },
    { key: 'mantle', disc: true, puff: 0.45, on: 'body', n: 9, w: 0.0092, lay: [0.0022, 0.0056], far: 0, rb: [[650, 285], [622, 325]], rt: [[752, 345], [712, 368], [672, 366]] },
    { key: 'mantle2', disc: true, puff: 0.45, on: 'body', n: 8, w: 0.0085, lay: [0.0024, 0.004], far: 0, rb: [[628, 272], [602, 312]], rt: [[712, 315], [672, 338], [636, 344]] },
    { key: 'thigh', on: 'thigh', s: [0.02, 0.8], along: 8, around: 12, L: 0.0085, w: 0.004 },
    { key: 'tail', on: 'tail', n: 12, at: [898, 528], L: 0.106, w: 0.0125, base: 0.009, spread: 0.24, shut: 0.1, round: 0.05, arch: 0.34, down: 0.13 },
    { key: 'tailcov', on: 'tail', n: 7, at: [878, 500], L: 0.066, w: 0.011, base: 0.013, spread: 0.2, shut: 0.06, round: 0.2, shape: 'covert', arch: 0.3, down: 0.12 },
    { key: 'undertail', on: 'tail', n: 7, at: [880, 590], L: 0.064, w: 0.011, base: 0.012, spread: 0.16, shut: 0.05, round: 0.2, shape: 'covert', arch: -0.3, down: 0.05, under: true },
    { key: 'coat', on: 'coat', s: [1.6, 8.6], along: 20, around: 24, over: 2.3, lift: 0.0006, round: 0.5 },
    { key: 'hackle', on: 'coat', s: [8.4, 13.2], along: 30, around: 58, over: 3.6, wide: 1.0, lift: 0.001, shape: 'point', round: 0.6, fray: true, ragged: 0.25, few: true, blend: 1.6, flare: 1.8 },
  ],
  poses: {
    fly: { body: 0, off: [0, 0.012, 0.062], up: 0.05, m0: 0.9, m1: 0.8 },
    feed: { body: -0.34, off: [0, -0.052, 0.046], up: -1.05, m0: 0.8, m1: 0.6 },
    sleep: { body: 0.36, off: [0, 0.03, 0.02], up: -0.22, m0: 0.8, m1: 0.6 },
    preen: { body: 0.5, off: [0.042, 0.026, 0.006], up: -0.7, yaw: 2.2, m0: 1.1, m1: 0.9 },
  },
  motion: { sweep: 0.75, hand: 0.55, twist: 0.2, nod: 0.0012, fan: 0.75 },
  look: [0.05, 0.22, 0, 0], sheen: ['#86d6b0', '#b487b4', '#3f8f6c', '#8a5a94'],
};

// ---- colours. C: a form's own: wing shield, back, breast, belly, head, flight feathers, tail, bars 0..1, rump (white) 0..1, chequer 0..1
const paints = (C) => ({
  skin(part, q) {
    if (part === 'eye') return { c: '#e0702a', m: '#c23c14', k: 0.33 };
    if (part === 'lid') return { c: q.c < 0.2 ? '#4a4542' : q.c < 0.7 ? '#b9b3aa' : mix('#b9b3aa', C.head, ss(0.7, 1, q.c)), m: '#77726c' };
    if (part === 'cere') return { c: '#c6c1b8' };
    if (part === 'bill') return { c: q.half < 0 ? '#54504e' : mix('#7a7471', '#4b4745', ss(0.1, 0.6, q.u)) };
    if (part === 'claw') return { c: '#3a3433' };
    if (part === 'leg' || part === 'toe') return { c: mix('#b8404a', '#c65a5c', 0.5 + 0.5 * (q.up || q.front || 0)), m: '#e0a5a0' };
    if (part === 'thigh') return { c: mix(C.belly, C.breast, 0.25), m: mix(C.belly, C.neck, 0.6), k: 0.12 };
    if (part === 'arm') return { c: q.up < -0.2 ? C.under : mix(C.wing, C.prim, ss(0.45, 0.8, q.u) * 0.8), k: 0.06, m: mix(C.wing, '#30333a', 0.5) };
    return body(part, q);
  },
  plume(key, q) {
    const { k } = q, dark = '#312e34', pale = mix(C.wing, '#ffffff', 0.18), thin = { edge: mix(C.wing, '#ffffff', 0.16), ew: 0.0003 }, cheq = C.cheq && Math.abs(Math.sin(q.id * 78.233) * 437.585) % 1 < C.cheq;
    switch (key) {
      case 'primary': return { c: mix(mix(C.prim, '#ffffff', 0.2), C.wing, 0.35 * (1 - k)), u: mix(C.under, C.prim, 0.25), lap: 0.4, pat: 5, mk: 0.18, m: mix(C.prim, '#1d1b1f', 0.4), tip: mix(C.prim, '#1d1b1f', 0.25), t0: 0.82, soft: 0.12, under: 0.75, shaft: -0.25, edge: mix(C.prim, '#ffffff', 0.5), ew: 0.0005 };
      case 'secondary': if (k > 0.58) return { c: mix(C.wing, C.prim, 0.25), bar: mix(C.prim, dark, C.bars), b0: 0.62, b1: 0.86, u: mix(C.under, C.wing, 0.35), tip: mix(C.prim, '#1d1b1f', 0.45), t0: 0.6, soft: 0.1, under: 0.6, shaft: -0.3, edge: mix(C.prim, '#ffffff', 0.35), ew: 0.0006, lap: 0.6 };
        return { c: C.wing, u: mix(C.under, C.wing, 0.35), bar: mix(C.wing, dark, C.bars), b0: k < 0.12 ? 2 : 0.62, b1: 0.89, soft: 0.02, tip: pale, t0: 0.89, under: 0.6, shaft: k < 0.2 ? 0 : -0.3, ...thin };
      case 'pcov': return { c: mix(C.wing, C.prim, 0.6), ...thin };
      case 'greater': return { c: C.wing, u: C.under, bar: mix(C.wing, dark, C.bars), b0: k > 0.84 || k < 0.05 ? 2 : 0.4, b1: 0.77, soft: 0.02, tip: pale, t0: 0.77, under: 0.25, ...thin };
      case 'median': case 'lesser': case 'lesser2': case 'lesser3': return { c: key === 'median' ? C.wing : mix(C.wing, C.back, 0.4), u: C.under, shaft: -0.04, ...(k > 0.75 ? { tip: mix(C.wing, C.prim, 0.45), t0: 0.45, soft: 0.4 } : {}), pat: cheq ? 4 : 0, mk: { median: 0.92, lesser: 0.72, lesser2: 0.4, lesser3: 0.16 }[key], m: C.cheqC || '#33343b', ...thin, lap: key === 'median' ? 0.4 : 0.24 };
      case 'undercov': case 'undercov2': case 'axillar': return { c: mix(C.under, C.wing, 0.3), u: mix(C.under, C.wing, 0.3), lap: 0.3, shaft: -0.03 };
      case 'scapular': case 'scapular2': return { shaft: -0.04, c: mix(C.back, C.wing, 0.6), pat: cheq ? 4 : 0, mk: key === 'scapular' ? 0.8 : 0.55, m: C.cheqC || '#33343b', ...thin, lap: 0.35 };
      case 'thigh': return { c: mix(C.belly, C.breast, 0.25), lap: 0.25 };
      case 'mantle': case 'mantle2': return { shaft: -0.04, c: C.back, pat: cheq ? 4 : 0, mk: key === 'mantle' ? 0.3 : 0.1, m: C.cheqC || '#33343b', ...thin, lap: 0.32 };
      case 'tail': { const out = Math.abs(k * 2 - 1); return { c: C.tail, u: mix(C.tail, '#4a4c54', 0.5), bar: mix(C.tail, '#1d1c21', C.band ?? 0.92), b0: 0.76, b1: 0.985, soft: 0.02, tip: mix(C.tail, '#55565e', 0.6), t0: 0.985, under: 0.95, shaft: -0.3, ...(out > 0.95 ? { pat: 5, mk: 0.3 * C.rump, m: '#d4d4d3' } : {}) }; }
      case 'tailcov': return { c: mix(C.tail, C.back, 0.4) };
      case 'undertail': return { c: mix(C.belly, C.tail, 0.5), u: mix(C.belly, C.tail, 0.45) };
      default: { const b = body(q.part, q); return { c: b.c, u: b.c, sheen: 0, m: b.m, shaft: -0.05, lap: 0.2, ew: 0, ...(b.sheen ? { sheen: b.sheen, b0: -1, b1: 3, bar: b.c, lap: 0.8 * ss(12.9, 11.2, q.s), mk: ss(330, 440, q.py + (540 - q.px) * 0.5) * 0.55 - 0.12 } : {}) }; }
    }
  },
});
let body = null;
const form = (C, weight) => {
  const B = (part, q) => {
    const { px, py } = q, n = Math.sin(px * 0.09 + py * 0.05) * 3 + Math.sin(py * 0.21 - px * 0.07) * 2;
    if (part === 'head') { const t = ss(500, 580, px + (py - 200) * 0.5 + n); return { c: mix(C.head, C.neck, t * 0.15), m: C.neck, k: 0.1, sheen: 0 }; }
    // the neck's gloss: green above, purple below, from nape to breast; then the breast, the belly, the back and the white rump
    const low = (py - 300) + (px - 540) * 0.75 + n, gl = ss(-88, -38, low) * ss(98, 26, low);
    const chest = ss(130, 30, low - Math.max(0, 470 - px) * 0.3), belly = ss(0.1, -0.5, q.up);
    let c = q.up > -0.05 ? mix(C.belly, C.back, ss(-0.05, 0.4, q.up)) : mix(C.belly, C.breast, 0.35 * (1 - belly));
    if (part === 'body' && q.up > 0.2) c = mix(c, '#f0efec', C.rump * ss(884, 897, px) * ss(938, 918, px) * ss(0.2, 0.5, q.up));
    if (part === 'body' && px > 925) c = mix(c, C.tail, ss(925, 945, px));
    c = mix(c, C.breast, chest); if (part !== 'body') c = mix(c, C.head, ss(-20, -65, low)); c = mix(c, C.neck, gl * 0.85);
    return { c, m: mix(c, C.neck, 0.6), k: 0.08, sheen: 0.72 * gl * C.gloss * ss(0.95, 0.8, q.up * ss(560, 640, px)) };
  }, P = paints(C);
  const wrap = (f) => (...a) => { body = B; return f(...a); };
  return { weight, real: { skin: wrap(P.skin), plume: wrap(P.plume) } };
};
const BLUE = { head: '#6e747f', neck: '#4b505c', breast: '#8d8c98', belly: '#a3a6ad', back: '#a2a6ad', wing: '#adb0b5', under: '#ecedee', prim: '#8d827b', tail: '#6f747e', bars: 0.96, rump: 0.95, cheq: 0, gloss: 1 };

export const species = {
  name: { en: 'Rock pigeon', fa: 'کبوتر چاهی' },
  size: { L: 0.32, span: 0.66 }, body: { len: 0.15, w: 0.05, h: 0.05 },
  legs: { tibia: 0.033, tarsus: 0.026, crouch: 0.9, pitch: plan.pitch }, wing: { span: 0.66, wrist: 0.4, kink: -0.05 },
  flight: { hz: 6.5, amp: 0.85, style: 'flap', speed: [11, 17], dihedral: 0.42, agility: 2.4, bank: 0.9 },
  ground: { style: 'pigeon', speed: 0.36, stride: 0.55, bob: 0.017, peck: 0.95, flush: 1 / 40, stepLen: 0.075, lift: 0.014 },
  roughness: 0.72, plan,
  morphs: {   // feral pigeons come in a few colour forms; blue-bar is the wild one and the commonest
    blueBar: form(BLUE, 0.5),
    checker: form({ ...BLUE, wing: '#9da2ab', back: '#8f959f', cheq: 0.92, rump: 0.5 }, 0.24),
    dark: form({ ...BLUE, head: '#474b55', neck: '#363a45', breast: '#44464f', belly: '#575a63', back: '#4f535c', wing: '#4b4e56', under: '#a5a8ad', prim: '#38383d', tail: '#474a53', bars: 0.5, rump: 0, cheq: 0.4, cheqC: '#2b2c32' }, 0.12),
    pale: form({ ...BLUE, head: '#d9d6d1', neck: '#c9c4c0', breast: '#dcd9d4', belly: '#e9e7e3', back: '#e4e1dc', wing: '#e8e5e0', under: '#f1efec', prim: '#cfcac3', tail: '#dedad5', bars: 0.14, rump: 0, gloss: 0.4, band: 0.18 }, 0.06),
    red: form({ ...BLUE, head: '#94705f', neck: '#7d5449', breast: '#96705f', belly: '#ad8f80', back: '#a98672', wing: '#b8937d', under: '#dccfc6', prim: '#8d6c5b', tail: '#a18271', bars: 0.45, rump: 0.4, cheq: 0.5, cheqC: '#86523d', gloss: 0.7, band: 0.12 }, 0.08),
  },
};
export { band };
