// A pack mule, 1.32 m at the withers: a horse's body on a donkey's legs and ears, dark bay with a pale muzzle, a full black tail.
import { equinePaint, equineRig, dye } from './equine.js';
import { animalAlone } from './herd.js';
export const meta = {
  id: 'shared/mule', name: { fa: 'قاطر بارکش', en: 'Pack mule' },
  kind: 'animal', place: 'shared', made: 'code', generator: 'src/lib/animals/sculpt/gen.mjs',
  size: { w: 2.55, d: 1.9, h: 1.8 }, sources: ['src/lib/animals/README.md', 'src/lib/animals/SOURCES.md'], budget: { tris: 20000 },
};
const O = { leg: 1.2, ear: 0.72, neck: 1.17 };
const COAT = { base: [0.145, 0.082, 0.05], pale: [0.3, 0.21, 0.14], dark: [0.04, 0.028, 0.02], muzzle: [0.38, 0.29, 0.21], mane: [0.028, 0.021, 0.017], legs: [0.07, 0.044, 0.03], stripe: 0.5, fullTail: true };
const GREY = { ...COAT, base: [0.31, 0.278, 0.243], pale: [0.5, 0.455, 0.4], dark: [0.075, 0.064, 0.054], muzzle: [0.36, 0.315, 0.27], mane: [0.066, 0.056, 0.047], legs: [0.15, 0.129, 0.109], hoof: [0.1, 0.086, 0.072] };   // iron grey: no channel stronger than the one before it
export const MULE = {
  mesh: 'mule', rig: equineRig(O), foot: [0.9, 1.85], load: 'sacks', usual: { sacks: 4, blankets: 3, panniers: 1, saddle: 1 }, loads: ['sacks', 'blankets', 'panniers', 'firewood', 'saddle', 'none'], size: 1.08,
  paint: (C) => equinePaint(C, O),
  coats: { bay: COAT, black: dye(COAT, [0.42, 0.47, 0.52]), chestnut: dye(COAT, [1.75, 1.45, 1.2]), grey: GREY }, weights: { bay: 5, black: 2, chestnut: 2, grey: 1.5 },
  back: { y: 0.775 + 0.14, a: 0.215, h: 0.255, z0: -0.38, z1: 0.18, side: 0.41 }, collar: { nose: [1.274, 1.011, 0.86, 0.14], cheek: [1.424, 0.818, 0.12, 0.2] },
};
export const build = (ctx) => animalAlone('mule', meta.id, ctx);
