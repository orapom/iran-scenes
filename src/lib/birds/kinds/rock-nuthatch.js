// Western rock nuthatch (Sitta neumayer), on the cliffs and ruins of the Zagros: grey above, white throat, buff belly, a long
// black line through the eye, a long straight bill held a little up. Length 13.5-15 cm, span 23-26 cm.
import { mix, shade, ss, band, streak, painter } from '../paint.js';
import { birdAlone } from '../alone.js';

export const meta = {
  id: 'shared/rock-nuthatch', name: { fa: 'کمرکلی کوچک', en: 'Western rock nuthatch' },
  kind: 'animal', place: 'shared', made: 'code',
  size: { w: 0.08, d: 0.13, h: 0.11 },
  sources: ['src/lib/birds/README.md#species', 'src/lib/birds/SOURCES.md'],
  budget: { tris: 6000 },
};
export const build = (ctx) => birdAlone('rockNuthatch', meta.id, ctx);

export const species = {
  name: { en: 'Western rock nuthatch', fa: 'کمرکلی کوچک' },
  size: { L: 0.14, span: 0.25 },
  body: { len: 0.076, w: 0.0255, h: 0.0255 },
  neck: { len: 0.016, r: 0.0165, rest: [[0.007, 0.005], [0.014, 0.012], [0.018, 0.02]], fly: [[0.004, 0.008], [0.007, 0.016], [0.008, 0.025]] },
  head: { r: [0.0125, 0.0128, 0.0165], eye: [0.75, 0.2, 0.38], eyeR: 0.0027 },
  bill: { len: 0.0175, w: 0.0025, h: 0.003, shape: 'dagger', pitch: -0.1, pitchFly: 0 },
  tail: { len: 0.042, wb: 0.011, wt: 0.024, shape: 'square', restAngle: 0.04 },
  legs: { tibia: 0.018, tarsus: 0.022, r: 0.0022, fly: 'tuck', feathered: 0.5, crouch: 0.84, pitch: 0.5, toe: 0.02 },
  wing: { span: 0.25, chord: 0.056, wrist: 0.42, hand: 0.92, tip: 'round', sweep: 0.15, foldLen: 0.068 },
  flight: { hz: 14, amp: 0.95, style: 'bound', speed: [7, 10], dihedral: 0.1, agility: 4, bank: 1.0 },
  ground: { style: 'hop', speed: 0.35, stride: 0, bob: 0.004, peck: 0.6, flush: 1 / 25 },
  roughness: 0.88, feather: 0.05,
  paint: painter({ back: '#8c908f', belly: '#d8b48a', head: '#8c908f', neck: '#8c908f', throat: '#f0ece4', wing: '#858886', second: '#747a80', prim: '#5e605f', under: '#b9b4ab', tail: '#7f868c', tailU: '#9a948b', bill: '#4c5157', iris: '#1a120c', leg: '#4a4c50' }, (part, q, C) => {
    if (part === 'head') { const l = q.y - 0.2 + 0.1 * (q.z - 0.3); return mix(mix('#f0ece4', C.head, ss(-0.05, 0.1, l)), '#141414', ss(0.36, 0.16, Math.abs(l)) * ss(0.15, 0.4, Math.abs(q.x))); }   // the black line through the eye
    if (part === 'neck') { const l = q.up - 0.24; return mix(mix('#f0ece4', C.neck, ss(-0.05, 0.1, l)), '#141414', ss(0.4, 0.15, Math.abs(l)) * (0.5 + 0.5 * q.u)); }
    if (part === 'body' && q.up < 0.15) return q.up > -0.1 && q.t > 0.82 ? '#2a2a2a' : mix('#c98d58', '#ece0cf', ss(0.25, 1, q.t));
    return undefined;
  }),
};
