// Red-tailed wheatear (Oenanthe chrysopygia), on bare rocky slopes and ruins: grey-brown above, dark lores, rufous rump and a
// rufous tail with a dark T, long black legs, upright stance. Length 14.5-15.5 cm, span 26-27 cm.
import { mix, shade, ss, band, streak, painter } from '../paint.js';
import { birdAlone } from '../alone.js';

export const meta = {
  id: 'shared/red-tailed-wheatear', name: { fa: 'چکچک دم‌سرخ', en: 'Red-tailed wheatear' },
  kind: 'animal', place: 'shared', made: 'code',
  size: { w: 0.08, d: 0.15, h: 0.14 },
  sources: ['src/lib/birds/README.md#species', 'src/lib/birds/SOURCES.md'],
  budget: { tris: 6000 },
};
export const build = (ctx) => birdAlone('redTailedWheatear', meta.id, ctx);

export const species = {
  name: { en: 'Red-tailed wheatear', fa: 'چکچک دم‌سرخ' },
  size: { L: 0.15, span: 0.265 },
  body: { len: 0.075, w: 0.0235, h: 0.0245 },
  neck: { len: 0.018, r: 0.0155, rest: [[0.008, 0.004], [0.016, 0.009], [0.022, 0.016]], fly: [[0.004, 0.008], [0.007, 0.016], [0.008, 0.025]] },
  head: { r: [0.0118, 0.0126, 0.0148], eye: [0.76, 0.28, 0.32], eyeR: 0.0029 },
  bill: { len: 0.0125, w: 0.0023, h: 0.0026, shape: 'song', pitch: 0.1, pitchFly: 0.08 },
  tail: { len: 0.055, wb: 0.0115, wt: 0.028, shape: 'square', restAngle: 0.0 },
  legs: { tibia: 0.024, tarsus: 0.027, r: 0.0018, fly: 'tuck', feathered: 0.5, crouch: 0.88, pitch: 0.62, toe: 0.017 },
  wing: { span: 0.265, chord: 0.054, wrist: 0.42, hand: 0.92, tip: 'round', sweep: 0.2, foldLen: 0.074 },
  flight: { hz: 12, amp: 0.95, style: 'bound', speed: [8, 11], dihedral: 0.1, agility: 4, bank: 1.0 },
  ground: { style: 'hop', speed: 0.45, stride: 0, bob: 0, peck: 0.5, flush: 1 / 25 },
  roughness: 0.9, feather: 0.05,
  paint: painter({ back: '#a59078', belly: '#ddcab0', head: '#a08d77', neck: '#a59078', throat: '#d8c6ae', wing: '#75634f', second: '#5f5040', prim: '#4f4337', under: '#d3c1a8', tail: '#b9622f', bill: '#141210', iris: '#1a120c', leg: '#171412' }, (part, q, C) => {
    if (part === 'head') { if (q.y < -0.15) return '#d8c6ae'; if (q.z > 0.45 && q.y < 0.35 && q.y > 0 && Math.abs(q.x) > 0.2) return '#4a3d31'; if (band(q.y, 0.42, 0.62) > 0.5 && Math.abs(q.x) > 0.35 && q.z > -0.2) return '#cdbca3'; if (Math.abs(q.x) > 0.6 && q.y < 0.2) return '#a6805e'; }
    if (part === 'body' && q.t < 0.22) return mix('#bf6a36', q.up > 0 ? C.back : C.belly, ss(0.1, 0.22, q.t));   // rufous rump and vent
    if (part === 'wingU' && !q.hand && q.v > 0.93) return '#a8957c';
    if (part === 'tailU' || part === 'tailL') return q.u > 0.8 || Math.abs(q.c) < 0.16 ? '#33271f' : '#ad6238';
    return undefined;
  }),
};
