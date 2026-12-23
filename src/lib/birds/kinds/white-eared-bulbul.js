// White-eared bulbul (Pycnonotus leucotis), the garden bird of the south-west: black head with a white cheek and a short
// tousled crest, brown-grey back, yellow vent, dark tail with white tips. Length 17.5-19 cm, span 25-28 cm.
import { mix, shade, ss, band, streak, painter } from '../paint.js';
import { birdAlone } from '../alone.js';

export const meta = {
  id: 'shared/white-eared-bulbul', name: { fa: 'بلبل خرما', en: 'White-eared bulbul' },
  kind: 'animal', place: 'shared', made: 'code',
  size: { w: 0.08, d: 0.17, h: 0.15 },
  sources: ['src/lib/birds/README.md#species', 'src/lib/birds/SOURCES.md'],
  budget: { tris: 6000 },
};
export const build = (ctx) => birdAlone('whiteEaredBulbul', meta.id, ctx);

export const species = {
  name: { en: 'White-eared bulbul', fa: 'بلبل خرما' },
  size: { L: 0.18, span: 0.26 },
  body: { len: 0.082, w: 0.025, h: 0.026 },
  neck: { len: 0.022, r: 0.0165, rest: [[0.009, 0.004], [0.019, 0.01], [0.026, 0.018]], fly: [[0.004, 0.008], [0.008, 0.018], [0.01, 0.028]] },
  head: { r: [0.0122, 0.0135, 0.0155], eye: [0.76, 0.28, 0.36], eyeR: 0.0028, crest: 0.0085, crestLean: 0.7, crestN: 14 },
  bill: { len: 0.0145, w: 0.0028, h: 0.0034, shape: 'song', pitch: 0.16, pitchFly: 0.1 },
  tail: { len: 0.082, wb: 0.0095, wt: 0.03, shape: 'round', restAngle: -0.12 },
  legs: { tibia: 0.02, tarsus: 0.021, r: 0.0019, fly: 'tuck', feathered: 0.6, crouch: 0.8, pitch: 0.62, toe: 0.016 },
  wing: { span: 0.26, chord: 0.058, wrist: 0.42, hand: 0.92, tip: 'round', sweep: 0.12, foldLen: 0.068 },
  flight: { hz: 11, amp: 0.95, style: 'bound', speed: [7, 10], dihedral: 0.1, agility: 3.5, bank: 0.9 },
  ground: { style: 'hop', speed: 0.25, stride: 0, bob: 0, peck: 0.5, flush: 1 / 20 },
  roughness: 0.9, feather: 0.06,
  paint: painter({ back: '#8b7a68', belly: '#cdc1ad', head: '#17140f', neck: '#17140f', wing: '#7f6d5b', second: '#6d5c4c', prim: '#5a4b3e', under: '#c3b6a2', tail: '#2c2521', bill: '#151312', iris: '#1c120c', leg: '#2a2422' }, (part, q, C) => {
    if (part === 'head') { const d = Math.hypot((q.z + 0.34) / 0.5, (q.y + 0.18) / 0.62); if (Math.abs(q.x) > 0.35) return mix('#f3f1ec', C.head, ss(0.85, 1.1, d)); }   // the white ear
    if (part === 'neck') return mix(q.up > 0 ? C.back : C.belly, C.neck, ss(0.15, 0.6, q.u));
    if (part === 'body' && q.t < 0.3 && q.up < 0.1) return mix('#e9a514', C.belly, ss(0.18, 0.3, q.t));   // the yellow vent
    if ((part === 'tailU' || part === 'tailL') && q.u > 0.88) return '#e9e4da';
    return undefined;
  }),
};
