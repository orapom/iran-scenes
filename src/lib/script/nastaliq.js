// Nastaliq, the hand of Persian poems, greetings and signs. Here in gilt letters on dark wood. Letters: bake/penline.py.
import { MeshStandardMaterial } from 'three';
import { shrineShared } from '../shrine/context.js';
import { goldMaterial } from '../shrine/gold.js';
import { D, raisedBand } from './example.js';
export const meta = {
  id: 'shared/script-nastaliq', name: { fa: 'خط نستعلیق، زراندود', en: 'Nastaliq, in gilt letters' },
  kind: 'inscription', place: 'shared', made: 'code',
  size: { w: 3.28, d: 0.08, h: 0.66 },
  sources: ['src/lib/script/README.md'],
  budget: { tris: 30000 },
};
export function build(ctx) { return raisedBand(D, 'nastaliq-line', goldMaterial(shrineShared(ctx), null, {}), new MeshStandardMaterial({ color: '#2a1a12', roughness: 0.5 }), { depth: 0.012 }); }
