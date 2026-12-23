// A pack donkey, 1.08 m at the withers: grey-brown with a pale belly, muzzle and eye rings, dark mane, the dark line down the back and the
// cross on the shoulders. Coats: grey, brown, dark, pale.
import { equinePaint, equineRig, dye } from './equine.js';
import { animalAlone } from './herd.js';
export const meta = {
  id: 'shared/donkey', name: { fa: 'خر بارکش', en: 'Pack donkey' },
  kind: 'animal', place: 'shared', made: 'code', generator: 'src/lib/animals/sculpt/gen.mjs',
  size: { w: 2.25, d: 1.7, h: 1.6 }, sources: ['src/lib/animals/README.md', 'src/lib/animals/SOURCES.md'], budget: { tris: 20000 },
};
const COAT = { base: [0.3, 0.262, 0.222], pale: [0.62, 0.57, 0.5], dark: [0.085, 0.07, 0.058], muzzle: [0.66, 0.61, 0.54], mane: [0.075, 0.06, 0.05], legs: [0.4, 0.36, 0.31], stripe: 1 };
export const DONKEY = {
  mesh: 'donkey', rig: equineRig(), foot: [0.8, 1.7], load: 'panniers', usual: { panniers: 3, sacks: 3, blankets: 2, firewood: 1, saddle: 1 }, loads: ['panniers', 'sacks', 'blankets', 'firewood', 'jars', 'saddle', 'none'],
  paint: (C) => equinePaint(C),
  coats: { grey: COAT, brown: dye(COAT, [1.12, 0.86, 0.66]), dark: dye(COAT, [0.42, 0.38, 0.35]), pale: dye(COAT, [1.75, 1.7, 1.6], { hoof: [0.14, 0.12, 0.1] }) }, weights: { grey: 5, brown: 3, dark: 1.5, pale: 1 },
  // the back as an arch the loads lie on: its axis and half axes, and where the head-collar goes
  back: { y: 0.775, a: 0.212, h: 0.255, z0: -0.38, z1: 0.18, side: 0.4 }, collar: { nose: [1.112, 0.925, 0.86, 0.12], cheek: [1.24, 0.76, 0.12, 0.17] },
};
export const build = (ctx) => animalAlone('donkey', meta.id, ctx);
