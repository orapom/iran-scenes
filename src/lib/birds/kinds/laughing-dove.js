// Laughing dove (Spilopelia senegalensis), the small long-tailed dove of courtyards and gardens in the south and the centre.
// Length 25-26 cm, span 40-45 cm: vinous head and breast, a black-spotted rufous half collar, blue-grey wing edges, white tail corners.
import { mix, shade, ss, band, streak, painter } from '../paint.js';
import { birdAlone } from '../alone.js';

export const meta = {
  id: 'shared/laughing-dove', name: { fa: 'قمری خانگی', en: 'Laughing dove' },
  kind: 'animal', place: 'shared', made: 'code',
  size: { w: 0.1, d: 0.27, h: 0.17 },
  sources: ['src/lib/birds/README.md#species', 'src/lib/birds/SOURCES.md'],
  budget: { tris: 6000 },
};
export const build = (ctx) => birdAlone('laughingDove', meta.id, ctx);

export const species = {
  name: { en: 'Laughing dove', fa: 'قمری خانگی' },
  size: { L: 0.255, span: 0.42 },
  body: { len: 0.112, w: 0.034, h: 0.036 },
  neck: { len: 0.036, r: 0.018, rest: [[0.016, 0.007], [0.031, 0.015], [0.038, 0.024]], fly: [[0.007, 0.013], [0.014, 0.025], [0.016, 0.037]] },
  head: { r: [0.0125, 0.014, 0.0175], eye: [0.78, 0.26, 0.28], eyeR: 0.0031 },
  bill: { len: 0.0145, w: 0.0026, h: 0.0028, shape: 'song', pitch: 0.22, pitchFly: 0.15 },
  tail: { len: 0.115, wb: 0.015, wt: 0.036, shape: 'round', restAngle: 0.03 },
  legs: { tibia: 0.02, tarsus: 0.021, r: 0.0025, fly: 'tuck', feathered: 0.55, crouch: 0.84, pitch: 0.32, toe: 0.02 },
  wing: { span: 0.42, chord: 0.07, wrist: 0.42, hand: 0.88, tip: 'pointed', sweep: 0.3, foldLen: 0.115, flex: 0.5 },
  flight: { hz: 8, amp: 0.85, style: 'flap', speed: [9, 13], dihedral: 0.12, agility: 2.8, bank: 0.9 },
  ground: { style: 'pigeon', speed: 0.3, stride: 0.55, bob: 0.013, peck: 0.95, flush: 1 / 25 },
  roughness: 0.88, feather: 0.07,
  paint: painter({ back: '#97765f', belly: '#cda99b', head: '#bb948b', neck: '#b78a80', wing: '#9d7862', second: '#8b91a0', prim: '#4d4644', under: '#8d95a5', primU: '#6f7079', tail: '#7d6a5e', tailU: '#59524f', bill: '#2c2726', iris: '#3a2016', leg: '#b04a5c' }, (part, q, C) => {
    if (part === 'neck' && q.up < 0.5) return mix(C.neck, q.n > 0.55 ? '#251a17' : '#c0714a', band(q.u, 0.12, 0.62, 0.12) * ss(0.5, 0.1, q.up));   // the spotted half collar
    if (part === 'body' && q.up < 0.25) return mix(mix('#eee8e2', C.belly, ss(0.2, 0.75, q.t)), C.back, ss(-0.1, 0.25, q.up));
    if (part === 'wingU' && !q.hand) return mix(mix(C.wing, '#8c95a7', ss(0.22, 0.36, q.s)), '#6d6a70', ss(0.7, 1, q.v) * 0.6);   // blue-grey along the wing's edge
    if ((part === 'tailU' || part === 'tailL') && Math.abs(q.c) > 0.45 && q.u > 0.62) return '#efece8';
    return undefined;
  }),
};
