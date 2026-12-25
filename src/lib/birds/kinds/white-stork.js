// White stork (Ciconia ciconia): 100-115 cm, span 1.55-2.15 m, bill 14-19 cm, tarsus 19-24 cm. Read off a side photo point by point: all
// [px, py] are pixels of one photo (stork standing on a lamp, facing left; SOURCES.md), 2.08 mm each. The fields of `plan`: rock-pigeon.js.
import { mix, ss } from '../paint.js';
import { birdAlone } from '../alone.js';

export const meta = {
  id: 'shared/white-stork', name: { fa: 'لک‌لک سفید', en: 'White stork' },
  kind: 'animal', place: 'shared', made: 'code',
  size: { w: 0.21, d: 0.97, h: 0.98 },
  sources: ['src/lib/birds/README.md#species', 'src/lib/birds/SOURCES.md'],
  budget: { tris: 40000 }, show: false,   // (the treasury has it already, as shared/bird-white-stork)
};
export const build = () => birdAlone('whiteStork', meta.id);

const R = Math.PI / 180;
const plan = {
  photo: { o: [690, 583], s: 0.00208, dir: -1 }, pitch: 25 * R, hip: [676, 362], hb: 0.56, sit: 0, extra: 'clatter', oneLeg: true, lid: '#3a3536',
  skin: [
    [[842, 385], [835, 402], 0.015], [[805, 350], [790, 395], 0.035], [[765, 310], [745, 392], 0.055], [[725, 275], [700, 388], 0.072], [[685, 254], [655, 380], 0.083],
    [[645, 243], [612, 358], 0.088], [[608, 238], [572, 341], 0.086], [[578, 234], [541, 316], 0.076], [[556, 226], [521, 288], 0.061], [[547, 212], [512, 256], 0.047], [[543, 196], [511, 222], 0.0365], [[541, 180], [510, 196], 0.032],
    [[538.5, 158], [508.5, 176], 0.0295], [[534, 138], [506, 166], 0.029], [[525.5, 124], [503, 164], 0.0278], [[513, 117], [499, 163.5], 0.0256], [[499, 117.5], [495, 163], 0.0228], [[488, 125], [491, 162], 0.019], [[480, 135.5], [487, 160.5], 0.0125], [[478, 144.5], [485, 157], 0.0055],
  ],
  neckAt: 8, headAt: 14.5, rings: { close: [28, 24, 26], near: [8, 8, 6], far: [4, 3, 3] }, around: 34, cell: 0.026,
  env: [
    [[908, 398], [900, 418], 0.022], [[880, 370], [865, 408], 0.034], [[845, 340], [815, 392], 0.05], [[800, 310], [765, 378], 0.068], [[755, 277], [715, 366], 0.084], [[715, 255], [672, 362], 0.093],
    [[680, 247], [640, 355], 0.097], [[645, 241], [612, 350], 0.096], [[608, 236], [577, 335], 0.09], [[580, 232], [548, 312], 0.078], [[558, 226], [525, 288], 0.063],
  ],
  eye: { at: [506, 134.5], r: 0.0062, out: [0.95, 0.02, 0.3], lid: 0.0022, deep: 0.5 }, face: { kind: 3, horn: '#cb5340', plume: '#efece5' },
  bill: {
    at: [[485, 134, 498, 155, 506, 165, 0.0182, 0.2], [479, 146, 493, 157, 499.5, 161.8, 0.0132, 0.4], [471, 165, 480.5, 171.5, 485.6, 175, 0.01, 0.4], [460.8, 181.6, 468, 187, 472.6, 190, 0.0076, 0.3], [450.8, 197.6, 456, 201.7, 459, 204, 0.0054, 0.2], [441.5, 212.2, 445, 215, 446.8, 216.4, 0.0034, 0.1], [435, 223.2, 437, 224.6, 438, 225.4, 0.0017, 0], [430.6, 231, 431.2, 231.4, 431.6, 231.7, 0.0004, 0]],
    lumps: [{ name: 'nostril', at: [481.5, 157], x: 0.0098, r: [0.0013, 0.0011, 0.0115], turn: 0.98, roll: -0.35 }],
  },
  leg: {
    hip: [676, 362], ankle: [695, 449], foot: [690, 574], xHip: 0.036, xFoot: 0.04, scute: 0.0062, fly: [-3.02, -3.1, -2.9, 1], lift: 0.075, back: 0.075,
    thigh: [[-0.35, 0.016, 0.03], [0.0, 0.021, 0.042], [0.2, 0.02, 0.033], [0.36, 0.014, 0.018], [0.47, 0.0072, 0.0085]],
    shin: [[0.3, 0.0062, 0.0074], [0.6, 0.0056, 0.0064], [0.86, 0.0066, 0.0078], [0.97, 0.0098, 0.0112], [1.03, 0.0085, 0.0098]],
    shank: [[-0.03, 0.0095, 0.0108], [0.05, 0.0086, 0.0098], [0.14, 0.0058, 0.0066], [0.5, 0.0053, 0.006], [0.85, 0.0058, 0.0064], [0.97, 0.0086, 0.0086], [1.03, 0.007, 0.007]],
    toes: [[-0.62, 0.062, 0.0056, 0.13], [0, 0.078, 0.0058, 0.11], [0.62, 0.062, 0.0056, 0.13], [2.95, 0.032, 0.0047, 0.2]], web: [[0, 1, 0.3, 0.3], [1, 2, 0.4, 0.3]],
  },
  shoulder: { at: [582, 262], x: 0.055 }, wrist: [0.42, 0.07],
  arm: { rows: 22, fly: [[0.025, -0.012, -0.004, 0.015, 0.1], [0.2, 0.045, -0.001, 0.0125, 0.095], [0.42, 0.071, 0.0, 0.01, 0.066], [0.55, 0.058, 0.001, 0.006, 0.036], [0.68, 0.024, 0, 0.003, 0.015]],
    rest: [[602, 258, 0.02, -0.006], [582, 290, 0.02, -0.006], [600, 322, 0.016, -0.007], [650, 342, 0.012, -0.012], [730, 350, 0.006, -0.016]] },
  rows: [
    { key: 'primary', n: 11, shape: (k) => (k < 0.3 ? 'quill' : 'finger'), w: (k) => 0.039 - 0.01 * k, wr: 0.8, vane: 0.32, hand: [0.6, 1], lay: [0, 0.002], cam: 0.07, far: 4, tip: 0.0012,
      fb: [[0.415, 0.02], [0.48, 0.032], [0.54, 0.04]], ft: [[0.5, -0.27], [0.62, -0.285], [0.745, -0.262], [0.862, -0.2], [0.938, -0.095], [0.945, 0.016]],
      rb: [[720, 340], [715, 350]], rt: [[846, 388], [880, 403], [903, 411], [909, 415]] },
    { key: 'secondary', n: 17, shape: 'quill', w: 0.02, vane: 0.42, hand: [0, 0.4], lay: [0.0008, 0.001], cam: 0.08, far: 3, tip: 0.0014,
      fb: [[0.075, -0.02], [0.24, 0.0], [0.405, 0.012]], ft: [[0.08, -0.3], [0.24, -0.312], [0.47, -0.272]],
      rb: [[752, 282], [722, 312], [684, 336]], rt: [[900, 394], [893, 401], [866, 396], [826, 386], [784, 372]] },
    { key: 'pcov', n: 9, w: 0.018, hand: [0.6, 1], lay: [0.003, -0.012], tip: 1e-3, fb: [[0.42, 0.045], [0.55, 0.058]], ft: [[0.475, -0.1], [0.6, -0.085], [0.71, -0.005]], rb: [[700, 335], [698, 340]], rt: [[790, 368], [785, 372]], far: 1 },
    { key: 'greater', n: 16, w: 0.0165, hand: [0, 0.35], lay: [0.0065, 0.0036], cam: 0.012, tip: 0.0012,
      fb: [[0.07, 0.015], [0.24, 0.035], [0.41, 0.045]], ft: [[0.08, -0.155], [0.24, -0.158], [0.445, -0.13]],
      rb: [[712, 268], [680, 300], [645, 318]], rt: [[806, 322], [796, 340], [752, 350], [706, 354], [662, 356]] },
    { key: 'median', disc: true, n: 12, w: 0.0215, hand: [0, 0.35], lay: [0.0165, 0.0062], cam: 0.04, tip: 0.0016, fb: [[0.07, 0.035], [0.24, 0.062], [0.41, 0.072]], ft: [[0.08, -0.112], [0.24, -0.098], [0.44, -0.05]], rb: [[672, 262], [612, 294]], rt: [[762, 303], [716, 317], [676, 330], [640, 335]] },
    { key: 'lesser', disc: true, n: 13, w: 0.019, hand: [0, 0.35], lay: [0.0195, 0.0086], cam: 0.03, tip: 0.0014, fb: [[0.07, 0.03], [0.24, 0.07], [0.41, 0.086]], ft: [[0.08, -0.03], [0.24, -0.008], [0.43, 0.014]], rb: [[630, 254], [580, 290]], rt: [[708, 290], [664, 306], [628, 322], [604, 326]], far: 0 },
    { key: 'lesser2', disc: true, n: 11, w: 0.0165, hand: [0, 0.35], lay: [0.0225, 0.0104], cam: 0.02, tip: 0.0012, fb: [[0.08, 0.035], [0.24, 0.082], [0.4, 0.098]], ft: [[0.09, -0.01], [0.24, 0.025], [0.42, 0.042]], rb: [[598, 246], [560, 276]], rt: [[658, 266], [626, 288], [598, 306], [578, 306]], far: 0 },
    { key: 'undercov', n: 15, w: 0.034, hand: [0, 0.75], lay: [-0.016, -0.02], far: 2, cam: 0.06, fb: [[0.075, 0.03], [0.24, 0.06], [0.56, 0.05]], ft: [[0.08, -0.15], [0.24, -0.15], [0.6, -0.085]], rb: [[620, 280], [620, 300]], rt: [[700, 310], [690, 325]] },
    { key: 'undercov2', n: 15, w: 0.031, hand: [0, 0.75], lay: [-0.0265, -0.022], far: 0, cam: 0.05, fb: [[0.075, 0.025], [0.24, 0.075], [0.56, 0.055]], ft: [[0.08, -0.06], [0.24, -0.045], [0.59, -0.02]], rb: [[620, 280], [620, 300]], rt: [[700, 310], [690, 325]] },
    { key: 'tertial', n: 5, shape: 'blade', w: 0.024, wr: 1.1, hand: [0, 0], lay: [0.002, 0.0062], cam: 0.06, tip: 0.002, fb: [[0.05, -0.02], [0.08, -0.01]], ft: [[0.05, -0.29], [0.075, -0.3]], rb: [[756, 284], [742, 294]], rt: [[858, 351], [892, 383], [897, 393]] },
    { key: 'scap', disc: true, on: 'body', n: 8, w: 0.0245, root: 0.85, lay: [0.004, 0.0128], tip: 0.0026, rb: [[652, 239], [622, 264]], rt: [[774, 288], [760, 300], [728, 306]], fb: [[640, 246], [625, 262]], ft: [[750, 300], [720, 318]], far: 2 },
    { key: 'scap2', disc: true, on: 'body', n: 7, w: 0.0225, root: -0.3, lay: [0.0055, 0.0152], tip: 0.0014, droop: -0.0008, rb: [[606, 232], [588, 260]], rt: [[716, 258], [702, 277], [680, 290]], fb: [[600, 238], [590, 262]], ft: [[698, 262], [676, 296]], far: 0 },
    { key: 'mantle', disc: true, on: 'body', n: 7, w: 0.02, lay: [0.0055, 0.0172], tip: 0.0012, droop: -0.001, root: -0.5, rb: [[570, 227], [556, 250]], rt: [[656, 240], [646, 258], [626, 272]], far: 0 },
    { key: 'thigh', on: 'thigh', s: [-0.3, 0.3], along: 4, around: 10, L: 0.05, w: 0.012 },
    { key: 'tail', on: 'tail', n: 12, at: [806, 377], L: 0.176, w: 0.022, base: 0.024, spread: 0.38, shut: 0.03, round: 0.1, down: -0.03, arch: 0.24 },
    { key: 'tailcov', on: 'tail', n: 7, at: [800, 350], L: 0.1, w: 0.024, base: 0.03, spread: 0.2, shut: 0.06, round: 0.25, shape: 'covert', arch: 0.4 },
    { key: 'undertail', on: 'tail', n: 9, at: [790, 386], L: 0.16, w: 0.026, base: 0.028, spread: 0.14, shut: 0.05, round: 0.35, shape: 'hair', down: -0.06, arch: 0.05, under: true },
    { key: 'coat', on: 'coat', s: [1.2, 7.2], along: 17, around: 28, over: 3.6, lift: 0.0034, shape: 'hair', ragged: 0.3 },
    { key: 'breast', on: 'coat', s: [6.6, 10.6], along: 13, around: 40, over: 4.6, lift: 0.0042, shape: 'hair', wide: 1.1, round: 0.6, ragged: 0.4, hang: 0.012 },
    { key: 'hackle', on: 'coat', s: [10.2, 13.6], along: 13, around: 30, over: 4.6, lift: 0.0024, shape: 'hair', wide: 0.85, round: 0.6, ragged: 0.35, blend: 1.8 },
  ],
  poses: {
    fly: { body: 0, off: [0, 0.07, 0.375], up: 0.8, m0: 0.45, m1: 0.4 },
    feed: { body: -0.22, off: [0, -0.262, 0.155], up: -0.36, m0: 1.0, m1: 0.8 },
    sleep: { body: 0.5, off: [0, 0.115, 0.075], up: -0.2, m0: 1.5, m1: 1.3, thick: 1.5 },
    preen: { body: 0.42, off: [0.1, 0.12, 0.02], up: -0.25, yaw: 2.4, m0: 1.3, m1: 0.9 },
    extra: { body: 0.45, off: [0, 0.11, -0.17], up: 2.75, m0: 1.7, m1: 1.0 },
  },
  motion: { sweep: 0.35, hand: 0.4, twist: 0.14, nod: 0.003, fan: 0.5 },
  look: [0.03, 0.2, 0.7, 0],
};

const WHITE = '#efece5', BLACK = '#111114', RED = '#b9402f';
const skinAt = (part, q) => {
  const { px, py, up } = q;
  if (part === 'head') return { c: WHITE, m: '#cfcac0', k: 0.05 };
  if (q.s > 13) {   // bare black skin: round the eye, drawn out behind it and down to the bill
    const seg = (a, b, w0, w1) => { const d = [b[0] - a[0], b[1] - a[1]], t = Math.max(0, Math.min(1, ((px - a[0]) * d[0] + (py - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2))); return Math.hypot(px - a[0] - d[0] * t, py - a[1] - d[1] * t) - (w0 + (w1 - w0) * t); };
    const d = Math.min(seg([506.5, 134], [497.5, 149], 2.9, 0.9), seg([506.5, 134], [514.5, 129], 2.6, 0.5)); return { c: mix('#1a1718', WHITE, ss(-0.5, 0.7, d)), m: '#cfcac0', k: 0.12 };
  }
  const dirt = ss(0.3, -0.6, up) * ss(640, 560, px); return { c: mix(WHITE, '#ddd3c0', dirt * 0.6), m: '#c9c0b0', k: 0.16 };
};
const colours = {
  skin(part, q) {
    if (part === 'leg' || part === 'toe') return { c: mix(RED, '#d8705c', 0.25 + 0.25 * (q.up || q.front || 0)), m: '#e6a898' };
    if (part === 'web') return { c: '#b4382a' };
    if (part === 'claw') return { c: '#2f2422' };
    if (part === 'eye') return { c: '#54514f', m: '#262324', k: 0.5 };
    if (part === 'nostril') return { c: '#2a1210' };
    if (part === 'bill') return { c: mix('#cd5f4f', '#d99480', ss(0.55, 1, q.u) * 0.7 + (q.half < 0 ? 0.12 : 0)) };
    if (part === 'lid') return { c: '#171415', m: '#2c2728' };
    if (part === 'thigh') return { c: WHITE, m: '#cbc4b6', k: 0.2 };
    if (part === 'arm') return { c: q.u > 0.82 ? '#161519' : WHITE, m: '#cfc9bd', k: 0.12 };
    return skinAt(part, q);
  },
  plume(key, q) {
    const { k, i } = q, white = (c = WHITE, lap = 0.3) => ({ c, u: '#ece9e2', edge: '#faf8f3', ew: 0.0012, shaft: -0.05, lap });
    switch (key) {
      case 'primary': return { c: BLACK, u: '#1b1b1f', edge: '#4b4b51', ew: 0.001, shaft: 0.1, pat: 3, mk: 0.35 * (1 - k), m: '#77787c', under: 0.1, lap: 0.6 };
      case 'secondary': return { c: BLACK, u: '#1b1b1f', edge: '#4b4b51', ew: 0.001, shaft: 0.06, pat: 3, mk: k > 0.15 ? 0.45 : 0.15, m: '#85868a', under: 0.1, lap: 0.6 };
      case 'tertial': return { c: '#131217', u: '#1b1b1f', edge: '#48474d', ew: 0.0011, lap: 0.7 };
      case 'pcov': case 'greater': return { c: '#121115', u: '#1b1b1f', edge: '#45444a', ew: 0.0011, shaft: 0.04, lap: 0.7 };
      case 'median': case 'lesser': case 'lesser2': case 'scap': case 'scap2': case 'mantle': return white(mix('#f1eee8', '#e6e1d7', ((i * 7) % 5) / 6));
      case 'undercov': case 'undercov2': return { ...white(), c: '#edeae4' };
      case 'thigh': return { c: '#ebe7df', edge: '#f7f4ee', ew: 0.0008, lap: 0.25 };
      case 'tail': case 'tailcov': case 'undertail': return white('#efece6');
      default: { const b = skinAt('body', q); return { c: mix(b.c, '#dcd5c8', ((q.id * 13) % 7) / 24), u: b.c, edge: '#f7f4ee', ew: key === 'coat' ? 0.0011 : 0, shaft: -0.04, lap: key === 'coat' ? 0.22 : 0.16 * ss(14.2, 12.4, q.s) }; }
    }
  },
};

export const species = {
  name: { en: 'White stork', fa: 'لک‌لک سفید' },
  size: { L: 1.05, span: 1.9 }, body: { len: 0.5, w: 0.1, h: 0.12 },
  legs: { tibia: 0.18, tarsus: 0.26, crouch: 0.9, pitch: plan.pitch }, wing: { span: 1.9, wrist: 0.44, kink: 0.04 },
  flight: { hz: 2.2, amp: 0.5, style: 'soar', speed: [10, 14], dihedral: 0.05, agility: 1, bank: 0.7 },
  ground: { style: 'stand', speed: 0.5, stride: 0.5, bob: 0, peck: 1, flush: 1 / 300, stepLen: 0.3, lift: 0.09, rise: 0.008 },
  roughness: 0.74, plan, real: colours,
};
