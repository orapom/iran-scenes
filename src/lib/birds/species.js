// The species: real sizes (metres), body and wing shapes, how they fly and walk, and their colours, from field guides,
// photos and slowed-down videos (looked at only). Wingbeat rates are cruising rates from flight studies (Hz).
//
// Shape (geometry.js reads these; all lengths in metres, body frame: +z forward, +y up, x to the right):
//   body  { len, w, h }                  the trunk as an egg from the tail base to the chest (w, h: half width, half height)
//   neck  { len, r, rest, fly }          a tube from the top of the chest to the head centre; rest / fly are Bezier
//                                        control points [[y, z], [y, z], [y, z]] relative to the neck base (the last is the head)
//   head  { r: [x, y, z], eye: [lat, up, fwd] (on the head, -1..1), eyeR, crest, ears }
//   bill  { len, w, h, shape: cone|dagger|hook|gull|decurved|flamingo|duck|snout, pitch, pitchFly }   pitch: down, radians
//   tail  { len, wb, wt, shape: square|round|wedge|notch|fork|streamers, fork, restAngle, droop }
//   legs  { tibia, tarsus, r, fly: tuck|trail, feathered, crouch, pitch, toe }   pitch: body raised at rest (radians)
//   wing  { span, chord, wrist, hand, tip: pointed|round|slotted|scythe|membrane, sweep, fingers, fl, foldLen, kink, flex }
// Motion (flock.js):
//   flight { hz, amp, style: flap|bound|flapGlide|soar|flutter, speed: [min, max], dihedral, agility, bank }
//   ground { style: pigeon|hop|walk|wade|stand|swim, speed, stride, bob, peck, flush }
// Paint: paint(part, q) returns an sRGB hex colour (or [r, g, b] 0..1) for a vertex. part is body, neck, head, eye, bill,
// wingU / wingL (upper / under side), tailU / tailL, leg, crest, ear. q: body { t: 0 rear..1 chest, up: -1 belly..1 back,
// lat }, neck { u: 0 base..1 head, up, fwd }, head { x, y, z: -1..1 on the head, z forward }, bill { t: 0 base..1 tip,
// up: +1 upper mandible, -1 lower }, eye { c: 0 pupil..1 rim }, wing { s: 0 shoulder..1 tip, v: 0 leading..1 trailing
// edge, hand: s past the wrist, finger }, tail { u: 0 base..1 tip, c: -1..1 across }, leg { t: 0 hip..1 foot, toe },
// and always n (0..1, a fixed random number per vertex), p (body-frame position [x, y, z]).

const hex = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
export const mix = (a, b, t) => { const A = typeof a === 'string' ? hex(a) : a, B = typeof b === 'string' ? hex(b) : b; t = Math.max(0, Math.min(1, t)); return [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t]; };
export const shade = (a, k) => { const A = typeof a === 'string' ? hex(a) : a; return [A[0] * k, A[1] * k, A[2] * k]; };
const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const band = (x, a, b, e = 0.02) => ss(a - e, a + e, x) * (1 - ss(b - e, b + e, x));
const fract = (x) => x - Math.floor(x);
const streak = (q, k = 1) => 0.82 + 0.36 * fract(Math.sin(Math.floor(q.p[0] * 160 * k) * 12.9 + Math.floor(q.p[2] * 90 * k) * 78.2) * 43758.5);

// A generic painter from a few named colours; species add their own marks on top.
function base(C) {
  return (part, q) => {
    switch (part) {
      case 'body': return mix(C.belly, C.back, ss(-0.25, 0.35, q.up));
      case 'neck': return mix(C.throat || C.neck || C.belly, C.neck || C.back, ss(-0.4, 0.4, q.up));
      case 'head': return C.head || C.back;
      case 'crest': case 'ear': return C.head || C.back;
      case 'eye': return mix('#050505', C.iris || '#2a1a10', ss(0.35, 0.55, q.c));
      case 'bill': return C.bill;
      case 'wingU': return q.hand ? C.prim || C.wing : mix(C.wing, C.second || C.wing, ss(0.5, 0.7, q.v));
      case 'wingL': return q.hand ? C.primU || C.prim || C.under : mix(C.under, C.secondU || C.under, ss(0.5, 0.7, q.v));
      case 'tailU': return C.tail || C.back;
      case 'tailL': return C.tailU || C.tail || C.belly;
      case 'leg': return q.t < (C.featherT ?? 0) ? C.belly : (q.toe && C.toe) || C.leg;
      default: return '#888888';
    }
  };
}
function painter(C, extra) { const b = base(C); return (part, q) => (extra && extra(part, q, C, b)) ?? b(part, q); }

// ---------------------------------------------------------------- the species
const PIGEON_C = { back: '#8d939d', belly: '#959ba5', head: '#7b818c', neck: '#7f8690', wing: '#a2a7af', prim: '#5f636b', under: '#d3d6da', primU: '#a4a8ae', tail: '#8a8f98', bill: '#2b2828', iris: '#e2661c', leg: '#c4545a' };
function pigeonMarks(part, q, C, b) {
  if (part === 'neck') { const ir = Math.sin(q.u * 5 + q.up * 2 + q.fwd * 3) * 0.5 + 0.5; return mix(mix('#4e7d5c', '#7a5a86', ir), C.neck, ss(0.75, 1.0, q.u) * 0.4 + ss(0.0, 0.2, 1 - q.u) * 0.0); }
  if (part === 'body' && q.t > 0.8) return mix(C.belly, mix('#5d8063', '#7e6290', q.n), ss(0.8, 0.95, q.t) * 0.7 * ss(-0.6, 0.6, q.up + 0.3));
  if (part === 'body' && q.t < 0.28 && q.up > 0.25) return mix(C.back, '#f1f0ee', ss(0.28, 0.14, q.t) * C.rump);
  if (part === 'wingU' && !q.hand) { const bar = band(q.v, 0.5, 0.58) + band(q.v, 0.72, 0.8); return mix(b(part, q), '#1d1c1f', Math.min(1, bar) * C.bars); }
  if (part === 'wingU' && q.hand) return mix(C.prim, '#2a2a2e', ss(0.75, 1.0, q.s));
  if ((part === 'tailU' || part === 'tailL') && q.u > 0.78) return '#1f1e22';
  if (part === 'bill' && q.t < 0.4 && q.up > 0) return '#e8e4dc';
  return undefined;
}
const pigeonShape = {
  size: { L: 0.32, span: 0.66 },
  body: { len: 0.15, w: 0.048, h: 0.05 },
  neck: { len: 0.05, r: 0.026, rest: [[0.022, 0.01], [0.042, 0.022], [0.052, 0.034]], fly: [[0.01, 0.018], [0.02, 0.035], [0.022, 0.05]] },
  head: { r: [0.018, 0.02, 0.024], eye: [0.78, 0.28, 0.28], eyeR: 0.0045 },
  bill: { len: 0.018, w: 0.0045, h: 0.0045, shape: 'cone', pitch: 0.25, pitchFly: 0.15 },
  tail: { len: 0.11, wb: 0.022, wt: 0.05, shape: 'square', restAngle: -0.12 },
  legs: { tibia: 0.03, tarsus: 0.03, r: 0.0042, fly: 'tuck', feathered: 0.5, crouch: 0.84, pitch: 0.18, toe: 0.028 },
  wing: { span: 0.66, chord: 0.095, wrist: 0.42, hand: 0.85, tip: 'pointed', sweep: 0.35, foldLen: 0.17, flex: 0.5 },
  flight: { hz: 6.5, amp: 0.85, style: 'flap', speed: [11, 17], dihedral: 0.42, agility: 2.4, bank: 0.9 },
  ground: { style: 'pigeon', speed: 0.42, stride: 0.55, bob: 0.02, peck: 0.95, flush: 1 / 40 },
  roughness: 0.8,
};
const pigeonMorph = (C, w) => ({ weight: w, paint: painter(C, pigeonMarks) });

const sparrowShape = {
  size: { L: 0.16, span: 0.24 },
  body: { len: 0.075, w: 0.025, h: 0.025 },
  neck: { len: 0.016, r: 0.016, rest: [[0.008, 0.004], [0.016, 0.01], [0.021, 0.017]], fly: [[0.004, 0.008], [0.007, 0.016], [0.008, 0.024]] },
  head: { r: [0.0125, 0.0135, 0.0145], eye: [0.74, 0.3, 0.34], eyeR: 0.003 },
  bill: { len: 0.011, w: 0.0045, h: 0.005, shape: 'cone', pitch: 0.18, pitchFly: 0.1 },
  tail: { len: 0.06, wb: 0.01, wt: 0.022, shape: 'notch', fork: 0.12, restAngle: 0.08 },
  legs: { tibia: 0.018, tarsus: 0.018, r: 0.0022, fly: 'tuck', feathered: 0.6, crouch: 0.78, pitch: 0.32, toe: 0.016 },
  wing: { span: 0.24, chord: 0.052, wrist: 0.42, hand: 0.9, tip: 'round', sweep: 0.2, foldLen: 0.056 },
  flight: { hz: 15, amp: 1.0, style: 'bound', speed: [8, 11], dihedral: 0.1, agility: 4, bank: 1.0 },
  ground: { style: 'hop', speed: 0.28, stride: 0, bob: 0, peck: 0.8, flush: 1 / 18 },
  roughness: 0.85,
};
const sparrowMale = painter({ back: '#8a6440', belly: '#b3b0aa', head: '#7c7e84', neck: '#8a4b26', throat: '#1f1c1a', wing: '#7f4f2b', second: '#5a4029', prim: '#4c3a2a', under: '#c9c2b6', tail: '#5b4632', bill: '#2a2622', iris: '#2a1a10', leg: '#b0886e' }, (part, q, C) => {
  if (part === 'head') { if (q.y < -0.1 && q.z > -0.2) return '#1f1c1a'; if (q.y < 0.25 && Math.abs(q.x) > 0.5 && q.z < 0.4) return q.z > -0.1 && q.y < 0.1 ? '#d6d3cc' : '#8a4b26'; return q.y > 0.3 ? '#7c7e84' : '#8a4b26'; }
  if (part === 'body') { if (q.t > 0.78 && q.up < 0.2) return mix('#b3b0aa', '#1f1c1a', ss(0.78, 0.9, q.t) * ss(0.2, -0.3, q.up)); if (q.up > 0.2) return shade(C.back, q.t > 0.35 ? streak(q) : 1); }
  if (part === 'wingU' && !q.hand && band(q.v, 0.12, 0.2) > 0.5) return '#ebe7de';
  return undefined;
});
const sparrowFemale = painter({ back: '#9a8264', belly: '#cbc1ad', head: '#8f7d65', neck: '#9a8a72', wing: '#8b6c4c', second: '#6a5640', prim: '#5a4a3a', under: '#d1c9b9', tail: '#6a5844', bill: '#b49a72', iris: '#2a1a10', leg: '#b0886e' }, (part, q, C) => {
  if (part === 'head' && Math.abs(q.x) > 0.45 && band(q.y, 0.22, 0.4) > 0.5 && q.z < 0.3) return '#d3c29c';
  if (part === 'body' && q.up > 0.2) return shade(C.back, q.t > 0.35 ? streak(q) : 1);
  return undefined;
});

export const SPECIES = {
  // ---------------------------------------------------------------- city and shrines
  rockPigeon: {
    name: { en: 'Rock pigeon', fa: 'کبوتر چاهی' }, ...pigeonShape,
    morphs: {   // feral pigeons come in a few colour forms; blue-bar is the commonest
      blueBar: pigeonMorph({ ...PIGEON_C, bars: 1, rump: 0.9 }, 0.5),
      checker: pigeonMorph({ ...PIGEON_C, wing: '#6e737c', back: '#7b8089', bars: 0.6, rump: 0.4 }, 0.24),
      dark: pigeonMorph({ ...PIGEON_C, back: '#4c4f56', belly: '#55585f', head: '#43464d', wing: '#50535a', prim: '#2e2f34', tail: '#45484f', bars: 0.2, rump: 0 }, 0.12),
      pale: pigeonMorph({ ...PIGEON_C, back: '#dedbd6', belly: '#e6e3de', head: '#d3d0cb', wing: '#e2ded8', prim: '#c2bdb5', tail: '#d8d4ce', under: '#eeece8', bars: 0.15, rump: 0 }, 0.06),
      red: pigeonMorph({ ...PIGEON_C, back: '#9c7660', belly: '#a68470', head: '#8e6c58', wing: '#b48c74', prim: '#7a5846', tail: '#8c6a56', bars: 0.35, rump: 0.4 }, 0.08),
    },
  },
  houseSparrow: { name: { en: 'House sparrow', fa: 'گنجشک خانگی' }, ...sparrowShape, morphs: { male: { weight: 0.5, paint: sparrowMale }, female: { weight: 0.5, paint: sparrowFemale } } },
  commonMyna: {
    name: { en: 'Common myna', fa: 'مینای معمولی' },
    size: { L: 0.24, span: 0.4 },
    body: { len: 0.11, w: 0.035, h: 0.036 },
    neck: { len: 0.032, r: 0.022, rest: [[0.012, 0.006], [0.024, 0.016], [0.032, 0.03]], fly: [[0.006, 0.012], [0.01, 0.024], [0.012, 0.036]] },
    head: { r: [0.016, 0.018, 0.02], eye: [0.74, 0.28, 0.32], eyeR: 0.0042 },
    bill: { len: 0.024, w: 0.005, h: 0.006, shape: 'cone', pitch: 0.12, pitchFly: 0.08 },
    tail: { len: 0.085, wb: 0.018, wt: 0.034, shape: 'round', restAngle: -0.05 },
    legs: { tibia: 0.03, tarsus: 0.038, r: 0.0032, fly: 'tuck', feathered: 0.55, crouch: 0.86, pitch: 0.25, toe: 0.026 },
    wing: { span: 0.4, chord: 0.075, wrist: 0.42, hand: 0.9, tip: 'round', sweep: 0.15, foldLen: 0.1 },
    flight: { hz: 8, amp: 0.9, style: 'flap', speed: [9, 13], dihedral: 0.12, agility: 3, bank: 0.9 },
    ground: { style: 'walk', speed: 0.5, stride: 0.6, bob: 0.006, peck: 0.8, flush: 1 / 30 },
    roughness: 0.7,
    paint: painter({ back: '#6a4a34', belly: '#7a5a45', head: '#1d1917', neck: '#1d1917', wing: '#5e4430', prim: '#2a221d', under: '#ebe9e4', primU: '#3a3430', tail: '#211c19', bill: '#f0c02e', iris: '#8a3a1e', leg: '#e6b630', featherT: 0.5 }, (part, q, C) => {
      if (part === 'head' && Math.abs(q.x) > 0.55 && q.z < 0.15 && q.z > -0.5 && band(q.y, -0.05, 0.45) > 0.5) return '#efb52a';
      if (part === 'body' && q.t > 0.82) return mix(C.belly, '#1d1917', ss(0.82, 0.95, q.t));
      if (part === 'body' && q.t < 0.3 && q.up < -0.2) return '#ece9e2';
      if ((part === 'wingU' || part === 'wingL') && q.hand && q.s < 0.66 && q.v > 0.35) return '#f2f0eb';
      if ((part === 'tailU' || part === 'tailL') && q.u > 0.84) return '#ece9e2';
      return undefined;
    }),
  },
  hoodedCrow: {
    name: { en: 'Hooded crow', fa: 'کلاغ ابلق' },
    size: { L: 0.48, span: 0.98 },
    body: { len: 0.2, w: 0.065, h: 0.065 },
    neck: { len: 0.06, r: 0.045, rest: [[0.022, 0.014], [0.045, 0.035], [0.058, 0.06]], fly: [[0.01, 0.025], [0.02, 0.05], [0.024, 0.075]] },
    head: { r: [0.034, 0.036, 0.045], eye: [0.74, 0.3, 0.4], eyeR: 0.0065 },
    bill: { len: 0.058, w: 0.012, h: 0.017, shape: 'dagger', pitch: 0.1, pitchFly: 0.05 },
    tail: { len: 0.17, wb: 0.04, wt: 0.07, shape: 'round', restAngle: -0.08 },
    legs: { tibia: 0.05, tarsus: 0.062, r: 0.006, fly: 'tuck', feathered: 0.6, crouch: 0.88, pitch: 0.22, toe: 0.05 },
    wing: { span: 0.98, chord: 0.17, wrist: 0.4, hand: 0.92, tip: 'slotted', fingers: 5, fl: 0.24, sweep: 0.1, foldLen: 0.27 },
    flight: { hz: 4, amp: 0.7, style: 'flap', speed: [9, 13], dihedral: 0.08, agility: 2.2, bank: 0.8 },
    ground: { style: 'walk', speed: 0.7, stride: 0.55, bob: 0.01, peck: 0.7, flush: 1 / 60 },
    roughness: 0.5,
    paint: painter({ back: '#8f8d89', belly: '#96938f', head: '#151515', neck: '#151515', wing: '#141414', prim: '#121212', under: '#1d1d1d', tail: '#131313', bill: '#111111', iris: '#1a120c', leg: '#151515' }, (part, q) => {
      if (part === 'neck' && q.up < -0.1) return '#151515';
      if (part === 'neck') return mix('#151515', '#8f8d89', ss(0.5, 0.15, q.u) * ss(-0.1, 0.4, q.up));
      if (part === 'body' && q.t > 0.8 && q.up < 0.0) return '#151515';
      return undefined;
    }),
  },
  // ---------------------------------------------------------------- desert and mountains
  brownNeckedRaven: {
    name: { en: 'Brown-necked raven', fa: 'کلاغ گردن‌قهوه‌ای' },
    size: { L: 0.52, span: 1.1 },
    body: { len: 0.23, w: 0.07, h: 0.07 },
    neck: { len: 0.07, r: 0.05, rest: [[0.024, 0.016], [0.05, 0.04], [0.064, 0.068]], fly: [[0.012, 0.03], [0.022, 0.055], [0.026, 0.085]] },
    head: { r: [0.036, 0.038, 0.05], eye: [0.74, 0.32, 0.42], eyeR: 0.0065 },
    bill: { len: 0.072, w: 0.013, h: 0.021, shape: 'dagger', pitch: 0.12, pitchFly: 0.06 },
    tail: { len: 0.2, wb: 0.04, wt: 0.075, shape: 'wedge', restAngle: -0.08 },
    legs: { tibia: 0.055, tarsus: 0.068, r: 0.0065, fly: 'tuck', feathered: 0.6, crouch: 0.88, pitch: 0.22, toe: 0.055 },
    wing: { span: 1.1, chord: 0.2, wrist: 0.4, hand: 0.9, tip: 'slotted', fingers: 5, fl: 0.25, sweep: 0.12, foldLen: 0.31 },
    flight: { hz: 3.6, amp: 0.65, style: 'flapGlide', speed: [9, 13], dihedral: 0.1, agility: 2.2, bank: 0.9 },
    ground: { style: 'walk', speed: 0.7, stride: 0.6, bob: 0.01, peck: 0.6, flush: 1 / 60 },
    roughness: 0.42,
    paint: painter({ back: '#141317', belly: '#17161a', head: '#141317', neck: '#2a221b', wing: '#121216', prim: '#101013', under: '#1b1a1e', tail: '#121215', bill: '#0d0d0d', iris: '#1a120c', leg: '#121212' }),
  },
  redBilledChough: {
    name: { en: 'Red-billed chough', fa: 'زاغ نوک‌سرخ' },
    size: { L: 0.39, span: 0.8 },
    body: { len: 0.15, w: 0.05, h: 0.05 },
    neck: { len: 0.045, r: 0.036, rest: [[0.016, 0.01], [0.034, 0.026], [0.044, 0.046]], fly: [[0.008, 0.02], [0.014, 0.04], [0.016, 0.058]] },
    head: { r: [0.026, 0.028, 0.034], eye: [0.74, 0.3, 0.38], eyeR: 0.005 },
    bill: { len: 0.05, w: 0.0065, h: 0.008, shape: 'decurved', pitch: 0.2, pitchFly: 0.12 },
    tail: { len: 0.13, wb: 0.03, wt: 0.055, shape: 'square', restAngle: -0.06 },
    legs: { tibia: 0.04, tarsus: 0.052, r: 0.0045, fly: 'tuck', feathered: 0.6, crouch: 0.88, pitch: 0.22, toe: 0.04 },
    wing: { span: 0.8, chord: 0.17, wrist: 0.4, hand: 0.95, tip: 'slotted', fingers: 6, fl: 0.27, sweep: 0.05, foldLen: 0.22 },
    flight: { hz: 4.5, amp: 0.75, style: 'flapGlide', speed: [9, 14], dihedral: 0.08, agility: 3.2, bank: 1.1 },
    ground: { style: 'walk', speed: 0.6, stride: 0.6, bob: 0.008, peck: 0.9, flush: 1 / 40 },
    roughness: 0.4,
    paint: painter({ back: '#121219', belly: '#141419', head: '#121219', neck: '#121219', wing: '#111118', prim: '#0f0f14', under: '#16161b', tail: '#101016', bill: '#cf2f22', iris: '#1a120c', leg: '#c8382b', featherT: 0.45 }),
  },
  crestedLark: {
    name: { en: 'Crested lark', fa: 'چکاوک کاکلی' },
    size: { L: 0.17, span: 0.33 },
    body: { len: 0.085, w: 0.026, h: 0.026 },
    neck: { len: 0.018, r: 0.017, rest: [[0.008, 0.005], [0.016, 0.012], [0.02, 0.02]], fly: [[0.004, 0.008], [0.007, 0.016], [0.008, 0.026]] },
    head: { r: [0.013, 0.014, 0.016], eye: [0.74, 0.28, 0.3], eyeR: 0.003, crest: 0.02 },
    bill: { len: 0.016, w: 0.004, h: 0.005, shape: 'decurved', pitch: 0.15, pitchFly: 0.1 },
    tail: { len: 0.06, wb: 0.012, wt: 0.026, shape: 'notch', fork: 0.1, restAngle: -0.02 },
    legs: { tibia: 0.02, tarsus: 0.024, r: 0.0022, fly: 'tuck', feathered: 0.6, crouch: 0.85, pitch: 0.15, toe: 0.02 },
    wing: { span: 0.33, chord: 0.06, wrist: 0.42, hand: 0.95, tip: 'round', sweep: 0.12, foldLen: 0.07 },
    flight: { hz: 12, amp: 0.9, style: 'bound', speed: [8, 11], dihedral: 0.1, agility: 3.5, bank: 1.0 },
    ground: { style: 'walk', speed: 0.55, stride: 0.7, bob: 0.002, peck: 0.85, flush: 1 / 30 },
    roughness: 0.9,
    paint: painter({ back: '#a48d6c', belly: '#e0d5c1', head: '#9c8566', neck: '#a8926f', throat: '#e0d5c1', wing: '#937e5e', prim: '#6c5a44', under: '#d4a675', tail: '#5f4e3d', bill: '#9b8a70', iris: '#2a1a10', leg: '#c6a888', featherT: 0.55 }, (part, q, C) => {
      if (part === 'body' && q.up > 0.0) return shade(C.back, streak(q, 1.4));
      if (part === 'body' && q.t > 0.72 && q.up > -0.5) return shade(C.belly, 0.75 + 0.25 * streak(q, 1.6));
      if (part === 'crest') return '#7f6a50';
      if ((part === 'tailU' || part === 'tailL') && Math.abs(q.c) > 0.75) return '#c8a777';
      return undefined;
    }),
  },
  // ---------------------------------------------------------------- sea and coasts
  gull: {
    name: { en: 'Caspian gull', fa: 'کاکایی خزری' },
    size: { L: 0.62, span: 1.45 },
    body: { len: 0.26, w: 0.075, h: 0.075 },
    neck: { len: 0.075, r: 0.05, rest: [[0.026, 0.016], [0.055, 0.04], [0.07, 0.065]], fly: [[0.012, 0.03], [0.024, 0.058], [0.028, 0.085]] },
    head: { r: [0.035, 0.04, 0.05], eye: [0.74, 0.32, 0.38], eyeR: 0.0065 },
    bill: { len: 0.056, w: 0.01, h: 0.016, shape: 'gull', pitch: 0.08, pitchFly: 0.05 },
    tail: { len: 0.15, wb: 0.05, wt: 0.1, shape: 'square', restAngle: -0.04 },
    legs: { tibia: 0.045, tarsus: 0.066, r: 0.006, fly: 'tuck', feathered: 0.5, crouch: 0.9, pitch: 0.14, toe: 0.055 },
    wing: { span: 1.45, chord: 0.2, wrist: 0.38, hand: 0.85, tip: 'pointed', sweep: 0.42, foldLen: 0.44, kink: -0.28 },
    flight: { hz: 3, amp: 0.6, style: 'flapGlide', speed: [8, 12], dihedral: 0.14, agility: 1.6, bank: 0.8 },
    ground: { style: 'walk', speed: 0.6, stride: 0.55, bob: 0.006, peck: 0.5, flush: 1 / 60 },
    swims: true, roughness: 0.75,
    paint: painter({ back: '#f2f2f0', belly: '#f4f4f2', head: '#f4f4f2', neck: '#f4f4f2', wing: '#a9b0b7', prim: '#1b1b1d', under: '#f1f1ef', primU: '#6a6d72', tail: '#f3f3f1', bill: '#f0c93a', iris: '#e8dca8', leg: '#e6c860' }, (part, q, C) => {
      if (part === 'body' && q.up > 0.45 && q.t > 0.2 && q.t < 0.85) return '#a9b0b7';
      if (part === 'wingU' && q.hand) { if (q.s > 0.94 || (band(q.s, 0.86, 0.9) > 0.5 && q.v > 0.3)) return '#f2f2f0'; return q.s < 0.62 ? '#a9b0b7' : mix('#a9b0b7', '#1b1b1d', ss(0.62, 0.7, q.s)); }
      if (part === 'wingU' && !q.hand && q.v > 0.88) return '#eceeee';
      if (part === 'wingL' && q.hand) return q.s > 0.8 ? '#2a2b2e' : q.s > 0.62 ? '#8a8d92' : '#e8e8e6';
      if (part === 'bill' && q.up < 0 && band(q.t, 0.66, 0.84) > 0.5) return '#cf3a26';
      return undefined;
    }),
  },
  tern: {
    name: { en: 'Common tern', fa: 'پرستوی دریایی' },
    size: { L: 0.34, span: 0.82 },
    body: { len: 0.14, w: 0.038, h: 0.038 },
    neck: { len: 0.04, r: 0.026, rest: [[0.014, 0.01], [0.028, 0.022], [0.036, 0.036]], fly: [[0.006, 0.016], [0.01, 0.03], [0.012, 0.046]] },
    head: { r: [0.02, 0.022, 0.028], eye: [0.74, 0.25, 0.32], eyeR: 0.004 },
    bill: { len: 0.036, w: 0.005, h: 0.0065, shape: 'dagger', pitch: 0.1, pitchFly: 0.35 },
    tail: { len: 0.15, wb: 0.022, wt: 0.06, shape: 'fork', fork: 0.85, restAngle: -0.05 },
    legs: { tibia: 0.015, tarsus: 0.02, r: 0.0026, fly: 'tuck', feathered: 0.6, crouch: 0.82, pitch: 0.08, toe: 0.02 },
    wing: { span: 0.82, chord: 0.1, wrist: 0.36, hand: 0.85, tip: 'pointed', sweep: 0.45, foldLen: 0.3, kink: -0.12 },
    flight: { hz: 3.6, amp: 0.75, style: 'flap', speed: [7, 10], dihedral: 0.08, agility: 3, bank: 1.0 },
    ground: { style: 'stand', speed: 0.3, stride: 0.5, bob: 0, peck: 0.2, flush: 1 / 40 },
    roughness: 0.8,
    paint: painter({ back: '#f4f4f3', belly: '#f5f5f4', head: '#f5f5f4', neck: '#f5f5f4', wing: '#c3c8ce', prim: '#9aa0a7', under: '#f2f3f3', primU: '#d6d9dc', tail: '#e9ecee', bill: '#d7352a', iris: '#111111', leg: '#d23a2c' }, (part, q) => {
      if (part === 'head' && (q.y > -0.05 || (q.z < 0.1 && q.y > -0.35)) && !(q.z > 0.5 && q.y < 0.3)) return '#141414';
      if (part === 'body' && q.up > 0.45 && q.t > 0.25 && q.t < 0.85) return '#c3c8ce';
      if (part === 'wingU' && q.hand && q.v < 0.35 && q.s > 0.7) return '#5f6570';
      if (part === 'bill' && q.t > 0.82) return '#151515';
      return undefined;
    }),
  },
  cormorant: {
    name: { en: 'Great cormorant', fa: 'باکلان بزرگ' },
    size: { L: 0.85, span: 1.4 },
    body: { len: 0.36, w: 0.085, h: 0.08 },
    neck: { len: 0.2, r: 0.03, rest: [[0.05, 0.06], [0.13, 0.08], [0.17, 0.12]], fly: [[0.02, 0.07], [0.035, 0.14], [0.04, 0.2]] },
    head: { r: [0.028, 0.03, 0.05], eye: [0.72, 0.3, 0.42], eyeR: 0.0055 },
    bill: { len: 0.07, w: 0.009, h: 0.012, shape: 'hook', pitch: 0.05, pitchFly: 0.05 },
    tail: { len: 0.17, wb: 0.04, wt: 0.07, shape: 'wedge', restAngle: -0.35 },
    legs: { tibia: 0.06, tarsus: 0.065, r: 0.008, fly: 'tuck', feathered: 0.6, crouch: 0.85, pitch: 0.95, toe: 0.07 },
    wing: { span: 1.4, chord: 0.22, wrist: 0.42, hand: 0.9, tip: 'round', sweep: 0.15, foldLen: 0.34 },
    flight: { hz: 4.8, amp: 0.6, style: 'flap', speed: [13, 17], dihedral: 0.04, agility: 1.4, bank: 0.6 },
    ground: { style: 'stand', speed: 0.3, stride: 0.5, bob: 0, peck: 0.1, flush: 1 / 80 },
    swims: true, dives: true, roughness: 0.55,
    paint: painter({ back: '#16181a', belly: '#1a1b1c', head: '#141516', neck: '#17181a', wing: '#4a3e2f', second: '#2a241c', prim: '#141414', under: '#1b1b1b', tail: '#131313', bill: '#5c5a56', iris: '#2f8a5a', leg: '#121212' }, (part, q) => {
      if (part === 'head' && q.y < 0.05 && q.z > -0.3) return q.z > 0.55 ? '#e2b23e' : '#e6e3dc';
      if (part === 'wingU' && !q.hand && q.v < 0.6) { const e = fract(q.s * 9) < 0.18 || fract(q.v * 6) < 0.2; return e ? '#141414' : '#4c4030'; }
      if (part === 'body' && q.up > 0.5 && q.t > 0.3 && q.t < 0.85) { const e = fract(q.p[2] * 40) < 0.2 || fract(q.p[0] * 60) < 0.2; return e ? '#141414' : '#463b2d'; }
      return undefined;
    }),
  },
  // ---------------------------------------------------------------- lakes and wetlands
  flamingo: {
    name: { en: 'Greater flamingo', fa: 'فلامینگوی بزرگ' },
    size: { L: 1.3, span: 1.55 },
    body: { len: 0.4, w: 0.115, h: 0.11 },
    neck: { len: 0.66, r: 0.032, rest: [[0.24, 0.15], [0.52, -0.14], [0.6, 0.07]], fly: [[0.0, 0.24], [0.0, 0.46], [-0.03, 0.66]] },
    head: { r: [0.03, 0.034, 0.05], eye: [0.7, 0.35, 0.3], eyeR: 0.0045 },
    bill: { len: 0.11, w: 0.018, h: 0.026, shape: 'flamingo', pitch: 0.55, pitchFly: 0.35 },
    tail: { len: 0.11, wb: 0.05, wt: 0.07, shape: 'round', restAngle: -0.15 },
    legs: { tibia: 0.33, tarsus: 0.33, r: 0.011, fly: 'trail', feathered: 0.12, crouch: 0.97, pitch: 0.02, toe: 0.075 },
    wing: { span: 1.55, chord: 0.26, wrist: 0.4, hand: 0.82, tip: 'pointed', sweep: 0.25, foldLen: 0.38 },
    flight: { hz: 3.3, amp: 0.55, style: 'flap', speed: [13, 16], dihedral: 0.04, agility: 1.0, bank: 0.5 },
    ground: { style: 'wade', speed: 0.3, stride: 0.45, bob: 0, peck: 2.6, feed: 0.7, flush: 1 / 200 },
    swims: false, roughness: 0.85,
    paint: painter({ back: '#f2d9d3', belly: '#f4e0db', head: '#f3ddd8', neck: '#f1d6d0', wing: '#e3595c', prim: '#141214', second: '#141214', under: '#d8434b', primU: '#151315', secondU: '#151315', tail: '#ecc4be', bill: '#e9a8a8', iris: '#e8d35a', leg: '#e4808b', featherT: 0.12 }, (part, q, C) => {
      if (part === 'bill' && q.t > 0.52) return '#151313';
      if (part === 'body' && q.up > 0.55 && q.t > 0.3) return mix('#f2d9d3', '#e78a8a', 0.4);
      if (part === 'wingU' && !q.hand) return q.v > 0.62 ? '#141214' : mix('#e3595c', '#f0b8b5', ss(0.3, 0.05, q.v));
      if (part === 'wingL' && !q.hand) return q.v > 0.6 ? '#151315' : '#d8434b';
      return undefined;
    }),
  },
  greyHeron: {
    name: { en: 'Grey heron', fa: 'حواصیل خاکستری' },
    size: { L: 0.95, span: 1.75 },
    body: { len: 0.32, w: 0.08, h: 0.085 },
    neck: { len: 0.42, r: 0.024, rest: [[0.13, 0.12], [0.27, -0.05], [0.35, 0.1]], fly: [[-0.09, 0.06], [-0.02, 0.0], [0.04, 0.1]] },
    head: { r: [0.025, 0.028, 0.045], eye: [0.7, 0.3, 0.42], eyeR: 0.0045 },
    bill: { len: 0.12, w: 0.01, h: 0.016, shape: 'dagger', pitch: 0.05, pitchFly: 0.05 },
    tail: { len: 0.17, wb: 0.05, wt: 0.08, shape: 'round', restAngle: -0.5 },
    legs: { tibia: 0.2, tarsus: 0.17, r: 0.009, fly: 'trail', feathered: 0.35, crouch: 0.95, pitch: 0.5, toe: 0.09 },
    wing: { span: 1.75, chord: 0.3, wrist: 0.4, hand: 0.92, tip: 'round', sweep: 0.08, foldLen: 0.4, kink: -0.22 },
    flight: { hz: 2.3, amp: 0.6, style: 'flap', speed: [9, 12], dihedral: -0.05, agility: 1.0, bank: 0.5 },
    ground: { style: 'wade', speed: 0.15, stride: 0.5, bob: 0, peck: 1.6, feed: 0.15, freeze: true, flush: 1 / 200 },
    roughness: 0.85,
    paint: painter({ back: '#8e959c', belly: '#d9d9d5', head: '#f1f1ee', neck: '#e2e2de', throat: '#e8e8e4', wing: '#9ba2a9', prim: '#2a2d31', second: '#2c2f33', under: '#7d848b', primU: '#3a3d42', tail: '#8f969d', bill: '#d9b03a', iris: '#e8d860', leg: '#8a7a4a' }, (part, q) => {
      if (part === 'head' && q.y > 0.15 && q.z < 0.5 && Math.abs(q.x) > 0.3) return '#131313';
      if (part === 'neck' && q.up < -0.55 && q.u > 0.2) return q.n > 0.5 ? '#2a2a2a' : '#e8e8e4';
      if (part === 'body' && q.t > 0.75 && Math.abs(q.lat) > 0.6 && q.up > -0.3) return '#151515';
      if (part === 'wingU' && !q.hand && q.v < 0.15 && q.s < 0.2) return '#f0f0ec';
      return undefined;
    }),
  },
  littleEgret: {
    name: { en: 'Little egret', fa: 'اگرت کوچک' },
    size: { L: 0.6, span: 0.95 },
    body: { len: 0.21, w: 0.055, h: 0.062 },
    neck: { len: 0.3, r: 0.016, rest: [[0.1, 0.08], [0.2, -0.03], [0.26, 0.06]], fly: [[-0.06, 0.04], [-0.01, 0.0], [0.03, 0.07]] },
    head: { r: [0.018, 0.02, 0.03], eye: [0.7, 0.3, 0.45], eyeR: 0.0035 },
    bill: { len: 0.085, w: 0.006, h: 0.009, shape: 'dagger', pitch: 0.05, pitchFly: 0.05 },
    tail: { len: 0.1, wb: 0.03, wt: 0.05, shape: 'round', restAngle: -0.4 },
    legs: { tibia: 0.13, tarsus: 0.11, r: 0.0055, fly: 'trail', feathered: 0.3, crouch: 0.95, pitch: 0.4, toe: 0.06 },
    wing: { span: 0.95, chord: 0.18, wrist: 0.4, hand: 0.92, tip: 'round', sweep: 0.08, foldLen: 0.26, kink: -0.15 },
    flight: { hz: 3.2, amp: 0.65, style: 'flap', speed: [8, 11], dihedral: -0.03, agility: 1.4, bank: 0.6 },
    ground: { style: 'wade', speed: 0.35, stride: 0.5, bob: 0, peck: 1.4, feed: 0.4, flush: 1 / 150 },
    roughness: 0.85,
    paint: painter({ back: '#f6f6f3', belly: '#f7f7f4', head: '#f7f7f4', neck: '#f7f7f4', wing: '#f5f5f2', prim: '#f2f2ef', under: '#f3f3f0', tail: '#f4f4f1', bill: '#151515', iris: '#e8d860', leg: '#121212', toe: '#e3c43a' }, (part, q) => {
      if (part === 'head' && q.z > 0.55 && q.y < 0.3 && Math.abs(q.x) > 0.2) return '#c9c07a';
      return undefined;
    }),
  },
  greatEgret: {
    name: { en: 'Great egret', fa: 'اگرت بزرگ' },
    size: { L: 0.95, span: 1.6 },
    body: { len: 0.3, w: 0.075, h: 0.085 },
    neck: { len: 0.5, r: 0.022, rest: [[0.17, 0.12], [0.36, -0.05], [0.44, 0.1]], fly: [[-0.09, 0.06], [-0.02, 0.0], [0.04, 0.1]] },
    head: { r: [0.022, 0.025, 0.04], eye: [0.7, 0.3, 0.45], eyeR: 0.0042 },
    bill: { len: 0.12, w: 0.009, h: 0.013, shape: 'dagger', pitch: 0.05, pitchFly: 0.05 },
    tail: { len: 0.15, wb: 0.04, wt: 0.07, shape: 'round', restAngle: -0.45 },
    legs: { tibia: 0.22, tarsus: 0.2, r: 0.0075, fly: 'trail', feathered: 0.25, crouch: 0.96, pitch: 0.45, toe: 0.09 },
    wing: { span: 1.6, chord: 0.28, wrist: 0.4, hand: 0.92, tip: 'round', sweep: 0.08, foldLen: 0.38, kink: -0.18 },
    flight: { hz: 2.6, amp: 0.6, style: 'flap', speed: [9, 12], dihedral: -0.04, agility: 1.0, bank: 0.5 },
    ground: { style: 'wade', speed: 0.2, stride: 0.5, bob: 0, peck: 1.5, feed: 0.2, freeze: true, flush: 1 / 200 },
    roughness: 0.85,
    paint: painter({ back: '#f6f6f3', belly: '#f7f7f4', head: '#f7f7f4', neck: '#f7f7f4', wing: '#f5f5f2', prim: '#f2f2ef', under: '#f3f3f0', tail: '#f4f4f1', bill: '#e6bd2e', iris: '#e8d860', leg: '#1a1a1a' }),
  },
  whiteStork: {
    name: { en: 'White stork', fa: 'لک‌لک سفید' },
    size: { L: 1.0, span: 1.75 },
    body: { len: 0.4, w: 0.11, h: 0.11 },
    neck: { len: 0.3, r: 0.032, rest: [[0.1, 0.1], [0.24, 0.08], [0.3, 0.17]], fly: [[-0.01, 0.12], [-0.02, 0.24], [-0.05, 0.32]] },
    head: { r: [0.03, 0.035, 0.05], eye: [0.7, 0.3, 0.4], eyeR: 0.005 },
    bill: { len: 0.18, w: 0.015, h: 0.026, shape: 'dagger', pitch: 0.35, pitchFly: 0.15 },
    tail: { len: 0.2, wb: 0.06, wt: 0.1, shape: 'round', restAngle: -0.2 },
    legs: { tibia: 0.2, tarsus: 0.22, r: 0.011, fly: 'trail', feathered: 0.2, crouch: 0.97, pitch: 0.15, toe: 0.09 },
    wing: { span: 1.75, chord: 0.36, wrist: 0.42, hand: 0.9, tip: 'slotted', fingers: 5, fl: 0.26, sweep: 0.04, foldLen: 0.45 },
    flight: { hz: 2.2, amp: 0.5, style: 'soar', speed: [10, 14], dihedral: 0.05, agility: 1.0, bank: 0.7 },
    ground: { style: 'stand', speed: 0.5, stride: 0.5, bob: 0, peck: 1.0, flush: 1 / 300 },
    roughness: 0.85,
    paint: painter({ back: '#f3f2ef', belly: '#f4f3f0', head: '#f4f3f0', neck: '#f4f3f0', wing: '#f1f0ed', second: '#141414', prim: '#121212', under: '#f2f1ee', secondU: '#161616', primU: '#141414', tail: '#f2f1ee', bill: '#d83a28', iris: '#2a1a10', leg: '#d9432f' }, (part, q) => {
      if (part === 'wingU' && !q.hand && q.v > 0.5) return '#141414';
      return undefined;
    }),
  },
  mallard: {
    name: { en: 'Mallard', fa: 'اردک سرسبز' },
    size: { L: 0.58, span: 0.9 },
    body: { len: 0.3, w: 0.1, h: 0.078 },
    neck: { len: 0.085, r: 0.038, rest: [[0.03, 0.01], [0.065, 0.025], [0.082, 0.045]], fly: [[0.006, 0.035], [0.012, 0.075], [0.016, 0.11]] },
    head: { r: [0.031, 0.035, 0.046], eye: [0.72, 0.3, 0.35], eyeR: 0.005 },
    bill: { len: 0.056, w: 0.017, h: 0.008, shape: 'duck', pitch: 0.18, pitchFly: 0.1 },
    tail: { len: 0.08, wb: 0.05, wt: 0.07, shape: 'round', restAngle: 0.25 },
    legs: { tibia: 0.03, tarsus: 0.042, r: 0.0055, fly: 'tuck', feathered: 0.6, crouch: 0.85, pitch: 0.05, toe: 0.05 },
    wing: { span: 0.9, chord: 0.14, wrist: 0.4, hand: 0.85, tip: 'pointed', sweep: 0.35, foldLen: 0.27 },
    flight: { hz: 9, amp: 0.62, style: 'flap', speed: [17, 22], dihedral: 0.05, agility: 1.6, bank: 0.6 },
    ground: { style: 'swim', speed: 0.35, stride: 0.5, bob: 0.004, peck: 0.6, flush: 1 / 120 },
    swims: true, roughness: 0.6,
    morphs: {
      male: { weight: 0.55, paint: painter({ back: '#7c705f', belly: '#aeaea8', head: '#1f5530', neck: '#1f5530', wing: '#7a7064', prim: '#6a6157', under: '#dcdcd8', tail: '#d8d5ce', bill: '#c9b43a', iris: '#2a1a10', leg: '#e0782a' }, (part, q) => {
        if (part === 'neck' && q.u < 0.2) return '#f2f1ec';
        if (part === 'neck' || part === 'head') return mix('#16452a', '#2a6a52', 0.5 + 0.5 * Math.sin((q.x || q.up || 0) * 3 + (q.y || q.fwd || 0) * 2));
        if (part === 'body' && q.t > 0.72 && q.up < 0.6) return '#5c3324';
        if (part === 'body' && q.t < 0.18) return '#121212';
        if (part === 'body' && q.up < 0.4) return shade('#aeaea8', 0.92 + 0.08 * Math.sin(q.p[2] * 600));
        if (part === 'wingU' && !q.hand && q.v > 0.6) return band(q.v, 0.66, 0.9, 0.01) > 0.5 ? '#3a3f9a' : '#f2f1ec';
        return undefined;
      }) },
      female: { weight: 0.45, paint: painter({ back: '#7f6346', belly: '#a68a68', head: '#8e7458', neck: '#8e7458', wing: '#7a6450', prim: '#5e4d3d', under: '#dcdad4', tail: '#8a7056', bill: '#c27c3a', iris: '#2a1a10', leg: '#e0782a' }, (part, q, C) => {
        if (part === 'head' && Math.abs(q.x) > 0.5 && band(q.y, 0.1, 0.3) > 0.5) return '#3e3024';
        if (part === 'head' && q.y > 0.45) return '#4a3a2c';
        if (part === 'body') return shade(mix(C.belly, C.back, ss(-0.3, 0.4, q.up)), 0.75 + 0.3 * streak(q, 0.7));
        if (part === 'wingU' && !q.hand && q.v > 0.6) return band(q.v, 0.66, 0.9, 0.01) > 0.5 ? '#3a3f9a' : '#f2f1ec';
        if (part === 'bill' && band(q.t, 0.2, 0.7) > 0.5 && q.up > 0) return '#4a3626';
        return undefined;
      }) },
    },
  },
  greylagGoose: {
    name: { en: 'Greylag goose', fa: 'غاز خاکستری' },
    size: { L: 0.82, span: 1.6 },
    body: { len: 0.42, w: 0.13, h: 0.11 },
    neck: { len: 0.22, r: 0.038, rest: [[0.07, 0.05], [0.15, 0.09], [0.18, 0.16]], fly: [[0.0, 0.09], [0.0, 0.18], [-0.01, 0.25]] },
    head: { r: [0.034, 0.04, 0.058], eye: [0.72, 0.32, 0.35], eyeR: 0.0055 },
    bill: { len: 0.065, w: 0.018, h: 0.02, shape: 'duck', pitch: 0.15, pitchFly: 0.08 },
    tail: { len: 0.12, wb: 0.06, wt: 0.09, shape: 'round', restAngle: 0.05 },
    legs: { tibia: 0.06, tarsus: 0.08, r: 0.009, fly: 'tuck', feathered: 0.6, crouch: 0.88, pitch: 0.08, toe: 0.07 },
    wing: { span: 1.6, chord: 0.26, wrist: 0.4, hand: 0.85, tip: 'pointed', sweep: 0.25, foldLen: 0.42 },
    flight: { hz: 3.8, amp: 0.55, style: 'flap', speed: [15, 19], dihedral: 0.04, agility: 1.0, bank: 0.5 },
    ground: { style: 'swim', speed: 0.4, stride: 0.5, bob: 0.004, peck: 1.0, flush: 1 / 150 },
    swims: true, roughness: 0.8,
    paint: painter({ back: '#837869', belly: '#c4beb4', head: '#857b6e', neck: '#7e7467', wing: '#a6abae', second: '#5e5a55', prim: '#4c4b4b', under: '#9a9894', tail: '#6d665e', bill: '#e2883a', iris: '#2a1a10', leg: '#e0a09a' }, (part, q, C) => {
      if (part === 'body' && q.t < 0.2 && q.up < 0.2) return '#f2f0ec';
      if (part === 'body' && q.up > -0.2) return fract(q.p[2] * 28 + q.p[1] * 10) < 0.22 ? '#c9c1b4' : C.back;
      if (part === 'wingU' && !q.hand && q.v < 0.45) return '#a8adb0';
      if (part === 'wingU' && !q.hand) return '#5f5a54';
      if (part === 'tailU' && q.u > 0.85) return '#efece6';
      return undefined;
    }),
  },
  // ---------------------------------------------------------------- mountains
  goldenEagle: {
    name: { en: 'Golden eagle', fa: 'عقاب طلایی' },
    size: { L: 0.85, span: 2.1 },
    body: { len: 0.36, w: 0.11, h: 0.11 },
    neck: { len: 0.09, r: 0.06, rest: [[0.03, 0.02], [0.065, 0.045], [0.085, 0.07]], fly: [[0.012, 0.035], [0.024, 0.07], [0.028, 0.1]] },
    head: { r: [0.048, 0.052, 0.066], eye: [0.62, 0.38, 0.5], eyeR: 0.008 },
    bill: { len: 0.07, w: 0.016, h: 0.03, shape: 'hook', pitch: 0.15, pitchFly: 0.1 },
    tail: { len: 0.32, wb: 0.08, wt: 0.15, shape: 'round', restAngle: -0.35 },
    legs: { tibia: 0.1, tarsus: 0.1, r: 0.014, fly: 'tuck', feathered: 0.85, crouch: 0.9, pitch: 0.6, toe: 0.08 },
    wing: { span: 2.1, chord: 0.45, wrist: 0.42, hand: 0.82, tip: 'slotted', fingers: 6, fl: 0.32, sweep: 0.05, foldLen: 0.56, kink: 0.04 },
    flight: { hz: 2.6, amp: 0.45, style: 'soar', speed: [10, 15], dihedral: 0.12, agility: 1.2, bank: 0.7 },
    ground: { style: 'stand', speed: 0.3, stride: 0.5, bob: 0, peck: 0.4, flush: 1 / 300 },
    roughness: 0.85,
    paint: painter({ back: '#4a3523', belly: '#3f2d1f', head: '#4a3523', neck: '#7a5a34', wing: '#3e2e20', second: '#2e241b', prim: '#26201a', under: '#3a2b1e', secondU: '#4c4338', tail: '#3a2c20', bill: '#2a2624', iris: '#8a5a1a', leg: '#e2bd3c', featherT: 0.85 }, (part, q, C) => {
      if (part === 'head' && q.y > 0.0 && q.z < 0.45) return mix('#a77a3c', '#cfa45e', q.n);
      if (part === 'neck' && q.up > -0.2) return '#b88b48';
      if (part === 'wingU' && !q.hand && q.v < 0.45 && q.s > 0.15) return mix('#6e5032', '#8a6a44', q.n);
      if ((part === 'wingL' || part === 'tailL') && (q.v > 0.55 || part === 'tailL')) return fract((q.s || q.u) * 14) < 0.35 ? '#5b5248' : '#2f2620';
      if (part === 'bill' && q.t < 0.3) return '#e7c03e';
      if (part === 'leg' && q.t < 0.85) return '#6b4e30';
      return undefined;
    }),
  },
  griffonVulture: {
    name: { en: 'Griffon vulture', fa: 'دال' },
    size: { L: 1.0, span: 2.6 },
    body: { len: 0.46, w: 0.15, h: 0.14 },
    neck: { len: 0.25, r: 0.06, rest: [[0.05, 0.05], [0.09, 0.08], [0.09, 0.14]], fly: [[0.02, 0.07], [0.03, 0.12], [0.03, 0.18]] },
    head: { r: [0.045, 0.05, 0.068], eye: [0.62, 0.35, 0.45], eyeR: 0.0065 },
    bill: { len: 0.08, w: 0.017, h: 0.032, shape: 'hook', pitch: 0.15, pitchFly: 0.1 },
    tail: { len: 0.3, wb: 0.1, wt: 0.16, shape: 'square', restAngle: -0.4 },
    legs: { tibia: 0.11, tarsus: 0.11, r: 0.016, fly: 'tuck', feathered: 0.6, crouch: 0.9, pitch: 0.5, toe: 0.09 },
    wing: { span: 2.6, chord: 0.66, wrist: 0.4, hand: 0.92, tip: 'slotted', fingers: 7, fl: 0.3, sweep: 0.0, foldLen: 0.7, kink: 0.03 },
    flight: { hz: 1.8, amp: 0.35, style: 'soar', speed: [11, 16], dihedral: 0.16, agility: 0.9, bank: 0.6 },
    ground: { style: 'stand', speed: 0.4, stride: 0.5, bob: 0, peck: 0.6, flush: 1 / 300 },
    roughness: 0.9,
    paint: painter({ back: '#b49668', belly: '#a98c63', head: '#e8e1d2', neck: '#ddd4c2', wing: '#a6855d', second: '#2b231c', prim: '#251e18', under: '#c3a982', secondU: '#2f2720', primU: '#2a221b', tail: '#2d251d', tailU: '#2d251d', bill: '#cfc4a8', iris: '#8a6a3a', leg: '#8a8a88' }, (part, q, C) => {
      if (part === 'neck' && q.u < 0.25) return '#f0eadf';
      if (part === 'body') return shade(mix(C.belly, C.back, ss(-0.3, 0.4, q.up)), 0.9 + 0.2 * q.n);
      if (part === 'wingL' && !q.hand && band(q.v, 0.3, 0.4) > 0.5) return '#e9e0cc';
      if (part === 'wingU' && !q.hand && q.v < 0.55) return shade(C.wing, 0.85 + 0.25 * q.n);
      return undefined;
    }),
  },
  // ---------------------------------------------------------------- aerial
  commonSwift: {
    name: { en: 'Common swift', fa: 'بادخورک' },
    size: { L: 0.17, span: 0.42 },
    body: { len: 0.085, w: 0.02, h: 0.02 },
    neck: { len: 0.012, r: 0.014, rest: [[0.004, 0.004], [0.008, 0.009], [0.01, 0.015]], fly: [[0.002, 0.005], [0.003, 0.01], [0.004, 0.016]] },
    head: { r: [0.012, 0.011, 0.013], eye: [0.75, 0.25, 0.45], eyeR: 0.0035 },
    bill: { len: 0.005, w: 0.004, h: 0.002, shape: 'cone', pitch: 0.2, pitchFly: 0.2 },
    tail: { len: 0.065, wb: 0.012, wt: 0.028, shape: 'fork', fork: 0.35, restAngle: 0 },
    legs: { tibia: 0.006, tarsus: 0.008, r: 0.0015, fly: 'tuck', feathered: 0.8, crouch: 0.8, pitch: 0.4, toe: 0.008 },
    wing: { span: 0.42, chord: 0.045, wrist: 0.3, hand: 0.82, tip: 'scythe', sweep: 0.7, foldLen: 0.14 },
    flight: { hz: 9, amp: 0.55, style: 'flapGlide', speed: [15, 24], dihedral: 0.02, agility: 5, bank: 1.25 },
    ground: null,
    roughness: 0.8,
    paint: painter({ back: '#2b2725', belly: '#302b28', head: '#2b2725', neck: '#2b2725', wing: '#2d2926', prim: '#272321', under: '#36302c', tail: '#272321', bill: '#111111', iris: '#111111', leg: '#3a3330' }, (part, q) => {
      if (part === 'head' && q.y < -0.2 && q.z > 0.2) return '#77706a';
      return undefined;
    }),
  },
  barnSwallow: {
    name: { en: 'Barn swallow', fa: 'پرستو' },
    size: { L: 0.18, span: 0.33 },
    body: { len: 0.075, w: 0.02, h: 0.02 },
    neck: { len: 0.012, r: 0.014, rest: [[0.005, 0.004], [0.009, 0.009], [0.011, 0.015]], fly: [[0.002, 0.005], [0.003, 0.01], [0.004, 0.016]] },
    head: { r: [0.011, 0.011, 0.012], eye: [0.74, 0.28, 0.42], eyeR: 0.003 },
    bill: { len: 0.006, w: 0.005, h: 0.002, shape: 'cone', pitch: 0.15, pitchFly: 0.15 },
    tail: { len: 0.05, wb: 0.012, wt: 0.03, shape: 'streamers', fork: 1.7, restAngle: 0 },
    legs: { tibia: 0.007, tarsus: 0.01, r: 0.0015, fly: 'tuck', feathered: 0.8, crouch: 0.8, pitch: 0.3, toe: 0.01 },
    wing: { span: 0.33, chord: 0.05, wrist: 0.35, hand: 0.85, tip: 'pointed', sweep: 0.55, foldLen: 0.11 },
    flight: { hz: 8.5, amp: 0.7, style: 'flapGlide', speed: [8, 14], dihedral: 0.04, agility: 5, bank: 1.2 },
    ground: { style: 'stand', speed: 0.1, stride: 0.3, bob: 0, peck: 0, flush: 1 / 20 },
    roughness: 0.45,
    paint: painter({ back: '#1f2c4c', belly: '#efe1c9', head: '#1f2c4c', neck: '#1f2c4c', throat: '#8b3020', wing: '#1b253c', prim: '#151b2a', under: '#ddd1bc', primU: '#9c958a', tail: '#1b253c', tailU: '#2a2c33', bill: '#111111', iris: '#111111', leg: '#2b2523' }, (part, q) => {
      if (part === 'head' && (q.z > 0.6 && q.y > -0.1 && q.y < 0.3 || q.y < -0.25)) return '#8b3020';
      if (part === 'body' && q.t > 0.82 && q.up < 0.3) return '#1f2c4c';
      if ((part === 'tailU' || part === 'tailL') && band(q.u, 0.4, 0.55) > 0.5 && Math.abs(q.c) > 0.2 && Math.abs(q.c) < 0.8) return '#f2efe8';
      return undefined;
    }),
  },
  // ---------------------------------------------------------------- night
  barnOwl: {
    name: { en: 'Barn owl', fa: 'جغد انبار' }, night: true,
    size: { L: 0.35, span: 0.9 },
    body: { len: 0.18, w: 0.068, h: 0.068 },
    neck: { len: 0.03, r: 0.05, rest: [[0.012, 0.004], [0.024, 0.008], [0.034, 0.014]], fly: [[0.006, 0.01], [0.012, 0.02], [0.014, 0.03]] },
    head: { r: [0.046, 0.05, 0.04], eye: [0.38, 0.18, 0.86], eyeR: 0.0085 },
    bill: { len: 0.02, w: 0.007, h: 0.012, shape: 'hook', pitch: 0.75, pitchFly: 0.6 },
    tail: { len: 0.11, wb: 0.04, wt: 0.06, shape: 'square', restAngle: -0.45 },
    legs: { tibia: 0.06, tarsus: 0.06, r: 0.007, fly: 'tuck', feathered: 0.8, crouch: 0.88, pitch: 0.95, toe: 0.04 },
    wing: { span: 0.9, chord: 0.19, wrist: 0.42, hand: 0.95, tip: 'round', sweep: 0.1, foldLen: 0.24 },
    flight: { hz: 3.5, amp: 0.65, style: 'flapGlide', speed: [5, 8], dihedral: 0.12, agility: 2, bank: 0.8 },
    ground: { style: 'stand', speed: 0.2, stride: 0.4, bob: 0, peck: 0.3, flush: 1 / 120 },
    roughness: 0.95,
    paint: painter({ back: '#c49c66', belly: '#f6f2ea', head: '#c49c66', neck: '#d8bb8c', wing: '#c39d6a', prim: '#d2b386', under: '#f6f3ec', tail: '#cfae7e', bill: '#d8c9b3', iris: '#0a0a0a', leg: '#f2ede3' }, (part, q, C) => {
      if (part === 'head' && q.z > 0.3) return Math.abs(q.x) > 0.82 || q.y > 0.78 ? '#9a6e48' : '#f8f5ef';
      if (part === 'head') return mix('#c49c66', '#8f8c86', q.n * 0.6);
      if (part === 'body' && q.up > 0.2) return mix('#c49c66', '#8f8c86', q.n * 0.6);
      if (part === 'wingU') return fract(q.s * 10) < 0.2 && q.v > 0.5 ? '#8a6a46' : mix(C.wing, '#9a9690', q.v < 0.5 ? q.n * 0.5 : 0);
      return undefined;
    }),
  },
  bat: {
    name: { en: 'Pipistrelle bat', fa: 'خفاش' }, night: true, bat: true,
    size: { L: 0.08, span: 0.23 },
    body: { len: 0.042, w: 0.011, h: 0.011 },
    neck: { len: 0.006, r: 0.009, rest: [[0.002, 0.002], [0.004, 0.004], [0.005, 0.007]], fly: [[0.001, 0.003], [0.002, 0.005], [0.002, 0.008]] },
    head: { r: [0.0075, 0.0075, 0.009], eye: [0.6, 0.35, 0.6], eyeR: 0.0012, ears: 0.009 },
    bill: { len: 0.004, w: 0.004, h: 0.003, shape: 'snout', pitch: 0.1, pitchFly: 0.1 },
    tail: { len: 0.03, wb: 0.006, wt: 0.022, shape: 'membrane', restAngle: 0 },
    legs: { tibia: 0.01, tarsus: 0.005, r: 0.001, fly: 'tuck', feathered: 0, crouch: 0.8, pitch: 0.1, toe: 0.003 },
    wing: { span: 0.23, chord: 0.055, wrist: 0.42, hand: 0.9, tip: 'membrane', sweep: 0.15, foldLen: 0.035 },
    flight: { hz: 11, amp: 1.0, style: 'flutter', speed: [4, 7], dihedral: 0.1, agility: 7, bank: 1.2 },
    ground: null,
    roughness: 0.9,
    paint: painter({ back: '#5c4636', belly: '#7a6250', head: '#4f3c2e', neck: '#5c4636', wing: '#2e2520', prim: '#2a221d', under: '#3a2f28', tail: '#2e2520', bill: '#2a201a', iris: '#050505', leg: '#2a201a' }, (part) => (part === 'ear' ? '#2c221c' : undefined)),
  },
};

// Species by where they live, for the presets and the README.
export const HABITATS = {
  city: ['rockPigeon', 'houseSparrow', 'commonMyna', 'hoodedCrow', 'commonSwift', 'barnSwallow', 'bat'],
  shrine: ['rockPigeon', 'houseSparrow', 'commonMyna', 'commonSwift', 'bat'],
  sea: ['gull', 'tern', 'cormorant'],
  mountain: ['goldenEagle', 'griffonVulture', 'redBilledChough', 'commonSwift'],
  wetland: ['flamingo', 'greyHeron', 'littleEgret', 'greatEgret', 'mallard', 'greylagGoose', 'cormorant', 'whiteStork'],
  desert: ['brownNeckedRaven', 'crestedLark', 'griffonVulture', 'barnOwl'],
};
